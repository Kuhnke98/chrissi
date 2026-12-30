const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const script = fs.readFileSync(path.join(__dirname, "../static/js/kontaktformular.js"), "utf8");

function createPage({ action = "", hostname = "localhost", failInitialization = false, fetchImpl = async () => ({ ok: true }), valid = true, fieldsFilled = true, web3forms = false, hcaptchaEnabled = false, accessKey = "" } = {}) {
  const listeners = {};
  const createField = (field) => ({
    ...field,
    attributes: {},
    getAttribute(name) { return this.attributes[name] ?? null; },
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; },
  });
  const button = { disabled: true, focus() { this.focused = true; } };
  const note = {};
  const container = { hidden: true };
  const status = { hidden: false };
  const accessKeyField = { name: "access_key", value: accessKey, disabled: false };
  const captchaLoadButton = {
    disabled: false,
    hidden: true,
    textContent: "hCaptcha erneut laden",
    addEventListener(name, callback) { listeners[`captcha-load:${name}`] = callback; },
  };
  const captchaStatus = { textContent: "" };
  const captchaWidget = { hidden: true, dataset: {}, id: "", className: "", replaceChildren() {}, removeAttribute(name) { if (name === "id") this.id = ""; } };
  const scripts = [];
  let captchaToken = "";
  let captchaResetCount = 0;
  let captchaRenderOptions;
  const captchaPanel = { focus() { this.focused = true; } };
  const captchaBackdrop = { addEventListener(name, callback) { listeners[`captcha-backdrop:${name}`] = callback; } };
  const captchaCancelButton = { addEventListener(name, callback) { listeners[`captcha-cancel:${name}`] = callback; } };
  const captchaModal = {
    hidden: true,
    querySelector(selector) {
      if (selector === "[data-contact-captcha-panel]") return captchaPanel;
      if (selector === "[data-contact-captcha-backdrop]") return captchaBackdrop;
      if (selector === "[data-contact-captcha-cancel]") return captchaCancelButton;
      if (selector === "[data-contact-captcha-load]") return hcaptchaEnabled ? captchaLoadButton : null;
      if (selector === "[data-contact-captcha-status]") return hcaptchaEnabled ? captchaStatus : null;
      if (selector === "[data-contact-captcha-widget]") return hcaptchaEnabled ? captchaWidget : null;
      return null;
    },
  };
  const nameField = createField({ name: "name", value: fieldsFilled ? "Ada Beispiel" : "", required: true, disabled: false, validity: { valid: true }, dataset: { required: "true" } });
  const emailField = createField({ name: "email", type: "email", value: fieldsFilled ? "ada@example.org" : "", required: true, disabled: false, validity: { valid: true }, dataset: { required: "true" } });
  const addressField = createField({ name: "address", value: fieldsFilled ? "Musterstraße 1" : "", required: true, disabled: false, validity: { valid: true }, dataset: { required: "true" } });
  const category = createField({
    id: "contact-category",
    name: "category",
    value: "motor",
    disabled: false,
    required: true,
    dataset: { required: "true" },
  });
  const subjectField = { name: "subject", value: "Neue Kontaktanfrage über die Website", disabled: false };
  const fromNameField = { name: "from_name", value: "Kontaktformular", disabled: false };
  const branchField = createField({
    name: "details",
    value: "Motorproblem",
    disabled: false,
    required: true,
    dataset: { required: "true" },
    validity: { valid: true },
    closest: () => branch,
  });
  const branch = {
    dataset: { parentSelect: category.id, parentValue: "motor" },
    hidden: false,
    querySelectorAll: (selector) => selector === "[data-contact-field]" ? [branchField] : [],
  };
  const allFields = [nameField, emailField, addressField, category, branchField];
  const dialogTitle = { textContent: "Lokaler Testmodus" };
  const dialogMessage = { textContent: "Test" };
  const closeButton = { disabled: false, addEventListener() {}, focus() {}, hidden: false };
  const dialog = {
    open: false,
    querySelector(selector) {
      if (selector === "[data-contact-dialog-close]") return closeButton;
      if (selector === "[data-contact-dialog-title]") return dialogTitle;
      if (selector === "[data-contact-dialog-message]") return dialogMessage;
      return null;
    },
    addEventListener(name, callback) { listeners[`dialog:${name}`] = callback; },
    showModal() { this.open = true; },
    close() { this.open = false; },
  };
  const form = {
    dataset: {
      mode: "test",
      action,
      web3forms: String(web3forms),
      hcaptchaEnabled: String(hcaptchaEnabled),
      hcaptchaSitekey: "test-sitekey",
      hcaptchaTheme: "light",
      hcaptchaSize: "normal",
      hcaptchaLanguage: "de",
    },
    attributes: {},
    action: undefined,
    querySelector(selector) {
      if (selector === "button[type='submit']") return failInitialization ? null : button;
      if (selector === "#contact-form-note") return note;
      if (selector === "[name='access_key']") return web3forms ? accessKeyField : null;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-contact-field]") return allFields;
      if (selector === "select[data-contact-field]") return [category];
      if (selector === "[data-contact-branch]") return [branch];
      if (selector === "input, select, textarea, button") return [...allFields, ...(web3forms ? [accessKeyField, subjectField, fromNameField] : []), button];
      return [];
    },
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; if (name === "action") delete this.action; },
    addEventListener(name, callback) { listeners[name] = callback; },
    reportValidity: () => valid,
    set inert(value) { this.isInert = value; },
    isInert: false,
    reset() {
      this.resetCount = (this.resetCount || 0) + 1;
      nameField.value = "";
      emailField.value = "";
      addressField.value = "";
      category.value = "";
      branchField.value = "";
    },
  };
  const elements = {
    "[data-contact-form]": form,
    "[data-contact-form-container]": container,
    "[data-contact-form-status]": status,
    "[data-contact-dialog]": dialog,
    "[data-contact-captcha-modal]": hcaptchaEnabled ? captchaModal : null,
  };
  const hcaptchaApi = {
    render(element, options) {
      captchaRenderOptions = options;
      return "captcha-id";
    },
    getResponse() { return captchaToken; },
    reset() { captchaToken = ""; captchaResetCount += 1; },
    remove() { captchaResetCount += 1; },
  };
  const windowObject = {
    location: { hostname },
    fetch: fetchImpl,
  };
  const context = {
    FormData: class {
      constructor() {
        const fields = [...allFields, ...(web3forms ? [accessKeyField, subjectField, fromNameField] : [])];
        this.entries = fields.filter((field) => !field.disabled).map(({ name, value }) => [name, value]);
      }
      get(name) { return this.entries.find(([key]) => key === name)?.[1] || null; }
      set(name, value) {
        const entry = this.entries.find(([key]) => key === name);
        if (entry) entry[1] = value;
        else this.entries.push([name, value]);
      }
    },
    document: {
      querySelector: (selector) => elements[selector] || null,
      getElementById: (id) => id === category.id ? category : null,
      createElement: (tagName) => ({ tagName, remove() { this.removed = true; } }),
      head: { appendChild(script) { scripts.push(script); } },
      addEventListener(name, callback) { listeners[`document:${name}`] = callback; },
    },
    window: windowObject,
  };
  return {
    addressField, branch, branchField, button, captchaLoadButton, captchaRenderOptions: () => captchaRenderOptions,
    captchaStatus, createField, captchaToken(value) { captchaToken = value; }, captchaResetCount: () => captchaResetCount,
    captchaModal, captchaWidget, category, closeButton, container, context, dialog, dialogMessage, dialogTitle, emailField, form, hcaptchaApi, nameField,
    listeners, scripts, status,
  };
}

