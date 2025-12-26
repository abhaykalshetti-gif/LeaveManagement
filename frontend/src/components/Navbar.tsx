import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar: React.FC = () => {
    const { user, logout, isAdmin, isEmployee } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="logo-icon">📅</div>
                    <span className="gradient-text">Leave Management</span>
                </Link>

                {user && (
                    <div className="navbar-menu">
                        <div className="navbar-links">
                            {isEmployee && (
                                <>
                                    <Link to="/dashboard" className="nav-link">
                                        Dashboard
                                    </Link>
                                    <Link to="/my-leaves" className="nav-link">
                                        My Leaves
                                    </Link>
                                </>
                            )}
                            {isAdmin && (
                                <>
                                    <Link to="/admin/dashboard" className="nav-link">
                                        Dashboard
                                    </Link>
                                    <Link to="/admin/employees" className="nav-link">
                                        Employees
                                    </Link>
                                    <Link to="/admin/leaves" className="nav-link">
                                        All Leaves
                                    </Link>
                                    <Link to="/admin/availability" className="nav-link">
                                        Availability
                                    </Link>
                                </>
                            )}
                        </div>

                        <div className="navbar-user">
                            {user.profile_picture && (
                                <img
                                    src={user.profile_picture}
                                    alt={user.name}
                                    className="user-avatar"
                                />
                            )}
                            {!user.profile_picture && (
                                <div className="user-avatar-placeholder">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="user-info">
                                <span className="user-name">{user.name}</span>
                                <span className="user-role">{user.role}</span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
