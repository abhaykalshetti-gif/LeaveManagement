import { Request, Response } from 'express';
import pool from '../config/database';
import { User, Leave } from '../types';

// Get all employees
export const getAllEmployees = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query<User>(
            `SELECT user_id, email, name, role, profile_picture, created_at 
       FROM users 
       WHERE role = 'employee'
       ORDER BY name ASC`
        );

        res.json({ employees: result.rows });
    } catch (error) {
        console.error('Get all employees error:', error);
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
};

// Get all leaves (with optional filters)
export const getAllLeaves = async (req: Request, res: Response): Promise<void> => {
    try {
        const { month, year, userId } = req.query;

        let query = `
      SELECT l.*, u.name as user_name, u.email as user_email
      FROM leaves l
      JOIN users u ON l.user_id = u.user_id
      WHERE l.status = 'planned'
    `;
        const values: any[] = [];
        let paramCount = 1;

        // Filter by user
        if (userId) {
            query += ` AND l.user_id = $${paramCount++}`;
            values.push(userId);
        }

        // Filter by month and year
        if (month && year) {
            query += ` AND (
        (EXTRACT(MONTH FROM l.start_date) = $${paramCount} AND EXTRACT(YEAR FROM l.start_date) = $${paramCount + 1})
        OR (EXTRACT(MONTH FROM l.end_date) = $${paramCount} AND EXTRACT(YEAR FROM l.end_date) = $${paramCount + 1})
        OR (l.start_date <= make_date($${paramCount + 1}::int, $${paramCount}::int, 1) 
            AND l.end_date >= (make_date($${paramCount + 1}::int, $${paramCount}::int, 1) + INTERVAL '1 month - 1 day')::date)
      )`;
            values.push(month, year);
            paramCount += 2;
        }

        query += ' ORDER BY l.start_date DESC';

        const result = await pool.query(query, values);

        res.json({ leaves: result.rows });
    } catch (error) {
        console.error('Get all leaves error:', error);
        res.status(500).json({ error: 'Failed to fetch leaves' });
    }
};

// Get employee availability for a specific month
export const getEmployeeAvailability = async (req: Request, res: Response): Promise<void> => {
    try {
        const { month, year } = req.query;

        if (!month || !year) {
            res.status(400).json({ error: 'Month and year are required' });
            return;
        }

        // Get all employees
        const employeesResult = await pool.query<User>(
            `SELECT user_id, email, name, profile_picture 
       FROM users 
       WHERE role = 'employee'
       ORDER BY name ASC`
        );

        // Get leaves for the specified month
        const leavesResult = await pool.query<Leave>(
            `SELECT * FROM leaves 
       WHERE status = 'planned'
       AND (
         (EXTRACT(MONTH FROM start_date) = $1 AND EXTRACT(YEAR FROM start_date) = $2)
         OR (EXTRACT(MONTH FROM end_date) = $1 AND EXTRACT(YEAR FROM end_date) = $2)
         OR (start_date <= make_date($2::int, $1::int, 1) 
             AND end_date >= (make_date($2::int, $1::int, 1) + INTERVAL '1 month - 1 day')::date)
       )`,
            [month, year]
        );

        // Map leaves to employees
        const availability = employeesResult.rows.map(employee => {
            const employeeLeaves = leavesResult.rows.filter(
                leave => leave.user_id === employee.user_id
            );

            return {
                ...employee,
                leaves: employeeLeaves,
                isAvailable: employeeLeaves.length === 0,
            };
        });

        res.json({ availability });
    } catch (error) {
        console.error('Get employee availability error:', error);
        res.status(500).json({ error: 'Failed to fetch availability' });
    }
};

// Get employee details with their leaves
export const getEmployeeDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        // Get employee details
        const userResult = await pool.query<User>(
            `SELECT user_id, email, name, role, profile_picture, created_at 
       FROM users 
       WHERE user_id = $1`,
            [userId]
        );

        if (userResult.rows.length === 0) {
            res.status(404).json({ error: 'Employee not found' });
            return;
        }

        // Get employee's leaves
        const leavesResult = await pool.query<Leave>(
            `SELECT * FROM leaves 
       WHERE user_id = $1 AND status = 'planned'
       ORDER BY start_date DESC`,
            [userId]
        );

        res.json({
            employee: userResult.rows[0],
            leaves: leavesResult.rows,
        });
    } catch (error) {
        console.error('Get employee details error:', error);
        res.status(500).json({ error: 'Failed to fetch employee details' });
    }
};

// Get dashboard statistics
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        // Total employees
        const employeesResult = await pool.query(
            `SELECT COUNT(*) as count FROM users WHERE role = 'employee'`
        );

        // Total active leaves (current and future)
        const activeLeavesResult = await pool.query(
            `SELECT COUNT(*) as count FROM leaves 
       WHERE status = 'planned' AND end_date >= CURRENT_DATE`
        );

        // Employees on leave today
        const onLeaveResult = await pool.query(
            `SELECT COUNT(DISTINCT user_id) as count FROM leaves 
       WHERE status = 'planned' 
       AND start_date <= CURRENT_DATE 
       AND end_date >= CURRENT_DATE`
        );

        // Upcoming leaves (next 7 days)
        const upcomingResult = await pool.query(
            `SELECT COUNT(*) as count FROM leaves 
       WHERE status = 'planned' 
       AND start_date > CURRENT_DATE 
       AND start_date <= CURRENT_DATE + INTERVAL '7 days'`
        );

        res.json({
            stats: {
                totalEmployees: parseInt(employeesResult.rows[0].count),
                activeLeaves: parseInt(activeLeavesResult.rows[0].count),
                employeesOnLeave: parseInt(onLeaveResult.rows[0].count),
                upcomingLeaves: parseInt(upcomingResult.rows[0].count),
            },
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
};
