// // src/components/auth/AuthCallback.tsx
// import React, { useEffect, useState } from "react";
// import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
// import { useAppDispatch } from "../../hooks/useAuth";
// import { toast } from "react-toastify";
// import { RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
// import { sbVerifyUserEmail, sbInitSession } from "../../redux/slices/sbAuthSlice";
// import { useAuth } from "../../hooks/useAuth";

// const AuthCallback: React.FC = () => {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const dispatch = useAppDispatch();
//   const [status, setStatus] = useState<"loading" | "success" | "error">(
//     "loading"
//   );
//   const [message, setMessage] = useState<string>("");

//   const { isAuthenticated, user } = useAuth();
//   const location = useLocation();

//   // Check if we have tokens in the URL but no authenticated user
//   useEffect(() => {
//     const checkAuthStatus = async () => {
//       const accessToken = searchParams.get('access_token');
//       const refreshToken = searchParams.get('refresh_token');

//       if (accessToken && refreshToken && !isAuthenticated) {
//         console.log('Tokens found but not authenticated, trying to restore session...');
//         try {
//           await dispatch(sbInitSession()).unwrap();
//         } catch (error) {
//           console.error('Failed to restore session:', error);
//         }
//       }
//     };

//     checkAuthStatus();
//   }, [dispatch, isAuthenticated, searchParams]);

//   useEffect(() => {
//     const handleAuthCallback = async () => {
//       try {
//         // Log all URL parameters for debugging
//         console.log('AuthCallback - URL Search Params:', Object.fromEntries(searchParams.entries()));

//         const code = searchParams.get('code');
//         const email = searchParams.get('email');
//         const type = searchParams.get('type') || 'signup';
//         const error = searchParams.get("error");
//         const errorDescription = searchParams.get("error_description");

//         // If there's an error, redirect to login with error message
//         if (error) {
//           console.error('Auth callback error:', { error, errorDescription, type });

//           // Clean up the URL
//           const cleanUrl = window.location.pathname;
//           window.history.replaceState({}, document.title, cleanUrl);

//           toast.error(errorDescription || 'Authentication failed. Please try again.', {
//             position: 'top-right',
//             autoClose: 5000,
//           });

//           navigate('/login', {
//             replace: true,
//             state: {
//               authError: errorDescription || error,
//               email: email || ''
//             }
//           });
//           return;
//         }

//         if (!code || !email) {
//           throw new Error("Missing verification code or email");
//         }

//         console.log('Processing email verification...', { code, email, type });

//         const result = await dispatch(
//           sbVerifyUserEmail({ code, email, type })
//         ).unwrap();

//         console.log('Email verification successful:', result);

//         setStatus("success");
//         setMessage("Email verified successfully! Welcome!");

//         toast.success("Email verified successfully! You're now logged in.", {
//           position: 'top-right',
//           autoClose: 3000,
//         });

//         // Force a session refresh to ensure we have the latest user data
//         await dispatch(sbInitSession()).unwrap();

//         // Navigate to the intended page or home
//         const from = location.state?.from || '/';
//         navigate(from, {
//           replace: true,
//           state: {
//             message: 'Email verified successfully!',
//             timestamp: Date.now()
//           }
//         });
//       } catch (error: any) {
//         console.error("Auth callback error:", error);
//         setStatus("error");
//         setMessage(error.message || "Authentication failed");

//         toast.error(error.message || "Authentication failed", {
//           position: "top-right",
//           autoClose: 5000,
//         });

//         // Show error message and redirect to login
//         toast.error(error.message || 'Authentication failed. Please try again.', {
//           position: 'top-right',
//           autoClose: 5000,
//         });

//         // Redirect to login after a short delay
//         setTimeout(() => {
//           navigate('/login', {
//             replace: true,
//             state: {
//               authError: error.message || 'Authentication failed',
//               email: searchParams.get('email')
//             }
//           });
//         }, 2000);
//       }
//     };

//     handleAuthCallback();
//   }, [searchParams, dispatch, navigate, location.state]);

