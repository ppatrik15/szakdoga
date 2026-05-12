import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
	const [courses, setCourses] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const fetchDashboardData = async () => {
			try {
				const response = await api.get('/courses/my-courses');
				setCourses(response.data.courses || []);
			} catch (err) {
				console.error('Hiba a kurzusok lekérésekor:', err);
				setError('Nem sikerült betölteni a kurzusokat. Lehet, hogy lejárt a munkamenet?');
			} finally {
				setIsLoading(false);
			}
		};

		fetchDashboardData();
	}, []);

	if (isLoading) {
		return (
			<div className='flex flex-grow items-center justify-center'>
				<span className='loading loading-spinner loading-lg text-primary'></span>
			</div>
		);
	}

	if (error) {
		return (
			<div className='p-10'>
				<div className='alert alert-error max-w-2xl mx-auto rounded-md shadow-sm'>
					<span>{error}</span>
				</div>
			</div>
		);
	}

	const getImageUrl = (path) => {
		if (!path) return null;
		return `${import.meta.env.VITE_BACKEND_URL}${path}`;
	};

	return (
		<div className='p-10 container mx-auto'>
			<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4'>
				<h2 className='text-3xl font-bold text-base-content'>Saját Kurzusaim</h2>
				<Link to='/courses/new' className='btn btn-primary rounded-md'>
					+ Új kurzus létrehozása
				</Link>
			</div>

			{courses.length === 0 ? (
				<div className='bg-base-200 border border-base-300 rounded-xl p-10 text-center'>
					<h3 className='text-xl font-semibold mb-2'>Még nincsenek kurzusaid</h3>
					<p className='text-base-content/70 mb-6'>
						Jelenleg egyetlen kurzusnak sem vagy a tulajdonosa vagy résztvevője.
					</p>
					<Link to='/courses/new' className='btn btn-primary btn-outline rounded-md'>
						Hozd létre az elsőt!
					</Link>
				</div>
			) : (
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
					{courses.map((course) => (
						<div
							key={course.id}
							className='card bg-base-100 shadow-xl border border-base-300 overflow-hidden flex flex-col'
						>
							{/* Borítókép */}
							<figure className='h-48 bg-base-200 overflow-hidden relative'>
								{course.cover_image_url ? (
									<img
										src={getImageUrl(course.cover_image_url)}
										alt={course.title}
										className='object-cover w-full h-full'
									/>
								) : (
									<div className='w-full h-full bg-blue-300'></div>
								)}

								{course.category_name && (
									<div className='absolute top-3 left-3 badge badge-neutral shadow-sm border-none bg-base-100/80 text-base-content backdrop-blur-sm'>
										{course.category_name}
									</div>
								)}
							</figure>

							<div className='card-body flex-grow p-5'>
								<div className='flex justify-between items-center mb-2'>
									<div
										className={`badge badge-sm ${course.visibility === 'public' ? 'badge-success badge-outline' : 'badge-ghost'}`}
									>
										{course.visibility === 'public' ? 'Publikus' : 'Privát'}
									</div>
									<div
										className={`badge badge-sm ${course.my_role === 'owner' ? 'badge-primary' : 'badge-secondary'}`}
									>
										{course.my_role === 'owner' ? 'Tulajdonos' : 'Résztvevő'}
									</div>
								</div>

								<h2 className='card-title text-lg leading-tight mb-2'>{course.title}</h2>

								<p className='text-sm text-base-content/70 line-clamp-2'>
									{course.description || 'Nincs megadva leírás.'}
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
	);
}
