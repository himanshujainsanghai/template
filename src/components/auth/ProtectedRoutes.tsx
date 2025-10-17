// src/components/auth/ProtectedRoute.tsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

interface LoadingSpinnerProps {
  message?: string;
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireVerification?: boolean;
  fallbackPath?: string;
  loadingComponent?: React.ComponentType<LoadingSpinnerProps>;
}


const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading..."
}) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600">{message}</p>
    </div>
  </div>
);

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requireVerification = true,
  fallbackPath = "/login",
  loadingComponent: LoadingComponent = LoadingSpinner,
}) => {
  const location = useLocation();
  const { isAuthenticated, isInitialized, isLoading, user, needsVerification } =
    useAuth();

  // Show loading while auth is being initialized
  if (!isInitialized || isLoading) {
    return <LoadingComponent message="Checking authentication..." />;
  }

  // If auth is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return (
      <Navigate to={fallbackPath} state={{ from: location.pathname }} replace />
    );
  }

  // If verification is required but user hasn't verified email
  if (
    requireAuth &&
    requireVerification &&
    isAuthenticated &&
    needsVerification
  ) {
    return (
      <Navigate
        to="/verify-email"
        state={{
          email: user?.email,
          from: location.pathname,
        }}
        replace
      />
    );
  }

  // If user is authenticated but shouldn't be (e.g., on login/register pages)
  if (!requireAuth && isAuthenticated) {
    const from = (location.state as any)?.from || "/";
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

// Helper components for different protection levels
export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <ProtectedRoute requireAuth={true} requireVerification={true}>
    {children}
  </ProtectedRoute>
);

export const RequireUnauth: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <ProtectedRoute requireAuth={false}>{children}</ProtectedRoute>;

export const RequireAuthNoVerification: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => (
  <ProtectedRoute requireAuth={true} requireVerification={false}>
    {children}
  </ProtectedRoute>
);
