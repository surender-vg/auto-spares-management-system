import React from 'react';
import { Nav } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaChartBar, FaBox, FaListAlt, FaUsers, FaCog, FaTimes, FaBars, FaRupeeSign, FaShoppingCart, FaUsers as FaUsersIcon, FaCheckCircle, FaEnvelope } from 'react-icons/fa';

const DashboardSidebar = ({ sidebarOpen, setSidebarOpen, user }) => {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-header">
                <h5 className="sidebar-logo">Admin Panel</h5>
                <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                    {sidebarOpen ? <FaTimes /> : <FaBars />}
                </button>
            </div>

            <Nav className="sidebar-nav flex-column">
                <Nav.Link 
                    as="div" 
                    className={`sidebar-nav-item ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}
                    onClick={() => navigate('/admin/dashboard')}
                >
                    <FaChartBar className="nav-icon" />
                    <span className="nav-text">Dashboard</span>
                </Nav.Link>

                <Nav.Link 
                    as="div" 
                    className={`sidebar-nav-item ${location.pathname === '/admin/productlist' ? 'active' : ''}`}
                    onClick={() => navigate('/admin/productlist')}
                >
                    <FaBox className="nav-icon" />
                    <span className="nav-text">Products</span>
                </Nav.Link>

                <Nav.Link 
                    as="div" 
                    className={`sidebar-nav-item ${location.pathname === '/admin/orderlist' ? 'active' : ''}`}
                    onClick={() => navigate('/admin/orderlist')}
                >
                    <FaListAlt className="nav-icon" />
                    <span className="nav-text">Orders</span>
                </Nav.Link>

                {user?.role === 'admin' && (
                    <>
                        <Nav.Link 
                            as="div" 
                            className={`sidebar-nav-item ${location.pathname === '/admin/userlist' ? 'active' : ''}`}
                            onClick={() => navigate('/admin/userlist')}
                        >
                            <FaUsers className="nav-icon" />
                            <span className="nav-text">Users</span>
                        </Nav.Link>

                        <Nav.Link 
                            as="div" 
                            className={`sidebar-nav-item ${location.pathname === '/admin/messages' ? 'active' : ''}`}
                            onClick={() => navigate('/admin/messages')}
                        >
                            <FaEnvelope className="nav-icon" />
                            <span className="nav-text">Messages</span>
                        </Nav.Link>
                    </>
                )}

                <hr className="sidebar-divider" />

                <Nav.Link 
                    as="div" 
                    className={`sidebar-nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
                    onClick={() => navigate('/profile')}
                >
                    <FaCog className="nav-icon" />
                    <span className="nav-text">Settings</span>
                </Nav.Link>
            </Nav>

            <div className="sidebar-footer">
                <div className="user-card">
                    <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
                    <div className="user-info">
                        <p className="user-name">{user?.name}</p>
                        <p className="user-role">{user?.role}</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default DashboardSidebar;
