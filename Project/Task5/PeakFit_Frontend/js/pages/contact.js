import {
  getField,
  isValidEmail,
  setFieldError,
  setFormStatus,
  notify,
  attachFieldFeedback
} from "../utils/form-validation.js";

const form = document.querySelector("[data-contact-form]");

if (form) {
  const name = getField(form, "name");
  const email = getField(form, "email");
  const topic = getField(form, "topic");
  const message = getField(form, "message");
  const fields = [name, email, topic, message];

  function validateField(field) {
    if (field === name) {
      return setFieldError(form, name, name.value.trim().length < 2
        ? "Enter your name (at least 2 characters)." : "");
    }
    if (field === email) {
      return setFieldError(form, email, !isValidEmail(email.value)
        ? "Enter a valid email address." : "");
    }
    if (field === topic) {
      return setFieldError(form, topic, !topic.value
        ? "Choose a topic for your message." : "");
    }
    if (field === message) {
      return setFieldError(form, message, message.value.trim().length < 20
        ? "Write at least 20 characters so we can understand your question." : "");
    }
    return true;
  }

  fields.forEach((field) => {
    attachFieldFeedback(form, field);
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const results = fields.map(validateField);

    if (results.some((valid) => !valid)) {
      setFormStatus(form, "Please review the highlighted fields before sending.", "error");
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setFormStatus(form,
      "Your message passed client-side validation. Message delivery will be connected in a later backend stage.",
      "success");
    notify("Message validated", "Your contact form passed all client-side checks.");
    form.reset();
    fields.forEach((field) => setFieldError(form, field, ""));
  });
}
