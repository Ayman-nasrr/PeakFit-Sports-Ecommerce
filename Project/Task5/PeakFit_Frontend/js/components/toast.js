class PFToast extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;
    this._timer = null;
    this.classList.add("pf-toast");
    this.setAttribute("aria-atomic", "true");
    this.setAttribute("aria-hidden", "true");

    const title = document.createElement("strong");
    title.dataset.toastTitle = "";
    title.textContent = "PeakFit Sports";

    const message = document.createElement("p");
    message.dataset.toastMessage = "";

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "pf-toast-dismiss";
    dismiss.dataset.toastDismiss = "";
    dismiss.setAttribute("aria-label", "Dismiss notification");
    dismiss.textContent = "×";

    this.replaceChildren(title, message, dismiss);
    this.addEventListener("click", (event) => {
      if (event.target.closest("[data-toast-dismiss]")) this.dismiss();
    });

    this._onToast = (event) => this.show(event.detail || {});
    window.addEventListener("pf:toast", this._onToast);
  }

  show({ title = "PeakFit Sports", message = "", type = "info", duration = 3200 } = {}) {
    const safeType = ["info", "success", "warning", "error"].includes(type) ? type : "info";
    this.querySelector("[data-toast-title]").textContent = String(title);
    this.querySelector("[data-toast-message]").textContent = String(message);

    this.classList.remove("pf-toast--info", "pf-toast--success", "pf-toast--warning", "pf-toast--error");
    this.classList.add("pf-toast--" + safeType, "is-visible");
    this.dataset.type = safeType;
    this.setAttribute("role", safeType === "error" ? "alert" : "status");
    this.setAttribute("aria-live", safeType === "error" ? "assertive" : "polite");
    this.removeAttribute("aria-hidden");

    window.clearTimeout(this._timer);
    if (Number(duration) > 0) {
      this._timer = window.setTimeout(() => this.dismiss(), Number(duration));
    }
  }

  dismiss() {
    this.classList.remove("is-visible");
    this.setAttribute("aria-hidden", "true");
    window.clearTimeout(this._timer);
    this._timer = null;
  }

  disconnectedCallback() {
    window.removeEventListener("pf:toast", this._onToast);
    window.clearTimeout(this._timer);
  }
}

customElements.define("pf-toast", PFToast);
