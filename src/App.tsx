// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import {
//   BrowserRouter,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";
// import { Provider, useDispatch, useSelector } from "react-redux";
// import { configureStore } from "@reduxjs/toolkit";
// import { setupListeners } from "@reduxjs/toolkit/query";
// import { useEffect, useMemo } from "react";
// import authReducer, {
//   sbInitSession,
//   selectIsInitialized,
// } from "./redux/slices/sbAuthSlice";
// import Index from "./pages/Index";
// import NotFound from "./pages/NotFound";
// import Login from "./components/auth/Login";
// import Register from "./components/auth/Register";
// import EmailVerification from "./components/auth/EmailVerification";
// import AuthCallback from "./components/auth/AuthCallback";
// import { useAuth } from "./hooks/useAuth";
// import { AppLayout } from "./components/layout/AppLayout";
// import { FileUploadWidget } from "./components/storage/FileUploadWidget";
// import { FileUploadConfig } from "./types/storage";

// const queryClient = new QueryClient();

// // Configure the Redux store
// const store = configureStore({
//   reducer: {
//     sbAuth: authReducer,
//     // Add other reducers here
//   },
//   // Add middleware, devTools, etc. as needed
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: false,
//     }),
// });

// // Enable refetchOnFocus/refetchOnReconnect behaviors
// setupListeners(store.dispatch);

// // Infer the `RootState` and `AppDispatch` types from the store itself
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

// // Component to handle authentication state and initialization
// const AuthInitializer: React.FC<{ children: React.ReactNode }> = ({
//   children,
// }) => {
//   const dispatch = useDispatch<AppDispatch>();
//   const isInitialized = useSelector(selectIsInitialized);

//   // Initialize auth state on app load
//   useEffect(() => {
//     const initializeAuth = async () => {
//       try {
//         await dispatch(sbInitSession()).unwrap();
//       } catch (error) {
//         console.error("Failed to initialize auth:", error);
//       }
//     };

//     if (!isInitialized) {
//       initializeAuth();
//     }
//   }, [dispatch, isInitialized]);

//   // Show loading state while initializing
//   if (!isInitialized) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   return <>{children}</>;
// };

// // Protected route component
// const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({
//   children,
// }) => {
//   const { isAuthenticated, isLoading } = useAuth();
//   const location = useLocation();

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   if (!isAuthenticated) {
//     // Redirect to login page with the return URL
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   return children;
// };

// // Component that provides file upload config with user-specific folder
// const FileUploadWithUserConfig: React.FC = () => {
//   const { user, isAuthenticated } = useAuth();

//   const config = useMemo<FileUploadConfig>(
//     () => ({
//       bucketName: import.meta.env.VITE_BUCKET_NAME,
//       supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
//       supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
//       maxFileSize: 6,
//       allowedFileTypes: ["image/jpeg", "image/png", "application/pdf", ".docx"],
//       // Use user UUID as folder path for security and isolation
//       folderPath: isAuthenticated && user ? user.id : "public",
//     }),
//     [user, isAuthenticated]
//   );

//   // Show loading if not authenticated yet
//   if (!isAuthenticated) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   return <FileUploadWidget config={config} />;
// };

// const App = () => {
//   return (
//     <Provider store={store}>
//       <QueryClientProvider client={queryClient}>
//         <TooltipProvider>
//           <Toaster />
//           <Sonner />
//           <BrowserRouter>
//             <AuthInitializer>
//               <Routes>
//                 {/* Public routes */}
//                 <Route path="/login" element={<Login />} />
//                 <Route path="/register" element={<Register />} />
//                 <Route path="/verify-email" element={<EmailVerification />} />
//                 <Route path="/auth/callback" element={<AuthCallback />} />

//                 {/* Protected routes */}
//                 <Route element={<AppLayout />}>
//                   <Route
//                     index
//                     element={
//                       <ProtectedRoute>
//                         <Index />
//                       </ProtectedRoute>
//                     }
//                   />
//                   <Route
//                     path="/file"
//                     element={
//                       <ProtectedRoute>
//                         <FileUploadWithUserConfig />
//                       </ProtectedRoute>
//                     }
//                   />
//                 </Route>

//                 {/* 404 Not Found */}
//                 <Route path="*" element={<NotFound />} />
//               </Routes>
//             </AuthInitializer>
//           </BrowserRouter>
//         </TooltipProvider>
//       </QueryClientProvider>
//     </Provider>
//   );
// };

// export default App;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useEffect, useState, useMemo } from "react";
import authReducer, {
  sbInitSession,
  selectIsInitialized,
} from "./redux/slices/sbAuthSlice";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import EmailVerification from "./components/auth/EmailVerification";
import AuthCallback from "./components/auth/AuthCallback";
import { useAuth } from "./hooks/useAuth";
import { AppLayout } from "./components/layout/AppLayout";
import { FileUploadWidget } from "./components/storage/FileUploadWidget";
import { FileUploadConfig } from "./types/storage";
// Import the better ProtectedRoute components
import { RequireAuth, RequireUnauth } from "./components/auth/ProtectedRoutes";

const queryClient = new QueryClient();

// Configure the Redux store
const store = configureStore({
  reducer: {
    sbAuth: authReducer,
    // Add other reducers here
  },
  // Add middleware, devTools, etc. as needed
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Enable refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Component to handle authentication state and initialization
const AuthInitializer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const isInitialized = useSelector(selectIsInitialized);

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await dispatch(sbInitSession()).unwrap();
      } catch (error) {
        console.error("Failed to initialize auth:", error);
      }
    };

    if (!isInitialized) {
      initializeAuth();
    }
  }, [dispatch, isInitialized]);

  // Show loading state while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return <>{children}</>;
};

// Component that provides file upload config with user-specific folder
const FileUploadWithUserConfig: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const config = useMemo<FileUploadConfig>(
    () => ({
      bucketName: import.meta.env.VITE_BUCKET_NAME,
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
      supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      maxFileSize: 6,
      allowedFileTypes: ["image/jpeg", "image/png", "application/pdf", ".docx"],
      // Use user UUID as folder path for security and isolation
      folderPath: isAuthenticated && user ? user.id : "public",
    }),
    [user, isAuthenticated]
  );

  return <FileUploadWidget config={config} />;
};

const App = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthInitializer>
              <Routes>
                {/* Public routes - require user to NOT be authenticated */}
                <Route
                  path="/login"
                  element={
                    <RequireUnauth>
                      <Login />
                    </RequireUnauth>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <RequireUnauth>
                      <Register />
                    </RequireUnauth>
                  }
                />
                <Route path="/verify-email" element={<EmailVerification />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                {/* Protected routes - require authentication and email verification */}
                <Route element={<AppLayout />}>
                  <Route
                    index
                    element={
                      <RequireAuth>
                        <Index />
                      </RequireAuth>
                    }
                  />

                  <Route
                    path="/file"
                    element={
                      <RequireAuth>
                        <FileUploadWithUserConfig />
                      </RequireAuth>
                    }
                  />

                  {/* Add more protected routes here */}
                </Route>

                {/* 404 Not Found */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthInitializer>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </Provider>
  );
};

export default App;
