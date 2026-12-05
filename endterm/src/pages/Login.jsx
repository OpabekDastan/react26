import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { FormField } from "../components/ui/FormField.jsx";
import { InlineError } from "../components/ui/ErrorState.jsx";
import { validateEmail, validateRequired } from "../utils/validation.js";

export default function Login() {
  usePageTitle("Log in");
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const change = (name) => (event) => {
    setValues((current) => ({ ...current, [name]: event.target.value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    if (error) clearError();
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    const email = validateEmail(values.email);
    if (email) found.email = email;
    const password = validateRequired(values.password, "Password");
    if (password) found.password = password;
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await login({ email: values.email.trim().toLowerCase(), password: values.password });
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch {
      // the error message is in the auth state
    }
  };

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <nav className="auth-switch" aria-label="Account">
          <NavLink to="/login">Sign in</NavLink>
          <NavLink to="/signup">Create account</NavLink>
        </nav>
        <h1>Welcome back</h1>
        <p className="muted">Log in to apply, manage campaigns and contracts.</p>
        <InlineError message={error} />
        <FormField label="Email" type="email" autoComplete="email" required value={values.email} onChange={change("email")} error={errors.email} />
        <FormField label="Password" type="password" autoComplete="current-password" required value={values.password} onChange={change("password")} error={errors.password} />
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </button>
        <p className="muted small center">
          No account? <Link to="/signup">Sign up</Link>
        </p>
        <p className="muted small center">
          Signed up but did not confirm the email? <Link to="/signup?confirm=1">Confirm it</Link>
        </p>
      </form>
    </div>
  );
}
