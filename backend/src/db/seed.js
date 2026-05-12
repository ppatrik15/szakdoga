import pg from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config({ path: '../.env' });

const { Pool } = pg;
const pool = new Pool({
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	host: 'localhost',
	port: process.env.DB_PORT,
	database: process.env.DB_NAME,
});

const seedDatabase = async () => {
	try {
		console.log('Starting database seeding with sample data...');

		const saltRounds = 10;
		const defaultPasswordHash = await bcrypt.hash('password123', saltRounds);

		console.log('Generating users...');
		const usersResult = await pool.query(
			`
      INSERT INTO users (email, password_hash, first_name, last_name, is_admin)
      VALUES 
        ('admin@lms.hu', $1, 'Rendszer', 'Admin', true),
        ('tanar@lms.hu', $1, 'Nagy', 'Oktató', false),
        ('diak1@lms.hu', $1, 'Szorgos', 'Diák', false),
        ('diak2@lms.hu', $1, 'Lusta', 'Diák', false)
      RETURNING id, email;
    `,
			[defaultPasswordHash],
		);

		const adminId = usersResult.rows[0].id;
		const teacherId = usersResult.rows[1].id;
		const student1Id = usersResult.rows[2].id;
		const student2Id = usersResult.rows[3].id;

		console.log('Generating categories and tags...');
		const catResult = await pool.query(`
      INSERT INTO categories (name, slug)
      VALUES 
        ('Webfejlesztés', 'webfejlesztes'),
        ('Adattudomány', 'adattudomany')
      RETURNING id;
    `);
		const webDevCatId = catResult.rows[0].id;

		const tagResult = await pool.query(`
      INSERT INTO tags (name, slug)
      VALUES 
        ('Kezdő', 'kezdo'),
        ('JavaScript', 'javascript'),
        ('React', 'react')
      RETURNING id;
    `);
		const beginnerTagId = tagResult.rows[0].id;
		const jsTagId = tagResult.rows[1].id;

		console.log('Generating courses...');
		const courseResult = await pool.query(
			`
      INSERT INTO courses (creator_id, category_id, title, description, visibility)
      VALUES 
        ($1, $2, 'Kezdő JavaScript Kurzus', 'Alapoktól a haladó szintig.', 'public')
      RETURNING id;
    `,
			[teacherId, webDevCatId],
		);
		const courseId = courseResult.rows[0].id;

		await pool.query(
			`
      INSERT INTO course_tags (course_id, tag_id)
      VALUES ($1, $2), ($1, $3);
    `,
			[courseId, beginnerTagId, jsTagId],
		);

		console.log('Assigning course members...');
		await pool.query(
			`
      INSERT INTO course_members (course_id, user_id, role, status)
      VALUES 
        ($1, $2, 'student', 'active'),
        ($1, $3, 'student', 'active');
    `,
			[courseId, student1Id, student2Id],
		);

		console.log('Generating modules and lessons...');
		const moduleResult = await pool.query(
			`
      INSERT INTO modules (course_id, title, order_index)
      VALUES ($1, 'Bevezetés a programozásba', 1)
      RETURNING id;
    `,
			[courseId],
		);
		const moduleId = moduleResult.rows[0].id;

		await pool.query(
			`
      INSERT INTO lessons (module_id, title, lesson_type, content, order_index, is_published)
      VALUES 
        ($1, 'Mi az a JavaScript?', 'text', '{"text": "A JS egy remek nyelv..."}', 1, true),
        ($1, 'A fejlesztői környezet beállítása', 'video', '{"video_url": "https://youtube.com/..."}', 2, true),
        ($1, 'Első tesztfeladat', 'test', '{"instructions": "Töltsd ki az alábbi tesztet!"}', 3, true);
    `,
			[moduleId],
		);

		console.log('Database seeding completed successfully!');
	} catch (error) {
		console.error('Error during database seeding: ', error);
	} finally {
		pool.end();
	}
};

seedDatabase();
