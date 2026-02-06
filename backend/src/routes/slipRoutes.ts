import { Router } from 'express';
import { createSlip, getMySlips, getAllSlips, updateSlipStatus, getSlipsByStudent, getSlipsByDepartment } from '../controllers/slipController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, createSlip);
router.get('/my', protect, getMySlips);
router.get('/all', protect, getAllSlips);
router.get('/student/:studentId', protect, getSlipsByStudent);
router.get('/department/:departmentName', protect, getSlipsByDepartment);
router.patch('/:id/status', protect, updateSlipStatus);

export default router;