async function submit(page) {
  let prevented = false;
  const result = page.listeners.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  await result;
}

function renderCaptcha(page) {
  if (page.captchaModal.hidden) {
    page.listeners.submit({ preventDefault() {} });
  }
  assert.equal(page.captchaModal.hidden, false);
  assert.equal(page.scripts.length, 1);
  const callbackName = new URL(page.scripts.at(-1).src).searchParams.get("onload");
  page.context.window.hcaptcha = page.hcaptchaApi;
  page.context.window[callbackName]();
  return page.captchaRenderOptions();
}

test("das Formular erscheint erst nach erfolgreicher Initialisierung und leere Action zeigt den Testdialog", async () => {
  const page = createPage();
  assert.equal(page.container.hidden, true);
  assert.equal(page.status.hidden, false);
  vm.runInNewContext(script, page.context);
  assert.equal(page.button.disabled, false);
  assert.equal(page.container.hidden, false);
  assert.equal(page.status.hidden, true);
  assert.equal(page.form.action, undefined);
  await submit(page);
  assert.equal(page.dialog.open, true);
  assert.equal(page.dialogTitle.textContent, "Lokaler Testmodus");
});

test("bei fehlgeschlagener Initialisierung bleibt das Formular verborgen", () => {
  const page = createPage({ failInitialization: true });
  vm.runInNewContext(script, page.context);
  assert.equal(page.container.hidden, true);
  assert.equal(page.status.hidden, false);
});

