import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Login.css';

const Login: React.FC = () => {
    const [isAdminLogin, setIsAdminLogin] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get('admin') === 'true') {
            setIsAdminLogin(true);
        }
    }, [location]);

    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            setLoading(true);
            setError('');

            const response = await api.post('/auth/google', {
                token: credentialResponse.credential,
            });

            login(response.data.token, response.data.user);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Google login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError('');

            const response = await api.post('/auth/admin', {
                username,
                password,
            });

            login(response.data.token, response.data.user);
            navigate('/admin/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Admin login failed');
        } finally {
            setLoading(false);
        }
    };

    const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

    return (
        <div className="login-page">
            <div className="login-background">
                <div className="gradient-orb orb-1"></div>
                <div className="gradient-orb orb-2"></div>
                <div className="gradient-orb orb-3"></div>
            </div>

            <div className="login-container">
                <div className="login-card card">
                    <div className="login-header">
                        <div className="login-icon">📅</div>
                        <h1 className="login-title gradient-text">
                            Leave Management System
                        </h1>
                        <p className="login-subtitle">
                            Plan your leaves and manage workforce availability
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    {!isAdminLogin ? (
                        <div className="login-content fade-in">
                            <p className="login-description">
                                Sign in with your Google account to access the employee portal
                            </p>

                            <div className="google-login-wrapper">
                                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => setError('Google login failed')}
                                        theme="filled_black"
                                        size="large"
                                        text="continue_with"
                                        shape="rectangular"
                                        width="100%"
                                    />
                                </GoogleOAuthProvider>
                            </div>

                            <div className="login-divider">
                                <span>Secure authentication via Google</span>
                            </div>

                            <div className="text-center mt-4">
                                <button
                                    className="text-link"
                                    onClick={() => setIsAdminLogin(true)}
                                >
                                    Login as Administrator
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="login-content fade-in">
                            <p className="login-description">
                                Enter your admin credentials to access the management portal
                            </p>

                            <form onSubmit={handleAdminLogin} className="admin-login-form">
                                <div className="form-group">
                                    <label htmlFor="username" className="form-label">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        className="form-input"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter admin username"
                                        required
                                        disabled={loading}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="password" className="form-label">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        id="password"
                                        className="form-input"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter admin password"
                                        required
                                        disabled={loading}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Signing in...' : 'Sign In as Admin'}
                                </button>

                                <div className="text-center mt-4">
                                    <button
                                        type="button"
                                        className="text-link"
                                        onClick={() => setIsAdminLogin(false)}
                                    >
                                        Back to Employee Login
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="login-footer">
                        <p className="footer-text">
                            Secure • Reliable • Easy to Use
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