//   // If already authenticated, redirect immediately
//   useEffect(() => {
//     if (isAuthenticated && status === "success") {
//       navigate("/", { replace: true });
//     }
//   }, [isAuthenticated, status, navigate]);

//   const getStatusIcon = () => {
//     switch (status) {
//       case "loading":
//         return <RefreshCw className="w-16 h-16 animate-spin text-blue-600" />;
//       case "success":
//         return <CheckCircle className="w-16 h-16 text-green-600" />;
//       case "error":
//         return <AlertCircle className="w-16 h-16 text-red-600" />;
//       default:
//         return <RefreshCw className="w-16 h-16 animate-spin text-blue-600" />;
//     }
//   };

//   const getStatusColor = () => {
//     switch (status) {
//       case "loading":
//         return "text-blue-600";
//       case "success":
//         return "text-green-600";
//       case "error":
//         return "text-red-600";
//       default:
//         return "text-blue-600";
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
//       <div className="w-full max-w-md bg-white shadow-xl border border-gray-200 rounded-3xl p-8">
//         <div className="text-center">
//           <div className="flex justify-center mb-6">{getStatusIcon()}</div>

//           <h1 className={`text-2xl font-bold mb-4 ${getStatusColor()}`}>
//             {status === "loading" && "Processing..."}
//             {status === "success" && "Success!"}
//             {status === "error" && "Authentication Failed"}
//           </h1>

//           {message && <p className="text-gray-600 mb-4">{message}</p>}

//           <div className="text-sm text-gray-500">
//             {status === "loading" &&
//               "Please wait while we verify your authentication..."}
//             {status === "success" && "Redirecting you to the app..."}
//             {status === "error" && "Redirecting you to login..."}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AuthCallback;

