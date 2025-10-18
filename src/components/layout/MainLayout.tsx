import { useState } from 'react';
import { Layout, Menu, Breadcrumb, Button, Avatar, Dropdown, Space, Typography } from 'antd';
import {
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    UserOutlined,
    LogoutOutlined
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore, type MenuItemType } from '../../store/authStore';
import { renderIcon } from '../../utils/renderIcon';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

// 递归查找当前路由对应的菜单（用于面包屑）
const findCurrentMenu = (path: string, menus: MenuItemType[]): MenuItemType | null => {
    for (const menu of menus) {
        // 匹配当前路径（支持动态路由）
        const menuPathRegex = new RegExp(`^${menu.path.replace(/:\w+/g, '[^/]+')}$`);
        if (menuPathRegex.test(path)) {
            return menu;
        }
        if (menu.children) {
            const childMenu = findCurrentMenu(path, menu.children);
            if (childMenu) return childMenu;
        }
    }
    return null;
};

// 递归生成面包屑路径
const generateBreadcrumbItems = (path: string, menus: MenuItemType[]): { name: string; path: string }[] => {
    const items: { name: string; path: string }[] = [];
    const currentMenu = findCurrentMenu(path, menus);
    if (!currentMenu) return items;

    // 递归向上查找父菜单
    const findParentMenus = (menu: MenuItemType, parentMenus: MenuItemType[]) => {
        parentMenus.unshift(menu);
        for (const m of menus) {
            if (m.children?.some((c) => c.id === menu.id)) {
                findParentMenus(m, parentMenus);
                break;
            }
        }
    };

    const parentMenus: MenuItemType[] = [];
    findParentMenus(currentMenu, parentMenus);

    // 转换为面包屑格式
    parentMenus.forEach((menu) => {
        items.push({
            name: menu.name,
            path: menu.path,
        });
    });

    return items;
};

// 递归生成侧边栏菜单
const generateSideMenu = (menus: MenuItemType[]): any[] => {
    return menus.map((menu) => ({
        key: menu.path,
        icon: menu.icon ? renderIcon(menu.icon) : null,
        label: menu.name,
    }));
};

const MainLayout = () => {
    console.log('MainLayout 组件已渲染');
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { userInfo, authMenus, logout } = useAuthStore();
    console.log('MainLayout渲染条件:', { userInfo: !!userInfo, authMenus: authMenus.length });
    console.log('userInfo::', userInfo)
    console.log('authMenus::', authMenus)
    console.log('useAuthStore()::', useAuthStore())
    // 生成面包屑和侧边栏菜单
    const breadcrumbItems = generateBreadcrumbItems(location.pathname, authMenus);
    const sideMenuItems = generateSideMenu(authMenus);

    // 用户菜单
    const userMenuItems = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: '个人信息',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: '退出登录',
            onClick: logout,
        },
    ];

    return (
        <Layout style={{ minHeight: '100vh' }}>
            {/* 侧边栏 */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                theme="light"
            >
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '16px',
                    borderBottom: '1px solid #f0f0f0'
                }}>
                    <Title level={5} style={{ margin: 0 }}>
                        {collapsed ? '管理系统' : '校园管理系统'}
                    </Title>
                </div>
                <Menu

                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={sideMenuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ marginTop: 16 }}
                />
            </Sider>

            <Layout>
                {/* 顶部导航 */}
                <Header style={{
                    padding: '0 24px',
                    background: '#fff',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ fontSize: '16px', width: 64, height: 64 }}
                    />

                    {userInfo && (
                        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                            <Space style={{ cursor: 'pointer' }}>
                                <Avatar icon={<UserOutlined />} />
                                <span style={{ marginLeft: 8 }}>{userInfo.username}</span>
                            </Space>
                        </Dropdown>
                    )}
                </Header>

                {/* 内容区 */}
                <Content style={{
                    margin: '24px 16px',
                    padding: 24,
                    minHeight: 280,
                    background: '#fff',
                    borderRadius: 4
                }}>
                    {/* 面包屑 */}
                    <Breadcrumb style={{ marginBottom: 16 }}>
                        {breadcrumbItems.map((item, index) => (
                            <Breadcrumb.Item
                                key={index}
                                onClick={() => navigate(item.path)}

                            >
                                {item.name}
                            </Breadcrumb.Item>
                        ))}
                    </Breadcrumb>

                    {/* 页面内容 */}
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
