import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './src/middlewares/errorHandler.js';
import authRoutes from './src/routes/authRoutes.js';
import courseRoutes from './src/routes/courseRoutes.js';
import metaRoutes from './src/routes/metaRoutes.js';
import userRoutes from './src/routes/userRoutes.js';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', metaRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
	res.json({ status: 'ok', message: 'The server is running.' });
});

app.use(errorHandler);

app.listen(PORT, () => {
	console.log(`Server is running at: http://localhost:${PORT}`);
});
