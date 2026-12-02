class PFToast extends HTMLElement {
  connectedCallback() {
    this.setAttribute('role', 'status');
    this.setAttribute('aria-live', 'polite');
    this.innerHTML = '<strong data-toast-title>PeakFit Sports</strong><p data-toast-message></p>';
    this._timer = null;
    window.addEventListener('pf:toast', (event) => this.show(event.detail || {}));
  }
  show({ title = 'PeakFit Sports', message = '' } = {}) {
    this.querySelector('[data-toast-title]').textContent = title;
    this.querySelector('[data-toast-message]').textContent = message;
    this.classList.add('is-visible');
    window.clearTimeout(this._timer);
    this._timer = window.setTimeout(() => this.classList.remove('is-visible'), 3200);
  }
}
customElements.define('pf-toast', PFToast);
