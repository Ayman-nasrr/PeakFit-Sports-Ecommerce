class PFAlert extends HTMLElement {
  connectedCallback() {
    const variant = ['info', 'success', 'warning', 'error'].includes(this.getAttribute('variant')) ? this.getAttribute('variant') : 'info';
    const title = this.getAttribute('title') || 'Information';
    const message = this.getAttribute('message') || '';
    this.innerHTML = `<div class="pf-alert pf-alert--${variant}" role="status"><span aria-hidden="true">${variant === 'success' ? '✓' : variant === 'warning' ? '!' : variant === 'error' ? '×' : 'i'}</span><div><strong>${title}</strong>${message}</div></div>`;
  }
}
customElements.define('pf-alert', PFAlert);
