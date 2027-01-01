import "@fontsource-variable/manrope/wght.css";
import "./styles.css";
import {
  formatBytes,
  getPdfPageCount,
  isPdfFile,
  mergePdfFiles,
  moveInArray,
  normalizeFilename,
} from "./merge.js";

const copy = {
  sk: {
    documentTitle: "PDF Tools – súkromné PDF nástroje",
    description: "Súkromné PDF nástroje priamo v prehliadači. Súbory nikdy neopustia vaše zariadenie.",
    signTab: "Podpísať PDF",
    joinTab: "Spojiť PDF",
    splitTab: "Rozdeliť PDF",
    compressTab: "Komprimovať PDF",
    soon: "čoskoro",
    skip: "Preskočiť na spájanie",
    localState: "Iba vo vašom prehliadači",
    eyebrow: "Bez uploadu. Bez servera.",
    title: "Spojte PDF. Nič sa neodosiela.",
    lede: "Pridajte súbory, zoraďte ich a stiahnite výsledok. Celé spracovanie prebehne lokálne na vašom zariadení.",
    stepFiles: "Súbory a poradie",
    queueTitle: "PDF na spojenie",
    dropTitle: "Presuňte sem PDF súbory",
    dropCopy: "alebo ich vyberte zo zariadenia",
    dropMoreTitle: "Pridajte ďalšie PDF",
    dropMoreCopy: "Presuňte ich sem alebo ich vyberte zo zariadenia",
    chooseFiles: "Vybrať PDF",
    addMore: "Pridať PDF",
    dropFootnote: "Súbory zostávajú vo vašom prehliadači",
    stepMerge: "Spojiť a stiahnuť",
    mergeTitle: "Výsledný súbor",
    filesLabel: "Súbory",
    pagesLabel: "Strany",
    sizeLabel: "Veľkosť",
    outputName: "Názov výsledku",
    mergeButton: "Spojiť a stiahnuť",
    clearButton: "Vyčistiť zoznam",
    afterNote: "Po stiahnutí sa zoznam automaticky vyčistí.",
    proofEyebrow: "Overiteľné súkromie",
    proofTitle: "Nemusíte nám veriť. Môžete si to skontrolovať.",
    proofOneTitle: "0 uploadov",
    proofOneCopy: "Aplikácia nemá API ani backend. PDF číta knižnica priamo v prehliadači.",
    proofTwoTitle: "Sieť je blokovaná",
    proofTwoCopy: "Bezpečnostná politika zakazuje fetch, XHR, WebSocket aj beacon požiadavky.",
    proofThreeTitle: "Bez trvalého úložiska",
    proofThreeCopy: "Nepoužívame cookies, localStorage ani IndexedDB. Fronta žije iba v pamäti.",
    verifySummary: "Ako si to overiť za 30 sekúnd",
    verifyOne: "Otvorte vývojárske nástroje prehliadača a kartu Network.",
    verifyTwo: "Pridajte PDF, zmeňte poradie a spojte ich.",
    verifyThree: "Po pridaní súborov neuvidíte žiadnu novú sieťovú požiadavku.",
    footerCopy: "Otvorený kód, žiadna analytika, žiadne súbory na serveri.",
    sourceLink: "Zdrojový kód",
    ready: (count) => `${count} ${count === 1 ? "súbor pripravený" : count < 5 ? "súbory pripravené" : "súborov pripravených"}`,
    loading: "Kontrolujem PDF…",
    invalid: "Tento súbor nie je platné alebo podporované PDF.",
    invalidFiles: (count) => `${count} ${count === 1 ? "súbor bol preskočený" : "súbory boli preskočené"}.`,
    page: (count) => `${count} ${count === 1 ? "strana" : count < 5 ? "strany" : "strán"}`,
    encrypted: "PDF je poškodené alebo chránené heslom",
    moveUp: "Posunúť vyššie",
    moveDown: "Posunúť nižšie",
    remove: "Odstrániť",
    dragHandle: "Potiahnutím zmeniť poradie",
    mergeProgress: (done, total) => `Spájam ${done} z ${total}…`,
    mergeDone: "Hotovo. Súbor bol stiahnutý a fronta vyčistená.",
    mergeError: "PDF sa nepodarilo spojiť. Skontrolujte poškodené alebo heslom chránené súbory.",
    queueCleared: "Zoznam bol vyčistený.",
    outputDefault: "spojene.pdf",
    filesAria: "PDF súbory",
    filePosition: (position, total) => `Súbor ${position} z ${total}`,
  },
  en: {
    documentTitle: "PDF Tools – private browser PDF tools",
    description: "Private PDF tools that run directly in your browser. Files never leave your device.",
    signTab: "Sign PDF",
    joinTab: "Join PDF",
    splitTab: "Split PDF",
    compressTab: "Compress PDF",
    soon: "soon",
    skip: "Skip to merger",
    localState: "Only in your browser",
    eyebrow: "No upload. No server.",
    title: "Merge PDFs. Nothing is uploaded.",
    lede: "Add files, arrange them, and download the result. All processing happens locally on your device.",
    stepFiles: "Files and order",
    queueTitle: "PDFs to merge",
    dropTitle: "Drop PDF files here",
    dropCopy: "or choose them from your device",
    dropMoreTitle: "Add more PDFs",
    dropMoreCopy: "Drop them here or choose them from your device",
    chooseFiles: "Choose PDFs",
    addMore: "Add PDFs",
    dropFootnote: "Files stay inside your browser",
    stepMerge: "Merge and download",
    mergeTitle: "Output file",
    filesLabel: "Files",
    pagesLabel: "Pages",
    sizeLabel: "Size",
    outputName: "Output name",
    mergeButton: "Merge and download",
    clearButton: "Clear list",
    afterNote: "The list clears automatically after download.",
    proofEyebrow: "Verifiable privacy",
    proofTitle: "You do not have to trust us. You can check.",
    proofOneTitle: "0 uploads",
    proofOneCopy: "The app has no API or backend. A library reads PDFs directly in your browser.",
    proofTwoTitle: "Network blocked",
    proofTwoCopy: "The security policy blocks fetch, XHR, WebSocket, and beacon requests.",
    proofThreeTitle: "No persistent storage",
    proofThreeCopy: "We use no cookies, localStorage, or IndexedDB. The queue exists in memory only.",
    verifySummary: "How to verify it in 30 seconds",
    verifyOne: "Open your browser developer tools and select the Network tab.",
    verifyTwo: "Add PDFs, change their order, and merge them.",
    verifyThree: "You will see no new network request after adding the files.",
    footerCopy: "Open source, no analytics, no files on a server.",
    sourceLink: "Source code",
    ready: (count) => `${count} ${count === 1 ? "file ready" : "files ready"}`,
    loading: "Checking PDF…",
    invalid: "This file is not a valid or supported PDF.",
    invalidFiles: (count) => `${count} ${count === 1 ? "file was skipped" : "files were skipped"}.`,
    page: (count) => `${count} ${count === 1 ? "page" : "pages"}`,
    encrypted: "PDF is damaged or password protected",
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Remove",
    dragHandle: "Drag to reorder",
    mergeProgress: (done, total) => `Merging ${done} of ${total}…`,
    mergeDone: "Done. The file was downloaded and the queue was cleared.",
    mergeError: "The PDFs could not be merged. Check for damaged or password-protected files.",
    queueCleared: "The list was cleared.",
    outputDefault: "merged.pdf",
    filesAria: "PDF files",
    filePosition: (position, total) => `File ${position} of ${total}`,
  },
};

