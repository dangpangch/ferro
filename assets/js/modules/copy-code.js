export function initCopyCode() {
  // Add a copy button to every highlighted code block.
  const copyLabels = {
    copy: document.body.dataset.copyLabel || "Copy",
    copied: document.body.dataset.copiedLabel || "Copied",
    failed: document.body.dataset.copyFailedLabel || "Copy failed",
    aria: document.body.dataset.copyAriaLabel || "Copy code",
  };
  const copyTimers = new WeakMap();
  const setCopyState = (button, state) => {
    window.clearTimeout(copyTimers.get(button));
    button.dataset.copyState = state;
    const stateLabel = copyLabels[state] || copyLabels.copy;
    button.textContent = stateLabel;
    button.setAttribute("aria-label", state === "copy" ? copyLabels.aria : stateLabel);
    copyTimers.set(
      button,
      window.setTimeout(() => {
        button.textContent = copyLabels.copy;
        button.setAttribute("aria-label", copyLabels.aria);
        delete button.dataset.copyState;
      }, 1500),
    );
  };
  const addCopyButtons = () => {
    document.querySelectorAll(".highlight").forEach((block) => {
      if (block.closest("[data-code-block]")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "relative";
      wrapper.dataset.codeBlock = "";
      block.parentNode.insertBefore(wrapper, block);
      wrapper.appendChild(block);

      const button = document.createElement("button");
      button.type = "button";
      button.dataset.copyCode = "";
      button.textContent = copyLabels.copy;
      button.setAttribute("aria-label", copyLabels.aria);
      button.className =
        "absolute right-2 top-2 z-10 rounded-sm border bg-white/80 px-2 py-0.5 text-xs text-neutral-600 opacity-80 hover:bg-neutral-100 hover:opacity-100 dark:bg-neutral-900/80 dark:text-neutral-300 dark:hover:bg-neutral-800";
      wrapper.appendChild(button);
    });
  };

  addCopyButtons();

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy-code]");
    if (!button) return;
    const code = button.closest("[data-code-block]")?.querySelector("code");
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.innerText);
      setCopyState(button, "copied");
    } catch {
      setCopyState(button, "failed");
    }
  });
}
