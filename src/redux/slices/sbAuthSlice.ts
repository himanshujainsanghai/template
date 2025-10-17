// // src/redux/slices/sbAuthSlice.ts
// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import { User, Session } from "@supabase/supabase-js";
// import {
//   sbGetSession,
//   sbGetUser,
//   sbSignInWithPassword,
//   sbSignUpWithPassword,
//   sbSignOut,
//   sbResendVerification,
//   sbVerifyEmail,
//   sbResetPassword,
//   sbUpdatePassword,
//   sbUpdateProfile,
//   SignInCredentials,
//   SignUpCredentials,
//   SignInResponse,
//   SignUpResponse,
//   ResendVerificationParams,
//   VerifyEmailParams,
//   ResetPasswordParams,
//   UpdatePasswordParams,
//   UpdateProfileParams,
// } from "../../supabase/authController";

// // State interface
// export interface AuthState {
//   user: User | null;
//   session: Session | null;
//   status: "idle" | "loading" | "authenticated" | "unauthenticated";
//   error: string | null;
//   needsVerification: boolean;
//   verificationMessage: string | null;
//   resetMessage: string | null;
//   isInitialized: boolean;
// }

// // Initial state
// const initialState: AuthState = {
//   user: null,
//   session: null,
//   status: "idle",
//   error: null,
//   needsVerification: false,
//   verificationMessage: null,
//   resetMessage: null,
//   isInitialized: false,
// };

// // Async thunks
// export const sbInitSession = createAsyncThunk<
//   { user: User | null; session: Session | null },
//   void,
//   { rejectValue: string }
// >("sbAuth/init", async (_, { rejectWithValue }) => {
//   try {
//     const user = await sbGetUser();
//     const session = await sbGetSession();
//     return { user, session };
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Failed to initialize session");
//   }
// });

// export const sbLoginPassword = createAsyncThunk<
//   SignInResponse,
//   SignInCredentials,
//   { rejectValue: string }
// >("sbAuth/loginPassword", async ({ email, password }, { rejectWithValue }) => {
//   try {
//     const result = await sbSignInWithPassword({ email, password });
//     return result;
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Login failed");
//   }
// });

// export const sbRegisterPassword = createAsyncThunk<
//   SignUpResponse,
//   SignUpCredentials,
//   { rejectValue: string }
// >(
//   "sbAuth/registerPassword",
//   async ({ email, password, name, options }, { rejectWithValue }) => {
//     try {
//       const result = await sbSignUpWithPassword({
//         email,
//         password,
//         name,
//         options,
//       });
//       return result;
//     } catch (error: any) {
//       return rejectWithValue(error.message || "Registration failed");
//     }
//   }
// );

// export const sbResendVerificationEmail = createAsyncThunk<
//   string,
//   ResendVerificationParams,
//   { rejectValue: string }
// >(
//   "sbAuth/resendVerification",
//   async ({ email, options }, { rejectWithValue }) => {
//     try {
//       const message = await sbResendVerification({ email, options });
//       return message;
//     } catch (error: any) {
//       return rejectWithValue(
//         error.message || "Failed to resend verification email"
//       );
//     }
//   }
// );

// export const sbVerifyUserEmail = createAsyncThunk<
//   { user: User | null; session: Session | null },
//   { access_token?: string; refresh_token?: string; code?: string; email?: string; type?: string },
//   { rejectValue: string }
// >(
//   "sbAuth/verifyEmail",
//   async ({ access_token, refresh_token, code, email, type }, { rejectWithValue }) => {
//     try {
//       const user = await sbVerifyEmail({
//         access_token,
//         refresh_token,
//         code,
//         email,
//         type
//       });

//       // Get fresh session after verification
//       const session = await sbGetSession();

//       if (!user) {
//         throw new Error('No user returned after verification');
//       }

//       console.log('Verification successful, user:', user.email);
//       return { user, session };
//     } catch (error: any) {
//       console.error('Verification error:', error);
//       return rejectWithValue(error.message || "Email verification failed");
//     }
//   }
// );

