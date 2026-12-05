import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAuthError,
  loginUser,
  logoutUser,
  registerUser,
  setPendingEmail,
  updateFullName,
  selectAuth,
  verifyUser,
} from "../features/auth/authSlice.js";

// one hook for the auth state and actions (components never import thunks themselves)
export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);

  return {
    user: auth.user,
    isAuthenticated: Boolean(auth.user),
    isBusiness: auth.user?.role === "business",
    isBlogger: auth.user?.role === "blogger",
    initialized: auth.initialized,
    loading: auth.status === "loading",
    error: auth.error?.message || "",
    errorFields: auth.error?.fields || null,
    pendingEmail: auth.pendingEmail,
    devCode: auth.devCode,
    login: useCallback((values) => dispatch(loginUser(values)).unwrap(), [dispatch]),
    register: useCallback((values) => dispatch(registerUser(values)).unwrap(), [dispatch]),
    verify: useCallback((values) => dispatch(verifyUser(values)).unwrap(), [dispatch]),
    logout: useCallback(() => dispatch(logoutUser()), [dispatch]),
    clearError: useCallback(() => dispatch(clearAuthError()), [dispatch]),
    updateName: useCallback((name) => dispatch(updateFullName(name)).unwrap(), [dispatch]),
    // show the code step for an email that waits for confirmation (null closes it)
    startConfirm: useCallback(
      (email, devCode = null) => dispatch(setPendingEmail(email ? { email, devCode } : null)),
      [dispatch],
    ),
  };
}
