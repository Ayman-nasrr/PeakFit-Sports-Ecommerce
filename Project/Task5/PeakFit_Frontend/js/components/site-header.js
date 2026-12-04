class PFSiteHeader extends HTMLElement {
  connectedCallback() {
    const currentPage = document.body.dataset.page || "home";
    const navItems = [
      ["home", "Home", "index.html"],
      ["shop", "Shop", "products.html"],
      ["gym", "Gym & Strength", "products.html?category=gym"],
      ["football", "Football & Team Sports", "products.html?category=football"],
      ["running", "Running & Activewear", "products.html?category=running"],
      ["about", "About", "about.html"],
      ["contact", "Contact", "contact.html"],
      ["account", "Sign in", "login.html"]
    ];
    const navMarkup = navItems.map(([key, label, href]) => {
      const active = (key === "home" && currentPage === "home") ||
        (key === "shop" && currentPage === "shop") ||
        (key === "account" && ["login", "register"].includes(currentPage)) ||
        key === currentPage;
      return '<a href="' + href + '" ' + (active ? 'aria-current="page"' : "") + '>' + label + "</a>";
    }).join("");

    this.innerHTML =
      '<div class="pf-topbar">TRAIN SMART. SHOP SIMPLE. &nbsp; • &nbsp; SPORTS &amp; FITNESS ESSENTIALS</div>' +
      '<header class="pf-header">' +
        '<div class="container pf-header-main">' +
          '<a class="pf-brand" href="index.html" aria-label="PeakFit Sports home">' +
            '<img src="assets/images/peakfit-logo.svg" alt="PeakFit Sports" width="260" height="62">' +
          '</a>' +
          '<form class="pf-search" role="search" aria-label="Search products" data-search-preview>' +
            '<label class="visually-hidden" for="header-search">Search sports and fitness products</label>' +
            '<input id="header-search" type="search" placeholder="Search sports and fitness products..." autocomplete="off" data-header-search>' +
            '<svg class="pf-search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
          '</form>' +
          '<div class="pf-header-actions">' +
            '<a class="pf-header-action account-link" href="login.html">Account</a>' +
            '<span class="pf-header-action is-planned" aria-disabled="true" title="Cart preview is implemented in Section 6">Cart <span class="pf-cart-count">0</span></span>' +
            '<button class="pf-mobile-toggle" type="button" aria-expanded="false" aria-controls="pf-main-nav"><span aria-hidden="true">☰</span><span class="visually-hidden">Toggle navigation</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="pf-nav-row" id="pf-main-nav">' +
          '<nav class="container pf-nav" aria-label="Main navigation">' + navMarkup + '</nav>' +
          '<div class="container pf-mobile-search">' +
            '<form class="pf-search" role="search" aria-label="Search products" data-search-preview>' +
              '<label class="visually-hidden" for="mobile-header-search">Search sports and fitness products</label>' +
              '<input id="mobile-header-search" type="search" placeholder="Search sports and fitness products..." autocomplete="off" data-header-search>' +
              '<svg class="pf-search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</header>';

    const toggle = this.querySelector(".pf-mobile-toggle");
    const nav = this.querySelector(".pf-nav-row");
    toggle?.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    this.querySelectorAll("[data-search-preview]").forEach((form) => {
      const input = form.querySelector("[data-header-search]");
      input?.addEventListener("input", () => {
        window.dispatchEvent(new CustomEvent("pf:search-input", { detail: { query: input.value } }));
      });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = input?.value.trim() || "";
        if (document.body.dataset.page === "shop") {
          window.dispatchEvent(new CustomEvent("pf:search-input", { detail: { query } }));
        } else {
          window.location.href = "products.html?q=" + encodeURIComponent(query);
        }
      });
    });
  }
}

customElements.define("pf-site-header", PFSiteHeader);
