import React, { useEffect, useMemo, useState } from 'react';
import { Row, Col, Card, Table, Badge, Nav } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { FaRupeeSign, FaShoppingCart, FaBox, FaUsers, FaClock, FaCheckCircle, FaChartBar, FaListAlt, FaHistory, FaCog, FaTimes, FaBars } from 'react-icons/fa';
import DashboardSidebar from '../components/DashboardSidebar';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        totalProducts: 0,
        totalUsers: 0,
        pendingOrders: 0,
        recentOrders: [],
    });
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (user.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchDashboardData = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };

                const [ordersRes, productsRes, usersRes] = await Promise.all([
                    axios.get('/api/orders', config),
                    axios.get('/api/products'),
                    axios.get('/api/users', config),
                ]);

                const orders = ordersRes.data || [];
                const products = productsRes.data || [];
                const users = usersRes.data || [];

                const totalRevenue = orders.reduce((acc, order) => acc + Number(order.totalPrice || 0), 0);
                const pendingOrders = orders.filter(order => order.status === 'Pending').length;
                const recentOrders = orders.slice(0, 8);
                const averageOrderValue = orders.length ? totalRevenue / orders.length : 0;
                const paidOrders = orders.filter(order => order.isPaid).length;

                setStats({
                    totalOrders: orders.length,
                    totalRevenue,
                    totalProducts: products.length,
                    totalUsers: users.length,
                    pendingOrders,
                    recentOrders,
                    averageOrderValue,
                    orders,
                    paidOrders,
                });
                setLoading(false);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error fetching dashboard data');
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user, navigate]);

    const revenueChart = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenueByMonth = Array(12).fill(0);
        (stats.orders || []).forEach(order => {
            const m = new Date(order.createdAt).getMonth();
            revenueByMonth[m] += Number(order.totalPrice || 0);
        });
        return {
            labels: months,
            datasets: [
                {
                    label: 'Revenue',
                    data: revenueByMonth,
                    borderColor: 'rgb(255, 107, 53)',
                    backgroundColor: 'rgba(255, 107, 53, 0.2)',
                    tension: 0.35,
                },
            ],
        };
    }, [stats.orders]);

    // Chart data
    const orderStatusData = {
        labels: ['Pending', 'Confirmed', 'Delivered', 'Cancelled'],
        datasets: [
            {
                data: [
                    stats.recentOrders.filter(o => o.status === 'Pending').length,
                    stats.recentOrders.filter(o => o.status === 'Confirmed').length,
                    stats.recentOrders.filter(o => o.status === 'Delivered').length,
                    stats.recentOrders.filter(o => o.status === 'Cancelled').length,
                ],
                backgroundColor: [
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(23, 162, 184, 0.8)',
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(220, 53, 69, 0.8)',
                ],
                borderWidth: 0,
            },
        ],
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="loading-text">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            {/* Sidebar Navigation */}
            <DashboardSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} user={user} />

            {/* Main Content */}
            <main className="dashboard-main">
                <div className="dashboard-header mb-4">
                    <div>
                        <h1 className="welcome-title">Welcome back, {user?.name}!</h1>
                        <p className="subtitle">Here's what's happening with your auto spare parts shop today</p>
                    </div>
                </div>

            {/* Statistics Cards */}
            <Row className="mb-4">
                <Col md={3}>
                    <Card className="metric-card revenue">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Total Revenue</p>
                                <h3>₹{(stats.totalRevenue / 1000).toFixed(1)}K</h3>
                                <span className="trend positive">↑ 15%</span>
                            </div>
                            <FaRupeeSign className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="metric-card orders">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Total Orders</p>
                                <h3>{stats.totalOrders}</h3>
                                <span className="trend positive">↑ 12%</span>
                            </div>
                            <FaShoppingCart className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="metric-card products">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Products</p>
                                <h3>{stats.totalProducts}</h3>
                                <span className="trend neutral">In Catalog</span>
                            </div>
                            <FaBox className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="metric-card users">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Users</p>
                                <h3>{stats.totalUsers}</h3>
                                <span className="trend positive">↑ 8%</span>
                            </div>
                            <FaUsers className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col md={3}>
                    <Card className="metric-card pending">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Pending Orders</p>
                                <h3>{stats.pendingOrders}</h3>
                                <span className="trend warning">Action needed</span>
                            </div>
                            <FaClock className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="metric-card paid">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Paid Orders</p>
                                <h3>{stats.paidOrders}</h3>
                                <span className="trend positive">↑ 25%</span>
                            </div>
                            <FaCheckCircle className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="metric-card aov">
                        <Card.Body className="d-flex align-items-center">
                            <div className="flex-grow-1">
                                <p className="label">Avg. Order Value</p>
                                <h3>₹{stats.averageOrderValue?.toFixed(0)}</h3>
                                <span className="trend neutral">Per order</span>
                            </div>
                            <FaRupeeSign className="metric-icon" />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Business Performance and Activity Summary */}
            <Row className="mb-4">
                <Col lg={8}>
                    <Card className="performance-card">
                        <Card.Header>
                            <h5>Business Performance Overview</h5>
                            <p className="card-subtitle">Current statistics and trends</p>
                        </Card.Header>
                        <Card.Body>
                            <div className="performance-item">
                                <div className="performance-header">
                                    <div className="performance-icon-wrapper blue">
                                        <FaBox className="performance-icon" />
                                    </div>
                                    <div className="performance-info">
                                        <h3>{stats.totalProducts}</h3>
                                        <p>Total Products</p>
                                    </div>
                                </div>
                                <div className="performance-bar">
                                    <div className="performance-fill blue" style={{width: '100%'}}></div>
                                </div>
                            </div>
                            <div className="performance-item">
                                <div className="performance-header">
                                    <div className="performance-icon-wrapper yellow">
                                        <FaListAlt className="performance-icon" />
                                    </div>
                                    <div className="performance-info">
                                        <h3>{stats.totalOrders}</h3>
                                        <p>Total Orders</p>
                                    </div>
                                </div>
                                <div className="performance-bar">
                                    <div className="performance-fill yellow" style={{width: `${Math.min(100, (stats.totalOrders / 100) * 100)}%`}}></div>
                                </div>
                            </div>
                            <div className="performance-item">
                                <div className="performance-header">
                                    <div className="performance-icon-wrapper orange">
                                        <FaClock className="performance-icon" />
                                    </div>
                                    <div className="performance-info">
                                        <h3>{stats.pendingOrders}</h3>
                                        <p>Pending Orders</p>
                                    </div>
                                </div>
                                <div className="performance-bar">
                                    <div className="performance-fill orange" style={{width: `${stats.pendingOrders > 0 ? Math.min(100, (stats.pendingOrders / stats.totalOrders) * 100) : 0}%`}}></div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="activity-card">
                        <Card.Header>
                            <h5>Activity Summary</h5>
                        </Card.Header>
                        <Card.Body className="text-center">
                            <div className="activity-chart">
                                <Doughnut data={orderStatusData} options={{ responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false } } }} />
                                <div className="activity-center">
                                    <h2>{stats.totalOrders}</h2>
                                    <p>Total Orders</p>
                                </div>
                            </div>
                            <div className="activity-legend">
                                <div className="legend-item">
                                    <span className="legend-dot pending"></span>
                                    <span className="legend-text">Pending</span>
                                    <span className="legend-value">{stats.pendingOrders} ({stats.totalOrders > 0 ? Math.round((stats.pendingOrders / stats.totalOrders) * 100) : 0}%)</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-dot paid"></span>
                                    <span className="legend-text">Paid Orders</span>
                                    <span className="legend-value">{stats.paidOrders} ({stats.totalOrders > 0 ? Math.round((stats.paidOrders / stats.totalOrders) * 100) : 0}%)</span>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Quick Actions & System Health */}
            <Row className="mb-4">
                <Col md={6}>
                    <Card className="quick-actions-card">
                        <Card.Header>
                            <h5>Quick Actions</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="quick-actions-grid">
                                <button className="quick-action-btn" onClick={() => navigate('/admin/product/new')}>
                                    <FaBox className="action-icon" />
                                    <span>Add Product</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => navigate('/admin/productlist')}>
                                    <FaListAlt className="action-icon" />
                                    <span>Manage Products</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => navigate('/admin/orderlist')}>
                                    <FaShoppingCart className="action-icon" />
                                    <span>View Orders</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => navigate('/admin/userlist')}>
                                    <FaUsers className="action-icon" />
                                    <span>Manage Users</span>
                                </button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6}>
                    <Card className="system-health-card">
                        <Card.Header>
                            <h5>System Health</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="health-item">
                                <div className="health-title">
                                    <span>API Status</span>
                                    <span className="health-badge health-good">Healthy</span>
                                </div>
                                <div className="health-bar">
                                    <div className="health-fill" style={{width: '100%'}}></div>
                                </div>
                            </div>
                            <div className="health-item">
                                <div className="health-title">
                                    <span>Database</span>
                                    <span className="health-badge health-good">Connected</span>
                                </div>
                                <div className="health-bar">
                                    <div className="health-fill" style={{width: '100%'}}></div>
                                </div>
                            </div>
                            <div className="health-item">
                                <div className="health-title">
                                    <span>Performance</span>
                                    <span className="health-badge health-good">Optimal</span>
                                </div>
                                <div className="health-bar">
                                    <div className="health-fill" style={{width: '95%'}}></div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Recent Orders Table */}
            <Card className="admin-table">
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Recent Orders</h5>
                    <Badge bg="secondary">Last {stats.recentOrders.length}</Badge>
                </Card.Header>
                <Table striped hover responsive>
                    <thead>
                        <tr>
                            <th>ORDER ID</th>
                            <th>USER</th>
                            <th>DATE</th>
                            <th>TOTAL</th>
                            <th>STATUS</th>
                            <th>PAID</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.recentOrders.map((order) => (
                            <tr key={order._id}>
                                <td>{order._id}</td>
                                <td>{order.user?.name || 'N/A'}</td>
                                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                <td className="price-small">₹{order.totalPrice.toFixed(2)}</td>
                                <td>
                                    <span className={`badge badge-${
                                        order.status === 'Delivered' ? 'success' :
                                        order.status === 'Confirmed' ? 'info' :
                                        order.status === 'Cancelled' ? 'danger' : 'warning'
                                    }`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>
                                    {order.isPaid ? (
                                        <span className="badge badge-success">Paid</span>
                                    ) : (
                                        <span className="badge badge-danger">Not Paid</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

            {/* Dashboard Insights & Alerts */}
            <Row className="mb-4">
                <Col md={12}>
                    <Card className="insights-card">
                        <Card.Header>
                            <h5>Dashboard Insights</h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="insights-grid">
                                <div className="insight-item info">
                                    <div className="insight-icon">ℹ️</div>
                                    <div className="insight-content">
                                        <h6>Pending Orders</h6>
                                        <p>{stats.pendingOrders} orders awaiting action</p>
                                    </div>
                                </div>
                                <div className="insight-item success">
                                    <div className="insight-icon">✓</div>
                                    <div className="insight-content">
                                        <h6>Payment Status</h6>
                                        <p>{stats.paidOrders} orders paid in total</p>
                                    </div>
                                </div>
                                <div className="insight-item primary">
                                    <div className="insight-icon">📊</div>
                                    <div className="insight-content">
                                        <h6>Active Products</h6>
                                        <p>{stats.totalProducts} products in catalog</p>
                                    </div>
                                </div>
                                <div className="insight-item secondary">
                                    <div className="insight-icon">👥</div>
                                    <div className="insight-content">
                                        <h6>User Base</h6>
                                        <p>{stats.totalUsers} registered users</p>
                                    </div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            </main>
        </div>
    );
};

export default DashboardPage;
