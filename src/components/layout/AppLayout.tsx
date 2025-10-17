import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useAuth } from '../../hooks/useAuth';
import { useAppDispatch } from '../../hooks/useAuth';
import { sbInitSession } from '../../redux/slices/sbAuthSlice';
import { toast } from 'react-toastify';

// List of public routes that don't require authentication
const publicRoutes = ['/login', '/register', '/auth/callback', '/verify-email', '/reset-password'];

export const AppLayout = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  // Check authentication status when the component mounts
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Try to restore session if we have a valid token
        if (!isAuthenticated) {
          await dispatch(sbInitSession()).unwrap();
        }
      } catch (error) {
        console.error('Session check failed:', error);
      }
    };

    checkAuth();
  }, [dispatch, isAuthenticated]);

  // Redirect logic
  useEffect(() => {
    const isPublicRoute = publicRoutes.some(route => location.pathname.startsWith(route));
    
    if (!isLoading) {
      if (!isAuthenticated && !isPublicRoute) {
        // Redirect to login with the current path for redirect after login
        navigate('/login', { 
          state: { from: location.pathname + location.search },
          replace: true 
        });
      } else if (isAuthenticated && isPublicRoute) {
        // Redirect authenticated users away from auth pages
        navigate(location.state?.from || '/', { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
