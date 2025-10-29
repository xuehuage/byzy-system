import axios, {
    type AxiosInstance,
    type InternalAxiosRequestConfig,
    type AxiosResponse,
    type AxiosError,
    type AxiosRequestConfig,
} from 'axios';
import { type ApiResponse, type RequestOptions, type ApiError } from '../types/api';
import { useAuthStore } from '../store/authStore';
import { messageApi } from './message';

// 创建axios实例
const axiosInstance: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 防止重复处理401错误的标志
let isHandling401 = false;

// 请求拦截器
axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // 添加认证token
        const { token: storeToken } = useAuthStore.getState();
        const token = localStorage.getItem('auth_token');
        if (storeToken || token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${storeToken || token}`;
        }
        return config;
    },
    (error: AxiosError<ApiResponse>) => {
        return Promise.reject(wrapError(error));
    }
);

// 响应拦截器
axiosInstance.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
        const { code, message: msg } = response.data;
        console.log('code:', code)
        // 业务成功状态码处理
        if (code === 200) {
            return response;
        }

        // 业务错误处理
        const error = new Error(msg) as ApiError;
        error.code = code;
        error.response = response;
        return Promise.reject(error);
    },
    (error: AxiosError<ApiResponse>) => {
        const wrappedError = wrapError(error);

        // 处理401错误（无效的token）
        if (wrappedError.code === 401 && !isHandling401) {
            isHandling401 = true; // 防止重复处理

            // 显示错误信息
            messageApi.error(wrappedError.message || '登录已过期，请重新登录');

            // 调用登出方法，清除token并跳转登录页
            const { logout } = useAuthStore.getState();
            logout();

            // 重置标志位（使用setTimeout确保跳转完成后再重置）
            setTimeout(() => {
                isHandling401 = false;
            }, 1000);
        } else if (wrappedError.code !== 401) {
            // 其他错误正常提示
            messageApi.error(wrappedError.message);
        }

        return Promise.reject(wrappedError);
    }
);

/**
 * 包装错误信息
 */
function wrapError(error: AxiosError<ApiResponse>): ApiError {
    const wrappedError = new Error('网络请求失败') as ApiError;

    if (error.response) {
        const { data, status } = error.response;
        wrappedError.code = status;
        wrappedError.response = error.response;

        if (data && data.message) {
            wrappedError.message = data.message;
        } else {
            wrappedError.message = `请求失败 (${status})`;
        }
    } else if (error.request) {
        wrappedError.message = '请求超时，请检查网络';
    } else {
        wrappedError.message = error.message || '请求错误';
    }

    return wrappedError;
}

/**
 * 通用请求函数
 */
export async function request<T = any>(
    config: AxiosRequestConfig,
    options: RequestOptions<T> = {}
): Promise<T> {
    const {
        showError = true,
        showSuccess = false,
        successMessage,
        errorHandler,
        transformResponse,
    } = options;

    try {
        const response = await axiosInstance.request<ApiResponse<T>>(config);
        const { data: apiData } = response.data;
        return transformResponse ? transformResponse(apiData) : apiData;
    } catch (error) {
        const apiError = error as ApiError;

        if (errorHandler) {
            errorHandler(apiError);
        } else if (showError && apiError.code !== 401) {
            // 401错误已在拦截器处理，这里不再重复提示
            messageApi.error(apiError.message);
        }

        throw apiError;
    }
}

// 其他请求方法封装（get, post, put, delete）保持不变
export function get<T = any>(
    url: string,
    params?: Record<string, any>,
    options?: RequestOptions<T>
) {
    return request<T>({ url, method: 'get', params }, options);
}

export function post<T = any>(
    url: string,
    data?: any,
    options?: RequestOptions<T>
) {
    return request<T>({ url, method: 'post', data }, options);
}

export function put<T = any>(
    url: string,
    data?: any,
    options?: RequestOptions<T>
) {
    return request<T>({ url, method: 'put', data }, options);
}

export function del<T = any>(
    url: string,
    params?: Record<string, any>,
    options?: RequestOptions<T>
) {
    return request<T>({ url, method: 'delete', params }, options);
}

export { axiosInstance };

export default {
    request,
    get,
    post,
    put,
    delete: del,
};