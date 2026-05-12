import { query } from '../db/index.js';

export const createCategory = async (name, slug) => {
	const result = await query(`INSERT INTO categories (name, slug) VALUES ($1, $2) RETURNING *`, [
		name,
		slug,
	]);
	return result.rows[0];
};

export const getAllCategories = async () => {
	const result = await query(
		`SELECT id, name, slug 
     FROM categories 
     ORDER BY name ASC`,
	);
	return result.rows;
};

export const getAllTags = async () => {
	const result = await query(
		`SELECT id, name, slug 
     FROM tags 
     ORDER BY name ASC`,
	);
	return result.rows;
};
