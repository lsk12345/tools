"use strict";
const byId = id => document.getElementById(id);
if (/^zh(?:-|$)/i.test(navigator.language)) {
  for (const el of document.querySelectorAll(".upgrade [lang]")) el.hidden = el.lang === "en";
}
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
for (const tab of document.querySelectorAll("[data-filter]")) {
  tab.onclick = () => {
    const filter = tab.dataset.filter;
    for (const b of document.querySelectorAll("[data-filter]")) b.setAttribute("aria-pressed", b === tab);
    for (const card of document.querySelectorAll("[data-kind]")) card.hidden = filter !== "all" && card.dataset.kind !== filter;
  };
}

function copyText(text, button, field) {
  const done = msg => {
    if (!button.dataset.label) button.dataset.label = button.textContent;
    button.textContent = msg;
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.textContent = button.dataset.label; }, 1700);
  };
  const select = () => {
    field.focus();
    field.select();
    try {
      if (document.execCommand("copy")) return done("Copied ✓");
    } catch {}
    done("Use Ctrl/Cmd+C");
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done("Copied ✓"), select);
  else select();
}

if (byId("input")) {
  const input = byId("input"), output = byId("output"), statusBox = byId("status");
  const mode = input.dataset.mode;
  const source = byId("source"), target = byId("target"), preview = byId("preview");
  let lastOptions = "", timer, version = 0;

  function convert() {
    if (mode === "csv") {
      const result = Studio.table(input.value, byId("alignment").value, byId("delimiter").value === "tab" ? "\t" : ",");
      const table = document.createElement("table");
      for (const [i, row] of result.rows.slice(0, 6).entries()) {
        const tr = table.insertRow();
        for (const v of row) {
          const td = document.createElement(i ? "td" : "th");
          td.textContent = v;
          tr.append(td);
        }
      }
      table.dataset.align = byId("alignment").value;
      preview.append(table);
      return result;
    }
    if (mode === "bib") {
      const result = Studio.clean(input.value, byId("caps").checked, byId("doi").checked);
      preview.textContent = result.dropped.length ? "Removed keys · " + result.dropped.join(", ") + ". Update any references to them before export." : "All citation keys kept.";
      return result;
    }
    const root = Studio.readJSON(input.value);
    const keys = Object.keys(root);
    if (byId("syntax").checked) return Studio.validate(root);
    if (keys.length < 2 || keys.length > 200)
      throw Error("For comparison, use 2–200 top-level keys. For one resource select Syntax only.");
    const sig = JSON.stringify(keys);
    if (sig !== lastOptions) {
      const prev = [source.value, target.value];
      for (const sel of [source, target]) sel.replaceChildren(...keys.map(k => new Option(k || "(empty key)", k)));
      if (keys.includes(prev[0]) && keys.includes(prev[1]) && prev[0] !== prev[1]) {
        source.value = prev[0];
        target.value = prev[1];
      } else {
        source.value = keys.find(k => /^(?:source|en|en-US|original)$/i.test(k)) || keys[0];
        target.value = keys.find(k => k !== source.value);
      }
      lastOptions = sig;
    }
    return Studio.validate(root, source.value, target.value);
  }

  function resetResult() {
    if (preview) preview.replaceChildren();
    output.value = "";
    byId("copy").disabled = byId("save").disabled = true;
  }
  function showError(msg) {
    resetResult();
    statusBox.textContent = msg;
    statusBox.className = "issue";
  }
  function run() {
    clearTimeout(timer);
    resetResult();
    if (source) source.disabled = target.disabled = byId("syntax").checked;
    try {
      const result = convert();
      output.value = result.text;
      statusBox.textContent = result.note;
      statusBox.className = result.warn ? "issue" : "ok";
      byId("copy").disabled = byId("save").disabled = false;
    } catch (e) { showError(e.message); }
  }
  input.oninput = () => {
    version++;
    resetResult();
    statusBox.textContent = "Editing…";
    clearTimeout(timer);
    timer = setTimeout(run, 220);
  };
  for (const el of document.querySelectorAll(".options select, .options input")) el.onchange = run;
  byId("run").onclick = run;
  byId("sample").onclick = () => {
    version++;
    input.value = input.defaultValue;
    for (const x of document.querySelectorAll(".options input")) x.checked = x.defaultChecked;
    for (const x of document.querySelectorAll(".options select")) x.selectedIndex = 0;
    lastOptions = "";
    run();
  };
  byId("clear").onclick = () => {
    version++;
    input.value = "";
    input.focus();
    run();
  };
  const file = byId("file");
  byId("open").onclick = () => file.click();
  function read(f) {
    if (!f) return;
    clearTimeout(timer);
    const v = ++version;
    if (f.size > 2097152) return showError("Use a file up to 2 MiB.");
    f.arrayBuffer().then(buf => {
      if (v !== version) return;
      input.value = new TextDecoder("utf-8", { fatal: true }).decode(buf);
      run();
    }).catch(() => { if (v === version) showError("Could not read this file. Check UTF-8 encoding."); });
  }
  file.onchange = () => { read(file.files[0]); file.value = ""; };
  input.ondragover = e => e.preventDefault();
  input.ondrop = e => {
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      read(e.dataTransfer.files[0]);
    }
  };
  byId("copy").onclick = e => copyText(output.value, e.currentTarget, output);
  byId("save").onclick = () => {
    const url = URL.createObjectURL(new Blob([output.value], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = output.dataset.file;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  run();
}
