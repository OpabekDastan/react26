// Global authentication state: who is logged in, loading and error of auth requests.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authService from "../../services/authService.js";
import { clearAll } from "../../services/queryCache.js";
import { clearApiCache } from "../../services/swService.js";

function toError(error) {
  return { message: error?.message || "Something went wrong", fields: error?.fields || null };
}

// on app start: a saved token -> load the account (persistent session)
export const initAuth = createAsyncThunk("auth/init", async (_, { rejectWithValue }) => {
  if (!authService.hasStoredSession()) return null;
  try {
    return await authService.fetchMe();
  } catch (error) {
    if (error.offline) {
      return rejectWithValue({ ...toError(error), offline: true });
    }
    await authService.logout().catch(() => {});
    return null;
  }
});

export const loginUser = createAsyncThunk("auth/login", async (values, { rejectWithValue }) => {
  try {
    await authService.login(values);
    return await authService.fetchMe();
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

export const registerUser = createAsyncThunk("auth/register", async (values, { rejectWithValue }) => {
  try {
    return await authService.register(values);
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

export const verifyUser = createAsyncThunk("auth/verify", async (values, { rejectWithValue }) => {
  try {
    await authService.verifyEmail(values);
    return await authService.fetchMe();
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await authService.logout().catch(() => {});
  clearAll(); // in-memory cache of the previous user
  clearApiCache(); // Service Worker cache of private answers
});

export const updateFullName = createAsyncThunk("auth/updateName", async (fullName, { rejectWithValue }) => {
  try {
    return await authService.updateMe({ full_name: fullName });
  } catch (error) {
    return rejectWithValue(toError(error));
  }
});

const initialState = {
  user: null,
  initialized: false, // true after initAuth finished: protected routes wait for it
  status: "idle", // idle | loading
  error: null,
  pendingEmail: null, // registration done, waiting for the code
  devCode: null, // the backend returns the code when no mail server is set up
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionExpired(state) {
      state.user = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    // open the code step for an account that is not confirmed yet (or close it with null)
    setPendingEmail(state, action) {
      const payload = action.payload;
      const { email = null, devCode = null } =
        payload && typeof payload === "object" ? payload : { email: payload };
      state.pendingEmail = email;
      state.devCode = devCode;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(initAuth.rejected, (state, action) => {
        state.initialized = true;
        state.error = action.payload || null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
      })
      .addCase(updateFullName.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.pendingEmail = action.payload.email;
        state.devCode = action.payload.dev_code || null;
      });

    // shared loading / error handling of the auth forms
    [loginUser, registerUser, verifyUser].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = "loading";
          state.error = null;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = "idle";
          state.error = action.payload || { message: action.error.message };
        });
    });
    [loginUser, verifyUser].forEach((thunk) => {
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
        state.pendingEmail = null;
        state.devCode = null;
      });
    });
  },
});

export const { sessionExpired, clearAuthError, setPendingEmail } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);
export const selectAuth = (state) => state.auth;
