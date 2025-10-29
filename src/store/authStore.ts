import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login as apiLogin } from '../api/auth';
import { getAuthMenu } from '../api/auth';

// 定义状态类型
export interface MenuItemType {
    id: number;
    name: string;
    path: string;
    component: string;
    children?: MenuItemType[];
    icon?: string;
}

interface AuthState {
    token: string | null;
    userInfo: any | null;
    authMenus: MenuItemType[];
    isLoading: boolean;
    isAuthenticated: boolean;

    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
    refreshAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            userInfo: null,
            authMenus: [],
            isLoading: false,
            isAuthenticated: false,

            login: async (username, password) => {
                try {
                    set({ isLoading: true });
                    // 调用登录接口
                    const loginData = await apiLogin({ username, password });
                    const { token, user } = loginData;

                    // 存储token和用户信息
                    localStorage.setItem('auth_token', token);
                    localStorage.setItem('user_info', JSON.stringify(user));

                    set({
                        token,
                        userInfo: user,
                        isAuthenticated: true,
                    });

                    // 获取权限菜单
                    const authAxiosRes = await getAuthMenu();
                    localStorage.setItem('authMenus', JSON.stringify(authAxiosRes));

                    set({
                        authMenus: authAxiosRes,
                        isLoading: false,
                    });
                } catch (error) {
                    console.error('登录失败:', error);
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                // 清除状态
                set({
                    token: null,
                    userInfo: null,
                    authMenus: [],
                    isAuthenticated: false,
                });

                // 清除本地存储
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_info');
                localStorage.removeItem('authMenus');

                // 跳转到登录页，保留当前路径作为redirect参数
                const currentPath = window.location.pathname;
                if (currentPath !== '/login') {
                    window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
                }
            },

            refreshAuth: async () => {
                try {
                    set({ isLoading: true });
                    const authAxiosRes = await getAuthMenu();
                    set({
                        authMenus: authAxiosRes,
                        isLoading: false,
                    });
                } catch (error) {
                    console.error('刷新权限失败:', error);
                    get().logout(); // 刷新失败时登出
                }
            },
            initAuth: () => {
                const token = localStorage.getItem('auth_token');
                const userInfo = localStorage.getItem('user_info');
                const menusStr = localStorage.getItem('authMenus');
                if (token && menusStr && userInfo) {
                    try {
                        const menus = JSON.parse(menusStr) as MenuItemType[];
                        set({ token, userInfo: JSON.parse(userInfo), authMenus: menus });
                    } catch (e) {
                        console.error('解析菜单失败', e);
                    }
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                token: state.token,
                userInfo: state.userInfo,
                authMenus: state.authMenus
            })
        }
    )
);