test("die Action-Zeichenkette null aktiviert den Testdialog statt eines POST", async () => {
  let fetchCount = 0;
  const page = createPage({ action: "null", fetchImpl: async () => { fetchCount += 1; return { ok: true }; } });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(fetchCount, 0);
  assert.equal(page.dialogTitle.textContent, "Lokaler Testmodus");
});

test("ungültige Pflichtfelder starten keinen Testdialog und keinen Versand", async () => {
  let fetchCount = 0;
  const page = createPage({ action: "https://forms.example/submit", fetchImpl: async () => { fetchCount += 1; return { ok: true }; }, valid: false });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(fetchCount, 0);
  assert.equal(page.dialog.open, false);
  assert.equal(page.button.disabled, false);
});

test("mit Action wird asynchron gepostet, ein Doppelversand verhindert und nach Erfolg zurückgesetzt", async () => {
  let resolveFetch;
  let fetchCount = 0;
  let request;
  const page = createPage({
    action: "https://forms.example/submit",
    fetchImpl: (url, options) => {
      fetchCount += 1;
      request = { url, options };
      return new Promise((resolve) => { resolveFetch = resolve; });
    },
  });
  vm.runInNewContext(script, page.context);
  assert.equal(page.form.action, "https://forms.example/submit");
  const pending = submit(page);
  assert.equal(fetchCount, 1);
  assert.equal(request.url, "https://forms.example/submit");
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.headers.Accept, "application/json");
  assert.deepEqual(request.options.body.entries, [
    ["name", "Ada Beispiel"], ["email", "ada@example.org"], ["address", "Musterstraße 1"],
    ["category", "motor"], ["details", "Motorproblem"],
  ]);
  assert.equal(page.button.disabled, true);
  assert.equal(page.category.disabled, true);
  assert.equal(page.dialogTitle.textContent, "Anfrage wird gesendet");
  await submit(page);
  assert.equal(fetchCount, 1);
  resolveFetch({ ok: true });
  await pending;
  assert.equal(page.dialogTitle.textContent, "Abgeschickt");
  assert.match(page.dialogMessage.textContent, /erfolgreich/);
  assert.equal(page.form.resetCount, 1);
  assert.equal(page.category.value, "");
  assert.equal(page.branch.hidden, true);
  assert.equal(page.branchField.disabled, true);
  assert.equal(page.button.disabled, true);
  assert.equal(page.category.disabled, false);
});

test("bei HTTP-Fehler bleiben Eingaben erhalten und der Fehler wird gemeldet", async () => {
  const page = createPage({ action: "https://forms.example/submit", fetchImpl: async () => ({ ok: false, status: 500 }) });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(page.dialogTitle.textContent, "Übermittlung fehlgeschlagen");
  assert.match(page.dialogMessage.textContent, /Eingaben bleiben erhalten/);
  assert.equal(page.form.resetCount || 0, 0);
  assert.equal(page.category.value, "motor");
  assert.equal(page.branchField.value, "Motorproblem");
  assert.equal(page.button.disabled, false);
  assert.equal(page.category.disabled, false);
});

test("bei Netzwerkfehler bleiben Eingaben erhalten und der Fehler wird gemeldet", async () => {
  const page = createPage({ action: "https://forms.example/submit", fetchImpl: async () => { throw new Error("offline"); } });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(page.dialogTitle.textContent, "Übermittlung fehlgeschlagen");
  assert.equal(page.form.resetCount || 0, 0);
  assert.equal(page.category.value, "motor");
  assert.equal(page.branchField.value, "Motorproblem");
});

