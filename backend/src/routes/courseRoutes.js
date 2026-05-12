import express from 'express';
import {
	createCourse,
	getCourses,
	getCourse,
	getMyCourses,
	updateSyllabus,
	updateCourse,
} from '../controllers/courseController.js';
import { isAuthenticated } from '../middlewares/authMiddleware.js';
import { uploadCourseImage } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/', getCourses);
router.get('/my-courses', isAuthenticated, getMyCourses);
router.put('/:id/syllabus', isAuthenticated, updateSyllabus);
router.get('/:id', getCourse);

router.put('/:id', isAuthenticated, uploadCourseImage.single('coverImage'), updateCourse);

router.post('/', isAuthenticated, uploadCourseImage.single('coverImage'), createCourse);

export default router;
