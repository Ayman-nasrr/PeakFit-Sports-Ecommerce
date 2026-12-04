class PFAlert extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;

    const variants = ["info", "success", "warning", "error"];
    const variant = variants.includes(this.getAttribute("variant")) ? this.getAttribute("variant") : "info";
    const title = this.getAttribute("title") || "Information";
    const message = this.getAttribute("message") || "";
    const icons = { info: "i", success: "✓", warning: "!", error: "×" };

    const panel = document.createElement("div");
    panel.className = "pf-alert pf-alert--" + variant;
    panel.setAttribute("role", variant === "error" ? "alert" : "status");
    panel.setAttribute("aria-live", variant === "error" ? "assertive" : "polite");
    panel.setAttribute("aria-atomic", "true");

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = icons[variant];

    const content = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const body = document.createElement("span");
    body.textContent = message;

    content.append(heading, body);
    panel.append(icon, content);
    this.replaceChildren(panel);
  }
}

customElements.define("pf-alert", PFAlert);
