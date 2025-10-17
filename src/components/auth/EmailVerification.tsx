// src/components/auth/EmailVerification.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useAuth";
import { ToastContainer, toast } from "react-toastify";
import { Mail, CheckCircle, RefreshCw, ArrowLeft } from "lucide-react";
import {
  sbResendVerificationEmail,
  sbVerifyUserEmail,
} from "../../redux/slices/sbAuthSlice";
import { useAuth } from "../../hooks/useAuth";

interface LocationState {
  email?: string;
  from?: string;
}

const EmailVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState<string>("");
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const {
    isLoading,
    error,
    verificationMessage,
    isAuthenticated,
    clearError,
    clearVerificationMsg,
  } = useAuth();

  const locationState = location.state as LocationState;

  // Get email from location state or URL params
  useEffect(() => {
    const emailFromState = locationState?.email;
    const emailFromParams = searchParams.get("email");
    const emailToUse = emailFromState || emailFromParams || "";
    setEmail(emailToUse);
  }, [locationState, searchParams]);

  // Handle email verification from URL (when user clicks email link)
  useEffect(() => {
    const accessToken = searchParams.get("access_token");
    const refreshToken = searchParams.get("refresh_token");
    const type = searchParams.get("type");

    if (accessToken && refreshToken && type === "signup") {
      setIsVerifying(true);

      dispatch(
        sbVerifyUserEmail({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
      )
        .unwrap()
        .then(() => {
          toast.success("Email verified successfully!", {
            position: "top-right",
            autoClose: 3000,
          });

          const redirectTo = locationState?.from || "/";
          setTimeout(() => navigate(redirectTo), 2000);
        })
        .catch((err: string) => {
          toast.error(err || "Email verification failed", {
            position: "top-right",
            autoClose: 5000,
          });
        })
        .finally(() => {
          setIsVerifying(false);
        });
    }
  }, [searchParams, dispatch, navigate, locationState]);

  // Handle cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Display error messages
  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }, [error]);

  // Display success messages
  useEffect(() => {
    if (verificationMessage) {
      toast.success(verificationMessage, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  }, [verificationMessage]);

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = locationState?.from || "/";
      navigate(redirectTo);
    }
  }, [isAuthenticated, navigate, locationState]);

  const handleResendVerification = () => {
    if (!email) {
      toast.error("Email address not found", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    clearError();

    dispatch(sbResendVerificationEmail({ email }))
      .unwrap()
      .then(() => {
        setResendCooldown(60); // 60 second cooldown
      })
      .catch((err: string) => {
        console.error("Resend verification error:", err);
      });
  };

  const handleBackToRegister = () => {
    navigate("/register");
  };

  const handleGoToLogin = () => {
    navigate("/login");
  };

  // If verifying from email link
  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white shadow-xl border border-gray-200 rounded-3xl overflow-hidden p-8">
          <div className="text-center">
            <div className="animate-spin mx-auto w-12 h-12 text-blue-600 mb-4">
              <RefreshCw className="w-full h-full" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verifying Email
            </h1>
            <p className="text-gray-600">
              Please wait while we verify your email address...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <ToastContainer theme="light" />

      <div className="w-full max-w-md bg-white shadow-xl border border-gray-200 rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-center text-white">
          <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
            <Mail className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Check Your Email</h1>
          <p className="text-blue-100 text-sm">
            We've sent a verification link to your email address
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          {email && (
            <div className="bg-gray-50 rounded-2xl p-4 mb-6">
              <p className="text-sm text-gray-600 text-center">
                Verification email sent to:
              </p>
              <p className="font-semibold text-gray-900 text-center break-all">
                {email}
              </p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Check your inbox
                </p>
                <p className="text-xs text-gray-600">
                  Look for an email from our team
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Click the verification link
                </p>
                <p className="text-xs text-gray-600">
                  This will confirm your email address
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Start using your account
                </p>
                <p className="text-xs text-gray-600">
                  You'll be automatically signed in
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleResendVerification}
              disabled={isLoading || resendCooldown > 0 || !email}
              className="w-full px-4 py-3 bg-blue-600 rounded-2xl text-white font-semibold hover:bg-blue-700 transition-all duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-600"
            >
              {isLoading
                ? "Sending..."
                : resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Resend Email"}
            </button>

            <button
              onClick={handleGoToLogin}
              className="w-full px-4 py-3 bg-gray-100 rounded-2xl text-gray-700 font-semibold hover:bg-gray-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-gray-500"
            >
              Go to Login
            </button>

            <button
              onClick={handleBackToRegister}
              className="w-full flex items-center justify-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Registration</span>
            </button>
          </div>

          <div className="mt-6 text-center text-xs text-gray-500">
            <p>
              Didn't receive the email? Check your spam folder or try resending.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
