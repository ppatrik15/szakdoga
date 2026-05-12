import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Profile() {
	const { user, login } = useContext(AuthContext);

	const [formData, setFormData] = useState({
		firstName: user?.firstName || '',
		lastName: user?.lastName || '',
		email: user?.email || '',
		password: '',
		confirmPassword: '',
	});

	const [errors, setErrors] = useState({});
	const [avatar, setAvatar] = useState(null);
	const [status, setStatus] = useState(null);
	const [isLoading, setIsLoading] = useState(false);

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
		if (errors[e.target.name]) {
			setErrors({ ...errors, [e.target.name]: null });
		}
	};

	const validateForm = () => {
		const newErrors = {};

		if (!formData.firstName) newErrors.firstName = 'A keresztnév megadása kötelező.';
		if (!formData.lastName) newErrors.lastName = 'A vezetéknév megadása kötelező.';
		if (!formData.email) newErrors.email = 'Az email cím megadása kötelező.';

		if (formData.password) {
			if (/\s/.test(formData.password)) {
				newErrors.password = 'A jelszó nem tartalmazhat szóközt.';
			} else if (formData.password.length < 8) {
				newErrors.password = 'A jelszónak legalább 8 karakter hosszúnak kell lennie.';
			} else if (
				!/[A-Z]/.test(formData.password) ||
				!/[a-z]/.test(formData.password) ||
				!/[^a-zA-Z0-9]/.test(formData.password)
			) {
				newErrors.password =
					'A jelszónak tartalmaznia kell kisbetűt, nagybetűt és speciális karaktert.';
			}

			if (formData.password !== formData.confirmPassword) {
				newErrors.confirmPassword = 'A két jelszó nem egyezik meg.';
			}
		}

		setErrors(newErrors);

		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validateForm()) return;

		setIsLoading(true);
		setStatus(null);

		const data = new FormData();

		Object.keys(formData).forEach((key) => {
			if (key !== 'confirmPassword' && formData[key]) {
				data.append(key, formData[key]);
			}
		});

		if (avatar) data.append('avatar', avatar);

		try {
			const res = await api.put('/users/me', data, {
				headers: { 'Content-Type': 'multipart/form-data' },
			});

			login(
				localStorage.getItem('accessToken'),
				localStorage.getItem('refreshToken'),
				res.data.user,
			);

			setStatus({ type: 'success', msg: 'Profil adatok sikeresen frissítve!' });

			setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
		} catch (err) {
			setStatus({
				type: 'error',
				msg: err.response?.data?.message || 'Hiba történt a mentés során.',
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='p-10 container mx-auto max-w-2xl'>
			<div className='card bg-base-100 shadow-xl border border-base-300'>
				<form onSubmit={handleSubmit} className='card-body'>
					<h2 className='card-title text-2xl mb-6'>Profil beállítások</h2>

					{status && (
						<div
							className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'} mb-4`}
						>
							{status.msg}
						</div>
					)}

					{/* Profilkép szerkesztő */}
					<div className='flex flex-col items-center gap-4 mb-6'>
						<div className='avatar'>
							<div className='w-24 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2'>
								{user?.avatarUrl ? (
									<img
										src={`${import.meta.env.VITE_BACKEND_URL}${user.avatarUrl}`}
										alt='Avatar'
									/>
								) : (
									<div className='bg-primary text-primary-content flex items-center justify-center w-full h-full text-3xl font-bold uppercase'>
										{user?.firstName?.charAt(0)}
									</div>
								)}
							</div>
						</div>
						<input
							type='file'
							accept='image/*'
							className='file-input file-input-bordered file-input-sm w-full max-w-xs'
							onChange={(e) => setAvatar(e.target.files[0])}
						/>
					</div>

					<div className='grid grid-cols-2 gap-4'>
						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-medium'>Vezetéknév</span>
							</label>
							<input
								type='text'
								name='lastName'
								className={`input input-bordered ${errors.lastName ? 'input-error' : ''}`}
								value={formData.lastName}
								onChange={handleChange}
							/>
							{errors.lastName && (
								<span className='text-error text-xs mt-1'>{errors.lastName}</span>
							)}
						</div>
						<div className='form-control'>
							<label className='label'>
								<span className='label-text font-medium'>Keresztnév</span>
							</label>
							<input
								type='text'
								name='firstName'
								className={`input input-bordered ${errors.firstName ? 'input-error' : ''}`}
								value={formData.firstName}
								onChange={handleChange}
							/>
							{errors.firstName && (
								<span className='text-error text-xs mt-1'>{errors.firstName}</span>
							)}
						</div>
					</div>

					<div className='form-control mt-2'>
						<label className='label'>
							<span className='label-text font-medium'>E-mail cím</span>
						</label>
						<input
							type='email'
							name='email'
							className={`input input-bordered ${errors.email ? 'input-error' : ''}`}
							value={formData.email}
							onChange={handleChange}
						/>
						{errors.email && <span className='text-error text-xs mt-1'>{errors.email}</span>}
					</div>

					<div className='divider my-6'>Jelszó módosítása</div>

					<div className='form-control'>
						<label className='label'>
							<span className='label-text font-medium'>Új jelszó</span>
						</label>
						<input
							type='password'
							name='password'
							placeholder='Hagyd üresen, ha nem akarod megváltoztatni'
							className={`input input-bordered ${errors.password ? 'input-error' : ''}`}
							value={formData.password}
							onChange={handleChange}
						/>
						{errors.password && (
							<span className='text-error text-xs mt-1'>{errors.password}</span>
						)}
					</div>

					<div className='form-control mt-2'>
						<label className='label'>
							<span className='label-text font-medium'>Új jelszó megerősítése</span>
						</label>
						<input
							type='password'
							name='confirmPassword'
							placeholder='Jelszó megerősítése'
							className={`input input-bordered ${errors.confirmPassword ? 'input-error' : ''}`}
							value={formData.confirmPassword}
							onChange={handleChange}
							disabled={!formData.password}
						/>
						{errors.confirmPassword && (
							<span className='text-error text-xs mt-1'>{errors.confirmPassword}</span>
						)}
					</div>

					<button className='btn btn-primary mt-8 w-full' disabled={isLoading}>
						{isLoading ? (
							<span className='loading loading-spinner'></span>
						) : (
							'Változtatások mentése'
						)}
					</button>
				</form>
			</div>
		</div>
	);
}
