import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
	const location = useLocation();

	const { isAuthenticated, logout, user } = useContext(AuthContext);

	const getNavLinkClass = (path) => {
		const isActive = location.pathname === path;
		return `flex items-center h-full px-5 text-sm font-medium transition-colors hover:bg-base-200 ${
			isActive
				? 'border-b-2 border-primary text-primary'
				: 'border-b-2 border-transparent text-base-content'
		}`;
	};

	return (
		<div className='sticky top-0 z-50 h-14 bg-base-100 border-b border-base-300 flex items-center px-4'>
			{/* Logo/Title */}
			<div className='flex-none flex items-center mr-8'>
				<Link to='/' className='text-xl font-bold'>
					Elearning
				</Link>
			</div>

			{/* Menu */}
			<div className='flex-1 flex h-full'>
				<Link to='/' className={getNavLinkClass('/')}>
					Kezdőlap
				</Link>
				{isAuthenticated && (
					<Link to='/dashboard' className={getNavLinkClass('/dashboard')}>
						Dashboard
					</Link>
				)}
				{user?.isAdmin && (
					<Link to='/admin/categories' className={getNavLinkClass('/admin/categories')}>
						Kategóriák (Admin)
					</Link>
				)}
			</div>

			{/* User buttons */}
			<div className='flex-none flex h-full items-center gap-2'>
				{isAuthenticated ? (
					<div className='dropdown dropdown-end'>
						<div tabIndex={0} role='button' className='btn btn-ghost btn-circle avatar'>
							<div className='w-9 rounded-full border border-base-300'>
								{user?.avatarUrl ? (
									<img
										alt='Profil'
										src={`${import.meta.env.VITE_BACKEND_URL}${user.avatarUrl}`}
									/>
								) : (
									<div className='bg-primary text-primary-content flex items-center justify-center w-full h-full'>
										<span className='text-sm font-bold uppercase'>
											{user?.firstName?.charAt(0)}
										</span>
									</div>
								)}
							</div>
						</div>
						<ul
							tabIndex={0}
							className='menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-4 w-52 p-2 shadow-xl border border-base-200'
						>
							<li className='menu-title px-4 py-2 border-b border-base-200 mb-1'>
								<span className='text-base-content font-bold'>
									{user?.firstName} {user?.lastName}
								</span>
							</li>
							<li>
								<Link to='/profile'>Profilom</Link>
							</li>
							<li>
								<button onClick={logout} className='text-error mt-2'>
									Kijelentkezés
								</button>
							</li>
						</ul>
					</div>
				) : (
					<div className='flex gap-2'>
						<Link to='/login' className='btn btn-ghost btn-sm'>
							Bejelentkezés
						</Link>
						<Link to='/register' className='btn btn-primary btn-sm'>
							Regisztráció
						</Link>
					</div>
				)}
			</div>
		</div>
	);
}
