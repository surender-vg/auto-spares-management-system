import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert } from 'react-bootstrap';
import { FaReply, FaCheckCircle, FaEnvelope } from 'react-icons/fa';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ContactMessagesPage = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [showReplyModal, setShowReplyModal] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [replying, setReplying] = useState(false);

    useEffect(() => {
        if (user?.token) {
            fetchMessages();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const token = user?.token;
            const response = await axios.get('/api/contact', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(response.data);
        } catch (error) {
            toast.error('Failed to fetch messages');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (messageId) => {
        try {
            const token = user?.token;
            await axios.put(`/api/contact/${messageId}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchMessages();
            toast.success('Message marked as read');
        } catch (error) {
            toast.error('Failed to mark as read');
            console.error(error);
        }
    };

    const handleOpenReplyModal = (message) => {
        setSelectedMessage(message);
        setReplyText(message.reply || '');
        setShowReplyModal(true);
    };

    const handleSendReply = async () => {
        if (!replyText.trim()) {
            toast.error('Please enter a reply');
            return;
        }

        try {
            setReplying(true);
            const token = user?.token;
            await axios.put(`/api/contact/${selectedMessage._id}/reply`, 
                { reply: replyText },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Reply sent successfully');
            setShowReplyModal(false);
            setReplyText('');
            setSelectedMessage(null);
            fetchMessages();
        } catch (error) {
            toast.error('Failed to send reply');
            console.error(error);
        } finally {
            setReplying(false);
        }
    };

    if (!user?.token && !loading) {
        return (
            <Container className="py-5 text-center">
                <p>Please log in as admin to view messages.</p>
            </Container>
        );
    }

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <p>Loading messages...</p>
            </Container>
        );
    }

    return (
        <Container className="py-4">
            {/* Page Header */}
            <div className="page-header mb-5">
                <h1>Contact Messages</h1>
                <p className="text-muted">Manage and reply to customer messages</p>
            </div>

            {/* Stats */}
            <Row className="mb-4">
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h3>{messages.length}</h3>
                            <p className="text-muted mb-0">Total Messages</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h3>{messages.filter(m => !m.isRead).length}</h3>
                            <p className="text-muted mb-0">Unread Messages</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="text-center">
                        <Card.Body>
                            <h3>{messages.filter(m => m.isReplied).length}</h3>
                            <p className="text-muted mb-0">Replied</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Messages List */}
            <Row>
                <Col>
                    {messages.length === 0 ? (
                        <Card>
                            <Card.Body className="text-center py-5">
                                <p className="text-muted">No messages yet</p>
                            </Card.Body>
                        </Card>
                    ) : (
                        messages.map((message) => (
                            <Card key={message._id} className="mb-3" style={{ 
                                borderLeft: `4px solid ${message.isRead ? '#d1d5db' : '#ff6b35'}`
                            }}>
                                <Card.Body>
                                    <Row>
                                        <Col md={8}>
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <div>
                                                    <h5 className="mb-1">{message.subject || 'No Subject'}</h5>
                                                    <p className="text-muted small mb-1">
                                                        From: <strong>{message.name}</strong> ({message.email})
                                                    </p>
                                                    {message.phone && (
                                                        <p className="text-muted small mb-1">
                                                            Phone: <strong>{message.phone}</strong>
                                                        </p>
                                                    )}
                                                    <p className="text-muted small">
                                                        {new Date(message.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                                <div>
                                                    {!message.isRead && (
                                                        <span className="badge bg-danger">New</span>
                                                    )}
                                                    {message.isReplied && (
                                                        <span className="badge bg-success ms-2">
                                                            <FaCheckCircle style={{ marginRight: '0.3rem' }} />
                                                            Replied
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Message Content */}
                                            <Card className="bg-light mb-3">
                                                <Card.Body>
                                                    <h6 className="text-muted mb-2">Customer Message:</h6>
                                                    <p className="mb-0">{message.message}</p>
                                                </Card.Body>
                                            </Card>

                                            {/* Reply if exists */}
                                            {message.isReplied && (
                                                <Card className="bg-success bg-opacity-10 border-success">
                                                    <Card.Body>
                                                        <h6 className="text-success mb-2">
                                                            <FaReply style={{ marginRight: '0.5rem' }} />
                                                            Your Reply:
                                                        </h6>
                                                        <p className="mb-0">{message.reply}</p>
                                                        <small className="text-muted d-block mt-2">
                                                            Sent on {new Date(message.repliedAt).toLocaleString()}
                                                        </small>
                                                    </Card.Body>
                                                </Card>
                                            )}
                                        </Col>

                                        <Col md={4}>
                                            <div className="d-grid gap-2">
                                                {!message.isRead && (
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        onClick={() => handleMarkAsRead(message._id)}
                                                    >
                                                        Mark as Read
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="primary"
                                                    size="sm"
                                                    onClick={() => handleOpenReplyModal(message)}
                                                    style={{ backgroundColor: '#ff6b35', border: 'none' }}
                                                >
                                                    <FaReply style={{ marginRight: '0.3rem' }} />
                                                    {message.isReplied ? 'Edit Reply' : 'Reply'}
                                                </Button>
                                            </div>
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>
                        ))
                    )}
                </Col>
            </Row>

            {/* Reply Modal */}
            <Modal show={showReplyModal} onHide={() => setShowReplyModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Reply to Message</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedMessage && (
                        <>
                            <Alert variant="info">
                                <strong>From:</strong> {selectedMessage.name} ({selectedMessage.email})
                                <br />
                                <strong>Subject:</strong> {selectedMessage.subject || 'No Subject'}
                                <br />
                                <strong>Message:</strong>
                                <p className="mt-2 mb-0">{selectedMessage.message}</p>
                            </Alert>

                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold">Your Reply</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={6}
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Type your reply here..."
                                />
                                <small className="text-muted">
                                    This message will be sent to {selectedMessage.email}
                                </small>
                            </Form.Group>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowReplyModal(false)}>
                        Cancel
                    </Button>
                    <Button
                        style={{ backgroundColor: '#ff6b35', border: 'none' }}
                        onClick={handleSendReply}
                        disabled={replying}
                    >
                        {replying ? 'Sending...' : 'Send Reply'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default ContactMessagesPage;