// export const sbLogout = createAsyncThunk<
//   boolean,
//   void,
//   { rejectValue: string }
// >("sbAuth/logout", async (_, { rejectWithValue }) => {
//   try {
//     await sbSignOut();
//     return true;
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Logout failed");
//   }
// });

// export const sbPasswordReset = createAsyncThunk<
//   string,
//   ResetPasswordParams,
//   { rejectValue: string }
// >("sbAuth/passwordReset", async ({ email, options }, { rejectWithValue }) => {
//   try {
//     const message = await sbResetPassword({ email, options });
//     return message;
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Password reset failed");
//   }
// });

// export const sbPasswordUpdate = createAsyncThunk<
//   User,
//   UpdatePasswordParams,
//   { rejectValue: string }
// >("sbAuth/passwordUpdate", async ({ password }, { rejectWithValue }) => {
//   try {
//     const user = await sbUpdatePassword({ password });
//     return user;
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Password update failed");
//   }
// });

// export const sbProfileUpdate = createAsyncThunk<
//   User,
//   UpdateProfileParams,
//   { rejectValue: string }
// >("sbAuth/profileUpdate", async ({ email, data }, { rejectWithValue }) => {
//   try {
//     const user = await sbUpdateProfile({ email, data });
//     return user;
//   } catch (error: any) {
//     return rejectWithValue(error.message || "Profile update failed");
//   }
// });

// // Auth slice
// const authSlice = createSlice({
//   name: "sbAuth",
//   initialState,
//   reducers: {
//     // Synchronous actions
//     clearAuthError: (state) => {
//       state.error = null;
//     },
//     clearVerificationMessage: (state) => {
//       state.verificationMessage = null;
//     },
//     clearResetMessage: (state) => {
//       state.resetMessage = null;
//     },
//     setAuthSession: (
//       state,
//       action: PayloadAction<{ user: User | null; session: Session | null }>
//     ) => {
//       const { user, session } = action.payload;
//       state.user = user;
//       state.session = session;
//       state.status = user ? "authenticated" : "unauthenticated";
//       state.needsVerification = user ? !user.email_confirmed_at : false;
//     },
//     clearAuth: (state) => {
//       state.user = null;
//       state.session = null;
//       state.status = "unauthenticated";
//       state.needsVerification = false;
//       state.error = null;
//       state.verificationMessage = null;
//       state.resetMessage = null;
//     },
//     setInitialized: (state) => {
//       state.isInitialized = true;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // Initialize session
//       .addCase(sbInitSession.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbInitSession.fulfilled, (state, action) => {
//         const { user, session } = action.payload;
//         state.user = user;
//         state.session = session;
//         state.status = user ? "authenticated" : "unauthenticated";
//         state.needsVerification = user ? !user.email_confirmed_at : false;
//         state.isInitialized = true;
//       })
//       .addCase(sbInitSession.rejected, (state, action) => {
//         state.user = null;
//         state.session = null;
//         state.status = "unauthenticated";
//         state.error = action.payload || "Initialization failed";
//         state.isInitialized = true;
//       })

//       // Login
//       .addCase(sbLoginPassword.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbLoginPassword.fulfilled, (state, action) => {
//         const { user, session } = action.payload;
//         state.user = user;
//         state.session = session;
//         state.status = "authenticated";
//         state.needsVerification = !user.email_confirmed_at;
//         state.error = null;
//       })
//       .addCase(sbLoginPassword.rejected, (state, action) => {
//         state.user = null;
//         state.session = null;
//         state.status = "unauthenticated";
//         state.error = action.payload || "Login failed";
//       })

//       // Registration
//       .addCase(sbRegisterPassword.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbRegisterPassword.fulfilled, (state, action) => {
//         const { user, session, needsVerification, message } = action.payload;

//         if (needsVerification) {
//           // User needs to verify email - don't authenticate yet
//           state.user = null;
//           state.session = null;
//           state.status = "unauthenticated";
//           state.needsVerification = true;
//           state.verificationMessage = message;
//         } else {
//           // Email already verified (e.g., in development) - authenticate
//           state.user = user;
//           state.session = session;
//           state.status = "authenticated";
//           state.needsVerification = false;
//           state.verificationMessage = message;
//         }
//         state.error = null;
//       })
//       .addCase(sbRegisterPassword.rejected, (state, action) => {
//         state.user = null;
//         state.session = null;
//         state.status = "unauthenticated";
//         state.needsVerification = false;
//         state.error = action.payload || "Registration failed";
//       })

