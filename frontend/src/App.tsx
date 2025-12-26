import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import MyLeaves from './pages/MyLeaves';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
    children,
    adminOnly = false
}) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

// Public Route Component (redirect if already logged in)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
    }

    return <>{children}</>;
};

// Home Page Component
const HomePage: React.FC = () => {
    const { isAuthenticated, isAdmin } = useAuth();

    if (isAuthenticated) {
        return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
    }

    return <Navigate to="/login" replace />;
};

// Placeholder components for additional admin routes
const AdminEmployees: React.FC = () => (
    <div className="container" style={{ padding: '2rem 0' }}>
        <h1 className="page-title gradient-text">Employees</h1>
        <p className="page-subtitle">Manage employee information</p>
        <div className="card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
                Employee management interface coming soon...
            </p>
        </div>
    </div>
);

const AdminLeaves: React.FC = () => (
    <div className="container" style={{ padding: '2rem 0' }}>
        <h1 className="page-title gradient-text">All Leaves</h1>
        <p className="page-subtitle">View and manage all employee leaves</p>
        <div className="card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
                Leave management interface coming soon...
            </p>
        </div>
    </div>
);

const AdminAvailability: React.FC = () => (
    <div className="container" style={{ padding: '2rem 0' }}>
        <h1 className="page-title gradient-text">Employee Availability</h1>
        <p className="page-subtitle">Track employee availability by month</p>
        <div className="card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
                Availability tracking interface coming soon...
            </p>
        </div>
    </div>
);

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="app">
                    <Navbar />
                    <Routes>
                        {/* Public Routes */}
                        <Route
                            path="/login"
                            element={
                                <PublicRoute>
                                    <Login />
                                </PublicRoute>
                            }
                        />

                        {/* Employee Routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <EmployeeDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/my-leaves"
                            element={
                                <ProtectedRoute>
                                    <MyLeaves />
                                </ProtectedRoute>
                            }
                        />

                        {/* Admin Routes */}
                        <Route
                            path="/admin/dashboard"
                            element={
                                <ProtectedRoute adminOnly>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/employees"
                            element={
                                <ProtectedRoute adminOnly>
                                    <AdminEmployees />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/leaves"
                            element={
                                <ProtectedRoute adminOnly>
                                    <AdminLeaves />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/availability"
                            element={
                                <ProtectedRoute adminOnly>
                                    <AdminAvailability />
                                </ProtectedRoute>
                            }
                        />

                        {/* Default Route */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
