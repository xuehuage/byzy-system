import request from '../utils/request';

/**
 * 获取首页统计数据
 * @returns 包含各类资源数量的统计对象
 */
export const getDashboardStats = () => {
    return request.get('/dashboard/stats');
};

/**
 * 获取最近添加的学校列表
 * @param limit 限制返回数量，默认5条
 * @returns 学校列表
 */
export const getRecentSchools = (limit = 5) => {
    return request.get('/dashboard/recent-schools', {
        params: { limit }
    });
};
