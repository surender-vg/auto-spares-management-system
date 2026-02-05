import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Row, Col, Card } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { FaCheck, FaTimes, FaEye } from 'react-icons/fa';

const MyOrdersPage = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };

                const { data } = await axios.get('/api/orders/myorders', config);
                setOrders(data);
                setLoading(false);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error fetching orders');
                setLoading(false);
            }
        };

        if (user) {
            fetchOrders();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="loading-text">Loading your orders...</p>
            </div>
        );
    }

    return (
        <>
            <Row className="align-items-center mb-4">
                <Col>
                    <h1>My Orders</h1>
                </Col>
            </Row>

            {orders.length === 0 ? (
                <Card className="empty-state">
                    <Card.Body>
                        <i className="fas fa-shopping-bag"></i>
                        <h3>No Orders Yet</h3>
                        <p>You haven't placed any orders yet.</p>
                        <Link to="/">
                            <Button variant="primary">Start Shopping</Button>
                        </Link>
                    </Card.Body>
                </Card>
            ) : (
                <Card className="admin-table">
                    <Table striped hover responsive className="table-sm">
                        <thead>
                            <tr>
                                <th>ORDER ID</th>
                                <th>DATE</th>
                                <th>TOTAL</th>
                                <th>PAID</th>
                                <th>DELIVERED</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id}>
                                    <td>{order._id}</td>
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
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card>
            )}
        </>
    );
};

export default MyOrdersPage;
