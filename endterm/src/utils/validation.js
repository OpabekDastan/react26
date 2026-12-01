// Form rules shared by the forms (the server checks the same rules again).

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  if (!value.trim()) return "Email is required";
  if (!EMAIL_RE.test(value.trim())) return "Enter a valid email, e.g. name@mail.com";
  return "";
}

// at least 8 characters, one number and one special character
export function passwordChecks(value) {
  return [
    { id: "length", label: "At least 8 characters", ok: value.length >= 8 },
    { id: "digit", label: "One number", ok: /\d/.test(value) },
    { id: "symbol", label: "One special character (!@#$…)", ok: /[^A-Za-z0-9]/.test(value) },
  ];
}

export function validatePassword(value) {
  if (!value) return "Password is required";
  const failed = passwordChecks(value).find((check) => !check.ok);
  return failed ? `Password needs: ${failed.label.toLowerCase()}` : "";
}

export function validateRequired(value, label) {
  return String(value ?? "").trim() ? "" : `${label} is required`;
}

export function validatePositiveNumber(value, label) {
  if (value === "" || value === null || value === undefined) return `${label} is required`;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return `${label} must be a positive number`;
  return "";
}

export function validateUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? "" : "Use an http(s) link";
  } catch {
    return "Enter a full link, e.g. https://instagram.com/p/…";
  }
}

// API field errors {field: ["msg"]} -> {field: "msg"}
export function fieldErrorsFromApi(error, map = {}) {
  const result = {};
  if (!error?.fields) return result;
  Object.entries(error.fields).forEach(([field, messages]) => {
    const name = map[field] || field;
    result[name] = Array.isArray(messages) ? messages.join(" ") : String(messages);
  });
  return result;
}

// ids in the URL are positive integers; anything else is "not found" without a request
export function isValidId(value) {
  return /^[1-9]\d{0,9}$/.test(String(value ?? ""));
}

export const NOT_FOUND_ERROR = { status: 404, message: "This record does not exist or was removed." };
