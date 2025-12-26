import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { User, Leave, DashboardStats } from '../types';
import './AdminDashboard.css';

interface EmployeeWithLeaves extends User {
    leaves?: Leave[];
    leaveCount?: number;
}

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats>({
        totalEmployees: 0,
        activeLeaves: 0,
        employeesOnLeave: 0,
        upcomingLeaves: 0,
    });
    const [employees, setEmployees] = useState<EmployeeWithLeaves[]>([]);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeWithLeaves | null>(null);
    const [employeeLeaves, setEmployeeLeaves] = useState<Leave[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [leavesLoading, setLeavesLoading] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, employeesRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/admin/employees'),
            ]);

            setStats(statsRes.data.stats);
            setEmployees(employeesRes.data.employees);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployeeLeaves = async (userId: number) => {
        try {
            setLeavesLoading(true);
            const response = await api.get(`/admin/employees/${userId}`);
            setEmployeeLeaves(response.data.leaves);
        } catch (error) {
            console.error('Error fetching employee leaves:', error);
        } finally {
            setLeavesLoading(false);
        }
    };

    const handleEmployeeClick = (employee: EmployeeWithLeaves) => {
        setSelectedEmployee(employee);
        fetchEmployeeLeaves(employee.user_id);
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

    const filteredEmployees = employees.filter((employee) =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="admin-dashboard-page">
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <h1 className="page-title gradient-text">Admin Dashboard</h1>
                        <p className="page-subtitle">Manage employees and track leave schedules</p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="stats-grid">
                    <div className="stat-card card fade-in">
                        <div className="stat-icon stat-icon-primary">👥</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.totalEmployees}</h3>
                            <p className="stat-label">Total Employees</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon stat-icon-success">📊</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.activeLeaves}</h3>
                            <p className="stat-label">Active Leaves</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon stat-icon-warning">🏖️</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.employeesOnLeave}</h3>
                            <p className="stat-label">On Leave Today</p>
                        </div>
                    </div>

                    <div className="stat-card card fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon stat-icon-accent">📅</div>
                        <div className="stat-content">
                            <h3 className="stat-value">{stats.upcomingLeaves}</h3>
                            <p className="stat-label">Upcoming (7 days)</p>
                        </div>
                    </div>
                </div>

                {/* Employee Management Section */}
                <div className="employee-management-section">
                    <div className="employees-panel card">
                        <div className="panel-header">
                            <h2 className="panel-title">All Employees</h2>
                            <div className="search-box">
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search employees..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <span className="search-icon">🔍</span>
                            </div>
                        </div>

                        <div className="employees-list">
                            {filteredEmployees.length === 0 ? (
                                <div className="empty-state">
                                    <p>No employees found</p>
                                </div>
                            ) : (
                                filteredEmployees.map((employee) => (
                                    <div
                                        key={employee.user_id}
                                        className={`employee-item ${selectedEmployee?.user_id === employee.user_id ? 'active' : ''
                                            }`}
                                        onClick={() => handleEmployeeClick(employee)}
                                    >
                                        <div className="employee-avatar">
                                            {employee.profile_picture ? (
                                                <img src={employee.profile_picture} alt={employee.name} />
                                            ) : (
                                                <div className="avatar-placeholder">
                                                    {employee.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="employee-info">
                                            <h4 className="employee-name">{employee.name}</h4>
                                            <p className="employee-email">{employee.email}</p>
                                        </div>
                                        <div className="employee-arrow">→</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Employee Leaves Panel */}
                    {selectedEmployee && (
                        <div className="employee-leaves-panel card fade-in">
                            <div className="panel-header">
                                <div>
                                    <h2 className="panel-title">{selectedEmployee.name}'s Leaves</h2>
                                    <p className="panel-subtitle">{selectedEmployee.email}</p>
                                </div>
                                <button onClick={() => setSelectedEmployee(null)} className="btn-close">
                                    ✕
                                </button>
                            </div>

                            <div className="panel-content">
                                {leavesLoading ? (
                                    <div className="loading-container">
                                        <div className="spinner"></div>
                                    </div>
                                ) : employeeLeaves.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">📭</div>
                                        <h3 className="empty-title">No leaves found</h3>
                                        <p className="empty-description">
                                            This employee hasn't planned any leaves yet
                                        </p>
                                    </div>
                                ) : (
                                    <div className="leaves-list">
                                        {employeeLeaves.map((leave) => (
                                            <div key={leave.leave_id} className="leave-card">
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
                                                        <strong>Reason:</strong> {leave.reason}
                                                    </div>
                                                )}

                                                <div className="leave-meta">
                                                    <span className={`badge badge-${leave.status}`}>
                                                        {leave.status}
                                                    </span>
                                                    <span className="leave-created">
                                                        Created: {formatDate(leave.created_at)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