// src/components/auth/AuthCallback.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAuth";
import { toast } from "react-toastify";
import { RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import {
  sbVerifyUserEmail,
  sbInitSession,
  setLastVerification,
} from "../../redux/slices/sbAuthSlice";
import { useAuth } from "../../hooks/useAuth";

const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState<string>("");

  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // Check if we have tokens in the URL but no authenticated user
  useEffect(() => {
    const checkAuthStatus = async () => {
      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");

      if (accessToken && refreshToken && !isAuthenticated) {
        console.log(
          "Tokens found but not authenticated, trying to restore session..."
        );
        try {
          await dispatch(sbInitSession()).unwrap();
        } catch (error) {
          console.error("Failed to restore session:", error);
        }
      }
    };

    checkAuthStatus();
  }, [dispatch, isAuthenticated, searchParams]);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Log all URL parameters for debugging
        console.log(
          "AuthCallback - URL Search Params:",
          Object.fromEntries(searchParams.entries())
        );

        // Always try to initialize/refresh session first so we can short-circuit if already verified
        try {
          await dispatch(sbInitSession()).unwrap();
        } catch (e) {
          console.warn(
            "Initial session init during callback failed (non-fatal):",
            e
          );
        }

        // If we already have an authenticated, verified user, skip verification entirely
        if (isAuthenticated && user?.email_confirmed_at) {
          console.log(
            "User already authenticated and email confirmed. Skipping verification."
          );
          try {
            dispatch(setLastVerification({ method: "short_circuit" }));
          } catch {}
          setStatus("success");
          setMessage("Email verified successfully! Welcome!");
          const from = location.state?.from || "/";
          navigate(from, {
            replace: true,
            state: {
              message: "Email verified successfully!",
              timestamp: Date.now(),
            },
          });
          return;
        }

        // Extract all possible parameters from URL
        const token_hash = searchParams.get("token_hash");
        const access_token = searchParams.get("access_token");
        const refresh_token = searchParams.get("refresh_token");
        const code = searchParams.get("code"); // Legacy parameter
        const email = searchParams.get("email");
        const type = searchParams.get("type") || "signup";
        const error = searchParams.get("error");
        const errorDescription = searchParams.get("error_description");

        // If there's an error, redirect to login with error message
        if (error) {
          console.error("Auth callback error:", {
            error,
            errorDescription,
            type,
          });

          // Clean up the URL
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);

          toast.error(
            errorDescription || "Authentication failed. Please try again.",
            {
              position: "top-right",
              autoClose: 5000,
            }
          );

          navigate("/login", {
            replace: true,
            state: {
              authError: errorDescription || error,
              email: email || "",
            },
          });
          return;
        }

        console.log("Processing email verification...", {
          token_hash,
          access_token: access_token ? "present" : "missing",
          refresh_token: refresh_token ? "present" : "missing",
          code,
          email,
          type,
        });

        // Priority 1: Direct session tokens (newer Supabase versions)
        if (access_token && refresh_token) {
          console.log("Using direct session tokens for verification");
          const result = await dispatch(
            sbVerifyUserEmail({
              access_token,
              refresh_token,
              email,
              type,
            })
          ).unwrap();

          console.log("Direct session verification successful:", result);
        }
        // Priority 2: Token hash (standard email confirmation flow)
        else if (token_hash) {
          console.log("Using token_hash for verification");
          const result = await dispatch(
            sbVerifyUserEmail({
              token_hash,
              email,
              type,
            })
          ).unwrap();

          console.log("Token hash verification successful:", result);
        }
        // Priority 3: Legacy code parameter (fallback)
        else if (code && email) {
          console.log("Using legacy code parameter for verification");
          const result = await dispatch(
            sbVerifyUserEmail({
              code,
              email,
              type,
            })
          ).unwrap();

          console.log("Legacy code verification successful:", result);
        } else {
          throw new Error(
            "Missing verification parameters. Expected token_hash, access_token/refresh_token, or code with email."
          );
        }

        setStatus("success");
        setMessage("Email verified successfully! Welcome!");

        toast.success("Email verified successfully! You're now logged in.", {
          position: "top-right",
          autoClose: 3000,
        });

        // Force a session refresh to ensure we have the latest user data
        await dispatch(sbInitSession()).unwrap();

        // Navigate to the intended page or home
        const from = location.state?.from || "/";
        navigate(from, {
          replace: true,
          state: {
            message: "Email verified successfully!",
            timestamp: Date.now(),
          },
        });
      } catch (error: any) {
        console.error("Auth callback error:", error);
        setStatus("error");
        setMessage(error.message || "Authentication failed");

        toast.error(error.message || "Authentication failed", {
          position: "top-right",
          autoClose: 5000,
        });

        // Show error message and redirect to login
        toast.error(
          error.message || "Authentication failed. Please try again.",
          {
            position: "top-right",
            autoClose: 5000,
          }
        );

        // Redirect to login after a short delay
        setTimeout(() => {
          navigate("/login", {
            replace: true,
            state: {
              authError: error.message || "Authentication failed",
              email: searchParams.get("email"),
            },
          });
        }, 2000);
      }
    };

    handleAuthCallback();
  }, [searchParams, dispatch, navigate, location.state]);

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (isAuthenticated && status === "success") {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, status, navigate]);

  const getStatusIcon = () => {
    switch (status) {
      case "loading":
        return <RefreshCw className="w-16 h-16 animate-spin text-blue-600" />;
      case "success":
        return <CheckCircle className="w-16 h-16 text-green-600" />;
      case "error":
        return <AlertCircle className="w-16 h-16 text-red-600" />;
      default:
        return <RefreshCw className="w-16 h-16 animate-spin text-blue-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "loading":
        return "text-blue-600";
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      default:
        return "text-blue-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white shadow-xl border border-gray-200 rounded-3xl p-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">{getStatusIcon()}</div>

          <h1 className={`text-2xl font-bold mb-4 ${getStatusColor()}`}>
            {status === "loading" && "Processing..."}
            {status === "success" && "Success!"}
            {status === "error" && "Authentication Failed"}
          </h1>

          {message && <p className="text-gray-600 mb-4">{message}</p>}

          <div className="text-sm text-gray-500">
            {status === "loading" &&
              "Please wait while we verify your authentication..."}
            {status === "success" && "Redirecting you to the app..."}
            {status === "error" && "Redirecting you to login..."}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
