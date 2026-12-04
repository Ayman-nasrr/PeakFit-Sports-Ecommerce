# Section 6 — D3 Forms and Validation

## Official requirement
Register, login and contact forms must be validated on the client. Helpful error messages must appear next to each field, and the registration password must have a strength hint.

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
- The auth and contact page modules contain only page-specific rules and submission flow.

## Security and scope boundary
No passwords or account data are stored in localStorage, sessionStorage or another client-side store. A successful check is not account creation or authentication. Secure account creation, password hashing, session management and server-side validation belong to Section 7.

## Browser test
\`evidence/test_d3_forms.py\` tests register, login and contact validation, strength feedback, password visibility, valid and invalid submissions, mobile layout and JavaScript errors.
