(() => {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const submitButton = form.querySelector("button[type='submit']");
  const formNote = form.querySelector("#contact-form-note");
  const dialog = document.querySelector("[data-contact-dialog]");
  const closeDialogButton = dialog?.querySelector("[data-contact-dialog-close]");

  function updateBranches() {
    for (const branch of form.querySelectorAll("[data-contact-branch]")) {
      const parentSelect = document.getElementById(branch.dataset.parentSelect);
      const visible = Boolean(parentSelect && !parentSelect.disabled && parentSelect.value === branch.dataset.parentValue);
      branch.hidden = !visible;

      for (const field of branch.querySelectorAll("[data-contact-field]")) {
        if (field.closest("[data-contact-branch]") !== branch) continue;
        field.disabled = !visible;
        field.required = visible && field.dataset.required === "true";
        if (!visible) field.value = "";
      }
    }
  }

  function isLocalHost() {
    const hostname = window.location.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local")) return true;

    const octets = hostname.split(".").map(Number);
    const isIPv4 = octets.length === 4 && octets.every((octet, index) => {
      return /^\d+$/.test(hostname.split(".")[index]) && octet >= 0 && octet <= 255;
    });
    if (isIPv4) {
      return octets[0] === 0
        || octets[0] === 10
        || octets[0] === 127
        || (octets[0] === 169 && octets[1] === 254)
        || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
        || (octets[0] === 192 && octets[1] === 168);
    }

    return hostname === "::1"
      || hostname.startsWith("fc")
      || hostname.startsWith("fd")
      || /^fe[89ab]/.test(hostname)
      || hostname.startsWith("::ffff:127.");
  }

  const testMode = form.dataset.mode !== "live" || isLocalHost();
  if (testMode) {
    form.dataset.mode = "test";
    form.removeAttribute("action");
    formNote.textContent = "Testmodus: Beim Senden erscheint nur eine Bestätigung. Ihre Angaben werden nicht übertragen oder gespeichert.";
  }

  function showTestDialog() {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
      closeDialogButton?.focus();
    }
  }

  function closeTestDialog() {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  const configurableSelects = form.querySelectorAll("select[data-contact-field]");
  configurableSelects.forEach((select) => {
    select.addEventListener("change", updateBranches);
  });
  updateBranches();
  closeDialogButton?.addEventListener("click", closeTestDialog);
  form.addEventListener("submit", (event) => {
    if (!testMode) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    showTestDialog();
  });

  submitButton.disabled = false;
})();