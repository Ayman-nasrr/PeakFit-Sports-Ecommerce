const form = document.querySelector('[data-contact-form]');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  window.dispatchEvent(new CustomEvent('pf:toast', { detail: { title: 'Message form preview', message: 'The contact page layout is ready. Message delivery will be connected in a later implementation stage.' } }));
  form.reset();
});
