const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const script = fs.readFileSync(path.join(__dirname, "../static/js/kontaktformular.js"), "utf8");

function createPage({ action = "", hostname = "localhost", failInitialization = false, fetchImpl = async () => ({ ok: true }), valid = true } = {}) {
  const listeners = {};
  const button = { disabled: true };
  const note = {};
  const container = { hidden: true };
  const status = { hidden: false };
  const category = {
    id: "contact-category",
    name: "category",
    value: "motor",
    disabled: false,
    required: true,
    dataset: { required: "true" },
    addEventListener() {},
  };
  const branchField = {
    name: "details",
    value: "Motorproblem",
    disabled: false,
    required: true,
    dataset: { required: "true" },
    closest: () => branch,
  };
  const branch = {
    dataset: { parentSelect: category.id, parentValue: "motor" },
    hidden: false,
    querySelectorAll: (selector) => selector === "[data-contact-field]" ? [branchField] : [],
  };
  const dialogTitle = { textContent: "Lokaler Testmodus" };
  const dialogMessage = { textContent: "Test" };
  const closeButton = { disabled: false, addEventListener() {}, focus() {} };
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
    dataset: { mode: "test", action },
    attributes: {},
    action: undefined,
    querySelector(selector) {
      if (selector === "button[type='submit']") return failInitialization ? null : button;
      if (selector === "#contact-form-note") return note;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "select[data-contact-field]") return [category];
      if (selector === "[data-contact-branch]") return [branch];
      if (selector === "input, select, textarea, button") return [category, branchField, button];
      return [];
    },
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; if (name === "action") delete this.action; },
    addEventListener(name, callback) { listeners[name] = callback; },
    reportValidity: () => valid,
    reset() {
      this.resetCount = (this.resetCount || 0) + 1;
      category.value = "";
      branchField.value = "";
    },
  };
  const elements = {
    "[data-contact-form]": form,
    "[data-contact-form-container]": container,
    "[data-contact-form-status]": status,
    "[data-contact-dialog]": dialog,
  };
  const context = {
    FormData: class {
      constructor() {
        this.entries = [category, branchField].filter((field) => !field.disabled).map(({ name, value }) => [name, value]);
      }
    },
    document: {
      querySelector: (selector) => elements[selector] || null,
      getElementById: (id) => id === category.id ? category : null,
    },
    window: { location: { hostname }, fetch: fetchImpl },
  };
  return { branch, branchField, button, category, closeButton, container, context, dialog, dialogMessage, dialogTitle, form, listeners, status };
}

async function submit(page) {
  let prevented = false;
  const result = page.listeners.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  await result;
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
  assert.deepEqual(request.options.body.entries, [["category", "motor"], ["details", "Motorproblem"]]);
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
  assert.equal(page.button.disabled, false);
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