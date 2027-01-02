/* Copy only static inquiry templates on an explicit click. No storage, network, or clipboard reads. */
(() => {
  const clipboard = navigator.clipboard;
  if (!clipboard || typeof clipboard.writeText !== "function") return;
  document.querySelectorAll(".quick-brief").forEach(panel => {
    const status = panel.querySelector(".copy-status");
    panel.querySelectorAll("button.copy-brief").forEach(button => {
      button.hidden = false;
      button.addEventListener("click", async () => {
        const target = button.dataset.copy;
        if (target !== "brief-text" && target !== "brief-email") return;
        const text = panel.querySelector("." + target).textContent.trim();
        status.textContent = "";
        try {
          await clipboard.writeText(text);
          status.textContent = target === "brief-email" ? "Email скопирован." : "Текст скопирован.";
        } catch {
          status.textContent = "Не удалось скопировать автоматически. Выделите текст вручную.";
        }
      });
    });
  });
})();
