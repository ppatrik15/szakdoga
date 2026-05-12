import { pool, query } from '../db/index.js';

const generateSlug = (text) =>
	text
		.toString()
		.toLowerCase()
		.trim()
		.replace(/\s+/g, '-')
		.replace(/[^\w\-]+/g, '')
		.replace(/\-\-+/g, '-');

export const createCourse = async (
	creatorId,
	categoryId,
	title,
	description,
	visibility = 'private',
	coverImageUrl = null,
	tags = [],
) => {
	const client = await pool.connect();

	try {
		await client.query('BEGIN');

		const courseResult = await client.query(
			`INSERT INTO courses (creator_id, category_id, title, description, visibility, cover_image_url) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING id, title, visibility, created_at`,
			[creatorId, categoryId, title, description, visibility, coverImageUrl],
		);
		const newCourse = courseResult.rows[0];

		await client.query(
			`INSERT INTO course_members (course_id, user_id, role) 
             VALUES ($1, $2, $3)`,
			[newCourse.id, creatorId, 'owner'],
		);

		if (tags && tags.length > 0) {
			for (const tagName of tags) {
				const slug = generateSlug(tagName);
				let tagId;

				const tagCheck = await client.query(`SELECT id FROM tags WHERE slug = $1`, [slug]);

				if (tagCheck.rows.length > 0) {
					tagId = tagCheck.rows[0].id;
				} else {
					const newTag = await client.query(
						`INSERT INTO tags (name, slug) VALUES ($1, $2) RETURNING id`,
						[tagName, slug],
					);
					tagId = newTag.rows[0].id;
				}

				await client.query(
					`INSERT INTO course_tags (course_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
					[newCourse.id, tagId],
				);
			}
		}

		await client.query('COMMIT');

		return newCourse;
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
};

export const updateCourseDetails = async (
	courseId,
	title,
	description,
	visibility,
	coverImageUrl,
	tags = [],
) => {
	const client = await pool.connect();

	try {
		await client.query('BEGIN');

		let updateQuery = `UPDATE courses SET title = $1, description = $2, visibility = $3`;
		const queryParams = [title, description, visibility];
		let paramIndex = 4;

		if (coverImageUrl) {
			updateQuery += `, cover_image_url = $${paramIndex}`;
			queryParams.push(coverImageUrl);
			paramIndex++;
		}

		updateQuery += ` WHERE id = $${paramIndex} RETURNING *`;
		queryParams.push(courseId);

		const courseResult = await client.query(updateQuery, queryParams);
		const updatedCourse = courseResult.rows[0];

		await client.query(`DELETE FROM course_tags WHERE course_id = $1`, [courseId]);

		if (tags && tags.length > 0) {
			for (const tagName of tags) {
				const slug = generateSlug(tagName);
				let tagId;

				const tagCheck = await client.query(`SELECT id FROM tags WHERE slug = $1`, [slug]);

				if (tagCheck.rows.length > 0) {
					tagId = tagCheck.rows[0].id;
				} else {
					const newTag = await client.query(
						`INSERT INTO tags (name, slug) VALUES ($1, $2) RETURNING id`,
						[tagName, slug],
					);
					tagId = newTag.rows[0].id;
				}

				await client.query(
					`INSERT INTO course_tags (course_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
					[courseId, tagId],
				);
			}
		}

		await client.query('COMMIT');
		return updatedCourse;
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
};

export const getPublicCourses = async (categorySlug, searchTerm, tagSearch) => {
	let queryText = `
    SELECT c.id, c.title, c.description, c.visibility, c.created_at, c.cover_image_url,
           cat.name AS category_name, cat.slug AS category_slug,
           u.first_name || ' ' || u.last_name AS creator_name,
           COALESCE(
               (SELECT json_agg(json_build_object('id', t.id, 'name', t.name))
                FROM course_tags ct
                JOIN tags t ON ct.tag_id = t.id
                WHERE ct.course_id = c.id), '[]'::json
           ) AS tags
    FROM courses c
    LEFT JOIN categories cat ON c.category_id = cat.id
    LEFT JOIN users u ON c.creator_id = u.id
    WHERE c.visibility = 'public'
  `;

	const params = [];
	let paramIndex = 1;

	if (categorySlug) {
		queryText += ` AND cat.slug = $${paramIndex}`;
		params.push(categorySlug);
		paramIndex++;
	}

	if (searchTerm) {
		queryText += ` AND (c.title ILIKE $${paramIndex} OR c.description ILIKE $${paramIndex})`;
		params.push(`%${searchTerm}%`);
		paramIndex++;
	}

	if (tagSearch) {
		queryText += ` AND EXISTS (
            SELECT 1 FROM course_tags ct2 
            JOIN tags t2 ON ct2.tag_id = t2.id 
            WHERE ct2.course_id = c.id AND t2.name ILIKE $${paramIndex}
        )`;
		params.push(`%${tagSearch}%`);
		paramIndex++;
	}

	queryText += ` ORDER BY c.created_at DESC`;

	const result = await query(queryText, params);
	return result.rows;
};

export const getCourseById = async (id, userId = null) => {
	const result = await query(
		`SELECT c.id, c.title, c.description, c.visibility, c.created_at, c.cover_image_url, c.creator_id, c.syllabus,
            cat.name AS category_name,
            u.first_name || ' ' || u.last_name AS creator_name, u.avatar_url AS creator_avatar_url,
            COALESCE(
                (SELECT json_agg(json_build_object('id', t.id, 'name', t.name))
                 FROM course_tags ct
                 JOIN tags t ON ct.tag_id = t.id
                 WHERE ct.course_id = c.id), '[]'::json
            ) AS tags,
            (SELECT role FROM course_members WHERE course_id = c.id AND user_id = $2) AS user_role
     FROM courses c
     LEFT JOIN categories cat ON c.category_id = cat.id
     LEFT JOIN users u ON c.creator_id = u.id
     WHERE c.id = $1`,
		[id, userId],
	);
	return result.rows[0];
};

export const getMyCourses = async (userId) => {
	const result = await query(
		`SELECT c.id, c.title, c.description, c.cover_image_url, c.visibility,
            cat.name AS category_name,
            cm.role AS my_role
     FROM courses c
     JOIN course_members cm ON c.id = cm.course_id
     LEFT JOIN categories cat ON c.category_id = cat.id
     WHERE cm.user_id = $1
     ORDER BY c.created_at DESC`,
		[userId],
	);
	return result.rows;
};

export const updateCourseSyllabus = async (courseId, syllabusArray) => {
	const result = await query(`UPDATE courses SET syllabus = $1 WHERE id = $2 RETURNING syllabus`, [
		JSON.stringify(syllabusArray),
		courseId,
	]);
	return result.rows[0];
};
