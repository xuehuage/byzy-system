import type { Timestamps } from './auth';

// 学生表类型
export interface Student extends Timestamps {
    id: number;
    class_id: number; // 关联班级ID
    gender: number; // 性别（1=男，2=女，推测）
    id_card: string; // 身份证号
    name: string; // 学生姓名
    source: string; // 来源渠道
    student_id: string; // 学号
}

// 学生订单表类型
export interface StudentUniformOrder extends Timestamps {
    order_id: number;
    order_type: number; // 订单类型（后端定义枚举）
    payment_status: 0 | 1; // 0=未付款，1=已付款
    payment_time: string | null; // 付款时间
    quantity: number; // 数量
    uniform_id: number; // 关联校服ID
    uniform_type: number; // 校服种类
    uniform_price: number; // 关联校服ID
    size: string; // 尺寸
    student_id: number; // 关联学生ID
    total_amount: number; // 总金额
}

// 年级表类型（级联选择用）
export interface Grade {
    id: number;
    school_id: number; // 关联学校ID
    name: string; // 年级名称（如：一年级）
}

// 班级表类型（级联选择用）
export interface Class {
    id: number;
    grade_id: number; // 关联年级ID
    name: string; // 班级名称（如：一班）
}

// 学生列表查询参数
export interface StudentQueryParams {
    page?: number;
    pageSize?: number;
    school_id?: number;
    grade_id?: number;
    class_id?: number;
    payment_status?: 0 | 1;
}

// 学生列表接口返回类型
export interface StudentListResponse {
    list: (Student & {
        class_name?: string; // 班级名称
        grade_name?: string; // 年级名称
        school_name?: string; // 学校名称
        orders?: StudentUniformOrder[]; // 关联订单信息
    })[];
    total: number;
    page: number;
    pageSize: number;
}