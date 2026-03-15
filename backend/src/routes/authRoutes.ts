import { Router } from 'express';
import { register, login, changePassword, getProfile, listUsers, adminCreateUser, bulkCreateUsers, updateUser, deleteUser, listStudents, listCounselors, assignCounselor, getPendingStudents, approveStudent, rejectStudent, getPublicCounselors, bulkUploadStudents } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/counselors/public', getPublicCounselors);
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
router.get('/pending-students', protect, getPendingStudents);
router.post('/approve-student', protect, approveStudent);
router.post('/reject-student', protect, rejectStudent);
router.post('/assign-counselor', protect, assignCounselor);
router.post('/bulk-upload-students', protect, upload.single('file'), bulkUploadStudents);

export default router;
