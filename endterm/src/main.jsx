import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { store } from "./app/store.js";
import { initAuth } from "./features/auth/authSlice.js";
import { registerServiceWorker } from "./services/swService.js";
import "./styles/index.css";

store.dispatch(initAuth()); // restore the saved session before the first protected page
registerServiceWorker();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