const elements = {
  chooseFiles: document.querySelector("#chooseFiles"),
  clearButton: document.querySelector("#clearButton"),
  dropZone: document.querySelector("#dropZone"),
  fileCount: document.querySelector("#fileCount"),
  fileInput: document.querySelector("#fileInput"),
  fileList: document.querySelector("#fileList"),
  mergeButton: document.querySelector("#mergeButton"),
  outputName: document.querySelector("#outputName"),
  pageCount: document.querySelector("#pageCount"),
  toast: document.querySelector("#toast"),
  totalSize: document.querySelector("#totalSize"),
};

let language = navigator.language?.toLowerCase().startsWith("en") ? "en" : "sk";
let items = [];
let draggedId = null;
let toastTimer = null;

function t(key, ...args) {
  const value = copy[language][key];
  return typeof value === "function" ? value(...args) : value;
}

function icon(name) {
  const paths = {
    handle: '<path d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" stroke-width="3" stroke-linecap="round"/>',
    up: '<path d="m7 14 5-5 5 5"/>',
    down: '<path d="m7 10 5 5 5-5"/>',
    trash: '<path d="M5 7h14M9 7V4h6v3M8 10v8M12 10v8M16 10v8M7 7l1 14h8l1-14"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function showToast(message, tone = "neutral") {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.dataset.tone = tone;
  elements.toast.hidden = false;
  requestAnimationFrame(() => elements.toast.classList.add("is-visible"));
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
    window.setTimeout(() => { elements.toast.hidden = true; }, 180);
  }, 4200);
}

