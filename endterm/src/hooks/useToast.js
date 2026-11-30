import { useCallback, useMemo } from "react";
import { useDispatch } from "react-redux";
import { showToast } from "../features/ui/uiSlice.js";

export function useToast() {
  const dispatch = useDispatch();
  const success = useCallback((message) => dispatch(showToast(message, "success")), [dispatch]);
  const error = useCallback((message) => dispatch(showToast(message, "error")), [dispatch]);
  const info = useCallback((message) => dispatch(showToast(message, "info")), [dispatch]);
  return useMemo(() => ({ success, error, info }), [success, error, info]);
}