test("auch bei lokalem Host entscheidet eine konfigurierte Action über den POST", async () => {
  let fetchCount = 0;
  const page = createPage({ action: "https://forms.example/submit", hostname: "localhost", fetchImpl: async () => { fetchCount += 1; return { ok: true }; } });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(fetchCount, 1);
  assert.equal(page.dialogTitle.textContent, "Abgeschickt");
});

test("hCaptcha öffnet sich erst nach Klick auf den abschickbereiten Button und nutzt TOML-Werte", () => {
  const page = createPage({ action: "https://api.web3forms.com/submit", web3forms: true, hcaptchaEnabled: true, accessKey: "public-key" });
  vm.runInNewContext(script, page.context);
  assert.equal(page.scripts.length, 0);
  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.button.disabled, false);

  const options = renderCaptcha(page);
  assert.equal(page.captchaModal.hidden, false);
  assert.equal(page.form.isInert, true);
  assert.match(page.scripts[0].src, /^https:\/\/js\.hcaptcha\.com\/1\/api\.js\?/);
  assert.equal(new URL(page.scripts[0].src).searchParams.get("render"), "explicit");
  assert.equal(new URL(page.scripts[0].src).searchParams.get("hl"), "de");
  assert.equal(options.sitekey, "test-sitekey");
  assert.equal(options.theme, "light");
  assert.equal(options.size, "normal");
  assert.equal(page.captchaLoadButton.hidden, true);
});

test("unvollständige Pflichtfelder öffnen kein CAPTCHA-Popup und laden kein hCaptcha", () => {
  const page = createPage({ fieldsFilled: false, hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  assert.equal(page.button.disabled, true);
  assert.equal(page.captchaModal.hidden, true);

  page.listeners.submit({ preventDefault() {} });
  assert.equal(page.scripts.length, 0);
  assert.equal(page.captchaModal.hidden, true);
});

test("eine E-Mail-Adresse ohne Domainendung gilt nicht als abschickbereit", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  page.emailField.value = "a@b";
  page.emailField.validity.valid = false;
  page.listeners.input({ target: page.emailField });

  assert.equal(page.button.disabled, true);
  page.listeners.submit({ preventDefault() {} });
  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.scripts.length, 0);
});

test("ungültige Felder werden beim Fokusverlust markiert und nach Korrektur freigegeben", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  page.emailField.value = "a@b";
  page.emailField.validity.valid = false;

  page.listeners.focusout({ target: page.emailField });

  assert.equal(page.emailField.getAttribute("aria-invalid"), "true");
  assert.equal(page.button.disabled, true);
  assert.equal(page.scripts.length, 0);

  page.emailField.value = "ada@example.org";
  page.emailField.validity.valid = true;
  page.listeners.input({ target: page.emailField });

  assert.equal(page.emailField.getAttribute("aria-invalid"), null);
  assert.equal(page.button.disabled, false);
});

test("optionale ausgefüllte Felder mit ungültigem Format verhindern das Absenden", () => {
  const page = createPage({ hcaptchaEnabled: true });
  const optionalField = page.createField({ name: "optional-email", value: "not-an-email", required: false, disabled: false, validity: { valid: false }, dataset: { required: "false" } });
  page.form.querySelectorAll = (selector) => selector === "[data-contact-field]"
    ? [page.nameField, page.emailField, page.addressField, page.category, page.branchField, optionalField]
    : selector === "select[data-contact-field]"
      ? [page.category]
      : selector === "[data-contact-branch]"
        ? [page.branch]
        : [];
  vm.runInNewContext(script, page.context);

  assert.equal(page.button.disabled, true);
  page.listeners.submit({ preventDefault() {} });
  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.scripts.length, 0);
});

