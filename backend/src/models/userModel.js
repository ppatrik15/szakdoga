import { query } from '../db/index.js';

export const getUserByEmail = async (email) => {
	const result = await query('SELECT * FROM users WHERE email = $1', [email]);
	return result.rows[0];
};

export const createUser = async (email, passwordHash, firstName, lastName) => {
	const result = await query(
		`INSERT INTO users (email, password_hash, first_name, last_name) 
     VALUES ($1, $2, $3, $4) 
     RETURNING id, email, first_name, last_name, is_admin, created_at`,
		[email, passwordHash, firstName, lastName],
	);
	return result.rows[0];
};

export const saveRefreshToken = async (userId, token, expiresAt) => {
	const result = await query(
		`INSERT INTO refresh_tokens (user_id, token, expires_at) 
     VALUES ($1, $2, $3) 
     RETURNING id`,
		[userId, token, expiresAt],
	);
	return result.rows[0];
};

export const getRefreshToken = async (token) => {
	const result = await query(`SELECT * FROM refresh_tokens WHERE token = $1`, [token]);
	return result.rows[0];
};

export const revokeRefreshToken = async (token) => {
	const result = await query(
		`UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = $1 RETURNING id`,
		[token],
	);
	return result.rows[0];
};

export const getUserById = async (id) => {
	const result = await query(
		'SELECT id, email, first_name, last_name, is_admin, avatar_url, created_at FROM users WHERE id = $1',
		[id],
	);
	return result.rows[0];
};

export const updateUser = async (id, updates) => {
	const fields = Object.keys(updates);
	const values = Object.values(updates);
	const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');

	const result = await query(
		`UPDATE users SET ${setClause} WHERE id = $1 RETURNING id, email, first_name, last_name, is_admin, avatar_url`,
		[id, ...values],
	);
	return result.rows[0];
};
