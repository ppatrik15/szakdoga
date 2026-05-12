import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Categories() {
	const { user } = useContext(AuthContext);
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [newCategoryName, setNewCategoryName] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);
	const [success, setSuccess] = useState(null);

	const [refreshTrigger, setRefreshTrigger] = useState(0);

	useEffect(() => {
		if (!user || !user.isAdmin) {
			navigate('/dashboard');
		}
		const fetchCategories = async () => {
			try {
				const response = await api.get('/categories');
				setCategories(response.data.categories || response.data);
			} catch (err) {
				console.error('Hiba a kategóriák lekérésekor:', err);
			}
		};

		fetchCategories();
	}, [user, navigate, refreshTrigger]);

	const handleAddCategory = async (e) => {
		e.preventDefault();
		setError(null);
		setSuccess(null);
		setIsLoading(true);

		try {
			await api.post('/categories', { name: newCategoryName });
			setSuccess('Kategória sikeresen hozzáadva!');
			setNewCategoryName('');
			// fetchCategories();
			setRefreshTrigger((prev) => prev + 1);
		} catch (err) {
			setError(err.response?.data?.message || 'Hiba történt a mentés során.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='p-10 container mx-auto max-w-4xl'>
			<h2 className='text-3xl font-bold mb-8'>Kategóriák Kezelése (Admin)</h2>

			<div className='grid grid-cols-1 md:grid-cols-2 gap-10'>
				<div className='card bg-base-100 shadow-xl border border-base-300'>
					<div className='card-body'>
						<h3 className='card-title mb-4'>Új kategória hozzáadása</h3>
						{error && <div className='alert alert-error text-sm mb-4'>{error}</div>}
						{success && <div className='alert alert-success text-sm mb-4'>{success}</div>}

						<form onSubmit={handleAddCategory}>
							<div className='form-control mb-4'>
								<label className='label'>
									<span className='label-text font-semibold'>Kategória neve</span>
								</label>
								<input
									type='text'
									className='input input-bordered'
									placeholder='Pl. Informatika'
									value={newCategoryName}
									onChange={(e) => setNewCategoryName(e.target.value)}
									required
								/>
							</div>
							<button type='submit' className='btn btn-primary w-full' disabled={isLoading}>
								{isLoading ? (
									<span className='loading loading-spinner'></span>
								) : (
									'Hozzáadás'
								)}
							</button>
						</form>
					</div>
				</div>

				<div className='card bg-base-100 shadow-xl border border-base-300'>
					<div className='card-body'>
						<h3 className='card-title mb-4'>Létező kategóriák</h3>
						<div className='overflow-x-auto'>
							<table className='table table-zebra w-full'>
								<thead>
									<tr>
										<th>Név</th>
										<th>Slug (automata)</th>
									</tr>
								</thead>
								<tbody>
									{categories.map((cat) => (
										<tr key={cat.id}>
											<td className='font-medium'>{cat.name}</td>
											<td>
												<code className='text-xs bg-base-200 px-1 rounded'>
													{cat.slug}
												</code>
											</td>
										</tr>
									))}
									{categories.length === 0 && (
										<tr>
											<td colSpan='2' className='text-center italic opacity-50'>
												Nincs még kategória.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
