import { createContext, useState } from 'react';
import api from '../services/api';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export default function AuthProvider({ children }) {
	const [isAuthenticated, setIsAuthenticated] = useState(() => {
		return !!localStorage.getItem('accessToken');
	});

	const [user, setUser] = useState(() => {
		const savedUser = localStorage.getItem('user');
		return savedUser ? JSON.parse(savedUser) : null;
	});

	const login = (accessToken, refreshToken, userData) => {
		localStorage.setItem('accessToken', accessToken);
		localStorage.setItem('refreshToken', refreshToken);
		localStorage.setItem('user', JSON.stringify(userData));

		setUser(userData);
		setIsAuthenticated(true);
	};

	const logout = async () => {
		try {
			const refreshToken = localStorage.getItem('refreshToken');

			if (refreshToken) {
				await api.post('/auth/logout', { refreshToken });
			}
		} catch (error) {
			console.error('Hiba a kijelentkezéskor', error);
		} finally {
			localStorage.removeItem('accessToken');
			localStorage.removeItem('refreshToken');
			localStorage.removeItem('user');

			setUser(null);
			setIsAuthenticated(false);
		}
	};

	return (
		<AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
			{children}
		</AuthContext.Provider>
	);
}
