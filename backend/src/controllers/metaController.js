import * as metaModel from '../models/metaModel.js';

const generateSlug = (text) =>
	text
		.toString()
		.toLowerCase()
		.trim()
		.replace(/\s+/g, '-')
		.replace(/[^\w\-]+/g, '')
		.replace(/\-\-+/g, '-');

export const createCategory = async (req, res, next) => {
	try {
		const { name } = req.body;

		if (!name) {
			return res.status(400).json({ message: 'Missing category name' });
		}

		const slug = generateSlug(name);
		const newCategory = await metaModel.createCategory(name, slug);

		res.status(201).json({
			message: 'Category created successfully',
			category: newCategory,
		});
	} catch (error) {
		if (error.code === '23505') {
			return res.status(409).json({ message: 'Category already exist' });
		}
		next(error);
	}
};

export const getCategories = async (req, res, next) => {
	try {
		const categories = await metaModel.getAllCategories();
		res.status(200).json({ categories });
	} catch (error) {
		next(error);
	}
};

export const getTags = async (req, res, next) => {
	try {
		const tags = await metaModel.getAllTags();
		res.status(200).json({ tags });
	} catch (error) {
		next(error);
	}
};