function setLanguage(next) {
  const previousDefault = t("outputDefault");
  language = next;
  document.documentElement.lang = language;
  document.title = t("documentTitle");
  document.querySelector('meta[name="description"]').content = t("description");
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  if (
    !elements.outputName.value ||
    elements.outputName.value === previousDefault ||
    elements.outputName.value === copy.sk.outputDefault ||
    elements.outputName.value === copy.en.outputDefault
  ) {
    elements.outputName.value = t("outputDefault");
  }
  elements.fileList.setAttribute("aria-label", t("filesAria"));
  render();
}

function updateSummary() {
  const totalPages = items.reduce((sum, item) => sum + (item.pages || 0), 0);
  const totalBytes = items.reduce((sum, item) => sum + item.file.size, 0);
  const hasError = items.some((item) => item.status === "error");
  const isLoading = items.some((item) => item.status === "loading");
  elements.fileCount.textContent = String(items.length);
  elements.pageCount.textContent = isLoading ? "…" : String(totalPages);
  elements.totalSize.textContent = formatBytes(totalBytes, language);
  elements.mergeButton.disabled = items.length === 0 || hasError || isLoading;
  elements.clearButton.disabled = items.length === 0;
}

function render() {
  const hasFiles = items.length > 0;
  elements.dropZone.classList.toggle("has-files", hasFiles);
  elements.dropZone.querySelector("[data-i18n='dropTitle']").textContent = t(hasFiles ? "dropMoreTitle" : "dropTitle");
  elements.dropZone.querySelector("[data-i18n='dropCopy']").textContent = t(hasFiles ? "dropMoreCopy" : "dropCopy");
  elements.chooseFiles.textContent = t(hasFiles ? "addMore" : "chooseFiles");
  elements.fileList.hidden = !hasFiles;

  elements.fileList.innerHTML = items.map((item, index) => {
    const meta = item.status === "loading"
      ? t("loading")
      : item.status === "error"
        ? t("encrypted")
        : `${t("page", item.pages)} · ${formatBytes(item.file.size, language)}`;
    return `
      <li class="file-row${item.status === "error" ? " has-error" : ""}" draggable="true" data-id="${item.id}" aria-label="${t("filePosition", index + 1, items.length)}">
        <span class="drag-handle" title="${t("dragHandle")}">${icon("handle")}</span>
        <span class="file-icon">${icon("file")}<b>${index + 1}</b></span>
        <span class="file-copy"><strong title="${escapeHtml(item.file.name)}">${escapeHtml(item.file.name)}</strong><small>${meta}</small></span>
        <span class="file-actions">
          <button type="button" data-action="up" aria-label="${t("moveUp")}" ${index === 0 ? "disabled" : ""}>${icon("up")}</button>
          <button type="button" data-action="down" aria-label="${t("moveDown")}" ${index === items.length - 1 ? "disabled" : ""}>${icon("down")}</button>
          <button type="button" data-action="remove" aria-label="${t("remove")}" class="remove">${icon("trash")}</button>
        </span>
      </li>`;
  }).join("");

  updateSummary();
}

function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}

async function addFiles(fileList) {
  const selected = Array.from(fileList);
  const pdfs = selected.filter(isPdfFile);
  const rejected = selected.length - pdfs.length;
  if (rejected) showToast(t("invalidFiles", rejected), "error");
  if (!pdfs.length) return;

  const additions = pdfs.map((file) => ({
    id: crypto.randomUUID(),
    file,
    pages: 0,
    status: "loading",
  }));
  items.push(...additions);
  render();

  await Promise.all(additions.map(async (item) => {
    try {
      item.pages = await getPdfPageCount(item.file);
      item.status = "ready";
    } catch {
      item.status = "error";
    }
    render();
  }));

  elements.fileInput.value = "";
  if (!items.some((item) => item.status === "error")) showToast(t("ready", items.length), "success");
}

