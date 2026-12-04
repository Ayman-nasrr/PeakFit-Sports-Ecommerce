import {
  getField,
  isValidEmail,
  setFieldError,
  setFormStatus,
  notify,
  updatePasswordStrength,
  attachFieldFeedback
} from "../utils/form-validation.js";

function togglePasswordVisibility(form) {
  form.querySelectorAll("[data-toggle-password]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = form.querySelector("#" + button.dataset.togglePassword);
      if (!input) return;
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      button.textContent = reveal ? "Hide" : "Show";
      button.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    });
  });
}

function initializeRegister() {
  const form = document.querySelector("[data-register-form]");
  if (!form) return;

  const name = getField(form, "fullName");
  const email = getField(form, "email");
  const password = getField(form, "password");
  const confirm = getField(form, "confirmPassword");
  const terms = getField(form, "terms");

  [name, email, password, confirm, terms].forEach((field) => {
    attachFieldFeedback(form, field);
    field.addEventListener("blur", () => validateRegisterField(field));
  });

  function validateRegisterField(field) {
    if (field === name) {
      const value = name.value.trim();
      return setFieldError(form, name, value.length < 2
        ? "Enter your full name (at least 2 characters)." : "");
    }
    if (field === email) {
      return setFieldError(form, email, !isValidEmail(email.value)
        ? "Enter a valid email address, for example name@example.com." : "");
    }
    if (field === password) {
      const value = password.value;
      let message = "";
      if (value.length < 8) message = "Use at least 8 characters.";
      else if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/\d/.test(value)) {
        message = "Include at least one uppercase letter, one lowercase letter and one number.";
      }
      setFieldError(form, password, message);
      return !message;
    }
    if (field === confirm) {
      return setFieldError(form, confirm, !confirm.value || confirm.value !== password.value
        ? "The passwords do not match." : "");
    }
    if (field === terms) {
      return setFieldError(form, terms, !terms.checked
        ? "You must agree before continuing." : "");
    }
    return true;
  }

  password.addEventListener("input", () => {
    updatePasswordStrength(form, password);
    if (confirm.value) validateRegisterField(confirm);
  });

  togglePasswordVisibility(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const results = [name, email, password, confirm, terms].map(validateRegisterField);
    if (results.some((valid) => !valid)) {
      setFormStatus(form, "Please correct the highlighted fields and try again.", "error");
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setFormStatus(form,
      "All fields passed client-side validation. Account creation will be connected to the backend in Section 7.",
      "success");
    notify("Form validated", "Your registration details passed the client-side checks.");
    form.reset();
    updatePasswordStrength(form, password);
    [name, email, password, confirm, terms].forEach((field) => setFieldError(form, field, ""));
  });
}

function initializeLogin() {
  const form = document.querySelector("[data-login-form]");
  if (!form) return;

  const email = getField(form, "email");
  const password = getField(form, "password");

  [email, password].forEach((field) => {
    attachFieldFeedback(form, field);
    field.addEventListener("blur", () => validateField(field));
  });

  function validateField(field) {
    if (field === email) {
      return setFieldError(form, email, !isValidEmail(email.value)
        ? "Enter the email address used for your account." : "");
    }
    if (field === password) {
      return setFieldError(form, password, !password.value
        ? "Enter your password." : "");
    }
    return true;
  }

  togglePasswordVisibility(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const results = [email, password].map(validateField);
    if (results.some((valid) => !valid)) {
      setFormStatus(form, "Please enter a valid email and password.", "error");
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setFormStatus(form,
      "Your details passed client-side validation. Sign-in will be connected to the backend in Section 7.",
      "success");
    notify("Form validated", "The sign-in fields passed the client-side checks.");
    form.reset();
    [email, password].forEach((field) => setFieldError(form, field, ""));
  });
}

initializeRegister();
initializeLogin();
