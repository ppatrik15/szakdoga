import { getUserById } from '../models/userModel.js';
import * as userModel from '../models/userModel.js';
import bcrypt from 'bcrypt';

export const getMe = async (req, res, next) => {
	try {
		const userId = req.user.userId;

		const user = await getUserById(userId);

		if (!user) {
			return res.status(404).json({ message: 'User not found!' });
		}

		res.status(200).json(user);
	} catch (error) {
		next(error);
	}
};

export const updateMe = async (req, res, next) => {
	try {
		const userId = req.user.userId;
		const { firstName, lastName, email, password } = req.body;
		const updates = {};

		if (firstName) updates.first_name = firstName;
		if (lastName) updates.last_name = lastName;
		if (email) updates.email = email;
		if (password) updates.password_hash = await bcrypt.hash(password, 10);
		if (req.file) updates.avatar_url = `/uploads/avatars/${req.file.filename}`;

		const updatedUser = await userModel.updateUser(userId, updates);
		res.json({
			message: 'Profil frissítve!',
			user: {
				id: updatedUser.id,
				email: updatedUser.email,
				firstName: updatedUser.first_name,
				lastName: updatedUser.last_name,
				isAdmin: updatedUser.is_admin,
				avatarUrl: updatedUser.avatar_url,
			},
		});
	} catch (error) {
		next(error);
	}
};
