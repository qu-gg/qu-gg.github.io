(() => {
  document.querySelectorAll("[data-bp-section]").forEach((section) => {
    const button = section.querySelector(".bp-top-head");
    const panel = section.querySelector(".bp-top-body");
    if (!button || !panel) return;

    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      section.classList.toggle("is-closed", open);
      panel.toggleAttribute("inert", open);
    });
  });
})();