test("kaskadierte Pflichtfelder müssen vor dem Klick auf hCaptcha ausgefüllt sein", () => {
  const page = createPage({ fieldsFilled: false, hcaptchaEnabled: true });
  page.category.value = "";
  vm.runInNewContext(script, page.context);
  page.nameField.value = "Ada Beispiel";
  page.emailField.value = "ada@example.org";
  page.addressField.value = "Musterstraße 1";
  page.listeners.input({ target: page.emailField });
  assert.equal(page.button.disabled, true);
  assert.equal(page.scripts.length, 0);

  page.category.value = "motor";
  page.listeners.change({ target: page.category });
  assert.equal(page.branch.hidden, false);
  assert.equal(page.branchField.required, true);
  assert.equal(page.button.disabled, true);
  assert.equal(page.scripts.length, 0);

  page.branchField.value = "Motorproblem";
  page.listeners.input({ target: page.branchField });
  assert.equal(page.button.disabled, false);
  assert.equal(page.scripts.length, 0);
  page.listeners.submit({ preventDefault() {} });
  assert.equal(page.captchaModal.hidden, false);
  assert.equal(page.scripts.length, 1);
});

test("Abbrechen während des Ladens verhindert, dass eine verspätete CAPTCHA-Antwort sendet", async () => {
  let fetchCount = 0;
  const page = createPage({ hcaptchaEnabled: true, fetchImpl: async () => { fetchCount += 1; return { ok: true }; } });
  vm.runInNewContext(script, page.context);
  page.listeners.submit({ preventDefault() {} });
  const callbackName = new URL(page.scripts[0].src).searchParams.get("onload");
  page.listeners["captcha-cancel:click"]();
  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.form.isInert, false);

  page.context.window.hcaptcha = page.hcaptchaApi;
  page.context.window[callbackName]();
  assert.equal(page.context.window[callbackName], undefined);
  assert.equal(page.captchaRenderOptions(), undefined);
  assert.equal(fetchCount, 0);
});

test("Klick auf den Bereich außerhalb des CAPTCHA-Popups schließt es wieder", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  page.listeners.submit({ preventDefault() {} });
  assert.equal(page.captchaModal.hidden, false);

  page.listeners["captcha-backdrop:click"]();

  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.form.isInert, false);
  assert.equal(page.button.focused, true);
});

test("hCaptcha im Testmodus setzt nach erfolgreicher Lösung den lokalen Dialog fort", async () => {
  let fetchCount = 0;
  const page = createPage({ hcaptchaEnabled: true, fetchImpl: async () => { fetchCount += 1; return { ok: true }; } });
  vm.runInNewContext(script, page.context);
  const options = renderCaptcha(page);
  page.captchaToken("test-captcha-token");
  await page.context.window[options.callback]("test-captcha-token");

  assert.equal(fetchCount, 0);
  assert.equal(page.dialogTitle.textContent, "Lokaler Testmodus");
  assert.equal(page.captchaModal.hidden, true);
  assert.equal(page.captchaResetCount(), 1);
});

test("abgelaufenes hCaptcha bleibt im Popup und kann erneut bestätigt werden", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  const options = renderCaptcha(page);
  page.context.window[options["expired-callback"]]();
  assert.equal(page.captchaModal.hidden, false);
  assert.match(page.captchaStatus.textContent, /abgelaufen/);
  assert.equal(page.button.disabled, false);
});

test("Web3Forms wird ohne Access-Key nicht aufgerufen", async () => {
  let fetchCount = 0;
  const page = createPage({ action: "https://api.web3forms.com/submit", web3forms: true, fetchImpl: async () => { fetchCount += 1; return { ok: true, json: async () => ({ success: true }) }; } });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(fetchCount, 0);
  assert.equal(page.dialogTitle.textContent, "Web3Forms ist nicht eingerichtet");
});

test("Web3Forms wird mit einem kopierten Dokumentations-Platzhalter nicht aufgerufen", async () => {
  let fetchCount = 0;
  const page = createPage({ action: "https://api.web3forms.com/submit", web3forms: true, accessKey: "DEIN_WEB3FORMS_ACCESS_KEY", fetchImpl: async () => { fetchCount += 1; return { ok: true, json: async () => ({ success: true }) }; } });
  vm.runInNewContext(script, page.context);
  await submit(page);
  assert.equal(fetchCount, 0);
  assert.equal(page.dialogTitle.textContent, "Web3Forms ist nicht eingerichtet");
});

test("Web3Forms wartet nach dem Senden auf die hCaptcha-Lösung", () => {
  let fetchCount = 0;
  const page = createPage({ action: "https://api.web3forms.com/submit", web3forms: true, hcaptchaEnabled: true, accessKey: "public-key", fetchImpl: async () => { fetchCount += 1; return { ok: true, json: async () => ({ success: true }) }; } });
  vm.runInNewContext(script, page.context);
  page.listeners.submit({ preventDefault() {} });
  assert.equal(fetchCount, 0);
  assert.equal(page.captchaModal.hidden, false);
  assert.equal(page.scripts.length, 1);
});

