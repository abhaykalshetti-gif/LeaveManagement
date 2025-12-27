import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Leave } from '../types';
import './EmployeeDashboard.css';

const EmployeeDashboard: React.FC = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalLeaves: 0,
        upcomingLeaves: 0,
        casualLeaves: 0,
        privilegeLeaves: 0,
    });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const response = await api.get('/leaves');
            const leavesData = response.data.leaves.sort((a: Leave, b: Leave) =>
                new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
            );
            setLeaves(leavesData);

            // Calculate stats
            const today = new Date();
            const upcoming = leavesData.filter((leave: Leave) =>
                new Date(leave.start_date) > today
            );
            const casual = leavesData.filter((leave: Leave) =>
                leave.leave_type === 'casual'
            );
            const privilege = leavesData.filter((leave: Leave) =>
                leave.leave_type === 'privilege'
            );

            setStats({
                totalLeaves: leavesData.length,
                upcomingLeaves: upcoming.length,
                casualLeaves: casual.length,
                privilegeLeaves: privilege.length,
            });
        } catch (error) {
            console.error('Error fetching leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const calculateDuration = (startDate: string, endDate: string) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1 className="page-title">
                            Welcome back, <span className="gradient-text">{user?.name}</span>! 👋
                        </h1>
                        <p className="page-subtitle">
                            Manage your leaves and plan your time off
                        </p>
                    </div>
                    <Link to="/my-leaves" className="btn btn-primary">
                        ➕ Add New Leave
                    </Link>
                </div>

                <div className="stats-grid">
                    <div className="stat-card card fade-in">
                        <div className="stat-icon stat-icon-primary">📊</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.totalLeaves}</h3>
                            <p className="stat-label">Total Leaves</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon stat-icon-success">📅</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.upcomingLeaves}</h3>
                            <p className="stat-label">Upcoming Leaves</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon stat-icon-accent">🌴</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.casualLeaves}</h3>
                            <p className="stat-label">Casual Leaves</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon stat-icon-warning">✨</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.privilegeLeaves}</h3>
                            <p className="stat-label">Privilege Leaves</p>
                        </div>
                    </div>
                </div>

                <div className="recent-leaves-section">
                    <div className="section-header">
                        <h2 className="section-title">Recent Leaves</h2>
                        <Link to="/my-leaves" className="view-all-link">
                            View All →
                        </Link>
                    </div>

                    {leaves.length === 0 ? (
                        <div className="empty-state card">
                            <div className="empty-icon">📭</div>
                            <h3 className="empty-title">No leaves planned yet</h3>
                            <p className="empty-description">
                                Start planning your time off by adding your first leave
                            </p>
                            <Link to="/my-leaves" className="btn btn-primary">
                                Add Your First Leave
                            </Link>
                        </div>
                    ) : (
                        <div className="leaves-grid">
                            {leaves.slice(0, 6).map((leave, index) => (
                                <div
                                    key={leave.leave_id}
                                    className="leave-card card fade-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <div className="leave-card-header">
                                        <span className={`badge badge-${leave.leave_type}`}>
                                            {leave.leave_type}
                                        </span>
                                        <span className="leave-duration">
                                            {calculateDuration(leave.start_date, leave.end_date)} days
                                        </span>
                                    </div>

                                    <div className="leave-dates">
                                        <div className="date-item">
                                            <span className="date-label">From</span>
                                            <span className="date-value">{formatDate(leave.start_date)}</span>
                                        </div>
                                        <div className="date-separator">→</div>
                                        <div className="date-item">
                                            <span className="date-label">To</span>
                                            <span className="date-value">{formatDate(leave.end_date)}</span>
                                        </div>
                                    </div>

                                    {leave.reason && (
                                        <div className="leave-reason">
                                            <p>{leave.reason}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
