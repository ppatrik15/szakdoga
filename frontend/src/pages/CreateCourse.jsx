import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateCourse() {
	const navigate = useNavigate();

	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [visibility, setVisibility] = useState('private');
	const [categoryId, setCategoryId] = useState('');
	const [coverImage, setCoverImage] = useState(null);

	const [tags, setTags] = useState([]);
	const [tagInput, setTagInput] = useState('');

	const [categories, setCategories] = useState([]);
	const [error, setError] = useState(null);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		const fetchCategories = async () => {
			try {
				const response = await api.get('/categories');
				setCategories(response.data.categories || response.data);
			} catch (err) {
				console.error('Error while fetching categories: ', err);
			}
		};
		fetchCategories();
	}, []);

	const handleFileChange = (e) => {
		if (e.target.files && e.target.files[0]) {
			setCoverImage(e.target.files[0]);
		}
	};

	const handleTagKeyDown = (e) => {
		if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault();
			const newTag = tagInput.trim().toLowerCase();

			if (newTag && !tags.includes(newTag)) {
				setTags([...tags, newTag]);
			}
			setTagInput('');
		}
	};

	const removeTag = (tagToRemove) => {
		setTags(tags.filter((tag) => tag !== tagToRemove));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);

		if (!title) {
			setError('A kurzus címének megadása kötelező!');
			return;
		}

		setIsLoading(true);
		try {
			const formData = new FormData();
			formData.append('title', title);
			formData.append('description', description);
			formData.append('visibility', visibility);

			if (categoryId) {
				formData.append('categoryId', categoryId);
			}

			if (coverImage) {
				formData.append('coverImage', coverImage);
			}

			if (tags.length > 0) {
				formData.append('tags', JSON.stringify(tags));
			}

			await api.post('/courses', formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
				},
			});

			navigate('/dashboard');
		} catch (err) {
			setError(err.response?.data?.message || 'Hiba történt a kurzus létrehozásakor.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='flex-grow p-10 bg-base-200 flex justify-center items-start'>
			<div className='card w-full max-w-2xl bg-base-100 shadow-xl border border-base-300 mt-10'>
				<div className='card-body'>
					<h2 className='card-title text-2xl mb-6'>Új kurzus létrehozása</h2>

					{error && (
						<div className='alert alert-error text-sm p-3 mb-4 rounded-md'>{error}</div>
					)}

					<form onSubmit={handleSubmit} className='flex flex-col gap-4'>
						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>
									Kurzus címe <span className='text-error'>*</span>
								</span>
							</label>
							<input
								type='text'
								placeholder='Pl. Bevezetés a React programozásba'
								className='input input-bordered w-full'
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								required
							/>
						</div>

						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>Kategória (Opcionális)</span>
							</label>
							<select
								className='select select-bordered w-full'
								value={categoryId}
								onChange={(e) => setCategoryId(e.target.value)}
							>
								<option value=''>Válassz kategóriát...</option>
								{categories.map((cat) => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</select>
						</div>

						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>Címkék (Tags)</span>
								<span className='label-text-alt text-base-content/60'>
									Nyomj Entert vagy Vesszőt a hozzáadáshoz
								</span>
							</label>
							<div className='flex flex-col gap-2'>
								<input
									type='text'
									placeholder='Pl. programozás, react, kezdő'
									className='input input-bordered w-full'
									value={tagInput}
									onChange={(e) => setTagInput(e.target.value)}
									onKeyDown={handleTagKeyDown}
								/>
								{tags.length > 0 && (
									<div className='flex flex-wrap gap-2 mt-1'>
										{tags.map((tag, index) => (
											<div
												key={index}
												className='badge badge-primary badge-outline gap-1 p-3'
											>
												{tag}
												<button
													type='button'
													onClick={() => removeTag(tag)}
													className='hover:bg-primary hover:text-white rounded-full w-4 h-4 flex items-center justify-center text-xs'
												>
													✕
												</button>
											</div>
										))}
									</div>
								)}
							</div>
						</div>

						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>Leírás</span>
							</label>
							<textarea
								placeholder='Miről szól a kurzusod?'
								className='textarea textarea-bordered h-24'
								value={description}
								onChange={(e) => setDescription(e.target.value)}
							></textarea>
						</div>

						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>Borítókép (Opcionális)</span>
							</label>
							<input
								type='file'
								accept='image/*'
								className='file-input file-input-bordered w-full max-w-xs'
								onChange={handleFileChange}
							/>
						</div>

						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-semibold'>Láthatóság</span>
							</label>
							<div className='flex gap-4'>
								<label className='label cursor-pointer justify-start gap-2'>
									<input
										type='radio'
										value='private'
										className='radio radio-primary'
										checked={visibility === 'private'}
										onChange={() => setVisibility('private')}
									/>
									<span className='label-text'>Privát (Csak meghívott diákok)</span>
								</label>
								<label className='label cursor-pointer justify-start gap-2'>
									<input
										type='radio'
										value='public'
										className='radio radio-primary'
										checked={visibility === 'public'}
										onChange={() => setVisibility('public')}
									/>
									<span className='label-text'>
										Publikus (Bárki láthatja és csatlakozhat)
									</span>
								</label>
							</div>
						</div>

						<div className='card-actions justify-end mt-4'>
							<button
								type='button'
								onClick={() => navigate(-1)}
								className='btn btn-ghost rounded-md'
							>
								Mégse
							</button>
							<button
								type='submit'
								className='btn btn-primary rounded-md'
								disabled={isLoading}
							>
								{isLoading ? (
									<span className='loading loading-spinner'></span>
								) : (
									'Kurzus létrehozása'
								)}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
