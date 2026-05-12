import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateCourse from './pages/CreateCourse';
import ProtectedRoute from './components/ProtectedRoute';
import Categories from './pages/Categories';
import CourseDetails from './pages/CourseDetails';
import Profile from './pages/Profile';

function App() {
	return (
		<div className='flex flex-col min-h-screen bg-base-100'>
			<Navbar />

			<main className='flex-grow flex flex-col'>
				<Routes>
					{/* Public pages */}
					<Route path='/' element={<Home />} />
					<Route path='/login' element={<Login />} />
					<Route path='/register' element={<Register />} />
					<Route path='/courses/:id' element={<CourseDetails />} />

					{/* Private pages */}
					<Route
						path='/dashboard'
						element={
							<ProtectedRoute>
								<Dashboard />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/courses/new'
						element={
							<ProtectedRoute>
								<CreateCourse />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/admin/categories'
						element={
							<ProtectedRoute>
								<Categories />
							</ProtectedRoute>
						}
					/>
					<Route
						path='/profile'
						element={
							<ProtectedRoute>
								<Profile />
							</ProtectedRoute>
						}
					/>
				</Routes>
			</main>
		</div>
	);
}

export default App;