test("Web3Forms sendet konfigurierte Daten und hCaptcha-Token und prüft JSON-Erfolg", async () => {
  let request;
  const page = createPage({
    action: "https://api.web3forms.com/submit",
    web3forms: true,
    hcaptchaEnabled: true,
    accessKey: "public-key",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return { ok: true, json: async () => ({ success: true }) };
    },
  });
  vm.runInNewContext(script, page.context);
  const captchaOptions = renderCaptcha(page);
  page.captchaToken("hcaptcha-token");
  await page.context.window[captchaOptions.callback]("hcaptcha-token");

  assert.equal(request.url, "https://api.web3forms.com/submit");
  assert.deepEqual(request.options.body.entries, [
    ["name", "Ada Beispiel"], ["email", "ada@example.org"], ["address", "Musterstraße 1"],
    ["category", "motor"], ["details", "Motorproblem"], ["access_key", "public-key"],
    ["subject", "Neue Kontaktanfrage über die Website"], ["from_name", "Kontaktformular"],
    ["h-captcha-response", "hcaptcha-token"],
  ]);
  assert.equal(page.dialogTitle.textContent, "Abgeschickt");
  assert.equal(page.form.resetCount, 1);
  assert.equal(page.captchaResetCount(), 1);
});

test("Web3Forms-JSON-Ablehnung trotz HTTP 200 wird als Fehler behandelt und behält Daten", async () => {
  const page = createPage({
    action: "https://api.web3forms.com/submit",
    web3forms: true,
    hcaptchaEnabled: true,
    accessKey: "public-key",
    fetchImpl: async () => ({ ok: true, json: async () => ({ success: false, message: "rejected" }) }),
  });
  vm.runInNewContext(script, page.context);
  const captchaOptions = renderCaptcha(page);
  page.captchaToken("one-use-token");
  await page.context.window[captchaOptions.callback]("one-use-token");
  assert.equal(page.dialogTitle.textContent, "Übermittlung fehlgeschlagen");
  assert.equal(page.form.resetCount || 0, 0);
  assert.equal(page.category.value, "motor");
  assert.equal(page.captchaResetCount(), 1);
});

test("hCaptcha-Ladefehler zeigen eine erneute Versuchsmöglichkeit", () => {
  const page = createPage({ action: "https://api.web3forms.com/submit", web3forms: true, hcaptchaEnabled: true, accessKey: "public-key" });
  vm.runInNewContext(script, page.context);
  page.listeners.submit({ preventDefault() {} });
  page.scripts[0].onerror();
  assert.equal(page.captchaWidget.hidden, true);
  assert.equal(page.captchaLoadButton.disabled, false);
  assert.equal(page.captchaLoadButton.hidden, false);
  assert.equal(page.captchaLoadButton.textContent, "hCaptcha erneut laden");
  assert.match(page.captchaStatus.textContent, /nicht geladen/);
  page.listeners["captcha-load:click"]();
  assert.equal(page.scripts.length, 2);
  assert.equal(page.button.disabled, false);
});

test("hCaptcha-Fehlercode wird statt einer irreführenden Ladefehlermeldung angezeigt", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  const options = renderCaptcha(page);

  page.context.window[options["error-callback"]]("network-error");

  assert.match(page.captchaStatus.textContent, /Netzwerkverbindung/);
  assert.match(page.captchaStatus.textContent, /network-error/);
  assert.equal(page.captchaLoadButton.hidden, false);
  assert.equal(page.captchaLoadButton.disabled, false);
});

test("hCaptcha weist bei ungültigen Daten auf Sitekey und Domain hin", () => {
  const page = createPage({ hcaptchaEnabled: true });
  vm.runInNewContext(script, page.context);
  const options = renderCaptcha(page);

  page.context.window[options["error-callback"]]("invalid-data");

  assert.match(page.captchaStatus.textContent, /Sitekey/);
  assert.match(page.captchaStatus.textContent, /Domain/);
  assert.match(page.captchaStatus.textContent, /invalid-data/);
});