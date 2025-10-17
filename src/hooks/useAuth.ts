// src/hooks/useAuth.ts
import { useEffect, useCallback } from "react";
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import type { ThunkDispatch, AnyAction } from "@reduxjs/toolkit";
import { User, Session } from "@supabase/supabase-js";
import { sbOnAuthStateChange } from "../supabase/authController";
import {
  sbInitSession,
  setAuthSession,
  clearAuth,
  selectSbUser,
  selectSbSession,
  selectAuthStatus,
  selectAuthError,
  selectNeedsVerification,
  selectVerificationMessage,
  selectResetMessage,
  selectIsAuthenticated,
  selectIsInitialized,
  selectIsLoading,
  clearAuthError,
  clearVerificationMessage,
  clearResetMessage,
  AuthState,
} from "../redux/slices/sbAuthSlice";

// Hook return types
interface UseAuthReturn {
  user: User | null;
  session: Session | null;
  status: AuthState["status"];
  error: string | null;
  needsVerification: boolean;
  verificationMessage: string | null;
  resetMessage: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  clearError: () => void;
  clearVerificationMsg: () => void;
  clearResetMsg: () => void;
  initialize: () => void;
}

interface UsePermissionsReturn {
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
  isModerator: () => boolean;
}

interface UseProfileReturn {
  profile: Record<string, any>;
  email: string | undefined;
  emailVerified: string | undefined;
  createdAt: string | undefined;
  lastSignIn: string | undefined;
  getDisplayName: () => string;
  getAvatarUrl: () => string | null;
  isAuthenticated: boolean;
}

interface UseSessionReturn {
  session: Session | null;
  accessToken: string | undefined;
  refreshToken: string | undefined;
  expiresAt: number | undefined;
  expiresIn: number | undefined;
  isAuthenticated: boolean;
  isExpired: () => boolean;
  timeUntilExpiry: () => number | null;
  getAuthHeaders: () => Record<string, string>;
}

// Define RootState and AppDispatch types
interface RootState {
  sbAuth: AuthState;
}

type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/**
 * Main auth hook that provides authentication state and methods
 */
export const useAuth = (): UseAuthReturn => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectSbUser);
  const session = useAppSelector(selectSbSession);
  const status = useAppSelector(selectAuthStatus);
  const error = useAppSelector(selectAuthError);
  const needsVerification = useAppSelector(selectNeedsVerification);
  const verificationMessage = useAppSelector(selectVerificationMessage);
  const resetMessage = useAppSelector(selectResetMessage);
  const isInitialized = useAppSelector(selectIsInitialized);
  const isLoading = useAppSelector(selectIsLoading);

  // Calculate isAuthenticated based on both user and session
  const isAuthenticated = Boolean(user && session);

  // Actions
  const clearError = useCallback(() => dispatch(clearAuthError()), [dispatch]);
  const clearVerificationMsg = useCallback(
    () => dispatch(clearVerificationMessage()),
    [dispatch]
  );
  const clearResetMsg = useCallback(
    () => dispatch(clearResetMessage()),
    [dispatch]
  );

  // Initialize authentication
  const initialize = useCallback(() => {
    dispatch(sbInitSession());
  }, [dispatch]);

  // Initialize auth state on mount and set up auth state change listener
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Only initialize if not already initialized
        if (!isInitialized && !isLoading) {
          await dispatch(sbInitSession()).unwrap();
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      }
    };

    initAuth();

    // Set up auth state change listener
    const unsubscribe = sbOnAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session);

      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        if (session) {
          dispatch(setAuthSession({ user: session.user, session }));
        }
      } else if (event === "SIGNED_OUT") {
        dispatch(clearAuth());
      } else if (event === "USER_UPDATED") {
        // Get fresh user data on updates
        await dispatch(sbInitSession());
      }
    });

    // Clean up subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [dispatch, isInitialized, isLoading]);

  return {
    // State
    user,
    session,
    status,
    error,
    needsVerification,
    verificationMessage,
    resetMessage,
    isAuthenticated,
    isInitialized,
    isLoading,

    // Actions
    clearError,
    clearVerificationMsg,
    clearResetMsg,
    initialize,
  };
};

/**
 * Hook for checking if user has specific permissions
 */
export function usePermissions(): UsePermissionsReturn {
  const { user, isAuthenticated } = useAuth();

  const hasRole = useCallback(
    (role: string): boolean => {
      if (!isAuthenticated || !user) return false;
      return (
        user.app_metadata?.role === role || user.user_metadata?.role === role
      );
    },
    [user, isAuthenticated]
  );

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!isAuthenticated || !user) return false;
      const permissions =
        user.app_metadata?.permissions || user.user_metadata?.permissions || [];
      return permissions.includes(permission);
    },
    [user, isAuthenticated]
  );

  const isAdmin = useCallback((): boolean => {
    return hasRole("admin");
  }, [hasRole]);

  const isModerator = useCallback((): boolean => {
    return hasRole("moderator") || hasRole("admin");
  }, [hasRole]);

  return {
    hasRole,
    hasPermission,
    isAdmin,
    isModerator,
  };
}

/**
 * Hook for getting user profile information
 */
export function useProfile(): UseProfileReturn {
  const { user, isAuthenticated } = useAuth();

  const profile = user?.user_metadata || {};
  const email = user?.email;
  const emailVerified = user?.email_confirmed_at;
  const createdAt = user?.created_at;
  const lastSignIn = user?.last_sign_in_at;

  const getDisplayName = useCallback((): string => {
    if (!user) return "";
    return (
      profile.full_name ||
      profile.display_name ||
      profile.name ||
      email?.split("@")[0] ||
      "User"
    );
  }, [user, profile, email]);

  const getAvatarUrl = useCallback((): string | null => {
    if (!user) return null;
    return profile.avatar_url || profile.picture || null;
  }, [user, profile]);

  return {
    profile,
    email,
    emailVerified,
    createdAt,
    lastSignIn,
    getDisplayName,
    getAvatarUrl,
    isAuthenticated,
  };
}

/**
 * Hook for session management
 */
export function useSession(): UseSessionReturn {
  const { session, isAuthenticated } = useAuth();

  const accessToken = session?.access_token;
  const refreshToken = session?.refresh_token;
  const expiresAt = session?.expires_at;
  const expiresIn = session?.expires_in;

  const isExpired = useCallback((): boolean => {
    if (!expiresAt) return false;
    return Date.now() / 1000 >= expiresAt;
  }, [expiresAt]);

  const timeUntilExpiry = useCallback((): number | null => {
    if (!expiresAt) return null;
    const now = Date.now() / 1000;
    return Math.max(0, expiresAt - now);
  }, [expiresAt]);

  const getAuthHeaders = useCallback((): Record<string, string> => {
    if (!accessToken) return {};
    return {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };
  }, [accessToken]);

  return {
    session,
    accessToken,
    refreshToken,
    expiresAt,
    expiresIn,
    isAuthenticated,
    isExpired,
    timeUntilExpiry,
    getAuthHeaders,
  };
}
