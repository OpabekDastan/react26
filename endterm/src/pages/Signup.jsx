import { useState } from "react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { FormField } from "../components/ui/FormField.jsx";
import { InlineError } from "../components/ui/ErrorState.jsx";
import { resendCode } from "../services/authService.js";
import { useToast } from "../hooks/useToast.js";
import {
  fieldErrorsFromApi,
  passwordChecks,
  validateEmail,
  validatePassword,
  validateRequired,
} from "../utils/validation.js";

function validate(values) {
  const errors = {};
  const name = validateRequired(values.fullName, "Full name");
  if (name) errors.fullName = name;
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  const password = validatePassword(values.password);
  if (password) errors.password = password;
  if (!values.confirm) errors.confirm = "Repeat the password";
  else if (values.confirm !== values.password) errors.confirm = "Passwords do not match";
  return errors;
}

function VerifyStep({ email, devCode }) {
  const { verify, loading, error, clearError, startConfirm } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [hint, setHint] = useState(devCode);

  const submit = async (event) => {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(code.trim())) {
      setCodeError("Enter the code from the email");
      return;
    }
    try {
      await verify({ email, code: code.trim() });
      toast.success("Email confirmed — welcome to CollabHub!");
      navigate("/profile", { replace: true });
    } catch {
      // shown from the auth state
    }
  };

  const resend = async () => {
    try {
      const data = await resendCode(email);
      setHint(data.dev_code || "");
      toast.info("A new code was sent");
    } catch (resendError) {
      toast.error(resendError.message);
    }
  };

  return (
    <form className="card auth-card" onSubmit={submit} noValidate>
      <h1>Confirm your email</h1>
      <p className="muted">
        We sent a code to <strong>{email}</strong>.
      </p>
      {hint && (
        <p className="notice small">
          Your confirmation code: <strong>{hint}</strong>
        </p>
      )}
      <InlineError message={error} />
      <FormField
        label="Code"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setCodeError("");
          if (error) clearError();
        }}
        error={codeError}
      />
      <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
        {loading ? "Checking…" : "Confirm"}
      </button>
      <button type="button" className="btn btn--link" onClick={resend}>
        Send the code again
      </button>
      <button type="button" className="btn btn--link" onClick={() => startConfirm(null)}>
        Use another email
      </button>
    </form>
  );
}

// the account exists but the code step was closed (page reload, a failed request…)
function ConfirmExisting({ initialEmail }) {
  const { startConfirm } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const problem = validateEmail(email);
    setEmailError(problem || "");
    if (problem) return;
    setSending(true);
    try {
      const clean = email.trim().toLowerCase();
      const data = await resendCode(clean);
      startConfirm(clean, data?.dev_code || null);
    } catch (sendError) {
      setEmailError(sendError.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="card auth-card" onSubmit={submit} noValidate>
      <h1>Confirm your email</h1>
      <p className="muted">
        A new account stays inactive until its email is confirmed. Enter the email you signed up with
        and we will send a new code.
      </p>
      <FormField label="Email" type="email" autoComplete="email" required value={email} onChange={(event) => { setEmail(event.target.value); setEmailError(""); }} error={emailError} />
      <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
        {sending ? "Sending…" : "Send the code"}
      </button>
      <p className="muted small center">
        <Link to="/signup">Create a new account</Link> · <Link to="/login">Log in</Link>
      </p>
    </form>
  );
}

export default function Signup() {
  usePageTitle("Sign up");
  const { register, loading, error, clearError, pendingEmail, devCode } = useAuth();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState({ fullName: "", email: "", role: "blogger", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [emailTaken, setEmailTaken] = useState(false);

  if (pendingEmail) return (
    <div className="page auth-page">
      <VerifyStep key={pendingEmail} email={pendingEmail} devCode={devCode} />
    </div>
  );

  if (searchParams.get("confirm") !== null) return (
    <div className="page auth-page">
      <ConfirmExisting initialEmail={searchParams.get("email") || ""} />
    </div>
  );

  const change = (name) => (event) => {
    setValues((current) => ({ ...current, [name]: event.target.value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    if (name === "email") setEmailTaken(false);
    if (error) clearError();
  };

  const submit = async (event) => {
    event.preventDefault();
    setEmailTaken(false);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await register({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        role: values.role,
        password: values.password,
      });
    } catch (registerError) {
      setErrors(fieldErrorsFromApi(registerError, { full_name: "fullName" }));
      // the email is taken: maybe it is this person's account that was never confirmed
      if (/already exists/i.test(registerError.fields?.email?.join(" ") || "")) setEmailTaken(true);
    }
  };

  const checks = passwordChecks(values.password);

  return (
    <div className="page auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <nav className="auth-switch" aria-label="Account">
          <NavLink to="/login">Sign in</NavLink>
          <NavLink to="/signup">Create account</NavLink>
        </nav>
        <h1>Create an account</h1>
        <InlineError message={error} />
        <fieldset className="role-switch">
          <legend>I am a…</legend>
          {[
            { value: "blogger", title: "Blogger", text: "I want paid collaborations" },
            { value: "business", title: "Business", text: "I want bloggers to promote us" },
          ].map((option) => (
            <label key={option.value} className={`role-option${values.role === option.value ? " role-option--on" : ""}`}>
              <input type="radio" name="role" value={option.value} checked={values.role === option.value} onChange={change("role")} />
              <strong>{option.title}</strong>
              <span>{option.text}</span>
            </label>
          ))}
        </fieldset>
        <FormField label="Full name" autoComplete="name" required value={values.fullName} onChange={change("fullName")} error={errors.fullName} />
        <FormField label="Email" type="email" autoComplete="email" required value={values.email} onChange={change("email")} error={errors.email} />
        {emailTaken && (
          <p className="notice small">
            Is it your account that was never confirmed?{" "}
            <Link to={`/signup?confirm=1&email=${encodeURIComponent(values.email.trim().toLowerCase())}`}>Confirm this email</Link>
          </p>
        )}
        <FormField label="Password" type="password" autoComplete="new-password" required value={values.password} onChange={change("password")} error={errors.password} />
        <ul className="pw-checks" aria-label="Password rules">
          {checks.map((check) => (
            <li key={check.label} className={check.ok ? "ok" : ""}>
              {check.ok ? "✓" : "○"} {check.label}
            </li>
          ))}
        </ul>
        <FormField label="Repeat password" type="password" autoComplete="new-password" required value={values.confirm} onChange={change("confirm")} error={errors.confirm} />
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? "Creating…" : "Sign up"}
        </button>
        <p className="muted small center">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
