# Section 6 — D3 Forms and Validation

## Official requirement
Register, login and contact forms must be validated on the client. Helpful error messages must appear next to each field, and the password strength hint must be visible on the registration form.

## Implemented pages

### Register — register.html
- Full name: required, at least 2 characters.
- Email: required, valid email format.
- Password: at least 8 characters, at least one uppercase letter, one lowercase letter and one number.
- Password strength meter evaluates length, lowercase, uppercase, number and special-character criteria.
- Confirm password must match.
- Terms checkbox must be selected.
- Show/hide password controls.

### Login — login.html
- Email must have a valid format.
- Password is required.
- Show/hide password control.
- The form reports validation success only; authentication is not implemented in Section 6.

### Contact — contact.html
- Full name: required, at least 2 characters.
- Email: required, valid email format.
- Topic: required.
- Message: required, minimum 20 characters.
- Valid submission shows a client-side confirmation; it does not send an email or store the message.

## Reusable validation helpers
- \`js/utils/form-validation.js\` contains email validation, field error management, form status, toast notification and password-strength scoring.
- Each field uses \`aria-invalid\` and \`aria-describedby\`; errors appear beside the corresponding input.
- The auth and contact page modules contain only page-specific validation rules and submission flow.

## Automated Chromium tests — PASS
The Playwright test \`evidence/test_d3_forms.py\` verifies:
- Register required fields, email and password rules.
- Password strength feedback and confirmation mismatch.
- Terms acceptance and success message.
- Password show/hide.
- Login email/password validation and feedback.
- Contact name, email, topic and message-length validation.
- Mobile layout at 390px with no horizontal overflow.
- No uncaught JavaScript page errors.

Latest successful workflow:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47415224293

## Manual check still required
Before final submission, manually test each form using Tab, Shift+Tab, Enter and Space, and check that error messages are announced and that keyboard focus moves to the first invalid field.

## Security and scope boundary
No passwords or account data are stored in localStorage, sessionStorage or another client-side store. A successful check is not account creation or authentication. Secure account creation, password hashing, session management, server-side validation and actual contact-message delivery belong to backend work.
