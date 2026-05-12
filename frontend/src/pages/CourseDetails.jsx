import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function CourseDetails() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { isAuthenticated } = useContext(AuthContext);

	const [course, setCourse] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	const [isEditingSyllabus, setIsEditingSyllabus] = useState(false);
	const [editSyllabus, setEditSyllabus] = useState([]);
	const [isSavingSyllabus, setIsSavingSyllabus] = useState(false);

	const [isEditingCourse, setIsEditingCourse] = useState(false);
	const [isSavingCourse, setIsSavingCourse] = useState(false);
	const [courseFormData, setCourseFormData] = useState({
		title: '',
		description: '',
		visibility: 'private',
		tags: '',
	});
	const [coverImageFile, setCoverImageFile] = useState(null);

	useEffect(() => {
		const fetchCourseDetails = async () => {
			try {
				const response = await api.get(`/courses/${id}`);
				setCourse(response.data.course);
				setEditSyllabus(response.data.course.syllabus || []);
			} catch (err) {
				if (err.response?.status === 403) {
					setError('Ez egy privát kurzus, amelyhez nincs hozzáférésed.');
				} else {
					setError('Nem sikerült betölteni a kurzus adatait.');
				}
			} finally {
				setIsLoading(false);
			}
		};
		fetchCourseDetails();
	}, [id]);

	const getImageUrl = (path) => (path ? `${import.meta.env.VITE_BACKEND_URL}${path}` : null);

	const startEditingCourse = () => {
		setCourseFormData({
			title: course.title || '',
			description: course.description || '',
			visibility: course.visibility || 'private',
			tags: course.tags?.map((t) => t.name).join(', ') || '',
		});
		setCoverImageFile(null);
		setIsEditingCourse(true);
	};

	const handleCourseFormChange = (e) => {
		setCourseFormData({ ...courseFormData, [e.target.name]: e.target.value });
	};

	const handleSaveCourse = async (e) => {
		e.preventDefault();
		setIsSavingCourse(true);

		try {
			const data = new FormData();
			data.append('title', courseFormData.title);
			data.append('description', courseFormData.description);
			data.append('visibility', courseFormData.visibility);
			data.append('tags', courseFormData.tags);

			if (coverImageFile) {
				data.append('coverImage', coverImageFile);
			}

			const response = await api.put(`/courses/${id}`, data, {
				headers: { 'Content-Type': 'multipart/form-data' },
			});

			setCourse(response.data.course);
			setIsEditingCourse(false);
		} catch (err) {
			console.error('Hiba a kurzus mentésekor', err);
			alert('Nem sikerült menteni a kurzus adatait!');
		} finally {
			setIsSavingCourse(false);
		}
	};

	const handleAddSyllabusItem = () => {
		setEditSyllabus([...editSyllabus, { title: '', content: '' }]);
	};

	const handleRemoveSyllabusItem = (indexToRemove) => {
		setEditSyllabus(editSyllabus.filter((_, index) => index !== indexToRemove));
	};

	const handleSyllabusChange = (index, field, value) => {
		const newSyllabus = [...editSyllabus];
		newSyllabus[index][field] = value;
		setEditSyllabus(newSyllabus);
	};

	const handleSaveSyllabus = async () => {
		setIsSavingSyllabus(true);
		try {
			const response = await api.put(`/courses/${id}/syllabus`, {
				syllabus: editSyllabus,
			});

			setCourse({ ...course, syllabus: response.data.syllabus });
			setIsEditingSyllabus(false);
		} catch (err) {
			console.error('Hiba a mentéskor', err);
			alert('Nem sikerült menteni a tematikát!');
		} finally {
			setIsSavingSyllabus(false);
		}
	};

	const cancelSyllabusEdit = () => {
		setEditSyllabus(course.syllabus || []);
		setIsEditingSyllabus(false);
	};

	if (isLoading)
		return (
			<div className='flex justify-center py-20'>
				<span className='loading loading-spinner loading-lg text-primary'></span>
			</div>
		);
	if (error)
		return (
			<div className='container mx-auto p-10'>
				<div className='alert alert-error'>{error}</div>
			</div>
		);
	if (!course) return null;

	const isOwner = course.user_role === 'owner';

	return (
		<div className='min-h-screen bg-base-200 pb-20'>
			{/* Hero section */}
			<div className='bg-base-100 border-b border-base-300'>
				<div className='container mx-auto px-4 py-12 flex flex-col md:flex-row gap-8 items-start'>
					{/* Course info */}
					<div className='flex-1 w-full'>
						{isEditingCourse ? (
							<form
								onSubmit={handleSaveCourse}
								className='bg-base-100 p-6 rounded-xl border border-base-300 shadow-sm'
							>
								<h2 className='text-2xl font-bold mb-6'>Kurzus adatainak szerkesztése</h2>

								<div className='form-control mb-4'>
									<label className='label'>
										<span className='label-text font-semibold'>Kurzus címe</span>
									</label>
									<input
										type='text'
										name='title'
										value={courseFormData.title}
										onChange={handleCourseFormChange}
										className='input input-bordered w-full'
										required
									/>
								</div>

								<div className='form-control mb-4'>
									<label className='label'>
										<span className='label-text font-semibold'>Leírás</span>
									</label>
									<textarea
										name='description'
										value={courseFormData.description}
										onChange={handleCourseFormChange}
										className='textarea textarea-bordered h-24'
										placeholder='Kurzus részletes leírása...'
									></textarea>
								</div>

								<div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
									<div className='form-control'>
										<label className='label'>
											<span className='label-text font-semibold'>Láthatóság</span>
										</label>
										<select
											name='visibility'
											value={courseFormData.visibility}
											onChange={handleCourseFormChange}
											className='select select-bordered w-full'
										>
											<option value='public'>Publikus</option>
											<option value='private'>Privát</option>
										</select>
									</div>

									<div className='form-control'>
										<label className='label'>
											<span className='label-text font-semibold'>
												Címkék (vesszővel elválasztva)
											</span>
										</label>
										<input
											type='text'
											name='tags'
											value={courseFormData.tags}
											onChange={handleCourseFormChange}
											className='input input-bordered w-full'
											placeholder='pl. react, programozás, web'
										/>
									</div>
								</div>

								<div className='form-control mb-6'>
									<label className='label'>
										<span className='label-text font-semibold'>
											Új borítókép (hagyd üresen, ha nem cseréled)
										</span>
									</label>
									<input
										type='file'
										accept='image/*'
										onChange={(e) => setCoverImageFile(e.target.files[0])}
										className='file-input file-input-bordered w-full'
									/>
								</div>

								<div className='flex gap-2 justify-end'>
									<button
										type='button'
										onClick={() => setIsEditingCourse(false)}
										className='btn btn-ghost'
									>
										Mégsem
									</button>
									<button
										type='submit'
										className='btn btn-primary'
										disabled={isSavingCourse}
									>
										{isSavingCourse ? (
											<span className='loading loading-spinner'></span>
										) : (
											'Változtatások mentése'
										)}
									</button>
								</div>
							</form>
						) : (
							<>
								<div className='flex justify-between items-start mb-4'>
									<div className='flex items-center gap-3'>
										{course.category_name && (
											<span className='badge badge-neutral'>{course.category_name}</span>
										)}
										<span
											className={`badge ${course.visibility === 'public' ? 'badge-success' : 'badge-ghost'} badge-outline`}
										>
											{course.visibility === 'public' ? 'Publikus' : 'Privát'}
										</span>
									</div>
									{isOwner && (
										<button
											onClick={startEditingCourse}
											className='btn btn-sm btn-outline'
										>
											Adatok szerkesztése
										</button>
									)}
								</div>

								<h1 className='text-4xl font-bold mb-4'>{course.title}</h1>
								<p className='text-base-content/70 text-lg mb-6'>
									{course.description || 'Nincs részletes leírás.'}
								</p>

								<div className='flex flex-wrap gap-2 mb-6'>
									{course.tags?.map((tag) => (
										<span key={tag.id} className='badge badge-outline'>
											#{tag.name}
										</span>
									))}
								</div>

								<div className='flex items-center gap-3 text-sm text-base-content/80'>
									<div className='avatar placeholder'>
										<div className='bg-primary text-primary-content rounded-full w-12 border border-base-300'>
											{course.creator_avatar_url ? (
												<img
													src={getImageUrl(course.creator_avatar_url)}
													alt='Oktató profilképe'
												/>
											) : (
												<span className='text-lg font-bold uppercase'>
													{course.creator_name.charAt(0)}
												</span>
											)}
										</div>
									</div>
									<div>
										<p className='font-semibold'>Oktató</p>
										<p>{course.creator_name}</p>
									</div>
								</div>
							</>
						)}
					</div>

					{/* Action card */}
					<div className='w-full md:w-[350px] shrink-0 card bg-base-100 shadow-2xl border border-base-200 overflow-hidden md:-mt-4 relative z-10'>
						<figure className='h-48 bg-blue-100'>
							{course.cover_image_url && (
								<img
									src={getImageUrl(course.cover_image_url)}
									alt={course.title}
									className='w-full h-full object-cover'
								/>
							)}
						</figure>
						<div className='card-body'>
							<h3 className='card-title text-lg border-b border-base-200 pb-2 mb-4'>
								Kurzus elérése
							</h3>

							{!isAuthenticated ? (
								<button
									onClick={() => navigate('/login')}
									className='btn btn-primary w-full'
								>
									Bejelentkezés a csatlakozáshoz
								</button>
							) : course.user_role ? (
								<button
									onClick={() => navigate(`/courses/${id}/learn`)}
									className='btn btn-success text-white w-full'
								>
									Tovább a Tanterembe
								</button>
							) : (
								<button className='btn btn-primary w-full'>Csatlakozás a kurzushoz</button>
							)}

							{course.user_role && (
								<p className='text-xs text-center text-success font-semibold mt-2'>
									Már tagja vagy ennek a kurzusnak (
									{course.user_role === 'owner' ? 'Tulajdonos' : 'Diák'}).
								</p>
							)}
						</div>
					</div>
				</div>
			</div>

			{/* --- Public info --- */}
			<div className='container mx-auto px-4 mt-12 max-w-4xl'>
				<div className='flex justify-between items-center mb-6'>
					<h2 className='text-2xl font-bold'>Általános információk</h2>

					{isOwner && !isEditingSyllabus && (
						<button
							onClick={() => setIsEditingSyllabus(true)}
							className='btn btn-sm btn-outline'
						>
							Tematika szerkesztése
						</button>
					)}
				</div>

				{isEditingSyllabus ? (
					/* ----- Editor ----- */
					<div className='bg-base-100 p-6 rounded-2xl shadow-sm border border-base-300'>
						{editSyllabus.length === 0 ? (
							<p className='text-center text-base-content/60 italic mb-4'>
								Még nincsenek elemek. Adj hozzá egyet!
							</p>
						) : (
							<div className='space-y-6 mb-6'>
								{editSyllabus.map((item, index) => (
									<div
										key={index}
										className='relative p-4 border border-base-200 rounded-lg bg-base-50'
									>
										<button
											onClick={() => handleRemoveSyllabusItem(index)}
											className='btn btn-sm btn-circle btn-ghost absolute top-2 right-2 text-error'
											title='Elem törlése'
										>
											✕
										</button>

										<div className='form-control mb-3 pr-8'>
											<label className='label'>
												<span className='label-text font-medium'>Cím / Témakör</span>
											</label>
											<input
												type='text'
												className='input input-sm input-bordered w-full'
												placeholder='Pl. 1. Modul: Bevezetés'
												value={item.title}
												onChange={(e) =>
													handleSyllabusChange(index, 'title', e.target.value)
												}
											/>
										</div>
										<div className='form-control'>
											<label className='label'>
												<span className='label-text font-medium'>
													Tartalom / Leírás
												</span>
											</label>
											<textarea
												className='textarea textarea-bordered w-full'
												placeholder='Írd le, miről lesz szó ebben a részben...'
												rows='3'
												value={item.content}
												onChange={(e) =>
													handleSyllabusChange(index, 'content', e.target.value)
												}
											></textarea>
										</div>
									</div>
								))}
							</div>
						)}

						<div className='flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t border-base-200'>
							<button
								onClick={handleAddSyllabusItem}
								className='btn btn-sm btn-secondary btn-outline w-full sm:w-auto'
							>
								+ Új elem hozzáadása
							</button>

							<div className='flex gap-2 w-full sm:w-auto'>
								<button
									onClick={cancelSyllabusEdit}
									className='btn btn-sm btn-ghost flex-1 sm:flex-none'
								>
									Mégsem
								</button>
								<button
									onClick={handleSaveSyllabus}
									className='btn btn-sm btn-primary flex-1 sm:flex-none'
									disabled={isSavingSyllabus}
								>
									{isSavingSyllabus ? (
										<span className='loading loading-spinner loading-xs'></span>
									) : (
										'Mentés'
									)}
								</button>
							</div>
						</div>
					</div>
				) : (
					/* ----- public content ----- */
					<div className='flex flex-col gap-3'>
						{course.syllabus && course.syllabus.length > 0 ? (
							course.syllabus.map((item, index) => (
								<div
									key={index}
									className='collapse collapse-arrow bg-base-100 border border-base-300 shadow-sm'
								>
									<input type='checkbox' />
									<div className='collapse-title text-lg font-semibold'>{item.title}</div>
									<div className='collapse-content text-base-content/70 whitespace-pre-wrap'>
										<p>{item.content}</p>
									</div>
								</div>
							))
						) : (
							<div className='bg-base-100 p-8 rounded-2xl shadow-sm border border-base-300 text-center'>
								<p className='text-base-content/60 italic'>
									Ehhez a kurzushoz nem tartoznak további információk.
								</p>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
