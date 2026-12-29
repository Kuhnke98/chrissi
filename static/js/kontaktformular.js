(() => {
  const form = document.querySelector("[data-contact-form]");
  const formContainer = document.querySelector("[data-contact-form-container]");
  const formStatus = document.querySelector("[data-contact-form-status]");
  if (!form || !formContainer || !formStatus) return;

  const submitButton = form.querySelector("button[type='submit']");
  const formNote = form.querySelector("#contact-form-note");
  if (!submitButton || !formNote) return;

  const dialog = document.querySelector("[data-contact-dialog]");
  const closeDialogButton = dialog?.querySelector("[data-contact-dialog-close]");
  const dialogTitle = dialog?.querySelector("[data-contact-dialog-title]");
  const dialogMessage = dialog?.querySelector("[data-contact-dialog-message]");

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

  const action = (form.dataset.action || "").trim();
  const testMode = !action || action.toLowerCase() === "null";
  if (testMode) {
    form.dataset.mode = "test";
    form.removeAttribute("action");
    formNote.textContent = "Testmodus: Beim Senden erscheint nur eine Bestätigung. Ihre Angaben werden nicht übertragen oder gespeichert.";
  } else {
    form.dataset.mode = "live";
    form.action = action;
  }

  function showDialog() {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
      closeDialogButton?.focus();
    }
  }

  function closeDialog() {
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
  let isSubmitting = false;
  closeDialogButton?.addEventListener("click", closeDialog);
  dialog?.addEventListener("cancel", (event) => {
    if (isSubmitting) event.preventDefault();
  });

  function setDialogContent(title, message) {
    if (dialogTitle) dialogTitle.textContent = title;
    if (dialogMessage) dialogMessage.textContent = message;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting || !form.reportValidity()) return;

    if (testMode) {
      setDialogContent("Lokaler Testmodus", "Das Formular wurde getestet. Deine Angaben wurden nicht versendet und nicht gespeichert.");
      showDialog();
      return;
    }

    const formData = new FormData(form);
    const controls = Array.from(form.querySelectorAll("input, select, textarea, button"));
    const previousDisabledStates = controls.map((control) => control.disabled);
    isSubmitting = true;
    form.setAttribute("aria-busy", "true");
    controls.forEach((control) => {
      control.disabled = true;
    });
    submitButton.textContent = "Wird gesendet …";
    if (closeDialogButton) closeDialogButton.disabled = true;
    setDialogContent("Anfrage wird gesendet", "Bitte warten – Ihre Angaben werden an den Formularanbieter übermittelt.");
    showDialog();

    let succeeded = false;
    try {
      const response = await window.fetch(action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Der Formularanbieter hat die Anfrage abgelehnt.");
      succeeded = true;
    } catch {
      setDialogContent("Übermittlung fehlgeschlagen", "Ihre Anfrage konnte nicht bestätigt werden. Bei einem Verbindungsfehler kann sie bereits eingegangen sein; prüfen Sie dies vor erneutem Senden. Ihre Eingaben bleiben erhalten.");
    } finally {
      controls.forEach((control, index) => {
        control.disabled = previousDisabledStates[index];
      });
      if (succeeded) {
        form.reset();
        updateBranches();
        setDialogContent("Abgeschickt", "Ihre Anfrage wurde erfolgreich an den Formularanbieter übermittelt.");
      }
      form.removeAttribute("aria-busy");
      submitButton.textContent = "Anfrage senden";
      submitButton.disabled = false;
      if (closeDialogButton) closeDialogButton.disabled = false;
      isSubmitting = false;
    }
  });

  submitButton.disabled = false;
  formContainer.hidden = false;
  formStatus.hidden = true;
})();