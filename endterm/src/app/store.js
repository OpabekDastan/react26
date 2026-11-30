import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import authReducer, {
  initAuth,
  loginUser,
  sessionExpired,
  verifyUser,
} from "../features/auth/authSlice.js";
import savedReducer, { loadSavedIds, mergeGuestSaved } from "../features/saved/savedSlice.js";
import uiReducer from "../features/ui/uiSlice.js";
import { onSessionExpired } from "../api/client.js";

// side effects of auth in one place: after login / restored session load the user's favorites
const listener = createListenerMiddleware();
listener.startListening({
  predicate: (action) =>
    [loginUser.fulfilled.type, verifyUser.fulfilled.type, initAuth.fulfilled.type].includes(
      action.type,
    ),
  effect: async (action, api) => {
    if (!action.payload) return; // guest
    if (api.getState().saved.guestItems.length > 0) {
      await api.dispatch(mergeGuestSaved());
    } else {
      await api.dispatch(loadSavedIds());
    }
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    saved: savedReducer,
    ui: uiReducer,
  },
  middleware: (getDefault) => getDefault().prepend(listener.middleware),
});

// the API client reports an expired session (refresh failed) -> log out in the UI
onSessionExpired(() => store.dispatch(sessionExpired()));
