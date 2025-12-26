import express from 'express';
import {
    getAllEmployees,
    getAllLeaves,
    getEmployeeAvailability,
    getEmployeeDetails,
    getDashboardStats,
} from '../controllers/adminController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateToken);
router.use(requireAdmin);

// GET /api/admin/employees - Get all employees
router.get('/employees', getAllEmployees);

// GET /api/admin/employees/:userId - Get employee details with leaves
router.get('/employees/:userId', getEmployeeDetails);

// GET /api/admin/leaves - Get all leaves (with optional filters)
router.get('/leaves', getAllLeaves);

// GET /api/admin/availability - Get employee availability for a month
router.get('/availability', getEmployeeAvailability);

// GET /api/admin/stats - Get dashboard statistics
router.get('/stats', getDashboardStats);

export default router;
