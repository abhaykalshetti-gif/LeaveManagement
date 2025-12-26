export interface User {
    user_id: number;
    email: string;
    name: string;
    role: 'employee' | 'admin';
    profile_picture?: string;
}

export interface Leave {
    leave_id: number;
    user_id: number;
    leave_type: 'casual' | 'privilege';
    start_date: string;
    end_date: string;
    status: 'planned' | 'cancelled';
    reason?: string;
    created_at: string;
    updated_at: string;
    user_name?: string;
    user_email?: string;
}

export interface CreateLeaveData {
    leave_type: 'casual' | 'privilege';
    start_date: string;
    end_date: string;
    reason?: string;
}

export interface UpdateLeaveData {
    leave_type?: 'casual' | 'privilege';
    start_date?: string;
    end_date?: string;
    reason?: string;
    status?: 'planned' | 'cancelled';
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface DashboardStats {
    totalEmployees: number;
    activeLeaves: number;
    employeesOnLeave: number;
    upcomingLeaves: number;
}

export interface EmployeeAvailability {
    user_id: number;
    email: string;
    name: string;
    profile_picture?: string;
    leaves: Leave[];
    isAvailable: boolean;
}
