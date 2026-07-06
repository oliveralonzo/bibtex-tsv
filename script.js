function clean(s) {
    return (s || "").replace(/\n/g, " ").replace(/\t/g, " ").trim();
}

function removeCommentLines(text) {
    return text
        .split(/\r?\n/)
        .filter(line => !line.trimStart().startsWith("%"))
        .join("\n");
}

function filenameSafeTitle(title) {
    const safeTitle = clean(title)
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
        .replace(/\s+/g, " ")
        .replace(/[ .]+$/g, "")
        .trim();

    if (!safeTitle) {
        return "";
    }

    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(safeTitle)) {
        return `${safeTitle}_`;
    }

    return safeTitle;
}

function firstAuthorLastName(author) {
    const firstAuthor = clean(author).split(/\s+and\s+/i)[0] || "";
    const lastName = firstAuthor.includes(",")
        ? firstAuthor.split(",")[0]
        : firstAuthor.split(/\s+/).pop();

    return clean(lastName).replace(/[{}]/g, "");
}

function filenameFromEntry(title, author, year) {
    const lastName = firstAuthorLastName(author);
    const cleanYear = clean(year);
    const suffix = lastName && cleanYear ? ` (${lastName} ${cleanYear})` : "";

    return filenameSafeTitle(`${title}${suffix}`);
}

function renderRows(rows) {
    outputEl.replaceChildren();

    rows.forEach((row, index) => {
        if (index > 0) {
            outputEl.appendChild(document.createElement("br"));
        }

        const el = row.invalid ? document.createElement("span") : document.createTextNode(row.raw);

        if (row.invalid) {
            el.className = "invalid-entry";
            el.textContent = row.raw;
        }

        outputEl.appendChild(el);
    });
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
    text = removeCommentLines(text);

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
            const title = clean(f.title);
            const author = clean(f.author);
            const year = clean(f.year);

            const raw = [
                title,
                author,
                clean(venue),
                year,
                clean(url),
                filenameFromEntry(title, author, year),
                clean(entryText)
            ].join("\t");

            return { raw };

        } catch {
            const match = entryText.match(/@\w+\s*\{\s*([^,]+)/);
            const key = match ? match[1].trim() : "unknown";

            return { raw: `INVALID ENTRY (${key})`, invalid: true };
        }
    });
    
    const raw = rows.map(row => row.raw).join("\n");

    renderRows(rows);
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
