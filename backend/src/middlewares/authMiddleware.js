import jwt from 'jsonwebtoken';

export const isAuthenticated = (req, res, next) => {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({ message: 'Authentication required. Missing or wrong token.' });
	}

	const token = authHeader.split(' ')[1];

	try {
		const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

		req.user = decoded;

		next();
	} catch (error) {
		return res.status(401).json({ message: 'Invalid or expired token!' });
	}
};

export const isAdmin = (req, res, next) => {
	if (!req.user || req.user.isAdmin !== true) {
		return res.status(403).json({
			message: 'Access denied. Admins only.',
		});
	}

	next();
};
