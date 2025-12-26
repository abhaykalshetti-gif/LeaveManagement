import express from 'express';
import {
    getUserLeaves,
    createLeave,
    updateLeave,
    deleteLeave,
    getLeaveById,
} from '../controllers/leaveController';
import { authenticateToken, requireEmployee } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(requireEmployee);

// GET /api/leaves - Get all leaves for authenticated user
router.get('/', getUserLeaves);

// POST /api/leaves - Create a new leave
router.post('/', createLeave);

// GET /api/leaves/:leaveId - Get specific leave
router.get('/:leaveId', getLeaveById);

// PUT /api/leaves/:leaveId - Update a leave
router.put('/:leaveId', updateLeave);

// DELETE /api/leaves/:leaveId - Delete a leave
router.delete('/:leaveId', deleteLeave);

export default router;
