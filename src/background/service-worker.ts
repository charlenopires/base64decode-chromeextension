// Background Service Worker — registers the context menu and injects the modal directly into the page

const MENU_ID = "decode-base64";

// Create the context menu item when the extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: MENU_ID,
        title: "Decode Base64",
        contexts: ["selection"],
    });
});

// Self-contained function injected into the page via chrome.scripting.executeScript.
// Must NOT reference any variables or functions defined outside of itself.
function showBase64Modal(selectedText: string): void {
    // Remove any existing modal
    const existingOverlay = document.getElementById("b64d-overlay");
    if (existingOverlay) existingOverlay.remove();

    // ---- Style injection ----
    if (!document.getElementById("b64d-styles")) {
        const style = document.createElement("style");
        style.id = "b64d-styles";
        style.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
#b64d-overlay{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;animation:b64d-in .2s ease}
@keyframes b64d-in{from{opacity:0}to{opacity:1}}
@keyframes b64d-out{from{opacity:1}to{opacity:0}}
@keyframes b64d-modal-in{from{opacity:0;transform:scale(.9) translateY(-12px)}to{opacity:1;transform:scale(1) translateY(0)}}
#b64d-modal{position:relative;z-index:2147483647;width:min(520px,calc(100vw - 48px));background:linear-gradient(135deg,#1a1d2e,#141622);border:1px solid rgba(139,92,246,.3);border-radius:16px;box-shadow:0 0 0 1px rgba(255,255,255,.05),0 24px 64px rgba(0,0,0,.6),0 0 40px rgba(139,92,246,.08);font-family:'Inter',system-ui,sans-serif;animation:b64d-modal-in .25s cubic-bezier(.34,1.56,.64,1);overflow:hidden}
#b64d-header{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 16px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(139,92,246,.06)}
#b64d-title{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#c4b5fd;letter-spacing:.01em}
#b64d-title svg{flex-shrink:0}
#b64d-close{all:unset;box-sizing:border-box;cursor:pointer;width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.4);transition:background .15s,color .15s}
#b64d-close:hover{background:rgba(255,255,255,.08);color:rgba(255,255,255,.8)}
#b64d-body{padding:20px;display:flex;flex-direction:column;gap:16px}
.b64d-label{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:rgba(255,255,255,.3);margin:0 0 8px}
#b64d-original-box{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:12px 14px}
#b64d-original-text{font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(255,255,255,.35);word-break:break-all;white-space:pre-wrap;max-height:48px;overflow:hidden;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#b64d-result-box{background:rgba(255,255,255,.04);border:1px solid rgba(139,92,246,.2);border-radius:10px;padding:14px}
#b64d-result-box.b64d-error{border-color:rgba(239,68,68,.3);background:rgba(239,68,68,.06)}
#b64d-result-text{font-family:'JetBrains Mono',monospace;font-size:13px;color:#e2e8f0;word-break:break-all;white-space:pre-wrap;line-height:1.6;max-height:180px;overflow-y:auto;margin:0;scrollbar-width:thin;scrollbar-color:rgba(139,92,246,.3) transparent}
#b64d-result-box.b64d-error #b64d-result-text{color:#fca5a5}
#b64d-result-text::-webkit-scrollbar{width:4px}
#b64d-result-text::-webkit-scrollbar-thumb{background:rgba(139,92,246,.3);border-radius:99px}
#b64d-url-section{display:flex;flex-direction:column;gap:8px}
#b64d-url-link{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.2);border-radius:10px;color:#6ee7b7;font-size:12px;font-family:'JetBrains Mono',monospace;text-decoration:none;word-break:break-all;transition:background .15s,border-color .15s}
#b64d-url-link:hover{background:rgba(16,185,129,.14);border-color:rgba(16,185,129,.4);color:#a7f3d0}
#b64d-footer{display:flex;gap:10px;padding:0 20px 20px}
.b64d-btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;padding:0 16px;border-radius:10px;font-family:'Inter',system-ui,sans-serif;font-size:13px;font-weight:500;transition:all .15s;white-space:nowrap}
.b64d-btn-primary{background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;box-shadow:0 2px 12px rgba(109,40,217,.35);flex:1}
.b64d-btn-primary:hover{background:linear-gradient(135deg,#8b5cf6,#7c3aed);box-shadow:0 4px 16px rgba(109,40,217,.5);transform:translateY(-1px)}
.b64d-btn-primary.b64d-copied{background:linear-gradient(135deg,#059669,#047857);box-shadow:0 2px 12px rgba(5,150,105,.35)}
.b64d-btn-secondary{background:rgba(255,255,255,.06);color:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.08)}
.b64d-btn-secondary:hover{background:rgba(255,255,255,.1);color:rgba(255,255,255,.85)}
    `;
        document.head.appendChild(style);
    }

    // ---- Utilities ----

    function isValidUrl(str: string): boolean {
        try {
            const u = new URL(str);
            return u.protocol === "http:" || u.protocol === "https:";
        } catch { return false; }
    }

    function decodeB64(text: string): { ok: boolean; result: string } {
        try {
            return { ok: true, result: atob(text.replace(/\s/g, "")) };
        } catch {
            return {
                ok: false,
                result: "Error: the selected text is not valid Base64.\n\nMake sure you selected only the Base64-encoded content.",
            };
        }
    }

    function el<K extends keyof HTMLElementTagNameMap>(
        tag: K,
        attrs: Record<string, string> = {}
    ): HTMLElementTagNameMap[K] {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
        return e;
    }

    function closeModal(): void {
        const ov = document.getElementById("b64d-overlay");
        if (ov) {
            ov.style.animation = "b64d-out .15s ease forwards";
            setTimeout(() => ov.remove(), 150);
        }
    }

    // ---- SVG icons ----
    const iLogo = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#c4b5fd" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="#c4b5fd" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const iClose = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    const iCopy = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" stroke-width="1.5"/></svg>`;
    const iCheck = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const iLink = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    // ---- Decode ----
    const { ok, result } = decodeB64(selectedText);
    const isUrl = ok && isValidUrl(result);

    // ---- Build modal ----
    const overlay = el("div", { id: "b64d-overlay" });
    const modal = el("div", { id: "b64d-modal" });

    // Header
    const header = el("div", { id: "b64d-header" });
    const titleEl = el("div", { id: "b64d-title" });
    titleEl.innerHTML = `${iLogo} Base64 Decoder`;
    const closeBtn = el("button", { id: "b64d-close", title: "Close" });
    closeBtn.innerHTML = iClose;
    closeBtn.addEventListener("click", closeModal);
    header.append(titleEl, closeBtn);

    // Body
    const body = el("div", { id: "b64d-body" });

    // Original text section
    const origBox = el("div", { id: "b64d-original-box" });
    const origLbl = el("div"); origLbl.className = "b64d-label"; origLbl.textContent = "Original text (Base64)";
    const origPre = el("pre", { id: "b64d-original-text" }); origPre.textContent = selectedText;
    origBox.append(origLbl, origPre);

    // Decoded result section
    const resBox = el("div", { id: "b64d-result-box" });
    if (!ok) resBox.classList.add("b64d-error");
    const resLbl = el("div"); resLbl.className = "b64d-label";
    resLbl.textContent = ok ? "Decoded result" : "Decode error";
    const resPre = el("pre", { id: "b64d-result-text" }); resPre.textContent = result;
    resBox.append(resLbl, resPre);

    body.append(origBox, resBox);

    // URL link section (shown only when decoded result is a valid URL)
    if (isUrl) {
        const urlSec = el("div", { id: "b64d-url-section" });
        const urlLbl = el("div"); urlLbl.className = "b64d-label";
        urlLbl.textContent = "URL detected — click to open";
        const urlA = el("a", { id: "b64d-url-link", href: result, target: "_blank", rel: "noopener noreferrer" });
        urlA.innerHTML = `${iLink} ${result}`;
        urlSec.append(urlLbl, urlA);
        body.append(urlSec);
    }

    // Footer
    const footer = el("div", { id: "b64d-footer" });

    if (ok) {
        const copyBtn = el("button"); copyBtn.className = "b64d-btn b64d-btn-primary";
        copyBtn.innerHTML = `${iCopy} Copy`;
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(result);
            } catch {
                // Fallback for restricted clipboard contexts
                const ta = document.createElement("textarea");
                ta.value = result;
                ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
                document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
            }
            copyBtn.classList.add("b64d-copied");
            copyBtn.innerHTML = `${iCheck} Copied!`;
            setTimeout(() => {
                copyBtn.classList.remove("b64d-copied");
                copyBtn.innerHTML = `${iCopy} Copy`;
            }, 2000);
        });
        footer.appendChild(copyBtn);
    }

    const dismissBtn = el("button"); dismissBtn.className = "b64d-btn b64d-btn-secondary";
    dismissBtn.textContent = "Close";
    dismissBtn.addEventListener("click", closeModal);
    footer.appendChild(dismissBtn);

    // Assemble and mount
    modal.append(header, body, footer);
    overlay.appendChild(modal);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    document.body.appendChild(overlay);

    // Close on Escape key
    const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
            closeModal();
            document.removeEventListener("keydown", onKey);
        }
    };
    document.addEventListener("keydown", onKey);
}

// ---- Context menu click handler ----
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId !== MENU_ID) return;
    if (!info.selectionText || !tab?.id) return;

    const text = info.selectionText.trim();

    try {
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: showBase64Modal,
            args: [text],
        });
    } catch (err) {
        console.error("[Base64 Decoder] Failed to inject modal:", err);
    }
});
