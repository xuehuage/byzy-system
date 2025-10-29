import request from '../utils/request';
import type {
    StudentQueryParams,
    StudentListResponse,
    Grade,
    Class
} from '../types/students';
import { stringify } from 'querystring';

/**
 * 获取学生列表
 */
export const getStudentList = (params: StudentQueryParams): Promise<StudentListResponse> => {
    console.log('getStudentList:', params)
    const validParams = Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            acc[key] = value;
        }
        return acc;
    }, {} as Record<string, string | number>);

    // 拼接查询字符串（如果有参数）
    const queryString = Object.keys(validParams).length > 0
        ? `?${stringify(validParams)}`
        : '';

    return request.get(`/students/list${queryString}`);
};

/**
 * 根据学校ID获取年级列表
 */
export const getGradeListBySchool = (schoolId: number): Promise<Grade[]> => {
    return request.get('/grades', { params: { school_id: schoolId } });
};

/**
 * 根据年级ID获取班级列表
 */
export const getClassListByGrade = (gradeId: number): Promise<Class[]> => {
    return request.get('/classes', { params: { grade_id: gradeId } });
};