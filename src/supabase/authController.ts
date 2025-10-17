// src/supabase/authController.ts
import { supabase } from "./supabaseClient";
import { Session, User, AuthError } from "@supabase/supabase-js";

// Types
export interface SignInCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials {
  email: string;
  password: string;
  name: string;
  options?: {
    data?: Record<string, any>;
    emailRedirectTo?: string;
  };
}

export interface SignUpResponse {
  user: User | null;
  session: Session | null;
  needsVerification: boolean;
  message: string;
}

export interface SignInResponse {
  user: User;
  session: Session | null;
}

export interface ResendVerificationParams {
  email: string;
  options?: {
    emailRedirectTo?: string;
  };
}

export interface VerifyEmailParams {
  access_token?: string;
  refresh_token?: string;
  token_hash?: string;
  code?: string;
  email?: string;
  type?: string;
}

export interface ResetPasswordParams {
  email: string;
  options?: {
    redirectTo?: string;
  };
}

export interface UpdatePasswordParams {
  password: string;
}

export interface UpdateProfileParams {
  email?: string;
  data?: Record<string, any>;
}

export interface AuthHeaders {
  Authorization: string;
  "Content-Type": string;
}

export interface EmailCheckResult {
  exists: boolean;
  isVerified?: boolean;
}

export async function sbCheckEmailExists(
  email: string
): Promise<EmailCheckResult> {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    // Method 1: Try to sign in with a dummy password to check if email exists
    // This is a common pattern - if email doesn't exist, Supabase returns a specific error
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: "dummy-password-for-email-check-" + Math.random(),
    });

    if (error) {
      const errorMessage = error.message.toLowerCase();

      // If error mentions invalid credentials, email exists but password is wrong
      if (
        errorMessage.includes("invalid login credentials") ||
        errorMessage.includes("invalid credentials") ||
        errorMessage.includes("wrong password")
      ) {
        return { exists: true, isVerified: true };
      }

      // If error mentions email not confirmed, email exists but not verified
      if (
        errorMessage.includes("email not confirmed") ||
        errorMessage.includes("not verified")
      ) {
        return { exists: true, isVerified: false };
      }

      // If error mentions user not found or similar, email doesn't exist
      if (
        errorMessage.includes("user not found") ||
        errorMessage.includes("no user") ||
        errorMessage.includes("invalid email")
      ) {
        return { exists: false };
      }

      // For other errors, assume email doesn't exist (safer approach)
      console.warn("Unexpected error during email check:", error);
      return { exists: false };
    }

    // If no error (shouldn't happen with dummy password), assume exists
    return { exists: true, isVerified: true };
  } catch (error) {
    console.error("Email check error:", error);
    // On any unexpected error, return false to allow signup attempt
    return { exists: false };
  }
}

/**
 * Get current session
 */
export async function sbGetSession(): Promise<Session | null> {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error("Session error:", error);
    return null;
  }
}

/**
 * Get current user
 */
export async function sbGetUser(): Promise<User | null> {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  } catch (error) {
    console.error("Get user error:", error);
    return null;
  }
}

/**
 * Sign in with email and password
 */
export async function sbSignInWithPassword({
  email,
  password,
}: SignInCredentials): Promise<SignInResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Check if email is confirmed
    if (!data.user.email_confirmed_at) {
      throw new Error(
        "Please verify your email address before logging in. Check your inbox for a verification link."
      );
    }

    return {
      user: data.user,
      session: data.session,
    };
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
}

/**
 * Sign up with email and password
 */
// export async function sbSignUpWithPassword({
//   email,
//   password,
//   name,
//   options = {},
// }: SignUpCredentials): Promise<SignUpResponse> {
//   // Set default redirect URL if not provided
//   const siteUrl = window.location.origin;
//   const redirectTo =
//     options?.emailRedirectTo ||
//     `${siteUrl}/auth/callback?type=signup&email=${encodeURIComponent(email)}`;
//   try {
//     const { data, error } = await supabase.auth.signUp({
//       email,
//       password,
//       options: {
//         data: {
//           full_name: name,
//           ...options.data,
//         },
//         emailRedirectTo: redirectTo,
//       },
//     });

