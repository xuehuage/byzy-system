import { useEffect, useState } from 'react';
import { Form, Space, Col, Table, Button, Tag, Row, Select, Pagination } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import type { SelectProps } from 'antd';
import { messageApi } from '../../utils/message';
import { useAuthStore } from '../../store/authStore';
import { getSchoolList, getSchoolListWithClass, searchSchoolsList } from '../../api/school';
import {
    getGradeListBySchool,
    getClassListByGrade,
    getStudentList
} from '../../api/student';
import type {
    Student,
    StudentQueryParams,
    Grade,
    Class,
    StudentListResponse
} from '../../types/students';
import type { SchoolItem } from '../../types/school';
import type { StudentUniformOrder } from '../../types/students';
import { getManufacturerList } from '../../api/manufacturer';

const StudentList = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [dataSource, setDataSource] = useState<StudentListResponse['list']>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const { userInfo } = useAuthStore();

    // 级联选择数据
    const [schoolList, setSchoolList] = useState<{ value: number; label: string }[]>([]);
    const [allGradeList, setAllGradeList] = useState<Grade[]>([]);
    const [allClassList, setAllClassList] = useState<Class[]>([]);

    const [gradeList, setGradeList] = useState<{ value: number; label: string }[]>([]);
    const [classList, setClassList] = useState<{ value: number; label: string }[]>([]);

    // 级联选择状态控制
    const [schoolDisabled, setSchoolDisabled] = useState(false);
    const [gradeDisabled, setGradeDisabled] = useState(true);
    const [classDisabled, setClassDisabled] = useState(true);

    const formatUniformMessage = (order: StudentUniformOrder) => {
        console.log('order:', order)
        if (!order) return <Tag color="gray" >无订单</Tag>;
        return <div>
            <span>订购数量：{order.quantity}套;尺码：{order.size}; {order.payment_status === 1
                ? <Tag color="green">已付款</Tag>
                : <Tag color="red">未付款</Tag>}</span>
        </div>
    }

    // 表格列定义
    const columns = [

        {
            title: '学生姓名',
            dataIndex: 'student_name',
            key: 'student_name',
            width: 100,
        },
        {
            title: '班级',
            dataIndex: 'class_name',
            key: 'class_name',
        },
        {
            title: '夏装',
            dataIndex: 'summer',
            render: (order: StudentUniformOrder) => formatUniformMessage(order),
        },
        {
            title: '春秋装',
            dataIndex: 'spring',
            render: (order: StudentUniformOrder) => formatUniformMessage(order),
        }, {
            title: '冬装',
            dataIndex: 'winter',
            render: (order: StudentUniformOrder) => formatUniformMessage(order),
        },


    ];



    // 加载学校列表
    const fetchSchools = async () => {
        try {
            const res = await getSchoolListWithClass(1);
            let allGrades: SchoolItem['grades'] = [];
            let allClasses: Class[] = []
            const schools = res.schools.map(school => {
                allGrades = allGrades?.concat(school.grades || [])
                allClasses = allClasses?.concat(school.classes || [])
                return {
                    value: school.id,
                    label: school.name,
                }
            })
            setSchoolList(schools)
            setAllGradeList(allGrades)
            setAllClassList(allClasses)
        } catch (error) {
            console.error('获取学校列表失败', error);
            messageApi.error('获取学校列表失败');
        }
    };

    // 学校选择变化
    const handleSchoolChange: SelectProps['onChange'] = async (value) => {
        form.setFieldValue('grade_id', undefined);
        form.setFieldValue('class_id', undefined);
        setClassList([]);
        setClassDisabled(true);

        if (value) {
            try {
                setGradeList(allGradeList.filter(grade => grade.school_id === value).map(t => ({
                    value: t.id,
                    label: t.name,
                })));
                setGradeDisabled(false);
            } catch (error) {
                console.error('获取年级列表失败', error);
                messageApi.error('获取年级列表失败');
            } finally {
                setLoading(false);
            }
        } else {
            setGradeList([]);
            setGradeDisabled(true);
        }
    };

    // 年级选择变化
    const handleGradeChange: SelectProps['onChange'] = async (value) => {
        form.setFieldValue('class_id', undefined);
        setClassList([]);

        if (value) {
            try {
                setClassList(allClassList.filter(cls => cls.grade_id === value).map(t => ({
                    value: t.id,
                    label: t.name,
                })));
                setClassDisabled(false);
            } catch (error) {
                console.error('获取班级列表失败', error);
                messageApi.error('获取班级列表失败');
            } finally {
                setLoading(false);
            }
        } else {
            setClassList([]);
            setClassDisabled(true);
        }
    };

    // 获取学生列表数据
    const fetchStudentList = async (params: StudentQueryParams) => {
        try {
            setLoading(true);
            const res = await getStudentList({ ...params, page, pageSize });
            const next = res.list.map(t => {
                const { orders } = t
                let mergedObj = null
                if (orders) {
                    // 使用 id 作为键
                    console.log('order:', orders)
                    mergedObj = orders.reduce((acc, obj) => {
                        let key = 'summer';
                        switch (obj.uniform_type) {
                            case 2:
                                key = 'spring'
                                break;
                            case 3:
                                key = 'winter'
                                break;
                            default:
                                break;
                        }
                        acc[key] = obj;
                        return acc;
                    }, {});
                }
                console.log('mergedObj:', mergedObj)
                return { ...t, ...mergedObj }
            })
            setDataSource(next);
            setTotal(res.total);
        } catch (error) {
            console.error('获取学生列表失败', error);
            messageApi.error('获取学生列表失败');
        } finally {
            setLoading(false);
        }
    };

    // 搜索处理
    const handleSearch = () => {
        setPage(1); // 重置为第一页
        const params = form.getFieldsValue() as StudentQueryParams;
        console.log('handleSearch params:', params)
        fetchStudentList(params);
    };

    // 重置处理
    const handleReset = () => {
        form.resetFields();
        setGradeList([]);
        setClassList([]);
        setGradeDisabled(true);
        setClassDisabled(true);
        setPage(1);
        fetchStudentList({});
    };

    // 分页变化
    const handleTableChange = (p: number, ps: number) => {
        setPage(p);
        setPageSize(ps);
        const params = form.getFieldsValue() as StudentQueryParams;
        fetchStudentList(params);
    };

    useEffect(() => {
        fetchSchools()
    }, []);

    const fetchManufacturerlist = () => {
        if (!userInfo) {

            return
        }
        if (userInfo.role !== 'super_admin') {
            return
        }

        // getManufacturerList().then(res => {
        //     const next = res.manufacturers.map(t => ({ value: t.id, label: t.name }))
        //     setManufacturerList(next)
        //     form.setFieldValue('manufacturer_id', next[0].value)
        //     handleSearch();
        // })
    }

    // 渲染搜索表单
    const renderForm = () => (
        <Form form={form} initialValues={{ page, pageSize }}>
            <div>
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <Form.Item name="schoolId" label="学校">
                            <Select
                                placeholder="请选择学校"
                                options={schoolList}
                                onChange={handleSchoolChange}
                                disabled={schoolDisabled}

                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="gradeId" label="年级">
                            <Select
                                placeholder="请选择年级"
                                options={gradeList}
                                onChange={handleGradeChange}
                                disabled={gradeDisabled}
                                allowClear

                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="classId" label="班级">
                            <Select
                                placeholder="请选择班级"
                                options={classList}
                                disabled={classDisabled}
                                allowClear

                            />
                        </Form.Item>
                    </Col>

                </Row>
            </div>
            <div>
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <Form.Item name="uniformType" label="类型">
                            <Select
                                placeholder="校服类型"
                                options={[
                                    { value: 1, label: '夏装' },
                                    { value: 2, label: '春秋装' },
                                    { value: 3, label: '冬装' },
                                ]}
                                allowClear
                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="paymentStatus" label="付款状态">
                            <Select
                                placeholder="请选择付款状态"
                                options={[
                                    { value: 0, label: '未付款' },
                                    { value: 1, label: '已付款' },
                                ]}
                                allowClear
                            />
                        </Form.Item>
                    </Col>

                    <Col span={12}>
                        <Space>
                            <Button icon={<SearchOutlined />} type="primary" onClick={handleSearch}>
                                查询
                            </Button>
                            <Button onClick={handleReset}>重置</Button>
                        </Space>
                    </Col>
                </Row>
            </div>
        </Form>
    );

    return (
        <div className="page-container">
            <div className="search-form">{renderForm()}</div>
            <Table
                loading={loading}
                dataSource={dataSource}
                columns={columns}
                rowKey="id"
                pagination={false}
                scroll={{ x: 800 }}
            />
            <div className="pagination-container" style={{ marginTop: 16, textAlign: 'right' }}>
                <Pagination
                    current={page}
                    pageSize={pageSize}
                    total={total}
                    onChange={handleTableChange}
                    showSizeChanger
                    showQuickJumper
                    showTotal={(total) => `共 ${total} 条记录`}
                />
            </div>
        </div>
    );
};

export default StudentList;