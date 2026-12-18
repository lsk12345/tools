"use strict";
const Studio = (() => {
  function checkSize(s) {
    if (!s.trim()) throw Error("Paste text or open a file.");
    if (new TextEncoder().encode(s).length > 2097152) throw Error("Use a file up to 2 MiB.");
    return s.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  }

  function table(text, align = "auto", delim = ",") {
    text = checkSize(text);
    const rows = [];
    let row = [], cell = "", quoted = false, closed = false;
    function endCell() {
      if (row.length === 40) throw Error("Limit 40 columns.");
      if (cell.length > 4096 || /[\x00-\x08\x0b-\x0c\x0e-\x1f\ufffe\uffff]/.test(cell))
        throw Error("Check for control characters or cells over 4,096 characters.");
      row.push(cell.trim().replace(/\s+/g, " "));
      cell = "";
      closed = false;
    }
    for (let i = 0; i <= text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === undefined) throw Error("Close the quote in row " + (rows.length + 1) + ".");
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else { quoted = false; closed = true; }
      } else if (c === delim || c === "\n" || c === undefined) {
        endCell();
        if (c !== delim) {
          if (row.length > 1 || row[0]) {
            if (rows.length && row.length !== rows[0].length)
              throw Error("Row " + (rows.length + 1) + " has " + row.length + " fields. Expected " + rows[0].length + ".");
            if (rows.length === 2001) throw Error("Limit 2,000 data rows.");
            rows.push(row);
          }
          row = [];
        }
      } else if (!closed && !cell && c === '"') quoted = true;
      else if (closed || c === '"') throw Error("Unexpected character by a quote in row " + (rows.length + 1) + ".");
      else cell += c;
    }
    const head = rows[0];
    if (rows.length < 2 || head.length < 2) throw Error("Use a header, at least one record and two columns. Check the separator.");
    if (head.includes("") || head.length !== new Set(head).size) throw Error("Every column needs a unique name.");
    const esc = { "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "<": "\\textless{}", ">": "\\textgreater{}" };
    const line = r => r.map(v => v.replace(/[\\&%$#_{}~^<>]/g, c => esc[c] || "\\" + c)).join(" & ") + " \\\\";
    const spec = align === "auto" ? "l" + "r".repeat(head.length - 1) : align.repeat(head.length);
    const out = ["% Requires \\usepackage{booktabs}", "\\begin{tabular}{@{}" + spec + "@{}}", "\\toprule",
      line(head), "\\midrule", ...rows.slice(1).map(line), "\\bottomrule", "\\end{tabular}", ""];
    return { text: out.join("\n"), note: (rows.length - 1) + " records · " + head.length + " columns", rows };
  }

  function tokens(s) {
    const named = [], seq = [];
    const rest = s.replace(/\{\{\s*[\w.$-]+\s*\}\}|\$?\{[\w.$-]+\}|%%|%(?:\d+\$)?[-+#0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:ll|hh|[lhz])?[diuoxXfFeEgGcs@]/g, t => {
      if (/^%(?!%|\d+\$)/.test(t)) seq.push(t);
      else named.push(t.replace(/\s/g, ""));
      return "";
    });
    return { named, seq, invalid: /[{}]|%(?:\d+\$)?[A-Za-z]|%\d+\$(?!\w)/.test(rest) };
  }

  function diff(a, b) {
    const counts = new Map();
    for (const v of b) counts.set(v, (counts.get(v) || 0) + 1);
    return a.filter(v => {
      if (!counts.get(v)) return true;
      counts.set(v, counts.get(v) - 1);
      return false;
    });
  }

  // JSON.parse checks the grammar. Check repeated keys before using the result.
  function readJSON(text) {
    text = checkSize(text);
    const root = JSON.parse(text);
    if (root === null || typeof root !== "object") throw Error("Use a JSON object or array.");
    const stack = [];
    for (const m of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}[\]]/g)) {
      const part = m[0];
      if (part === "{" || part === "[") stack.push(new Set());
      else if (part === "}" || part === "]") stack.pop();
      else if (part.endsWith(":")) {
        const key = JSON.parse(part.slice(0, -1)), keys = stack[stack.length - 1];
        if (keys.has(key)) throw Error("Duplicate JSON key " + JSON.stringify(key));
        keys.add(key);
      }
      if (stack.length > 100) throw Error("Use up to 100 nested levels.");
    }
    return root;
  }

  function validate(root, source, target) {
    const compare = source !== undefined;
    if (compare && (source === target || !Object.hasOwn(root, source) || !Object.hasOwn(root, target)))
      throw Error("Choose two different top-level keys, or use syntax mode.");
    const issues = [];
    let count = 0;
    const kind = x => Array.isArray(x) ? "array" : x === null ? "null" : typeof x;
    const show = x => x.length ? x.join(" ") : "∅";
    function walk(a, b, p) {
      if (kind(a) !== kind(b)) { issues.push(p + "  Type changed"); return; }
      if (a !== null && typeof a === "object") {
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
          const path = p + "/" + k.replace(/~/g, "~0").replace(/\//g, "~1");
          if (!Object.hasOwn(b, k)) issues.push(path + "  Missing key");
          else if (!Object.hasOwn(a, k)) issues.push(path + "  Extra key");
          else walk(a[k], b[k], path);
        }
      } else if (typeof a === "string") {
        count++;
        const x = tokens(a), y = tokens(b), path = p || "/";
        if (x.invalid || y.invalid) issues.push(path + "  Review brace or printf syntax");
        const missing = diff(x.named, y.named), extra = diff(y.named, x.named);
        if (missing.length) issues.push(path + "  Missing " + show(missing));
        if (extra.length) issues.push(path + "  Extra " + show(extra));
        if (show(x.seq) !== show(y.seq)) issues.push(path + "  Expected " + show(x.seq) + "  →  Found " + show(y.seq));
      }
    }
    if (compare) walk(root[source], root[target], "");
    else walk(root, root, "");
    if (!count && !issues.length) throw Error("No strings to inspect.");
    const note = issues.length + " issues · " + count + " strings checked";
    return { note, warn: !!issues.length, text: [compare ? source + " → " + target : "Syntax only · no source comparison", note, "",
      ...issues, ...(issues.length ? [] : [compare ? "All supported placeholders match." : "No malformed tokens found."])].join("\n") };
  }

  function protect(s) {
    let depth = 0;
    return s.replace(/\\(?:[a-zA-Z]+|.)|[{}]|\b[A-Z][A-Z0-9]*[A-Z][A-Z0-9]*\b/g, t => {
      if (t === "{") depth++;
      else if (t === "}") depth--;
      else if (!depth && t[0] !== "\\") return "{" + t + "}";
      return t;
    });
  }

  function splitFields(s) {
    let start = 0, depth = 0, quoted = false;
    const parts = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "\\") i++;
      else if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (!depth && c === '"') quoted = !quoted;
      else if (!depth && !quoted && c === ",") {
        parts.push(s.slice(start, i).trim());
        start = i + 1;
      }
    }
    if (s.slice(start).trim()) parts.push(s.slice(start).trim());
    return parts;
  }

  function clean(text, caps = true, doiMode = true) {
    text = checkSize(text);
    const keys = new Set(), dois = new Set(), dropped = [], result = [];
    const header = /@([a-zA-Z]+)\s*([({])|%[^\n]*/g;
    let pos = 0, match, entries = 0;
    while ((match = header.exec(text))) {
      if (!match[1]) continue;
      const lead = text.slice(pos, match.index).trim();
      if (lead) result.push(lead);
      const type = match[1], start = header.lastIndex;
      const close = match[2] === "{" ? "}" : ")";
      let depth = 0, quoted = false, i = start;
      for (; i < text.length; i++) {
        const c = text[i];
        if (c === "\\") i++;
        else if (c === "{") depth++;
        else if (c === "}" && depth) depth--;
        else if (!depth && c === '"') quoted = !quoted;
        else if (!depth && !quoted && c === close) break;
      }
      if (i >= text.length) throw Error("Unclosed @" + type + " entry.");
      pos = header.lastIndex = i + 1;
      if (/^(?:string|comment|preamble)$/i.test(type)) {
        result.push(text.slice(match.index, pos));
        continue;
      }
      entries++;
      const parts = splitFields(text.slice(start, i)), key = parts.shift();
      if (!key || /\s|=/.test(key) || !parts.length) throw Error("Check the citation key and fields in entry " + entries + ".");
      let doi = "";
      const fields = parts.map(field => {
        const m = /^([\w.:-]+)\s*=\s*([\s\S]+)$/.exec(field);
        if (!m) throw Error("Check the fields for " + key + ".");
        const name = m[1].toLowerCase();
        let val = m[2];
        if (name === "doi") doi = val.replace(/[{}"]/g, "").trim().toLowerCase().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/, "");
        if (name === "title" && caps && !/[}"]\s*#/.test(val) && /^[{"]/.test(val))
          val = val[0] + protect(val.slice(1, -1)) + val.slice(-1);
        return "  " + name + " = " + val;
      });
      if (keys.has(key) || (doiMode && doi && dois.has(doi))) {
        dropped.push(key);
        continue;
      }
      keys.add(key);
      if (doi) dois.add(doi);
      result.push("@" + type.toLowerCase() + "{" + key + ",\n" + fields.join(",\n") + "\n}");
    }
    if (!entries) throw Error("Paste at least one BibTeX entry with a citation key.");
    if (text.slice(pos).trim()) result.push(text.slice(pos).trim());
    return { text: result.join("\n\n") + "\n", note: keys.size + " kept · " + dropped.length + " removed", dropped };
  }

  return { table, clean, validate, readJSON };
})();