//       // Resend verification
//       .addCase(sbResendVerificationEmail.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbResendVerificationEmail.fulfilled, (state, action) => {
//         state.status = "unauthenticated";
//         state.verificationMessage = action.payload;
//         state.error = null;
//       })
//       .addCase(sbResendVerificationEmail.rejected, (state, action) => {
//         state.status = "unauthenticated";
//         state.error = action.payload || "Resend verification failed";
//       })

//       // Email verification
//       .addCase(sbVerifyUserEmail.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbVerifyUserEmail.fulfilled, (state, action) => {
//         const { user, session } = action.payload;
//         state.user = user;
//         state.session = session;
//         state.status = "authenticated";
//         state.needsVerification = false;
//         state.verificationMessage = "Email verified successfully! Welcome!";
//         state.error = null;
//       })
//       .addCase(sbVerifyUserEmail.rejected, (state, action) => {
//         state.error = action.payload || "Email verification failed";
//         state.status = "unauthenticated";
//       })

//       // Logout
//       .addCase(sbLogout.pending, (state) => {
//         state.status = "loading";
//       })
//       .addCase(sbLogout.fulfilled, (state) => {
//         state.user = null;
//         state.session = null;
//         state.status = "unauthenticated";
//         state.needsVerification = false;
//         state.error = null;
//         state.verificationMessage = null;
//         state.resetMessage = null;
//       })
//       .addCase(sbLogout.rejected, (state, action) => {
//         // Even if logout fails, clear local state
//         state.user = null;
//         state.session = null;
//         state.status = "unauthenticated";
//         state.needsVerification = false;
//         state.error = action.payload || "Logout failed";
//       })

//       // Password reset
//       .addCase(sbPasswordReset.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbPasswordReset.fulfilled, (state, action) => {
//         state.status = "unauthenticated";
//         state.resetMessage = action.payload;
//         state.error = null;
//       })
//       .addCase(sbPasswordReset.rejected, (state, action) => {
//         state.status = "unauthenticated";
//         state.error = action.payload || "Password reset failed";
//       })

//       // Password update
//       .addCase(sbPasswordUpdate.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbPasswordUpdate.fulfilled, (state, action) => {
//         state.user = action.payload;
//         state.status = "authenticated";
//         state.resetMessage = "Password updated successfully!";
//         state.error = null;
//       })
//       .addCase(sbPasswordUpdate.rejected, (state, action) => {
//         state.error = action.payload || "Password update failed";
//       })

//       // Profile update
//       .addCase(sbProfileUpdate.pending, (state) => {
//         state.status = "loading";
//         state.error = null;
//       })
//       .addCase(sbProfileUpdate.fulfilled, (state, action) => {
//         state.user = action.payload;
//         state.status = "authenticated";
//         state.error = null;
//       })
//       .addCase(sbProfileUpdate.rejected, (state, action) => {
//         state.error = action.payload || "Profile update failed";
//       });
//   },
// });

// // Actions
// export const {
//   clearAuthError,
//   clearVerificationMessage,
//   clearResetMessage,
//   setAuthSession,
//   clearAuth,
//   setInitialized,
// } = authSlice.actions;

// // Selectors
// export const selectSbUser = (state: { sbAuth: AuthState }) => state.sbAuth.user;
// export const selectSbSession = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.session;
// export const selectAuthStatus = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.status;
// export const selectAuthError = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.error;
// export const selectNeedsVerification = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.needsVerification;
// export const selectVerificationMessage = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.verificationMessage;
// export const selectResetMessage = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.resetMessage;
// export const selectIsAuthenticated = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.status === "authenticated";
// export const selectIsInitialized = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.isInitialized;
// export const selectIsLoading = (state: { sbAuth: AuthState }) =>
//   state.sbAuth.status === "loading";

// export default authSlice.reducer;

