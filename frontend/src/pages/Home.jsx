import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Home() {
	const [courses, setCourses] = useState([]);
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	const [searchTerm, setSearchTerm] = useState('');
	const [selectedCategory, setSelectedCategory] = useState('');
	const [selectedTag, setSelectedTag] = useState('');

	useEffect(() => {
		const fetchCategories = async () => {
			try {
				const response = await api.get('/categories');
				setCategories(response.data.categories || response.data);
			} catch (err) {
				console.error('Hiba a kategóriák lekérésekor:', err);
			}
		};
		fetchCategories();
	}, []);

	useEffect(() => {
		// fetchCourses();
		const fetchInitialCourses = async () => {
			setIsLoading(true);
			try {
				const response = await api.get('/courses');
				setCourses(response.data.courses || []);
			} catch (err) {
				console.error('Hiba a kezdeti kurzusok lekérésekor:', err);
			} finally {
				setIsLoading(false);
			}
		};
		fetchInitialCourses();
	}, []);

	const fetchCourses = async () => {
		setIsLoading(true);
		try {
			const params = {};
			if (searchTerm) params.search = searchTerm;
			if (selectedCategory) params.category = selectedCategory;
			if (selectedTag) params.tag = selectedTag;

			const response = await api.get('/courses', { params });
			setCourses(response.data.courses || []);
		} catch (err) {
			console.error('Hiba a kurzusok lekérésekor:', err);
		} finally {
			setIsLoading(false);
		}
	};

	const handleSearch = (e) => {
		e.preventDefault();
		fetchCourses();
	};

	const getImageUrl = (path) => {
		if (!path) return null;
		return `${import.meta.env.VITE_BACKEND_URL}${path}`;
	};

	return (
		<div className='min-h-screen bg-base-200'>
			<div className='bg-base-100 py-16 border-b border-base-300'>
				<div className='container mx-auto px-4 max-w-5xl'>
					<h1 className='text-4xl md:text-5xl font-bold text-center mb-6 text-base-content'>
						Mit szeretnél ma tanulni?
					</h1>
					<p className='text-center text-base-content/70 mb-10 text-lg'>
						Böngéssz a publikus kurzusok között, és fejleszd a tudásod!
					</p>

					<form
						onSubmit={handleSearch}
						className='bg-base-200 p-4 rounded-xl flex flex-col md:flex-row gap-4 shadow-sm border border-base-300'
					>
						{/* Text search */}
						<input
							type='text'
							placeholder='Keresés név vagy leírás alapján...'
							className='input input-bordered w-full md:w-2/5'
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>

						{/* Category search */}
						<select
							className='select select-bordered w-full md:w-1/4 flex-grow'
							value={selectedCategory}
							onChange={(e) => setSelectedCategory(e.target.value)}
						>
							<option value=''>Összes kategória</option>
							{categories.map((cat) => (
								<option key={cat.id} value={cat.slug}>
									{cat.name}
								</option>
							))}
						</select>

						{/* Tag search */}
						<input
							type='text'
							placeholder='Címke (pl. react)'
							className='input input-bordered w-full md:w-1/4'
							value={selectedTag}
							onChange={(e) => setSelectedTag(e.target.value)}
						/>

						<button type='submit' className='btn btn-primary w-full md:w-auto'>
							Keresés
						</button>
					</form>
				</div>
			</div>

			{/* Courses in result */}
			<div className='container mx-auto px-4 py-12'>
				{isLoading ? (
					<div className='flex justify-center py-20'>
						<span className='loading loading-spinner loading-lg text-primary'></span>
					</div>
				) : courses.length === 0 ? (
					<div className='text-center py-20'>
						<h3 className='text-2xl font-semibold mb-2'>Nincs találat</h3>
						<p className='text-base-content/60'>
							Próbálj meg más keresési feltételeket megadni!
						</p>
					</div>
				) : (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
						{courses.map((course) => (
							<div
								key={course.id}
								className='card bg-base-100 shadow-xl border border-base-300 overflow-hidden flex flex-col transition-transform hover:-translate-y-1'
							>
								<figure className='h-48 bg-base-200 overflow-hidden relative'>
									{course.cover_image_url ? (
										<img
											src={getImageUrl(course.cover_image_url)}
											alt={course.title}
											className='object-cover w-full h-full'
										/>
									) : (
										<div className='w-full h-full bg-blue-100'></div>
									)}
									{course.category_name && (
										<div className='absolute top-3 left-3 badge badge-neutral shadow-sm border-none bg-base-100/80 text-base-content backdrop-blur-sm'>
											{course.category_name}
										</div>
									)}
								</figure>

								<div className='card-body p-5 flex-grow'>
									<div className='text-sm text-base-content/60 mb-2'>
										Oktató:{' '}
										<span className='font-semibold text-base-content'>
											{course.creator_name}
										</span>
									</div>

									{course.tags && course.tags.length > 0 && (
										<div className='flex flex-wrap gap-1 mb-3'>
											{course.tags.map((tag) => (
												<span
													key={tag.id}
													className='badge badge-outline badge-sm text-base-content/70 py-3 px-2'
												>
													{tag.name}
												</span>
											))}
										</div>
									)}

									<h2 className='card-title text-lg mb-2 line-clamp-1'>{course.title}</h2>
									<p className='text-sm text-base-content/70 line-clamp-2'>
										{course.description || 'Nincs leírás megadva.'}
									</p>

									<div className='card-actions justify-end mt-4 pt-4 border-t border-base-200'>
										<Link
											to={`/courses/${course.id}`}
											className='btn btn-sm btn-primary rounded-md w-full'
										>
											Megtekintés
										</Link>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
