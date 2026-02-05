import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Row, Col, Card, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { FaCheck, FaTimes, FaEye, FaTrash } from 'react-icons/fa';
import DashboardSidebar from '../components/DashboardSidebar';

const OrderListPage = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [sidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };

                const { data } = await axios.get('/api/orders', config);
                setOrders(data);
                setLoading(false);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error fetching orders');
                setLoading(false);
            }
        };

        if (user && (user.role === 'admin' || user.role === 'staff')) {
            fetchOrders();
        }
    }, [user]);

    const deliverHandler = async (orderId) => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.put(`/api/orders/${orderId}/deliver`, {}, config);
            toast.success('Order marked as delivered');
            
            // Update local state
            setOrders(orders.map(order => 
                order._id === orderId ? data : order
            ));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating order');
        }
    };

    const filteredOrders = orders.filter(order => {
        if (filter === 'all') return true;
        if (filter === 'pending') return order.status === 'Pending';
        if (filter === 'confirmed') return order.status === 'Confirmed';
        if (filter === 'delivered') return order.status === 'Delivered';
        if (filter === 'cancelled') return order.status === 'Cancelled';
        return true;
    });

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="loading-text">Loading orders...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <DashboardSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} user={user} />
            <main className="dashboard-main">
                <Row className="align-items-center mb-4">
                    <Col>
                        <h1>All Orders</h1>
                    </Col>
                    <Col md={3}>
                        <Form.Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="all">All Orders</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </Form.Select>
                    </Col>
                </Row>

                {filteredOrders.length === 0 ? (
                    <Card className="empty-state">
                        <Card.Body>
                            <i className="fas fa-box-open"></i>
                            <h3>No Orders Found</h3>
                            <p>No orders match the current filter.</p>
                        </Card.Body>
                    </Card>
                ) : (
                    <Card className="admin-table">
                        <Table striped hover responsive className="table-sm">
                            <thead>
                                <tr>
                                    <th>ORDER ID</th>
                                    <th>USER</th>
                                    <th>DATE</th>
                                    <th>TOTAL</th>
                                    <th>PAID</th>
                                    <th>DELIVERED</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order._id}>
                                        <td>{order._id}</td>
                                        <td>{order.user?.name || 'N/A'}</td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td>₹{order.totalPrice.toFixed(2)}</td>
                                        <td>
                                            {order.isPaid ? (
                                                <span className="badge badge-success">
                                                    <FaCheck /> {new Date(order.paidAt).toLocaleDateString()}
                                                </span>
                                            ) : (
                                                <span className="badge badge-danger">
                                                    <FaTimes /> Not Paid
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            {order.isDelivered ? (
                                                <span className="badge badge-success">
                                                    <FaCheck /> {new Date(order.deliveredAt).toLocaleDateString()}
                                                </span>
                                            ) : (
                                                <span className="badge badge-warning">
                                                    <FaTimes /> Not Delivered
                                                </span>
                                            )}
                                        </td>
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
                                            <Link to={`/order/${order._id}`}>
                                                <Button variant="light" className="btn-sm btn-table-action">
                                                    <FaEye /> Details
                                                </Button>
                                            </Link>
                                            {!order.isDelivered && (
                                                <Button
                                                    variant="success"
                                                    className="btn-sm btn-table-action"
                                                    onClick={() => deliverHandler(order._id)}
                                                >
                                                    <FaCheck /> Deliver
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card>
                )}
            </main>
        </div>
    );
};

export default OrderListPage;