// src/redux/slices/sbAuthSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { User, Session } from "@supabase/supabase-js";
import {
  sbGetSession,
  sbGetUser,
  sbSignInWithPassword,
  sbSignUpWithPassword,
  sbSignOut,
  sbResendVerification,
  sbVerifyEmail,
  sbResetPassword,
  sbUpdatePassword,
  sbUpdateProfile,
  SignInCredentials,
  SignUpCredentials,
  SignInResponse,
  SignUpResponse,
  ResendVerificationParams,
  VerifyEmailParams,
  ResetPasswordParams,
  UpdatePasswordParams,
  UpdateProfileParams,
} from "../../supabase/authController";

// State interface
export interface AuthState {
  user: User | null;
  session: Session | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
  needsVerification: boolean;
  verificationMessage: string | null;
  resetMessage: string | null;
  isInitialized: boolean;
  lastVerification?: { method: string; at: number } | null;
}

// Initial state
const initialState: AuthState = {
  user: null,
  session: null,
  status: "idle",
  error: null,
  needsVerification: false,
  verificationMessage: null,
  resetMessage: null,
  isInitialized: false,
  lastVerification: null,
};

// Async thunks
export const sbInitSession = createAsyncThunk<
  { user: User | null; session: Session | null },
  void,
  { rejectValue: string }
>("sbAuth/init", async (_, { rejectWithValue }) => {
  try {
    const user = await sbGetUser();
    const session = await sbGetSession();
    return { user, session };
  } catch (error: any) {
    return rejectWithValue(error.message || "Failed to initialize session");
  }
});

export const sbLoginPassword = createAsyncThunk<
  SignInResponse,
  SignInCredentials,
  { rejectValue: string }
>("sbAuth/loginPassword", async ({ email, password }, { rejectWithValue }) => {
  try {
    const result = await sbSignInWithPassword({ email, password });
    return result;
  } catch (error: any) {
    return rejectWithValue(error.message || "Login failed");
  }
});

export const sbRegisterPassword = createAsyncThunk<
  SignUpResponse,
  SignUpCredentials,
  { rejectValue: string }
>(
  "sbAuth/registerPassword",
  async ({ email, password, name, options }, { rejectWithValue }) => {
    try {
      const result = await sbSignUpWithPassword({
        email,
        password,
        name,
        options,
      });
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || "Registration failed");
    }
  }
);

export const sbResendVerificationEmail = createAsyncThunk<
  string,
  ResendVerificationParams,
  { rejectValue: string }
>(
  "sbAuth/resendVerification",
  async ({ email, options }, { rejectWithValue }) => {
    try {
      const message = await sbResendVerification({ email, options });
      return message;
    } catch (error: any) {
      return rejectWithValue(
        error.message || "Failed to resend verification email"
      );
    }
  }
);

export const sbVerifyUserEmail = createAsyncThunk<
  { user: User | null; session: Session | null; method: string; at: number },
  {
    access_token?: string;
    refresh_token?: string;
    token_hash?: string;
    code?: string;
    email?: string;
    type?: string;
  },
  { rejectValue: string }
>(
  "sbAuth/verifyEmail",
  async (
    { access_token, refresh_token, token_hash, code, email, type },
    { rejectWithValue }
  ) => {
    try {
      console.log("sbVerifyUserEmail thunk called with:", {
        hasAccessToken: !!access_token,
        hasRefreshToken: !!refresh_token,
        hasTokenHash: !!token_hash,
        hasCode: !!code,
        email,
        type,
      });

      let method = "unknown";
      if (access_token && refresh_token) method = "session_tokens";
      else if (token_hash) method = "token_hash";
      else if (code && email) method = "code_email";

      const user = await sbVerifyEmail({
        access_token,
        refresh_token,
        token_hash,
        code,
        email,
        type,
      });

      // Get fresh session after verification
      const session = await sbGetSession();

      if (!user) {
        throw new Error("No user returned after verification");
      }

      console.log("Verification successful, user:", user.email);
      return { user, session, method, at: Date.now() };
    } catch (error: any) {
      console.error("Verification error:", error);
      return rejectWithValue(error.message || "Email verification failed");
    }
  }
);

