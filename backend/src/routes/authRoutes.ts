import { Router } from 'express';
import { register, login, changePassword, getProfile, listUsers, adminCreateUser, bulkCreateUsers, updateUser, deleteUser, listStudents, listCounselors, assignCounselor } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/change-password', protect, changePassword);
router.get('/me', protect, getProfile);

// Admin User Management
router.get('/users', protect, listUsers);
router.post('/admin/create-user', protect, adminCreateUser);
router.post('/admin/bulk-create-users', protect, bulkCreateUsers);
router.patch('/users/:id', protect, updateUser);
router.delete('/users/:id', protect, deleteUser);

// Counselor Assignment
router.get('/students', protect, listStudents);
router.get('/counselors', protect, listCounselors);
router.post('/assign-counselor', protect, assignCounselor);

export default router;
