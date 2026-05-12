import express from 'express';
import { getCategories, getTags, createCategory } from '../controllers/metaController.js';
import { isAuthenticated, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/categories', getCategories);

router.get('/tags', getTags);

router.post('/categories', isAuthenticated, isAdmin, createCategory);

export default router;