export const sbLogout = createAsyncThunk<
  boolean,
  void,
  { rejectValue: string }
>("sbAuth/logout", async (_, { rejectWithValue }) => {
  try {
    await sbSignOut();
    return true;
  } catch (error: any) {
    return rejectWithValue(error.message || "Logout failed");
  }
});

export const sbPasswordReset = createAsyncThunk<
  string,
  ResetPasswordParams,
  { rejectValue: string }
>("sbAuth/passwordReset", async ({ email, options }, { rejectWithValue }) => {
  try {
    const message = await sbResetPassword({ email, options });
    return message;
  } catch (error: any) {
    return rejectWithValue(error.message || "Password reset failed");
  }
});

export const sbPasswordUpdate = createAsyncThunk<
  User,
  UpdatePasswordParams,
  { rejectValue: string }
>("sbAuth/passwordUpdate", async ({ password }, { rejectWithValue }) => {
  try {
    const user = await sbUpdatePassword({ password });
    return user;
  } catch (error: any) {
    return rejectWithValue(error.message || "Password update failed");
  }
});

export const sbProfileUpdate = createAsyncThunk<
  User,
  UpdateProfileParams,
  { rejectValue: string }
>("sbAuth/profileUpdate", async ({ email, data }, { rejectWithValue }) => {
  try {
    const user = await sbUpdateProfile({ email, data });
    return user;
  } catch (error: any) {
    return rejectWithValue(error.message || "Profile update failed");
  }
});

