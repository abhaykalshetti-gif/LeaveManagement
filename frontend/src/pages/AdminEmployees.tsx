import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { User, Leave } from '../types';
import './AdminEmployees.css';

interface EmployeeWithLeaves extends User {
  leaves?: Leave[];
  leaveCount?: number;
}

const AdminEmployees: React.FC = () => {
  const [employees, setEmployees] = useState<EmployeeWithLeaves[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeWithLeaves | null>(null);
  const [employeeLeaves, setEmployeeLeaves] = useState<Leave[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [leavesLoading, setLeavesLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/employees');
      // Sort employees alphabetically by name
      const sortedEmployees = response.data.employees.sort((a: User, b: User) =>
        a.name.localeCompare(b.name)
      );
      setEmployees(sortedEmployees);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeLeaves = async (userId: number) => {
    try {
      setLeavesLoading(true);
      const response = await api.get(`/admin/employees/${userId}`);
      const sortedLeaves = response.data.leaves.sort((a: Leave, b: Leave) =>
        new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
      );
      setEmployeeLeaves(sortedLeaves);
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
    <div className="admin-employees-page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title gradient-text">Employees</h1>
            <p className="page-subtitle">
              View all employees and their leave schedules
            </p>
          </div>
          <div className="employee-count">
            <span className="count-number">{employees.length}</span>
            <span className="count-label">Total Employees</span>
          </div>
        </div>

        <div className="employee-management-section">
          <div className="employees-panel card">
            <div className="panel-header">
              <h2 className="panel-title">All Employees (A-Z)</h2>
              <div className="search-box">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search by name or email..."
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
                filteredEmployees.map((employee, index) => (
                  <div
                    key={employee.user_id}
                    className={`employee-item ${selectedEmployee?.user_id === employee.user_id ? 'active' : ''
                      } fade-in`}
                    style={{ animationDelay: `${index * 0.05}s` }}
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
                <div className="employee-header-info">
                  <div className="employee-header-avatar">
                    {selectedEmployee.profile_picture ? (
                      <img
                        src={selectedEmployee.profile_picture}
                        alt={selectedEmployee.name}
                      />
                    ) : (
                      <div className="avatar-placeholder-large">
                        {selectedEmployee.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <h2 className="panel-title">{selectedEmployee.name}</h2>
                    <p className="panel-subtitle">{selectedEmployee.email}</p>
                  </div>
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
                  <>
                    <div className="leaves-summary">
                      <div className="summary-item">
                        <span className="summary-number">{employeeLeaves.length}</span>
                        <span className="summary-label">Total Leaves</span>
                      </div>
                      <div className="summary-item">
                        <span className="summary-number">
                          {employeeLeaves.filter((l) => l.leave_type === 'casual').length}
                        </span>
                        <span className="summary-label">Casual</span>
                      </div>
                      <div className="summary-item">
                        <span className="summary-number">
                          {employeeLeaves.filter((l) => l.leave_type === 'privilege').length}
                        </span>
                        <span className="summary-label">Privilege</span>
                      </div>
                    </div>

                    <div className="leaves-list">
                      {employeeLeaves.map((leave, index) => (
                        <div
                          key={leave.leave_id}
                          className="leave-card fade-in"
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
                              <span className="date-value">
                                {formatDate(leave.start_date)}
                              </span>
                            </div>
                            <div className="date-separator">→</div>
                            <div className="date-item">
                              <span className="date-label">To</span>
                              <span className="date-value">
                                {formatDate(leave.end_date)}
                              </span>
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
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEmployees;
