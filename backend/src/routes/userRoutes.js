import express from 'express';
import { getMe, updateMe } from '../controllers/userController.js';
import { isAuthenticated } from '../middlewares/authMiddleware.js';
import { uploadAvatar } from '../middlewares/avatarUpload.js'; // <-- Ez hiányzott!

const router = express.Router();

router.get('/me', isAuthenticated, getMe);

router.put('/me', isAuthenticated, uploadAvatar.single('avatar'), updateMe);

export default router;