//     // If there's no error but no session, it means email confirmation is required
//     if (!error && !data.session) {
//       return {
//         user: data.user,
//         session: null,
//         needsVerification: true,
//         message:
//           "Registration successful! Please check your email to verify your account.",
//       };
//     }

//     if (error) throw error;

//     return {
//       user: data.user,
//       session: data.session,
//       needsVerification: !data.user?.email_confirmed_at,
//       message: data.user?.email_confirmed_at
//         ? "Registration successful! You're now logged in."
//         : "Registration successful! Please check your email to verify your account.",
//     };
//   } catch (error) {
//     console.error("Signup error:", error);
//     throw error;
//   }
// }

export async function sbSignUpWithPassword({
  email,
  password,
  name,
  options = {},
}: SignUpCredentials): Promise<SignUpResponse> {
  // Set default redirect URL if not provided
  const siteUrl = window.location.origin;
  const redirectTo =
    options?.emailRedirectTo ||
    `${siteUrl}/auth/callback?type=signup&email=${encodeURIComponent(email)}`;

  try {
    // Normalize email to avoid case-sensitive duplicates
    const normalizedEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: name,
          ...options.data,
        },
        emailRedirectTo: redirectTo,
      },
    });

    // Restrict duplicate registrations: map Supabase duplicate error to a hard stop
    if (error) {
      const msg = String(error.message || "").toLowerCase();
      if (
        msg.includes("already registered") ||
        msg.includes("user already exists")
      ) {
        throw new Error(
          "This email is already registered. Please log in or resend the verification email."
        );
      }
      throw error;
    }

    // If there's no error but no session, it means email confirmation is required
    if (!data.session) {
      return {
        user: data.user,
        session: null,
        needsVerification: true,
        message:
          "Registration successful! Please check your email to verify your account.",
      };
    }

    return {
      user: data.user,
      session: data.session,
      needsVerification: !data.user?.email_confirmed_at,
      message: data.user?.email_confirmed_at
        ? "Registration successful! You're now logged in."
        : "Registration successful! Please check your email to verify your account.",
    };
  } catch (error) {
    console.error("Signup error:", error);
    throw error;
  }
}

/**
 * Resend verification email
 */
export async function sbResendVerification({
  email,
  options = {},
}: ResendVerificationParams): Promise<string> {
  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        ...options,
      },
    });

    if (error) throw error;
    return "Verification email sent successfully. Please check your inbox.";
  } catch (error) {
    console.error("Resend verification error:", error);
    throw error;
  }
}

/**
 * Verify email with different token types
 * Supports multiple verification methods:
 * 1. Direct session tokens (access_token + refresh_token)
 * 2. Token hash (token_hash)
 * 3. Legacy code parameter
 */
