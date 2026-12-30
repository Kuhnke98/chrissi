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
  const captchaModal = document.querySelector("[data-contact-captcha-modal]");
  const captchaPanel = captchaModal?.querySelector("[data-contact-captcha-panel]");
  const captchaBackdrop = captchaModal?.querySelector("[data-contact-captcha-backdrop]");
  const captchaCancelButton = captchaModal?.querySelector("[data-contact-captcha-cancel]");
  const action = (form.dataset.action || "").trim();
  const testMode = !action || action.toLowerCase() === "null";
  const isWeb3Forms = form.dataset.web3forms === "true";
  const hcaptchaEnabled = form.dataset.hcaptchaEnabled === "true";
  const accessKey = form.querySelector("[name='access_key']")?.value.trim() || "";
  const hasWeb3FormsAccessKey = Boolean(accessKey && !/^(?:DEIN_WEB3FORMS_ACCESS_KEY|YOUR_ACCESS_KEY_HERE)$/i.test(accessKey));
  const captchaLoadButton = captchaModal?.querySelector("[data-contact-captcha-load]");
  const captchaStatus = captchaModal?.querySelector("[data-contact-captcha-status]");
  const captchaWidget = captchaModal?.querySelector("[data-contact-captcha-widget]");
  let captchaWidgetId = null;
  let captchaLoading = false;
  let captchaPromptOpen = false;
  let captchaAttempt = 0;
  let captchaLoadCallbackName = null;
  let captchaCallbackNames = [];
  let isSubmitting = false;

  function setCaptchaStatus(message) {
    if (captchaStatus) captchaStatus.textContent = message;
  }

  function captchaErrorMessage(errorCode) {
    const messages = {
      "network-error": "hCaptcha konnte keine Netzwerkverbindung herstellen. Prüfen Sie Ihre Verbindung, Browser-Erweiterungen oder Firewall.",
      "invalid-data": "hCaptcha hat die Konfiguration abgelehnt. Prüfen Sie den Sitekey und ob Ihre Domain im hCaptcha-Konto zugelassen ist.",
      "challenge-error": "hCaptcha konnte die Prüfung nicht abschließen. Bitte versuchen Sie es erneut.",
      "internal-error": "hCaptcha ist auf einen internen Fehler gestoßen. Bitte versuchen Sie es erneut.",
      "rate-limited": "hCaptcha hat zu viele Anfragen erkannt. Bitte warten Sie einen Moment und versuchen Sie es erneut.",
      "script-error": "Das hCaptcha-JavaScript konnte nicht geladen werden. Prüfen Sie Ihre Verbindung, Browser-Erweiterungen oder Firewall.",
    };
    const code = typeof errorCode === "string" ? errorCode.slice(0, 80) : "";
    const message = messages[code] || "hCaptcha konnte die Prüfung nicht abschließen. Prüfen Sie Verbindung und Konfiguration und versuchen Sie es erneut.";
    return code ? `${message} (Fehlercode: ${code}).` : message;
  }

  function clearCaptchaWidget() {
    if (captchaWidgetId !== null && window.hcaptcha && typeof window.hcaptcha.remove === "function") {
      try {
        window.hcaptcha.remove(captchaWidgetId);
      } catch {}
    }
    captchaWidgetId = null;
    if (captchaWidget) {
      captchaWidget.replaceChildren?.();
      captchaWidget.hidden = true;
      captchaWidget.removeAttribute("id");
    }
    captchaCallbackNames.forEach((name) => delete window[name]);
    captchaCallbackNames = [];
  }

  function closeCaptchaPopup({ returnFocus = true } = {}) {
    if (!captchaModal || !captchaPromptOpen) return;
    captchaPromptOpen = false;
    captchaAttempt += 1;
    captchaModal.hidden = true;
    form.inert = false;
    form.removeAttribute("aria-hidden");
    clearCaptchaWidget();
    if (captchaLoadButton) captchaLoadButton.hidden = true;
    if (returnFocus) submitButton.focus();
  }

  function loadCaptcha() {
    if (!hcaptchaEnabled || !captchaPromptOpen || captchaLoading || captchaWidgetId !== null || !captchaWidget) return;
    if (isWeb3Forms && !testMode && !hasWeb3FormsAccessKey) return;

    const sitekey = (form.dataset.hcaptchaSitekey || "").trim();
    if (!sitekey) {
      setCaptchaStatus("Der hCaptcha-Sitekey fehlt in data/kontaktformular.toml.");
      return;
    }

    captchaLoading = true;
    if (captchaLoadButton) {
      captchaLoadButton.disabled = true;
      captchaLoadButton.hidden = true;
      captchaLoadButton.textContent = "hCaptcha wird geladen …";
    }
    captchaWidget.hidden = false;
    const language = form.dataset.hcaptchaLanguage || "de";
    const attempt = captchaAttempt;

    function renderWidget() {
      if (!captchaPromptOpen || attempt !== captchaAttempt) return;
      if (!window.hcaptcha || typeof window.hcaptcha.render !== "function") {
        captchaLoading = false;
        if (captchaLoadButton) {
          captchaLoadButton.disabled = false;
          captchaLoadButton.hidden = false;
          captchaLoadButton.textContent = "hCaptcha erneut laden";
        }
        captchaWidget.hidden = true;
        setCaptchaStatus("hCaptcha konnte nicht initialisiert werden. Bitte versuchen Sie es erneut.");
        return;
      }

      const suffix = Math.random().toString(36).slice(2);
      const callbackName = `contactFormHcaptchaSolved${suffix}`;
      const expiredName = `contactFormHcaptchaExpired${suffix}`;
      const errorName = `contactFormHcaptchaError${suffix}`;
      captchaWidget.className = "h-captcha";
      captchaWidget.id = `contact-hcaptcha-${Date.now()}-${suffix}`;
      captchaWidget.dataset.sitekey = sitekey;
      captchaWidget.dataset.theme = form.dataset.hcaptchaTheme || "light";
      captchaWidget.dataset.size = form.dataset.hcaptchaSize || "normal";
      captchaCallbackNames = [callbackName, expiredName, errorName];

      window[callbackName] = (token) => {
        if (!captchaPromptOpen || attempt !== captchaAttempt) return;
        let responseToken = token || "";
        try {
          responseToken = responseToken || window.hcaptcha.getResponse(captchaWidgetId) || "";
        } catch {}
        if (!responseToken) return;
        closeCaptchaPopup({ returnFocus: false });
        return submitForm(responseToken);
      };
      window[expiredName] = () => {
        if (!captchaPromptOpen || attempt !== captchaAttempt) return;
        setCaptchaStatus("Die hCaptcha-Bestätigung ist abgelaufen. Bitte bestätigen Sie sie erneut.");
      };
      window[errorName] = (errorCode) => {
        if (!captchaPromptOpen || attempt !== captchaAttempt) return;
        captchaLoading = false;
        clearCaptchaWidget();
        if (captchaLoadButton) {
          captchaLoadButton.disabled = false;
          captchaLoadButton.hidden = false;
          captchaLoadButton.textContent = "hCaptcha erneut laden";
        }
        setCaptchaStatus(captchaErrorMessage(errorCode));
      };

      try {
        captchaWidgetId = window.hcaptcha.render(captchaWidget, {
          sitekey,
          theme: captchaWidget.dataset.theme,
          size: captchaWidget.dataset.size,
          callback: callbackName,
          "expired-callback": expiredName,
          "error-callback": errorName,
        });
        captchaLoading = false;
        if (captchaLoadButton) captchaLoadButton.hidden = true;
        setCaptchaStatus("Bitte bestätigen Sie hCaptcha. Nach erfolgreicher Prüfung wird Ihre Anfrage fortgesetzt.");
      } catch {
        captchaLoading = false;
        clearCaptchaWidget();
        if (captchaLoadButton) {
          captchaLoadButton.disabled = false;
          captchaLoadButton.hidden = false;
          captchaLoadButton.textContent = "hCaptcha erneut laden";
        }
        setCaptchaStatus("hCaptcha konnte nicht initialisiert werden. Bitte versuchen Sie es erneut.");
      }
    }

    if (window.hcaptcha && typeof window.hcaptcha.render === "function") {
      renderWidget();
      return;
    }

    const onloadName = `contactFormHcaptchaOnload${Math.random().toString(36).slice(2)}`;
    window[onloadName] = () => {
      delete window[onloadName];
      if (captchaLoadCallbackName === onloadName) captchaLoadCallbackName = null;
      captchaLoading = false;
      if (captchaPromptOpen && attempt === captchaAttempt) renderWidget();
      else if (captchaPromptOpen) loadCaptcha();
    };
    captchaLoadCallbackName = onloadName;
    const script = document.createElement("script");
    script.src = `https://js.hcaptcha.com/1/api.js?onload=${onloadName}&render=explicit&recaptchacompat=off&hl=${encodeURIComponent(language)}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      captchaLoading = false;
      if (captchaPromptOpen) {
        if (captchaLoadButton) {
          captchaLoadButton.disabled = false;
          captchaLoadButton.hidden = false;
          captchaLoadButton.textContent = "hCaptcha erneut laden";
        }
        captchaWidget.hidden = true;
        setCaptchaStatus("hCaptcha konnte nicht geladen werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.");
      }
      delete window[onloadName];
      if (captchaLoadCallbackName === onloadName) captchaLoadCallbackName = null;
      script.remove();
    };
    document.head.appendChild(script);
    setCaptchaStatus("hCaptcha wird geladen …");
  }

  function isFieldValid(field) {
    return (!field.required || Boolean(field.value.trim())) && field.validity?.valid !== false;
  }

  function updateFieldValidity(field, { showError = false } = {}) {
    if (!field || field.dataset?.required === undefined) return true;
    if (field.disabled) {
      field.removeAttribute("aria-invalid");
      return true;
    }

    const valid = isFieldValid(field);
    if (showError || field.getAttribute("aria-invalid") === "true") {
      if (valid) field.removeAttribute("aria-invalid");
      else field.setAttribute("aria-invalid", "true");
    }
    return valid;
  }

  function activeFieldsValid({ showErrors = false } = {}) {
    let valid = true;
    for (const field of form.querySelectorAll("[data-contact-field]")) {
      if (!field.disabled && !updateFieldValidity(field, { showError: showErrors })) valid = false;
    }
    return valid;
  }

  function updateSubmitButton() {
    submitButton.disabled = isSubmitting || !activeFieldsValid();
  }

  function updateCaptchaState() {
    updateSubmitButton();
  }

  function openCaptchaPopup() {
    if (!captchaModal || captchaPromptOpen || !activeFieldsValid() || isSubmitting) return;
    captchaPromptOpen = true;
    captchaAttempt += 1;
    captchaModal.hidden = false;
    form.inert = true;
    form.setAttribute("aria-hidden", "true");
    if (captchaLoadButton) captchaLoadButton.hidden = true;
    if (captchaWidget) captchaWidget.hidden = true;
    setCaptchaStatus("hCaptcha wird geladen …");
    captchaPanel?.focus();
    loadCaptcha();
  }

  function updateBranches() {
    for (const branch of form.querySelectorAll("[data-contact-branch]")) {
      const parentSelect = document.getElementById(branch.dataset.parentSelect);
      const visible = Boolean(parentSelect && !parentSelect.disabled && parentSelect.value === branch.dataset.parentValue);
      branch.hidden = !visible;

      for (const field of branch.querySelectorAll("[data-contact-field]")) {
        if (field.closest("[data-contact-branch]") !== branch) continue;
        field.disabled = !visible;
        field.required = visible && field.dataset.required === "true";
        if (!visible) {
          field.value = "";
          field.removeAttribute("aria-invalid");
        }
      }
    }
  }

  if (testMode) {
    form.dataset.mode = "test";
    form.removeAttribute("action");
    formNote.textContent = hcaptchaEnabled
      ? "Testmodus: Beim Senden erscheint nur eine Bestätigung; Ihre Angaben werden nicht übertragen oder gespeichert. Wenn alle Pflichtfelder gültig ausgefüllt sind, wird hCaptcha erst nach Klick auf „Anfrage senden“ angefragt."
      : "Testmodus: Beim Senden erscheint nur eine Bestätigung. Ihre Angaben werden nicht übertragen oder gespeichert.";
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

  form.addEventListener("input", (event) => {
    updateFieldValidity(event.target);
    updateCaptchaState();
  });
  form.addEventListener("focusout", (event) => {
    updateFieldValidity(event.target, { showError: true });
    updateCaptchaState();
  });
  form.addEventListener("change", (event) => {
    updateBranches();
    updateFieldValidity(event.target);
    updateCaptchaState();
  });
  captchaLoadButton?.addEventListener("click", () => {
    if (captchaLoadButton.disabled || !captchaPromptOpen) return;
    loadCaptcha();
  });
  captchaCancelButton?.addEventListener("click", () => closeCaptchaPopup());
  captchaBackdrop?.addEventListener("click", () => closeCaptchaPopup());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && captchaPromptOpen) {
      event.preventDefault();
      closeCaptchaPopup();
    }
  });
  updateBranches();
  updateCaptchaState();
  closeDialogButton?.addEventListener("click", closeDialog);
  dialog?.addEventListener("cancel", (event) => {
    if (isSubmitting) event.preventDefault();
  });

  function setDialogContent(title, message) {
    if (dialogTitle) dialogTitle.textContent = title;
    if (dialogMessage) dialogMessage.textContent = message;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const fieldsValid = activeFieldsValid({ showErrors: true });
    if (!form.reportValidity() || !fieldsValid) {
      updateSubmitButton();
      return;
    }

    if (isWeb3Forms && !testMode && !hasWeb3FormsAccessKey) {
      setDialogContent("Web3Forms ist nicht eingerichtet", "Tragen Sie den Access Key in data/kontaktformular.toml ein, bevor Sie das Formular verwenden.");
      showDialog();
      return;
    }

    if (hcaptchaEnabled) {
      openCaptchaPopup();
      return;
    }

    return submitForm("");
  });

  async function submitForm(captchaToken) {
    if (isSubmitting) return;

    if (testMode) {
      setDialogContent("Lokaler Testmodus", "Das Formular wurde getestet. Deine Angaben wurden nicht versendet und nicht gespeichert.");
      showDialog();
      return;
    }

    const formData = new FormData(form);
    if (hcaptchaEnabled) formData.set("h-captcha-response", captchaToken);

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
      if (isWeb3Forms) {
        const result = await response.json();
        if (!result || result.success !== true) throw new Error("Web3Forms hat die Anfrage nicht bestätigt.");
      }
      succeeded = true;
    } catch {
      setDialogContent("Übermittlung fehlgeschlagen", "Ihre Anfrage konnte nicht bestätigt werden. Bei einem Verbindungsfehler kann sie bereits eingegangen sein; prüfen Sie dies vor erneutem Senden. Ihre Eingaben bleiben erhalten.");
    } finally {
      clearCaptchaWidget();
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
      if (closeDialogButton) closeDialogButton.disabled = false;
      isSubmitting = false;
      updateCaptchaState();
    }
  }

  formContainer.hidden = false;
  formStatus.hidden = true;
})();