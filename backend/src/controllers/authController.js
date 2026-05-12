import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
	getUserByEmail,
	getUserById,
	createUser,
	saveRefreshToken,
	getRefreshToken,
	revokeRefreshToken,
} from '../models/userModel.js';

export const register = async (req, res, next) => {
	try {
		const { email, password, firstName, lastName } = req.body;

		if (!email || !password || !firstName || !lastName) {
			return res.status(400).json({ message: 'All fields are required!' });
		}

		const existingUser = await getUserByEmail(email);
		if (existingUser) {
			return res.status(409).json({ message: 'This email address is already taken!' });
		}

		const saltRounds = 10;
		const passwordHash = await bcrypt.hash(password, saltRounds);

		const newUser = await createUser(email, passwordHash, firstName, lastName);

		res.status(201).json({
			message: 'Registration successful!',
			user: newUser,
		});
	} catch (error) {
		next(error);
	}
};

export const login = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res
				.status(400)
				.json({ message: 'You must enter a valid email address and password!' });
		}

		const user = await getUserByEmail(email);
		if (!user) {
			return res.status(401).json({ message: 'Invalid email or password!' });
		}

		const isPasswordValid = await bcrypt.compare(password, user.password_hash);
		if (!isPasswordValid) {
			return res.status(401).json({ message: 'Invalid email or password!' });
		}

		const accessToken = jwt.sign(
			{ userId: user.id, isAdmin: user.is_admin },
			process.env.JWT_ACCESS_SECRET,
			{ expiresIn: '15m' },
		);

		const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET, {
			expiresIn: '7d',
		});

		const expiresAt = new Date();
		expiresAt.setDate(expiresAt.getDate() + 7);

		await saveRefreshToken(user.id, refreshToken, expiresAt);

		res.status(200).json({
			message: 'Login successful!',
			accessToken,
			refreshToken,
			user: {
				id: user.id,
				email: user.email,
				firstName: user.first_name,
				lastName: user.last_name,
				isAdmin: user.is_admin,
				avatarUrl: user.avatar_url,
			},
		});
	} catch (error) {
		next(error);
	}
};

export const refresh = async (req, res, next) => {
	try {
		const { refreshToken } = req.body;

		if (!refreshToken) {
			return res.status(401).json({ message: 'Refresh token is missing!' });
		}

		const dbToken = await getRefreshToken(refreshToken);
		if (!dbToken || dbToken.is_revoked) {
			return res.status(403).json({ message: 'Invalid or revoked refresh token!' });
		}

		if (new Date(dbToken.expires_at) < new Date()) {
			return res.status(403).json({ message: 'Refresh token is expired!' });
		}

		jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
			if (err) {
				return res.status(403).json({ message: 'The token is invalid!' });
			}

			const user = await getUserById(decoded.userId);

			if (!user) {
				return res.status(404).json({ message: 'User not found!' });
			}

			const newAccessToken = jwt.sign(
				{ userId: user.id, isAdmin: user.is_admin },
				process.env.JWT_ACCESS_SECRET,
				{ expiresIn: '15m' },
			);

			res.status(200).json({
				message: 'Token refreshed successfully!',
				accessToken: newAccessToken,
			});
		});
	} catch (error) {
		next(error);
	}
};

export const logout = async (req, res, next) => {
	try {
		const { refreshToken } = req.body;

		if (!refreshToken) {
			return res.status(400).json({ message: 'Refresh token is missing!' });
		}

		await revokeRefreshToken(refreshToken);

		res.status(200).json({ message: 'Successfully logged out!' });
	} catch (error) {
		next(error);
	}
};
