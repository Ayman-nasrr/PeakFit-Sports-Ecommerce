const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || "").trim());
}

export function getField(form, name) {
  return form.elements.namedItem(name);
}

export function setFieldError(form, input, message = "") {
  const error = form.querySelector('[data-error-for="' + input.name + '"]');
  const invalid = Boolean(message);

  input.setAttribute("aria-invalid", String(invalid));
  input.classList.toggle("is-invalid", invalid);

  if (error) {
    error.textContent = message;
    error.hidden = !invalid;
  }

  return !invalid;
}

export function clearFieldError(form, input) {
  setFieldError(form, input, "");
}

export function setFormStatus(form, message, type = "success") {
  const status = form.querySelector("[data-form-status]");
  if (!status) return;

  status.textContent = message;
  status.hidden = !message;
  status.classList.toggle("is-success", type === "success");
  status.classList.toggle("is-error", type === "error");
}

export function notify(title, message, type = "success") {
  window.dispatchEvent(new CustomEvent("pf:toast", {
    detail: { title, message, type }
  }));
}

export function getPasswordStrength(value) {
  const password = String(value || "");
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ];
  const score = checks.filter(Boolean).length;
  const label = !password ? "Not entered"
    : score <= 1 ? "Very weak"
    : score === 2 ? "Weak"
    : score === 3 ? "Fair"
    : score === 4 ? "Strong"
    : "Very strong";

  return { score, label, checks };
}

export function updatePasswordStrength(form, input) {
  const result = getPasswordStrength(input.value);
  const label = form.querySelector("[data-password-strength]");
  const bars = form.querySelectorAll("[data-strength-bar]");

  if (label) label.textContent = result.label;
  bars.forEach((bar, index) => {
    bar.classList.toggle("is-active", index < result.score);
    bar.dataset.strength = result.score <= 2 ? "weak"
      : result.score === 3 ? "fair"
      : "strong";
  });

  return result;
}

export function attachFieldFeedback(form, input) {
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      clearFieldError(form, input);
    }
    setFormStatus(form, "");
  });
}
