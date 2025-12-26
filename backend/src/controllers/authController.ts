import { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { GoogleAuthPayload, AuthResponse, User } from '../types';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google OAuth Login for Employees
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
    try {
        const { token } = req.body;

        if (!token) {
            res.status(400).json({ error: 'Google token is required' });
            return;
        }

        // Verify Google token
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email) {
            res.status(400).json({ error: 'Invalid Google token' });
            return;
        }

        const { email, name, picture, sub: googleId } = payload;

        // Check if user exists
        let userResult = await pool.query<User>(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        let user: User;

        if (userResult.rows.length === 0) {
            // Create new user
            const insertResult = await pool.query<User>(
                `INSERT INTO users (email, name, role, google_id, profile_picture) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
                [email, name || email, 'employee', googleId, picture]
            );
            user = insertResult.rows[0];
        } else {
            user = userResult.rows[0];

            // Update google_id and profile_picture if changed
            await pool.query(
                `UPDATE users 
         SET google_id = $1, profile_picture = $2, name = $3
         WHERE user_id = $4`,
                [googleId, picture, name || user.name, user.user_id]
            );
        }

        // Generate JWT token
        const jwtToken = jwt.sign(
            { userId: user.user_id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const response: AuthResponse = {
            token: jwtToken,
            user: {
                user_id: user.user_id,
                email: user.email,
                name: user.name,
                role: user.role,
                profile_picture: user.profile_picture,
            },
        };

        res.json(response);
    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
};

// Admin Login with Custom Credentials
export const adminLogin = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            res.status(400).json({ error: 'Username and password are required' });
            return;
        }

        // Verify admin credentials from environment variables
        const adminUsername = process.env.ADMIN_USERNAME || 'admin';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@company.com';

        if (username !== adminUsername || password !== adminPassword) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Check if admin user exists in database
        let userResult = await pool.query<User>(
            'SELECT * FROM users WHERE email = $1 AND role = $2',
            [adminEmail, 'admin']
        );

        let user: User;

        if (userResult.rows.length === 0) {
            // Create admin user if doesn't exist
            const insertResult = await pool.query<User>(
                `INSERT INTO users (email, name, role) 
         VALUES ($1, $2, $3) 
         RETURNING *`,
                [adminEmail, 'System Admin', 'admin']
            );
            user = insertResult.rows[0];
        } else {
            user = userResult.rows[0];
        }

        // Generate JWT token
        const jwtToken = jwt.sign(
            { userId: user.user_id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const response: AuthResponse = {
            token: jwtToken,
            user: {
                user_id: user.user_id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };

        res.json(response);
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
};

// Verify Token (for frontend to check if token is still valid)
export const verifyToken = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const userResult = await pool.query<User>(
            'SELECT user_id, email, name, role, profile_picture FROM users WHERE user_id = $1',
            [req.user.userId]
        );

        if (userResult.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({ user: userResult.rows[0] });
    } catch (error) {
        console.error('Token verification error:', error);
        res.status(500).json({ error: 'Verification failed' });
    }
};
