import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/dashboard/stats - Estatísticas do dashboard (apenas admin)
router.get('/stats', authenticate, requireAdmin, getDashboardStats);

export default router;