export async function sbVerifyEmail({
  access_token,
  refresh_token,
  token_hash,
  code,
  email,
  type = "signup",
}: VerifyEmailParams): Promise<User> {
  try {
    console.log("sbVerifyEmail called with:", {
      hasAccessToken: !!access_token,
      hasRefreshToken: !!refresh_token,
      hasTokenHash: !!token_hash,
      hasCode: !!code,
      email,
      type,
    });

    // Early exit: if we already have a valid session with a verified email, return it
    try {
      const existing = await supabase.auth.getSession();
      const existingUser = existing.data.session?.user;
      if (existingUser?.email_confirmed_at) {
        console.log("Existing verified session found. Skipping verification.");
        return existingUser;
      }
    } catch (e) {
      // non-fatal
    }

    // Method 1: Direct session tokens (newest method)
    if (access_token && refresh_token) {
      console.log("Using setSession with access_token and refresh_token");

      const { data, error } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });

      if (error) {
        console.error("setSession error:", error);
        throw new Error("Invalid or expired session tokens");
      }

      if (!data?.user) {
        throw new Error("No user data received from session");
      }

      console.log("Session set successfully, user:", data.user.email);
      return data.user;
    }

    // Method 2: Token hash (standard method)
    else if (token_hash) {
      console.log("Using verifyOtp with token_hash");

      const { data, error } = await supabase.auth.verifyOtp({
        token_hash,
        type: type as
          | "signup"
          | "recovery"
          | "invite"
          | "email_change"
          | "magiclink",
      });

      if (error) {
        console.error("verifyOtp with token_hash error:", error);
        if (
          typeof error.message === "string" &&
          error.message.includes("Email link is invalid or has expired")
        ) {
          throw new Error("The verification link is invalid or has expired.");
        }
        throw error;
      }

      if (!data?.user) {
        throw new Error("No user data received from verification");
      }

      console.log("Token hash verification successful, user:", data.user.email);
      return data.user;
    }

    // Method 3: Legacy code + email (fallback method)
    else if (code && email) {
      console.log("Using verifyOtp with email and token (legacy code method)");

      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: type as
          | "signup"
          | "recovery"
          | "invite"
          | "email_change"
          | "magiclink",
      });

      if (error) {
        console.error("verifyOtp with email/token error:", error);
        if (
          typeof error.message === "string" &&
          error.message.includes("Email link is invalid or has expired")
        ) {
          // If the link has expired/invalid but a session exists and is verified, treat as success
          try {
            const post = await supabase.auth.getSession();
            const postUser = post.data.session?.user;
            if (postUser?.email_confirmed_at) {
              console.warn(
                "Link invalid/expired but existing verified session found. Treating as verified."
              );
              return postUser;
            }
          } catch {}
          throw new Error("The verification link is invalid or has expired.");
        }
        throw error;
      }

      if (!data?.user) {
        throw new Error("No user data received from verification");
      }

      console.log(
        "Email/token verification successful, user:",
        data.user.email
      );
      return data.user;
    }

    // No valid verification method found
    else {
      throw new Error(
        "Invalid verification parameters. Expected access_token+refresh_token, token_hash, or code+email."
      );
    }
  } catch (error) {
    console.error("Email verification error:", error);
    throw error;
  }
}

/**
 * Sign out
 */
export async function sbSignOut(): Promise<boolean> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
}

/**
 * Reset password
 */
export async function sbResetPassword({
  email,
  options = {},
}: ResetPasswordParams): Promise<string> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
      ...options,
    });

    if (error) throw error;
    return "Password reset email sent successfully. Please check your inbox.";
  } catch (error) {
    console.error("Password reset error:", error);
    throw error;
  }
}

/**
 * Update password
 */
export async function sbUpdatePassword({
  password,
}: UpdatePasswordParams): Promise<User> {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password,
    });

    if (error) throw error;
    if (!data.user)
      throw new Error("No user data returned after password update");

    return data.user;
  } catch (error) {
    console.error("Update password error:", error);
    throw error;
  }
}

/**
 * Update user profile
 */
export async function sbUpdateProfile({
  email,
  data: userData,
}: UpdateProfileParams): Promise<User> {
  try {
    const updates: any = {};

    if (email) updates.email = email;
    if (userData) updates.data = userData;

    const { data, error } = await supabase.auth.updateUser(updates);
    if (error) throw error;
    if (!data.user)
      throw new Error("No user data returned after profile update");

    return data.user;
  } catch (error) {
    console.error("Update profile error:", error);
    throw error;
  }
}

/**
 * Listen to auth state changes
 */
export function sbOnAuthStateChange(
  callback: (event: string, session: Session | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(async (event, session) => {
    console.log("Auth state changed:", event, session);
    callback(event, session);
  });

  // Return cleanup function
  return () => subscription.unsubscribe();
}

/**
 * Check if user needs email verification
 */
export function needsEmailVerification(user: User | null): boolean {
  return user !== null && !user.email_confirmed_at;
}

/**
 * Get auth headers for API calls
 */
export async function getAuthHeaders(): Promise<AuthHeaders> {
  try {
    const session = await sbGetSession();
    if (!session?.access_token) {
      throw new Error("No authentication token available");
    }

    return {
      Authorization: `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    };
  } catch (error) {
    console.error("Error getting auth headers:", error);
    throw error;
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const user = await sbGetUser();
    return !!user;
  } catch (error) {
    return false;
  }
}
