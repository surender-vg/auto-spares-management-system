import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Table, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import DashboardSidebar from '../components/DashboardSidebar';

const UserListPage = () => {
    const [users, setUsers] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
        } else {
            fetchUsers();
        }
    }, [user, navigate]);

    const fetchUsers = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.get('/api/users', config);
            setUsers(data);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error fetching users');
        }
    };

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };
                await axios.delete(`/api/users/${id}`, config);
                toast.success('User deleted');
                fetchUsers();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Error deleting user');
            }
        }
    };

    return (
        <div className="dashboard-container">
            <DashboardSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} user={user} />
            <main className="dashboard-main">
                <Row className='align-items-center mb-4'>
                    <Col>
                        <h1>Users</h1>
                    </Col>
                </Row>
                {users.length === 0 ? (
                    <h3>No users found</h3>
                ) : (
                    <Table striped bordered hover responsive className='table-sm admin-table'>
                        <thead>
                            <tr>
                                <th>NAME</th>
                                <th>EMAIL</th>
                                <th>ROLE</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u._id}>
                                    <td>{u.name}</td>
                                    <td>
                                        <a href={`mailto:${u.email}`}>{u.email}</a>
                                    </td>
                                    <td>
                                        <span className={`badge ${
                                            u.role === 'admin' ? 'bg-danger' : 
                                            u.role === 'staff' ? 'bg-warning' : 
                                            'bg-secondary'
                                        }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td>
                                        <div className='table-actions'>
                                            <Link to={`/admin/user/${u._id}/edit`}>
                                                <Button variant='light' className='btn-sm btn-table-action'>
                                                    <i className='fas fa-edit'></i>
                                                    <span className='d-none d-sm-inline'>Edit</span>
                                                </Button>
                                            </Link>
                                            <Button
                                                variant='danger'
                                                className='btn-sm btn-table-action btn-delete'
                                                onClick={() => deleteHandler(u._id)}
                                                disabled={u._id === user._id}
                                            >
                                                <i className='fas fa-trash'></i>
                                                <span className='d-none d-sm-inline'>Delete</span>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </main>
        </div>
    );
};

export default UserListPage;
