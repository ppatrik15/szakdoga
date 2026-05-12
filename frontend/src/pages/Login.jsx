import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Login() {
	const navigate = useNavigate();

	const { login } = useContext(AuthContext);

	const [formData, setFormData] = useState({
		email: '',
		password: '',
	});

	const [errors, setErrors] = useState({});
	const [isLoading, setIsLoading] = useState(false);

	const validateForm = () => {
		const newErrors = {};

		if (!formData.email) {
			newErrors.email = 'Az email cím megadása kötelező.';
		}

		if (!formData.password) {
			newErrors.password = 'A jelszó megadása kötelező.';
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });

		if (errors[e.target.name]) {
			setErrors({ ...errors, [e.target.name]: null, global: null });
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validateForm()) return;

		setIsLoading(true);

		try {
			const response = await api.post('/auth/login', formData);

			login(response.data.accessToken, response.data.refreshToken, response.data.user);

			navigate('/dashboard');
		} catch (err) {
			setErrors({
				...errors,
				global: err.response?.data?.message || 'Hibás email cím vagy jelszó!',
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='flex flex-grow items-center justify-center bg-base-200'>
			<div className='card w-[400px] bg-base-100 shadow-xl border border-base-300'>
				<div className='card-body'>
					<h2 className='card-title justify-center text-2xl mb-4'>Bejelentkezés</h2>

					{/* Backend error label */}
					{errors.global && (
						<div className='text-error text-sm font-semibold mb-4 text-center'>
							{errors.global}
						</div>
					)}

					<form onSubmit={handleSubmit}>
						{/* Email address */}
						<div className='mb-3'>
							<input
								type='email'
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
						<div className='mb-5'>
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

						<div className='card-actions justify-end'>
							<button
								type='submit'
								className='btn btn-primary w-full rounded-md'
								disabled={isLoading}
							>
								{isLoading ? <span className='loading loading-spinner'></span> : 'Belépés'}
							</button>
						</div>
					</form>

					<div className='text-center mt-4 text-sm'>
						Nincs még fiókod?{' '}
						<Link to='/register' className='text-primary hover:underline font-semibold'>
							Regisztrálj!
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
