import { useEffect, useState } from 'react';
import { Card, Statistic, Row, Col, Spin, Typography, Table } from 'antd';


const Grade = () => {

    // 获取统计数据
    // useEffect(() => {
    //     const fetchData = async () => {
    //         try {
    //             setLoading(true);
    //             // 并行请求数据
    //             const [statsData, schoolsData] = await Promise.all([
    //                 getGradeStats(),
    //                 getRecentSchools()
    //             ]);
    //             setStats(statsData.data);
    //             setRecentSchools(schoolsData.data);
    //         } catch (error) {
    //             console.error('获取首页数据失败', error);
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     fetchData();
    // }, []);



    return (
        <div>
            GradeGradeGrade
        </div>
    );
};

export default Grade;
