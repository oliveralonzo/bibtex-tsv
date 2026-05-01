function clean(s) {
    return (s || "").replace(/\n/g, " ").replace(/\t/g, " ").trim();
}

function copyWithFeedback(text, btnId) {
    const btn = document.getElementById(btnId);

    navigator.clipboard.writeText(text).then(() => {
        const original = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.remove("btn-outline-secondary");
        btn.classList.add("btn-success");

        setTimeout(() => {
            btn.textContent = original;
            btn.classList.remove("btn-success");
            btn.classList.add("btn-outline-secondary");
        }, 1200);
    });
}

const inputEl = document.getElementById("input");
const outputEl = document.getElementById("output");

inputEl.addEventListener("input", convert);

function convert() {
    let text = inputEl.value.trim();

    if (text.startsWith('"') && text.endsWith('"')) {
        text = text.slice(1, -1);
    }
    text = text.replace(/""/g, '"');
    text = text.replace(/"([\s\S]*?)"/g, (match, content) => {
        return `"${content.replace(/\s*\n\s*/g, ' ')}"`;
    });

    if (!text.trim()) {
        outputEl.classList.remove("error-text");
        outputEl.textContent = "";
        toggleOutputActions("");
        return;
    }

    
    const rawEntries = text
        .split(/(?=@)/g)   // split on each @entry
        .map(e => e.trim())
        .filter(e => e);

    const rows = rawEntries.map(entryText => {

        // remove wrapping quotes at entry level
        entryText = entryText.trim();
        if (entryText.startsWith('"') && entryText.endsWith('"')) {
            entryText = entryText.slice(1, -1);
        }

        try {
            const parsed = bibtexParse.toJSON(entryText)[0];
            const f = parsed.entryTags;

            const venue = f.journal || f.booktitle || "";
            const url = f.url || f.doi || "";

            return [
                clean(f.title),
                clean(f.author),
                clean(venue),
                clean(f.year),
                clean(url)
            ].join("\t");

        } catch {
            const match = entryText.match(/@\w+\s*\{\s*([^,]+)/);
            const key = match ? match[1].trim() : "unknown";

            return `<span class="invalid-entry">INVALID ENTRY (${key})</span>`;
        }
    });
    
    const rendered = rows.join("<br>");
    const raw = rows.join("\n");

    outputEl.innerHTML = rendered;
    outputEl.dataset.raw = raw;

    toggleOutputActions(raw);

}

function copyInput() {
    copyWithFeedback(inputEl.value, "copyInputBtn");
}

function copyOutput() {
    copyWithFeedback(outputEl.dataset.raw, "copyBtn");
}

function clearInput() {
    inputEl.value = "";
    outputEl.textContent = "";
    toggleOutputActions("");
}

function toggleOutputActions(text) {
    const el = document.getElementById("outputActions");
    el.style.display = (text && text.trim()) ? "flex" : "none";
}