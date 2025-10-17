// src/components/auth/LoginNew.tsx
import React, { useState, useEffect } from "react";
import {
  useNavigate,
  Link,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAuth";
import { ToastContainer, toast } from "react-toastify";
import { X, Eye, EyeOff } from "lucide-react";
import { sbLoginPassword } from "../../redux/slices/sbAuthSlice";
import { useAuth } from "../../hooks/useAuth";

interface LocationState {
  from?: string;
}

const Login: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const { isAuthenticated, isLoading, error, needsVerification, clearError } =
    useAuth();

  // Handle error from URL (e.g., from auth callback)
  useEffect(() => {
    const urlError = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");
    const emailFromUrl = searchParams.get("email");

    if (urlError) {
      // Clear the error from URL to prevent showing it again on refresh
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);

      // Show appropriate error message
      if (
        urlError === "access_denied" &&
        errorDescription?.includes("expired")
      ) {
        toast.error(
          "The verification link has expired. Please request a new one.",
          {
            position: "top-right",
            autoClose: 5000,
          }
        );
      } else if (errorDescription) {
        toast.error(errorDescription, {
          position: "top-right",
          autoClose: 5000,
        });
      }

      // Pre-fill email if provided
      if (emailFromUrl) {
        setEmail(emailFromUrl);
      }
    }
  }, [searchParams]);

  const locationState = location.state as LocationState;
  const from = locationState?.from || "/";

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setEmail(e.target.value);
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setPassword(e.target.value);
  const togglePasswordVisibility = () => setPasswordVisible((prev) => !prev);

  const handleLogin = async () => {
    // Clear any previous errors
    clearError();

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    try {
      await dispatch(sbLoginPassword({ email, password })).unwrap();
      toast.success("Logged in successfully", {
        position: "top-right",
        autoClose: 2000,
      });
      navigate(from);
    } catch (e: any) {
      const errorMessage = e as string;
      if (
        errorMessage.includes("verify your email") ||
        errorMessage.includes("email_confirmed_at")
      ) {
        toast.error("Please verify your email before logging in", {
          position: "top-right",
          autoClose: 5000,
        });
        setTimeout(() => {
          navigate("/verify-email", {
            state: {
              email: email,
              from: from,
            },
          });
        }, 2000);
      } else {
        toast.error(errorMessage || "Login failed", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from);
    }
  }, [isAuthenticated, navigate, from]);

  // Show error toasts
  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }, [error]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center">
      <main className="relative z-20 flex items-center justify-center w-full min-h-screen px-4">
        <div className="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-2xl border border-gray-200 p-8 my-8">
          <ToastContainer theme="light" />

          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors"
            type="button"
          >
            <X className="w-5 h-5" />
          </button>

          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Welcome Back
          </h1>

          <div className="space-y-6">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Email address<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="email"
                className="mt-2 w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400"
                value={email}
                onChange={handleEmailChange}
                onKeyPress={handleKeyPress}
                placeholder="Enter your email"
                disabled={isLoading}
                autoComplete="email"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Password<span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative mt-2">
                <input
                  type={passwordVisible ? "text" : "password"}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400 pr-12"
                  value={password}
                  onChange={handlePasswordChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your password"
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  disabled={isLoading}
                >
                  {passwordVisible ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-blue-600 rounded-2xl text-white font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600"
            >
              {isLoading ? "Logging in..." : "Log In"}
            </button>
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              New here?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-700 hover:underline"
              >
                Create account
              </Link>
            </p>
            <Link to="/reset-password">
              <p className="text-sm text-gray-600 hover:underline mt-2">
                Forgot Password?
              </p>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
