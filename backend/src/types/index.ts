export interface User {
    user_id: number;
    email: string;
    name: string;
    role: 'employee' | 'admin';
    google_id?: string;
    profile_picture?: string;
    created_at: Date;
    updated_at: Date;
}

export interface Leave {
    leave_id: number;
    user_id: number;
    leave_type: 'casual' | 'privilege';
    start_date: string;
    end_date: string;
    status: 'planned' | 'cancelled';
    reason?: string;
    created_at: Date;
    updated_at: Date;
}

export interface CreateLeaveDTO {
    leave_type: 'casual' | 'privilege';
    start_date: string;
    end_date: string;
    reason?: string;
}

export interface UpdateLeaveDTO {
    leave_type?: 'casual' | 'privilege';
    start_date?: string;
    end_date?: string;
    reason?: string;
    status?: 'planned' | 'cancelled';
}

export interface GoogleAuthPayload {
    email: string;
    name: string;
    picture?: string;
    sub: string; // Google ID
}

export interface AuthResponse {
    token: string;
    user: {
        user_id: number;
        email: string;
        name: string;
        role: string;
        profile_picture?: string;
    };
}

export interface JWTPayload {
    userId: number;
    email: string;
    role: string;
}
