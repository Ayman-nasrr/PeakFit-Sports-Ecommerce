const BREADCRUMB_ROUTES = {
  Home: 'index.html', Shop: 'products.html', About: 'about.html', Contact: 'contact.html', FAQ: 'faq.html'
};
class PFBreadcrumb extends HTMLElement {
  connectedCallback() {
    const items = (this.getAttribute('items') || 'Home').split('|').map((item) => item.trim()).filter(Boolean);
    const content = items.map((item, index) => {
      const [label, hrefOverride] = item.split('::');
      const href = hrefOverride || BREADCRUMB_ROUTES[label];
      const isLast = index === items.length - 1;
      const part = href && !isLast ? `<a href="${href}">${label}</a>` : `<span ${isLast ? 'aria-current="page"' : ''}>${label}</span>`;
      return `${index ? '<span class="pf-breadcrumb-sep" aria-hidden="true">/</span>' : ''}${part}`;
    }).join('');
    this.innerHTML = `<nav class="pf-breadcrumb" aria-label="Breadcrumb">${content}</nav>`;
  }
}
customElements.define('pf-breadcrumb', PFBreadcrumb);
