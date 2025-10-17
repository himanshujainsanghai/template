// src/components/auth/RegisterNew.tsx
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAuth";
import { ToastContainer, toast } from "react-toastify";
import { X, Eye, EyeOff } from "lucide-react";
import {
  sbRegisterPassword,
  clearAuthError,
  clearVerificationMessage,
} from "../../redux/slices/sbAuthSlice";
import { useAuth } from "../../hooks/useAuth";

interface LocationState {
  from?: string;
}

interface FormErrors {
  email: string;
  password: string;
  confirm: string;
}

const RegisterNew: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirm, setConfirm] = useState<string>("");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [confirmVisible, setConfirmVisible] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormErrors>({
    email: "",
    password: "",
    confirm: "",
  });

  const {
    isLoading,
    error,
    needsVerification,
    verificationMessage,
    isAuthenticated,
    clearError,
    clearVerificationMsg,
  } = useAuth();

  const locationState = location.state as LocationState;
  const from = locationState?.from || "/";

  const handleLogin = () => navigate("/login");
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (value && !validateEmail(value)) {
      setErrors((prev) => ({
        ...prev,
        email: "Please enter a valid email address.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const handlePassChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (value && value.length < 6) {
      setErrors((prev) => ({
        ...prev,
        password: "Password must be at least 6 characters.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, password: "" }));
    }
  };

  const handleConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirm(value);
    if (value && password && value !== password) {
      setErrors((prev) => ({
        ...prev,
        confirm: "Passwords do not match.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, confirm: "" }));
    }
  };

  const togglePasswordVisibility = () => setPasswordVisible((prev) => !prev);
  const toggleConfirmVisibility = () => setConfirmVisible((prev) => !prev);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
      dispatch(clearVerificationMessage());
    };
  }, [dispatch]);

  // Handle error messages
  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }, [error]);

  // Handle verification messages
  useEffect(() => {
    if (verificationMessage && needsVerification) {
      toast.success(verificationMessage, {
        position: "top-right",
        autoClose: 5000,
      });
    }
  }, [verificationMessage, needsVerification]);

  // Redirect if needs verification
  useEffect(() => {
    if (needsVerification) {
      setTimeout(() => {
        navigate("/verify-email", {
          state: {
            email: email,
            from: from,
          },
        });
      }, 2000);
    }
  }, [needsVerification, email, from, navigate]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !needsVerification) {
      navigate(from);
    }
  }, [isAuthenticated, needsVerification, navigate, from]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = () => {
    // Clear previous errors
    clearError();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !password || !confirm) {
      toast.error("Please fill in all fields!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (password !== confirm) {
      toast.error("Passwords do not match.", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    dispatch(sbRegisterPassword({ email, password, name }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleRegister();
    }
  };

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
            Create Account
          </h1>

          <div className="space-y-6">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Full Name<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                type="text"
                className="mt-2 w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400"
                value={name}
                onChange={handleNameChange}
                onKeyPress={handleKeyPress}
                placeholder="Enter your full name"
                disabled={isLoading}
                autoComplete="name"
              />
            </div>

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
              {errors.email && (
                <p className="text-red-600 text-xs mt-1">{errors.email}</p>
              )}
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
                  onChange={handlePassChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your password"
                  disabled={isLoading}
                  autoComplete="new-password"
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
              {errors.password && (
                <p className="text-red-600 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">
                Confirm Password<span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative mt-2">
                <input
                  type={confirmVisible ? "text" : "password"}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400 pr-12"
                  value={confirm}
                  onChange={handleConfirmChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Confirm your password"
                  disabled={isLoading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={toggleConfirmVisibility}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  disabled={isLoading}
                >
                  {confirmVisible ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.confirm && (
                <p className="text-red-600 text-xs mt-1">{errors.confirm}</p>
              )}
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={handleRegister}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-blue-600 rounded-2xl text-white font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={handleLogin}
                className="font-medium text-blue-700 hover:underline"
                disabled={isLoading}
                type="button"
              >
                Log In
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegisterNew;
