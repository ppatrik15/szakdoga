import multer from 'multer';
import path from 'path';
import fs from 'fs';

const avatarDir = 'public/uploads/avatars';
if (!fs.existsSync(avatarDir)) {
	fs.mkdirSync(avatarDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, avatarDir);
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
		cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
	},
});

const fileFilter = (req, file, cb) => {
	if (file.mimetype.startsWith('image/')) {
		cb(null, true);
	} else {
		cb(new Error('Csak kép formátum megengedett!'), false);
	}
};

export const uploadAvatar = multer({ storage, fileFilter });