// Auth slice
const authSlice = createSlice({
  name: "sbAuth",
  initialState,
  reducers: {
    // Synchronous actions
    clearAuthError: (state) => {
      state.error = null;
    },
    clearVerificationMessage: (state) => {
      state.verificationMessage = null;
    },
    clearResetMessage: (state) => {
      state.resetMessage = null;
    },
    setAuthSession: (
      state,
      action: PayloadAction<{ user: User | null; session: Session | null }>
    ) => {
      const { user, session } = action.payload;
      state.user = user;
      state.session = session;
      state.status = user ? "authenticated" : "unauthenticated";
      state.needsVerification = user ? !user.email_confirmed_at : false;
    },
    clearAuth: (state) => {
      state.user = null;
      state.session = null;
      state.status = "unauthenticated";
      state.needsVerification = false;
      state.error = null;
      state.verificationMessage = null;
      state.resetMessage = null;
      state.lastVerification = null;
    },
    setInitialized: (state) => {
      state.isInitialized = true;
    },
    setLastVerification: (
      state,
      action: PayloadAction<{ method: string; at?: number }>
    ) => {
      state.lastVerification = {
        method: action.payload.method,
        at: action.payload.at || Date.now(),
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Initialize session
      .addCase(sbInitSession.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbInitSession.fulfilled, (state, action) => {
        const { user, session } = action.payload;
        state.user = user;
        state.session = session;
        state.status = user ? "authenticated" : "unauthenticated";
        state.needsVerification = user ? !user.email_confirmed_at : false;
        state.isInitialized = true;
      })
      .addCase(sbInitSession.rejected, (state, action) => {
        state.user = null;
        state.session = null;
        state.status = "unauthenticated";
        state.error = action.payload || "Initialization failed";
        state.isInitialized = true;
      })

      // Login
      .addCase(sbLoginPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbLoginPassword.fulfilled, (state, action) => {
        const { user, session } = action.payload;
        state.user = user;
        state.session = session;
        state.status = "authenticated";
        state.needsVerification = !user.email_confirmed_at;
        state.error = null;
      })
      .addCase(sbLoginPassword.rejected, (state, action) => {
        state.user = null;
        state.session = null;
        state.status = "unauthenticated";
        state.error = action.payload || "Login failed";
      })

      // Registration
      .addCase(sbRegisterPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbRegisterPassword.fulfilled, (state, action) => {
        const { user, session, needsVerification, message } = action.payload;

        if (needsVerification) {
          // User needs to verify email - don't authenticate yet
          state.user = null;
          state.session = null;
          state.status = "unauthenticated";
          state.needsVerification = true;
          state.verificationMessage = message;
        } else {
          // Email already verified (e.g., in development) - authenticate
          state.user = user;
          state.session = session;
          state.status = "authenticated";
          state.needsVerification = false;
          state.verificationMessage = message;
        }
        state.error = null;
      })
      .addCase(sbRegisterPassword.rejected, (state, action) => {
        state.user = null;
        state.session = null;
        state.status = "unauthenticated";
        state.needsVerification = false;
        state.error = action.payload || "Registration failed";
      })

      // Resend verification
      .addCase(sbResendVerificationEmail.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbResendVerificationEmail.fulfilled, (state, action) => {
        state.status = "unauthenticated";
        state.verificationMessage = action.payload;
        state.error = null;
      })
      .addCase(sbResendVerificationEmail.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.error = action.payload || "Resend verification failed";
      })

      // Email verification
      .addCase(sbVerifyUserEmail.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbVerifyUserEmail.fulfilled, (state, action) => {
        const { user, session, method, at } = action.payload;
        state.user = user;
        state.session = session;
        state.status = "authenticated";
        state.needsVerification = false;
        state.verificationMessage = "Email verified successfully! Welcome!";
        state.lastVerification = { method, at };
        state.error = null;
      })
      .addCase(sbVerifyUserEmail.rejected, (state, action) => {
        state.error = action.payload || "Email verification failed";
        state.status = "unauthenticated";
      })

      // Logout
      .addCase(sbLogout.pending, (state) => {
        state.status = "loading";
      })
      .addCase(sbLogout.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.status = "unauthenticated";
        state.needsVerification = false;
        state.error = null;
        state.verificationMessage = null;
        state.resetMessage = null;
      })
      .addCase(sbLogout.rejected, (state, action) => {
        // Even if logout fails, clear local state
        state.user = null;
        state.session = null;
        state.status = "unauthenticated";
        state.needsVerification = false;
        state.error = action.payload || "Logout failed";
      })

      // Password reset
      .addCase(sbPasswordReset.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbPasswordReset.fulfilled, (state, action) => {
        state.status = "unauthenticated";
        state.resetMessage = action.payload;
        state.error = null;
      })
      .addCase(sbPasswordReset.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.error = action.payload || "Password reset failed";
      })

      // Password update
      .addCase(sbPasswordUpdate.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbPasswordUpdate.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.resetMessage = "Password updated successfully!";
        state.error = null;
      })
      .addCase(sbPasswordUpdate.rejected, (state, action) => {
        state.error = action.payload || "Password update failed";
      })

      // Profile update
      .addCase(sbProfileUpdate.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(sbProfileUpdate.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.error = null;
      })
      .addCase(sbProfileUpdate.rejected, (state, action) => {
        state.error = action.payload || "Profile update failed";
      });
  },
});

// Actions
export const {
  clearAuthError,
  clearVerificationMessage,
  clearResetMessage,
  setAuthSession,
  clearAuth,
  setInitialized,
  setLastVerification,
} = authSlice.actions;

// Selectors
export const selectSbUser = (state: { sbAuth: AuthState }) => state.sbAuth.user;
export const selectSbSession = (state: { sbAuth: AuthState }) =>
  state.sbAuth.session;
export const selectAuthStatus = (state: { sbAuth: AuthState }) =>
  state.sbAuth.status;
export const selectAuthError = (state: { sbAuth: AuthState }) =>
  state.sbAuth.error;
export const selectNeedsVerification = (state: { sbAuth: AuthState }) =>
  state.sbAuth.needsVerification;
export const selectVerificationMessage = (state: { sbAuth: AuthState }) =>
  state.sbAuth.verificationMessage;
export const selectResetMessage = (state: { sbAuth: AuthState }) =>
  state.sbAuth.resetMessage;
export const selectIsAuthenticated = (state: { sbAuth: AuthState }) =>
  state.sbAuth.status === "authenticated";
export const selectIsInitialized = (state: { sbAuth: AuthState }) =>
  state.sbAuth.isInitialized;
export const selectIsLoading = (state: { sbAuth: AuthState }) =>
  state.sbAuth.status === "loading";

export default authSlice.reducer;
