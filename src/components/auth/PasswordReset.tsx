// src/components/auth/PasswordReset.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAuth";
import { ToastContainer, toast } from "react-toastify";
import { ArrowLeft, Mail, Eye, EyeOff, Lock } from "lucide-react";
import {
  sbPasswordReset,
  sbPasswordUpdate,
} from "../../redux/slices/sbAuthSlice";
import { useAuth } from "../../hooks/useAuth";

interface LocationState {
  accessToken?: string;
  refreshToken?: string;
  verified?: boolean;
}

const PasswordReset: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();

  const [email, setEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [confirmVisible, setConfirmVisible] = useState<boolean>(false);
  const [isResetMode, setIsResetMode] = useState<boolean>(true); // true for email, false for password update

  const { isLoading, resetMessage, error, clearError, clearResetMsg } =
    useAuth();
  const locationState = location.state as LocationState;

  // Check if coming from email verification
  useEffect(() => {
    if (locationState?.verified && locationState?.accessToken) {
      setIsResetMode(false); // Switch to password update mode
    }
  }, [locationState]);

  // Handle success messages
  useEffect(() => {
    if (resetMessage) {
      toast.success(resetMessage, {
        position: "top-right",
        autoClose: 5000,
      });
    }
  }, [resetMessage]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }, [error]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailSubmit = async () => {
    clearError();

    if (!email) {
      toast.error("Please enter your email address", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    try {
      await dispatch(sbPasswordReset({ email })).unwrap();
      // Success message will be shown via useEffect
    } catch (error: any) {
      console.error("Password reset error:", error);
    }
  };

  const handlePasswordUpdate = async () => {
    clearError();

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in all fields", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    try {
      await dispatch(sbPasswordUpdate({ password: newPassword })).unwrap();

      toast.success("Password updated successfully!", {
        position: "top-right",
        autoClose: 3000,
      });

      // Redirect to login or home
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: any) {
      console.error("Password update error:", error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (isResetMode) {
        handleEmailSubmit();
      } else {
        handlePasswordUpdate();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <ToastContainer theme="light" />

      <div className="w-full max-w-md bg-white shadow-xl border border-gray-200 rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-center text-white">
          <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
            {isResetMode ? (
              <Mail className="w-8 h-8" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {isResetMode ? "Reset Password" : "Set New Password"}
          </h1>
          <p className="text-blue-100 text-sm">
            {isResetMode
              ? "Enter your email to receive a password reset link"
              : "Enter your new password below"}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          {isResetMode ? (
            // Email submission form
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Email address<span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="email"
                  className="mt-2 w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your email address"
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              <button
                onClick={handleEmailSubmit}
                disabled={isLoading}
                className="w-full px-4 py-3 bg-blue-600 rounded-2xl text-white font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600"
              >
                {isLoading ? "Sending..." : "Send Reset Link"}
              </button>
            </div>
          ) : (
            // Password update form
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  New Password<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative mt-2">
                  <input
                    type={passwordVisible ? "text" : "password"}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400 pr-12"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Enter new password"
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordVisible(!passwordVisible)}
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

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Confirm Password<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative mt-2">
                  <input
                    type={confirmVisible ? "text" : "password"}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-2xl text-base font-medium text-gray-900 placeholder-gray-400 transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400 pr-12"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Confirm new password"
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setConfirmVisible(!confirmVisible)}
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
              </div>

              <button
                onClick={handlePasswordUpdate}
                disabled={isLoading}
                className="w-full px-4 py-3 bg-blue-600 rounded-2xl text-white font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600"
              >
                {isLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          )}

          {/* Back to login */}
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
          </div>

          {isResetMode && (
            <div className="mt-6 text-center text-xs text-gray-500">
              <p>
                Remember your password?{" "}
                <Link to="/login" className="text-blue-600 hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PasswordReset;