function clearQueue(showMessage = true) {
  items = [];
  draggedId = null;
  elements.fileInput.value = "";
  render();
  if (showMessage) showToast(t("queueCleared"));
}

function moveItem(id, delta) {
  const from = items.findIndex((item) => item.id === id);
  const to = from + delta;
  items = moveInArray(items, from, to);
  render();
  const moved = elements.fileList.querySelector(`[data-id="${CSS.escape(id)}"]`);
  moved?.querySelector(`[data-action="${delta < 0 ? "up" : "down"}"]`)?.focus();
}

async function mergeAndDownload() {
  if (!items.length || items.some((item) => item.status !== "ready")) return;
  const files = items.map((item) => item.file);
  const filename = normalizeFilename(elements.outputName.value, t("outputDefault"));
  elements.mergeButton.disabled = true;
  elements.mergeButton.classList.add("is-loading");

  try {
    const bytes = await mergePdfFiles(files, (done, total) => {
      elements.mergeButton.querySelector("span").textContent = t("mergeProgress", done, total);
    });
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.append(link);
    link.click();
    link.remove();
    clearQueue(false);
    showToast(t("mergeDone"), "success");
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error(error);
    showToast(t("mergeError"), "error");
  } finally {
    elements.mergeButton.classList.remove("is-loading");
    elements.mergeButton.querySelector("span").textContent = t("mergeButton");
    updateSummary();
  }
}

document.querySelectorAll("[data-language]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});
elements.chooseFiles.addEventListener("click", (event) => {
  event.stopPropagation();
  elements.fileInput.click();
});
elements.fileInput.addEventListener("change", () => addFiles(elements.fileInput.files));
["dragenter", "dragover"].forEach((name) => {
  elements.dropZone.addEventListener(name, (event) => {
    event.preventDefault();
    elements.dropZone.classList.add("is-over");
  });
});
["dragleave", "drop"].forEach((name) => {
  elements.dropZone.addEventListener(name, (event) => {
    event.preventDefault();
    elements.dropZone.classList.remove("is-over");
  });
});
elements.dropZone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));

elements.fileList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  const row = event.target.closest("[data-id]");
  if (!button || !row) return;
  const index = items.findIndex((item) => item.id === row.dataset.id);
  if (button.dataset.action === "remove") {
    items.splice(index, 1);
    render();
    return;
  }
  moveItem(row.dataset.id, button.dataset.action === "up" ? -1 : 1);
});
elements.fileList.addEventListener("dragstart", (event) => {
  const row = event.target.closest("[data-id]");
  if (!row) return;
  draggedId = row.dataset.id;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedId);
  requestAnimationFrame(() => row.classList.add("is-dragging"));
});
elements.fileList.addEventListener("dragover", (event) => {
  event.preventDefault();
  if (Array.from(event.dataTransfer.types ?? []).includes("Files")) {
    event.dataTransfer.dropEffect = "copy";
    elements.dropZone.classList.add("is-over");
    return;
  }
  event.dataTransfer.dropEffect = "move";
  const row = event.target.closest("[data-id]");
  elements.fileList.querySelectorAll(".is-target").forEach((node) => node.classList.remove("is-target"));
  if (row?.dataset.id !== draggedId) row?.classList.add("is-target");
});
elements.fileList.addEventListener("drop", (event) => {
  event.preventDefault();
  elements.dropZone.classList.remove("is-over");
  if (event.dataTransfer.files?.length) {
    void addFiles(event.dataTransfer.files);
    return;
  }
  const target = event.target.closest("[data-id]");
  const sourceIndex = items.findIndex((item) => item.id === draggedId);
  const targetIndex = items.findIndex((item) => item.id === target?.dataset.id);
  items = moveInArray(items, sourceIndex, targetIndex);
  render();
});
elements.fileList.addEventListener("dragend", () => {
  draggedId = null;
  elements.dropZone.classList.remove("is-over");
  render();
});

elements.clearButton.addEventListener("click", () => clearQueue());
elements.mergeButton.addEventListener("click", mergeAndDownload);
window.addEventListener("dragover", (event) => event.preventDefault());
window.addEventListener("drop", (event) => {
  if (!event.target.closest("#dropZone, #fileList")) event.preventDefault();
});

setLanguage(language);
