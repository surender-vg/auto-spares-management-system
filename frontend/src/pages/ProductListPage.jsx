import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Table, Button, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import DashboardSidebar from '../components/DashboardSidebar';

const ProductListPage = () => {
    const [products, setProducts] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role === 'customer') {
            navigate('/login');
        } else {
            fetchProducts();
        }
    }, [user, navigate]);

    const fetchProducts = async () => {
        const { data } = await axios.get('/api/products');
        setProducts(data);
    };

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                };
                await axios.delete(`/api/products/${id}`, config);
                toast.success('Product deleted');
                fetchProducts();
            } catch (error) {
                toast.error(error.message);
            }
        }
    };

    const createProductHandler = () => {
        navigate('/admin/product/new');
    };

    return (
        <div className="dashboard-container">
            <DashboardSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} user={user} />
            <main className="dashboard-main">
                <Row className='align-items-center mb-4'>
                    <Col>
                        <h1>Products</h1>
                    </Col>
                    <Col className='text-right'>
                        <Button className='my-3' onClick={createProductHandler}>
                            <i className='fas fa-plus'></i> Create Product
                        </Button>
                    </Col>
                </Row>
                {products.length === 0 ? <h3>No products found</h3> : (
                    <Table striped bordered hover responsive className='table-sm admin-table'>
                        <thead>
                            <tr>
                                <th>NAME</th>
                                <th>PRICE</th>
                                <th>CATEGORY</th>
                                <th>BRAND</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product._id}>
                                    <td>{product.name}</td>
                                    <td>₹{product.price}</td>
                                    <td>{product.category}</td>
                                    <td>{product.brand}</td>
                                    <td>
                                        <div className='table-actions'>
                                            <Link to={`/admin/product/${product._id}/edit`}>
                                                <Button variant='light' className='btn-sm btn-table-action'>
                                                    <i className='fas fa-edit'></i>
                                                    <span className='d-none d-sm-inline'>Edit</span>
                                                </Button>
                                            </Link>
                                            <Button
                                                variant='danger'
                                                className='btn-sm btn-table-action btn-delete'
                                                onClick={() => deleteHandler(product._id)}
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

export default ProductListPage;
