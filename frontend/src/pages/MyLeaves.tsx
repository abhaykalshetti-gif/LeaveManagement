import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Leave, CreateLeaveData } from '../types';
import './MyLeaves.css';

const MyLeaves: React.FC = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [editingLeaveId, setEditingLeaveId] = useState<number | null>(null);

    // Form state
    const [formData, setFormData] = useState<CreateLeaveData>({
        leave_type: 'casual',
        start_date: '',
        end_date: '',
        reason: '',
    });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            const response = await api.get('/leaves');
            const sortedLeaves = response.data.leaves.sort((a: Leave, b: Leave) =>
                new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
            );
            setLeaves(sortedLeaves);
        } catch (error: any) {
            setError('Failed to fetch leaves');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const resetForm = () => {
        setFormData({
            leave_type: 'casual',
            start_date: '',
            end_date: '',
            reason: '',
        });
        setIsEditing(false);
        setEditingLeaveId(null);
        setShowAddModal(false);
    };

    const handleEditClick = (leave: Leave) => {
        setFormData({
            leave_type: leave.leave_type,
            start_date: leave.start_date.split('T')[0], // Extract YYYY-MM-DD
            end_date: leave.end_date.split('T')[0],     // Extract YYYY-MM-DD
            reason: leave.reason || '',
        });
        setIsEditing(true);
        setEditingLeaveId(leave.leave_id);
        setShowAddModal(true);
        setSelectedLeave(null); // Close details panel
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Check for overlaps
        const start = new Date(formData.start_date);
        const end = new Date(formData.end_date);

        // Reset time to midnight for accurate date comparison
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);

        const hasOverlap = leaves.some(leave => {
            // Skip the current leave if we are editing
            if (isEditing && leave.leave_id === editingLeaveId) {
                return false;
            }

            const leaveStart = new Date(leave.start_date);
            const leaveEnd = new Date(leave.end_date);

            leaveStart.setHours(0, 0, 0, 0);
            leaveEnd.setHours(0, 0, 0, 0);

            // Check if ranges overlap
            return (start <= leaveEnd && end >= leaveStart);
        });

        if (hasOverlap) {
            setError('A leave already exists for these dates!');
            return;
        }

        try {
            if (isEditing && editingLeaveId) {
                await api.put(`/leaves/${editingLeaveId}`, formData);
                setSuccess('Leave updated successfully!');
            } else {
                await api.post('/leaves', formData);
                setSuccess('Leave added successfully!');
            }

            resetForm();
            fetchLeaves();
        } catch (error: any) {
            setError(error.response?.data?.error || `Failed to ${isEditing ? 'update' : 'add'} leave`);
        }
    };

    const handleDelete = async (leaveId: number) => {
        if (!window.confirm('Are you sure you want to delete this leave?')) {
            return;
        }

        try {
            await api.delete(`/leaves/${leaveId}`);
            setSuccess('Leave deleted successfully!');
            setSelectedLeave(null);
            fetchLeaves();
        } catch (error: any) {
            setError(error.response?.data?.error || 'Failed to delete leave');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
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

    const getDateRange = (startDate: string, endDate: string) => {
        const dates = [];
        const start = new Date(startDate);
        const end = new Date(endDate);

        for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
            dates.push(new Date(date));
        }

        return dates;
    };

    const isFutureLeave = (startDate: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(startDate) > today;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="my-leaves-page">
            <div className="container">
                <div className="page-header">
                    <div>
                        <h1 className="page-title gradient-text">My Leaves</h1>
                        <p className="page-subtitle">Manage your leave requests and view your leave history</p>
                    </div>
                    <button onClick={() => {
                        resetForm();
                        setShowAddModal(true);
                    }} className="btn btn-primary">
                        ➕ Add New Leave
                    </button>
                </div>

                {error && (
                    <div className="alert alert-error fade-in">
                        {error}
                        <button onClick={() => setError('')} className="alert-close">✕</button>
                    </div>
                )}

                {success && (
                    <div className="alert alert-success fade-in">
                        {success}
                        <button onClick={() => setSuccess('')} className="alert-close">✕</button>
                    </div>
                )}

                <div className="leaves-content">
                    <div className="leaves-list-section">
                        <h2 className="section-title">Your Leave Calendar</h2>

                        {leaves.length === 0 ? (
                            <div className="empty-state card">
                                <div className="empty-icon">📭</div>
                                <h3 className="empty-title">No leaves planned</h3>
                                <p className="empty-description">
                                    Start planning your time off by adding your first leave
                                </p>
                                <button onClick={() => {
                                    resetForm();
                                    setShowAddModal(true);
                                }} className="btn btn-primary">
                                    Add Your First Leave
                                </button>
                            </div>
                        ) : (
                            <div className="leaves-timeline">
                                {leaves.map((leave) => {
                                    const dates = getDateRange(leave.start_date, leave.end_date);
                                    return (
                                        <div key={leave.leave_id} className="leave-timeline-item card fade-in">
                                            <div className="leave-timeline-header">
                                                <div className="leave-timeline-info">
                                                    <span className={`badge badge-${leave.leave_type}`}>
                                                        {leave.leave_type}
                                                    </span>
                                                    <span className="leave-duration">
                                                        {calculateDuration(leave.start_date, leave.end_date)} days
                                                    </span>
                                                </div>
                                                <div className="leave-timeline-period">
                                                    {formatDate(leave.start_date)} - {formatDate(leave.end_date)}
                                                </div>
                                            </div>

                                            <div className="leave-dates-grid">
                                                {dates.map((date, index) => (
                                                    <button
                                                        key={index}
                                                        className="date-pill"
                                                        onClick={() => setSelectedLeave(leave)}
                                                    >
                                                        <span className="date-day">
                                                            {date.toLocaleDateString('en-US', { weekday: 'short' })}
                                                        </span>
                                                        <span className="date-number">
                                                            {date.getDate()}
                                                        </span>
                                                        <span className="date-month">
                                                            {date.toLocaleDateString('en-US', { month: 'short' })}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>

                                            {leave.reason && (
                                                <div className="leave-reason-preview">
                                                    <strong>Reason:</strong> {leave.reason}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {selectedLeave && (
                        <div className="leave-details-panel card">
                            <div className="panel-header">
                                <h3 className="panel-title">Leave Details</h3>
                                <button onClick={() => setSelectedLeave(null)} className="btn-close">
                                    ✕
                                </button>
                            </div>

                            <div className="panel-content">
                                <div className="detail-row">
                                    <span className="detail-label">Leave Type</span>
                                    <span className={`badge badge-${selectedLeave.leave_type}`}>
                                        {selectedLeave.leave_type}
                                    </span>
                                </div>

                                <div className="detail-row">
                                    <span className="detail-label">Start Date</span>
                                    <span className="detail-value">{formatDate(selectedLeave.start_date)}</span>
                                </div>

                                <div className="detail-row">
                                    <span className="detail-label">End Date</span>
                                    <span className="detail-value">{formatDate(selectedLeave.end_date)}</span>
                                </div>

                                <div className="detail-row">
                                    <span className="detail-label">Duration</span>
                                    <span className="detail-value">
                                        {calculateDuration(selectedLeave.start_date, selectedLeave.end_date)} days
                                    </span>
                                </div>

                                <div className="detail-row">
                                    <span className="detail-label">Status</span>
                                    <span className={`badge badge-${selectedLeave.status}`}>
                                        {selectedLeave.status}
                                    </span>
                                </div>

                                {selectedLeave.reason && (
                                    <div className="detail-row detail-row-full">
                                        <span className="detail-label">Reason</span>
                                        <p className="detail-value">{selectedLeave.reason}</p>
                                    </div>
                                )}

                                <div className="detail-row">
                                    <span className="detail-label">Created</span>
                                    <span className="detail-value">
                                        {new Date(selectedLeave.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </span>
                                </div>

                                <div className="panel-actions">
                                    {isFutureLeave(selectedLeave.start_date) && (
                                        <button
                                            onClick={() => handleEditClick(selectedLeave)}
                                            className="btn btn-secondary"
                                            style={{ marginRight: '10px' }}
                                        >
                                            ✏️ Edit Leave
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(selectedLeave.leave_id)}
                                        className="btn btn-danger"
                                    >
                                        🗑️ Delete Leave
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Add/Edit Leave Modal */}
                {showAddModal && (
                    <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                        <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2 className="modal-title gradient-text">
                                    {isEditing ? 'Edit Leave' : 'Add New Leave'}
                                </h2>
                                <button onClick={() => setShowAddModal(false)} className="btn-close">
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-group">
                                    <label htmlFor="leave_type" className="form-label">
                                        Leave Type *
                                    </label>
                                    <select
                                        id="leave_type"
                                        name="leave_type"
                                        className="form-select"
                                        value={formData.leave_type}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="casual">Casual Leave</option>
                                        <option value="privilege">Privilege Leave</option>
                                    </select>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="start_date" className="form-label">
                                            Start Date *
                                        </label>
                                        <input
                                            type="date"
                                            id="start_date"
                                            name="start_date"
                                            className="form-input"
                                            value={formData.start_date}
                                            onChange={handleInputChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="end_date" className="form-label">
                                            End Date *
                                        </label>
                                        <input
                                            type="date"
                                            id="end_date"
                                            name="end_date"
                                            className="form-input"
                                            value={formData.end_date}
                                            onChange={handleInputChange}
                                            min={formData.start_date || new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="reason" className="form-label">
                                        Reason (Optional)
                                    </label>
                                    <textarea
                                        id="reason"
                                        name="reason"
                                        className="form-textarea"
                                        value={formData.reason}
                                        onChange={handleInputChange}
                                        placeholder="Enter reason for leave..."
                                        rows={4}
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="btn btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {isEditing ? '✅ Update Leave' : '✅ Add Leave'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyLeaves;
