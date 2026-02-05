import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Row, Col, ListGroup, Image, Card, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const OrderPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };

                const { data } = await axios.get(`/api/orders/${id}`, config);
                setOrder(data);
                setLoading(false);
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error fetching order');
                setLoading(false);
            }
        };

        if (user) {
            fetchOrder();
        }
    }, [id, user]);

    const deliverHandler = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.put(`/api/orders/${id}/deliver`, {}, config);
            setOrder(data);
            toast.success('Order marked as delivered');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating order');
        }
    };

    const payHandler = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.put(`/api/orders/${id}/pay`, {}, config);
            setOrder(data);
            toast.success('Order marked as paid');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating order');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="loading-text">Loading order details...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="empty-state">
                <h3>Order Not Found</h3>
                <Link to="/myorders">
                    <Button variant="primary">View My Orders</Button>
                </Link>
            </div>
        );
    }

    return (
        <>
            <Link className="btn btn-light my-3" to="/myorders">
                Go Back
            </Link>
            
            <h1>Order {order._id}</h1>
            
            <Row>
                <Col md={8}>
                    <ListGroup variant="flush">
                        {/* Shipping Information */}
                        <ListGroup.Item>
                            <h2>Shipping</h2>
                            <p>
                                <strong>Name: </strong> {order.user?.name}
                            </p>
                            <p>
                                <strong>Email: </strong>{' '}
                                <a href={`mailto:${order.user?.email}`}>{order.user?.email}</a>
                            </p>
                            <p>
                                <strong>Address: </strong>
                                {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
                                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                            </p>
                            {order.isDelivered ? (
                                <div className="alert alert-success">
                                    Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                                </div>
                            ) : (
                                <div className="alert alert-warning">Not Delivered</div>
                            )}
                        </ListGroup.Item>

                        {/* Payment Information */}
                        <ListGroup.Item>
                            <h2>Payment Method</h2>
                            <p>
                                <strong>Method: </strong>
                                {order.paymentMethod}
                            </p>
                            {order.isPaid ? (
                                <div className="alert alert-success">
                                    Paid on {new Date(order.paidAt).toLocaleDateString()}
                                </div>
                            ) : (
                                <div className="alert alert-warning">Not Paid</div>
                            )}
                        </ListGroup.Item>

                        {/* Order Items */}
                        <ListGroup.Item>
                            <h2>Order Items</h2>
                            {order.orderItems.length === 0 ? (
                                <div className="alert alert-info">Order is empty</div>
                            ) : (
                                <ListGroup variant="flush">
                                    {order.orderItems.map((item, index) => (
                                        <ListGroup.Item key={index}>
                                            <Row>
                                                <Col md={2}>
                                                    <Image src={item.image} alt={item.name} fluid rounded />
                                                </Col>
                                                <Col>
                                                    <Link to={`/product/${item.product}`}>
                                                        {item.name}
                                                    </Link>
                                                </Col>
                                                <Col md={4}>
                                                    {item.qty} x ₹{item.price} = ₹{(item.qty * item.price).toFixed(2)}
                                                </Col>
                                            </Row>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
                        </ListGroup.Item>
                    </ListGroup>
                </Col>

                {/* Order Summary */}
                <Col md={4}>
                    <Card>
                        <ListGroup variant="flush">
                            <ListGroup.Item>
                                <h2>Order Summary</h2>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Items</Col>
                                    <Col>
                                        ₹{order.orderItems
                                            .reduce((acc, item) => acc + item.qty * item.price, 0)
                                            .toFixed(2)}
                                    </Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Shipping</Col>
                                    <Col>₹{order.shippingPrice.toFixed(2)}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col>Tax</Col>
                                    <Col>₹{order.taxPrice.toFixed(2)}</Col>
                                </Row>
                            </ListGroup.Item>
                            <ListGroup.Item>
                                <Row>
                                    <Col><strong>Total</strong></Col>
                                    <Col className="price">
                                        <strong>₹{order.totalPrice.toFixed(2)}</strong>
                                    </Col>
                                </Row>
                            </ListGroup.Item>

                            {/* Status Badge */}
                            <ListGroup.Item>
                                <Row>
                                    <Col>Status</Col>
                                    <Col>
                                        <span className={`badge badge-${
                                            order.status === 'Delivered' ? 'success' :
                                            order.status === 'Confirmed' ? 'info' :
                                            order.status === 'Cancelled' ? 'danger' : 'warning'
                                        }`}>
                                            {order.status}
                                        </span>
                                    </Col>
                                </Row>
                            </ListGroup.Item>

                            {/* Admin Actions */}
                            {user && (user.role === 'admin' || user.role === 'staff') && (
                                <>
                                    {!order.isPaid && (
                                        <ListGroup.Item>
                                            <Button
                                                type="button"
                                                className="btn-block"
                                                onClick={payHandler}
                                            >
                                                Mark As Paid
                                            </Button>
                                        </ListGroup.Item>
                                    )}
                                    {order.isPaid && !order.isDelivered && (
                                        <ListGroup.Item>
                                            <Button
                                                type="button"
                                                className="btn-block"
                                                onClick={deliverHandler}
                                            >
                                                Mark As Delivered
                                            </Button>
                                        </ListGroup.Item>
                                    )}
                                </>
                            )}
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default OrderPage;
