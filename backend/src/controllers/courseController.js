import jwt from 'jsonwebtoken';
import * as courseModel from '../models/courseModel.js';

export const createCourse = async (req, res, next) => {
	try {
		const { title, description, categoryId, visibility } = req.body;
		const creatorId = req.user.userId;

		if (!title) {
			return res.status(400).json({ message: 'You must enter a course title' });
		}

		let coverImageUrl = null;
		if (req.file) {
			coverImageUrl = '/' + req.file.path.replace(/\\/g, '/').replace('public/', '');
		}

		let parsedTags = [];
		if (req.body.tags) {
			try {
				parsedTags = JSON.parse(req.body.tags);
			} catch (e) {
				console.error('Error while processing tags: ', e);
			}
		}

		const newCourse = await courseModel.createCourse(
			creatorId,
			categoryId || null,
			title,
			description,
			visibility,
			coverImageUrl,
			parsedTags,
		);

		res.status(201).json({
			message: 'Course created successfully',
			course: newCourse,
		});
	} catch (error) {
		next(error);
	}
};

export const updateCourse = async (req, res, next) => {
	try {
		const { id } = req.params;
		const { title, description, visibility } = req.body;
		const userId = req.user.userId;

		const existingCourse = await courseModel.getCourseById(id);

		if (!existingCourse) {
			return res.status(404).json({ message: 'Kurzus nem található.' });
		}

		if (existingCourse.creator_id !== userId) {
			return res
				.status(403)
				.json({ message: 'Csak a kurzus tulajdonosa módosíthatja az adatokat!' });
		}

		if (!title) {
			return res.status(400).json({ message: 'A kurzus címe kötelező!' });
		}

		let coverImageUrl = null;
		if (req.file) {
			coverImageUrl = '/' + req.file.path.replace(/\\/g, '/').replace('public/', '');
		}

		let parsedTags = [];
		if (req.body.tags) {
			parsedTags = req.body.tags
				.split(',')
				.map((tag) => tag.trim())
				.filter((tag) => tag.length > 0);
		}

		await courseModel.updateCourseDetails(
			id,
			title,
			description,
			visibility,
			coverImageUrl,
			parsedTags,
		);

		const updatedCourse = await courseModel.getCourseById(id, userId);

		res.status(200).json({
			message: 'Kurzus adatai sikeresen frissítve!',
			course: updatedCourse,
		});
	} catch (error) {
		next(error);
	}
};

export const getCourses = async (req, res, next) => {
	try {
		const { category, search, tag } = req.query;

		const courses = await courseModel.getPublicCourses(category, search, tag);

		res.status(200).json({
			message: 'Courses retrieved successfully',
			results: courses.length,
			courses,
		});
	} catch (error) {
		next(error);
	}
};

export const getCourse = async (req, res, next) => {
	try {
		const { id } = req.params;
		let userId = null;

		const authHeader = req.headers.authorization;
		if (authHeader && authHeader.startsWith('Bearer ')) {
			const token = authHeader.split(' ')[1];
			try {
				const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
				userId = decoded.userId;
			} catch (err) {
				console.log('Token lejárt vagy érvénytelen a publikus nézetnél');
			}
		}

		const course = await courseModel.getCourseById(id, userId);

		if (!course) {
			return res.status(404).json({ message: 'A kurzus nem található!' });
		}

		if (course.visibility !== 'public' && !course.user_role) {
			return res
				.status(403)
				.json({ message: 'Nincs jogosultságod a privát kurzus megtekintéséhez!' });
		}

		res.status(200).json({ course });
	} catch (error) {
		next(error);
	}
};

export const getMyCourses = async (req, res, next) => {
	try {
		const userId = req.user.userId;

		const courses = await courseModel.getMyCourses(userId);

		res.status(200).json({
			message: 'User courses retrieved successfully',
			results: courses.length,
			courses,
		});
	} catch (error) {
		next(error);
	}
};

export const updateSyllabus = async (req, res, next) => {
	try {
		const { id } = req.params;
		const { syllabus } = req.body;
		const userId = req.user.userId;

		const course = await courseModel.getCourseById(id);

		if (!course) {
			return res.status(404).json({ message: 'Kurzus nem található.' });
		}

		if (course.creator_id !== userId) {
			return res
				.status(403)
				.json({ message: 'Csak a kurzus tulajdonosa módosíthatja a tematikát!' });
		}

		const updatedCourse = await courseModel.updateCourseSyllabus(id, syllabus);

		res.status(200).json({
			message: 'Tematika sikeresen frissítve!',
			syllabus: updatedCourse.syllabus,
		});
	} catch (error) {
		next(error);
	}
};
