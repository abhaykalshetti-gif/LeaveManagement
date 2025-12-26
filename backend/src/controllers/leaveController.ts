import { Request, Response } from 'express';
import pool from '../config/database';
import { Leave, CreateLeaveDTO, UpdateLeaveDTO } from '../types';

// Get all leaves for the authenticated user
export const getUserLeaves = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const result = await pool.query<Leave>(
            `SELECT * FROM leaves 
       WHERE user_id = $1 AND status = 'planned'
       ORDER BY start_date DESC`,
            [req.user.userId]
        );

        res.json({ leaves: result.rows });
    } catch (error) {
        console.error('Get user leaves error:', error);
        res.status(500).json({ error: 'Failed to fetch leaves' });
    }
};

// Create a new leave
export const createLeave = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const { leave_type, start_date, end_date, reason }: CreateLeaveDTO = req.body;

        // Validation
        if (!leave_type || !start_date || !end_date) {
            res.status(400).json({ error: 'Leave type, start date, and end date are required' });
            return;
        }

        if (!['casual', 'privilege'].includes(leave_type)) {
            res.status(400).json({ error: 'Invalid leave type' });
            return;
        }

        // Check if end_date is after start_date
        if (new Date(end_date) < new Date(start_date)) {
            res.status(400).json({ error: 'End date must be after or equal to start date' });
            return;
        }

        // Check if dates are in the future
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(start_date) < today) {
            res.status(400).json({ error: 'Cannot create leave for past dates' });
            return;
        }

        const result = await pool.query<Leave>(
            `INSERT INTO leaves (user_id, leave_type, start_date, end_date, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'planned')
       RETURNING *`,
            [req.user.userId, leave_type, start_date, end_date, reason || null]
        );

        res.status(201).json({ leave: result.rows[0] });
    } catch (error) {
        console.error('Create leave error:', error);
        res.status(500).json({ error: 'Failed to create leave' });
    }
};

// Update a leave
export const updateLeave = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const { leaveId } = req.params;
        const updates: UpdateLeaveDTO = req.body;

        // Check if leave exists and belongs to user
        const leaveResult = await pool.query<Leave>(
            'SELECT * FROM leaves WHERE leave_id = $1 AND user_id = $2',
            [leaveId, req.user.userId]
        );

        if (leaveResult.rows.length === 0) {
            res.status(404).json({ error: 'Leave not found' });
            return;
        }

        const leave = leaveResult.rows[0];

        // Build update query dynamically
        const updateFields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (updates.leave_type) {
            if (!['casual', 'privilege'].includes(updates.leave_type)) {
                res.status(400).json({ error: 'Invalid leave type' });
                return;
            }
            updateFields.push(`leave_type = $${paramCount++}`);
            values.push(updates.leave_type);
        }

        if (updates.start_date) {
            updateFields.push(`start_date = $${paramCount++}`);
            values.push(updates.start_date);
        }

        if (updates.end_date) {
            updateFields.push(`end_date = $${paramCount++}`);
            values.push(updates.end_date);
        }

        if (updates.reason !== undefined) {
            updateFields.push(`reason = $${paramCount++}`);
            values.push(updates.reason);
        }

        if (updates.status) {
            if (!['planned', 'cancelled'].includes(updates.status)) {
                res.status(400).json({ error: 'Invalid status' });
                return;
            }
            updateFields.push(`status = $${paramCount++}`);
            values.push(updates.status);
        }

        if (updateFields.length === 0) {
            res.status(400).json({ error: 'No fields to update' });
            return;
        }

        values.push(leaveId, req.user.userId);

        const result = await pool.query<Leave>(
            `UPDATE leaves 
       SET ${updateFields.join(', ')}
       WHERE leave_id = $${paramCount++} AND user_id = $${paramCount++}
       RETURNING *`,
            values
        );

        res.json({ leave: result.rows[0] });
    } catch (error) {
        console.error('Update leave error:', error);
        res.status(500).json({ error: 'Failed to update leave' });
    }
};

// Delete a leave
export const deleteLeave = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const { leaveId } = req.params;

        const result = await pool.query(
            'DELETE FROM leaves WHERE leave_id = $1 AND user_id = $2 RETURNING *',
            [leaveId, req.user.userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Leave not found' });
            return;
        }

        res.json({ message: 'Leave deleted successfully' });
    } catch (error) {
        console.error('Delete leave error:', error);
        res.status(500).json({ error: 'Failed to delete leave' });
    }
};

// Get leave by ID
export const getLeaveById = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const { leaveId } = req.params;

        const result = await pool.query<Leave>(
            'SELECT * FROM leaves WHERE leave_id = $1 AND user_id = $2',
            [leaveId, req.user.userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Leave not found' });
            return;
        }

        res.json({ leave: result.rows[0] });
    } catch (error) {
        console.error('Get leave error:', error);
        res.status(500).json({ error: 'Failed to fetch leave' });
    }
};
