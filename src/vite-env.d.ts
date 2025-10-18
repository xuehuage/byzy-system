/// <reference types="vite/client" />
// 扩展 Axios 响应类型，指定响应数据为 ApiResponse<T>
import 'axios';
import { ApiResponse } from './api';

declare module 'axios' {
    // 扩展AxiosResponse类型
    interface AxiosResponse<T = any> {
        data: ApiResponse<T>;
    }

    // 扩展AxiosRequestConfig
    interface AxiosRequestConfig {
        // 可以添加自定义配置
        skipAuth?: boolean; // 是否跳过认证
    }
}