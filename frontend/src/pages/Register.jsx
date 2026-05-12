import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
	const navigate = useNavigate();

	const [formData, setFormData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		password: '',
		confirmPassword: '',
	});

	const [errors, setErrors] = useState({});
	const [isLoading, setIsLoading] = useState(false);

	const validateForm = () => {
		const newErrors = {};

		// Name fields validation
		const hasWhitespaceAtEnds = (str) => /^\s|\s$/.test(str);
		if (!formData.firstName || !formData.lastName) {
			newErrors.name = 'A név kitöltése kötelező.';
		} else if (
			hasWhitespaceAtEnds(formData.firstName) ||
			hasWhitespaceAtEnds(formData.lastName)
		) {
			newErrors.name = 'A név nem kezdődhet és nem végződhet szóközzel.';
		}

		// Email validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!formData.email) {
			newErrors.email = 'Az email cím megadása kötelező.';
		} else if (/\s/.test(formData.email)) {
			newErrors.email = 'Az email cím nem tartalmazhat szóközt.';
		} else if (!emailRegex.test(formData.email)) {
			newErrors.email = 'Kérlek, adj meg egy érvényes email formátumot.';
		}

		// Password validation
		if (!formData.password) {
			newErrors.password = 'A jelszó megadása kötelező.';
		} else if (/\s/.test(formData.password)) {
			newErrors.password = 'A jelszó nem tartalmazhat szóközt.';
		} else if (formData.password.length < 8) {
			newErrors.password = 'A jelszónak legalább 8 karakter hosszúnak kell lennie.';
		} else if (
			!/[A-Z]/.test(formData.password) || // Nincs nagybetű
			!/[a-z]/.test(formData.password) || // Nincs kisbetű
			!/[^a-zA-Z0-9]/.test(formData.password) // Nincs speciális karakter (nem betű és nem szám)
		) {
			newErrors.password =
				'A jelszónak tartalmaznia kell kisbetűt, nagybetűt és speciális karaktert.';
		}

		// Confirm password validation
		if (formData.password !== formData.confirmPassword) {
			newErrors.confirmPassword = 'A két jelszó nem egyezik meg.';
		}

		setErrors(newErrors);

		return Object.keys(newErrors).length === 0;
	};

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });

		// remove error message for current field
		if (errors[e.target.name]) {
			setErrors({ ...errors, [e.target.name]: null, global: null });
		}
		if ((e.target.name === 'firstName' || e.target.name === 'lastName') && errors.name) {
			setErrors({ ...errors, name: null, global: null });
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validateForm()) return;

		setIsLoading(true);

		try {
			const { confirmPassword, ...payload } = formData;
			await api.post('/auth/register', payload);

			navigate('/login');
		} catch (err) {
			setErrors({
				...errors,
				global:
					err.response?.data?.message || 'Hiba történt a regisztráció során az adatbázisban.',
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='flex flex-grow items-center justify-center bg-base-200 py-10'>
			<div className='card w-[400px] bg-base-100 shadow-xl border border-base-300'>
				<div className='card-body'>
					<h2 className='card-title justify-center text-2xl mb-4'>Regisztráció</h2>

					{/* Backend error label */}
					{errors.global && (
						<div className='text-error text-sm font-semibold mb-4 text-center'>
							{errors.global}
						</div>
					)}

					<form onSubmit={handleSubmit}>
						{/* First and last name */}
						<div className='mb-3'>
							<div className='flex gap-2'>
								<input
									type='text'
									name='firstName'
									placeholder='Vezetéknév'
									className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
									value={formData.firstName}
									onChange={handleChange}
								/>
								<input
									type='text'
									name='lastName'
									placeholder='Keresztnév'
									className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
									value={formData.lastName}
									onChange={handleChange}
								/>
							</div>
							{errors.name && (
								<span className='text-error text-xs mt-1 block'>{errors.name}</span>
							)}
						</div>

						{/* Email address */}
						<div className='mb-3'>
							<input
								type='text'
								name='email'
								placeholder='Email cím'
								className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
								value={formData.email}
								onChange={handleChange}
							/>
							{errors.email && (
								<span className='text-error text-xs mt-1 block'>{errors.email}</span>
							)}
						</div>

						{/* Password */}
						<div className='mb-3'>
							<input
								type='password'
								name='password'
								placeholder='Jelszó'
								className={`input input-bordered w-full ${errors.password ? 'input-error' : ''}`}
								value={formData.password}
								onChange={handleChange}
							/>
							{errors.password && (
								<span className='text-error text-xs mt-1 block'>{errors.password}</span>
							)}
						</div>

						{/* Password confirmation */}
						<div className='mb-5'>
							<input
								type='password'
								name='confirmPassword'
								placeholder='Jelszó megerősítése'
								className={`input input-bordered w-full ${errors.confirmPassword ? 'input-error' : ''}`}
								value={formData.confirmPassword}
								onChange={handleChange}
							/>
							{errors.confirmPassword && (
								<span className='text-error text-xs mt-1 block'>
									{errors.confirmPassword}
								</span>
							)}
						</div>

						<div className='card-actions justify-end'>
							<button
								type='submit'
								className='btn btn-primary w-full rounded-md'
								disabled={isLoading}
							>
								{isLoading ? (
									<span className='loading loading-spinner'></span>
								) : (
									'Fiók létrehozása'
								)}
							</button>
						</div>
					</form>

					<div className='text-center mt-4 text-sm'>
						Már van fiókod?{' '}
						<Link to='/login' className='text-primary hover:underline font-semibold'>
							Jelentkezz be!
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
