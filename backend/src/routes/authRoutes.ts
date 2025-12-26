import express from 'express';
import { googleLogin, adminLogin, verifyToken } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// POST /api/auth/google - Google OAuth login for employees
router.post('/google', googleLogin);

// POST /api/auth/admin - Admin login with credentials
router.post('/admin', adminLogin);

// GET /api/auth/verify - Verify JWT token
router.get('/verify', authenticateToken, verifyToken);

export default router;
