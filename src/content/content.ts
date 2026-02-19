// Content Script — injeta o modal na página com o resultado da decodificação base64

interface DecodeMessage {
    action: "decode";
    text: string;
}

// ---------- Injeção de estilos ----------

function injectStyles(): void {
    if (document.getElementById("b64d-styles")) return;

    const style = document.createElement("style");
    style.id = "b64d-styles";
    style.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

#b64d-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: b64d-overlay-in 0.2s ease;
}

@keyframes b64d-overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes b64d-overlay-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

#b64d-modal {
  position: relative;
  z-index: 2147483647;
  width: min(520px, calc(100vw - 48px));
  background: linear-gradient(135deg, #1a1d2e 0%, #141622 100%);
  border: 1px solid rgba(139, 92, 246, 0.3);
  border-radius: 16px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05),
    0 24px 64px rgba(0, 0, 0, 0.6),
    0 0 40px rgba(139, 92, 246, 0.08);
  font-family: 'Inter', system-ui, sans-serif;
  animation: b64d-modal-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  overflow: hidden;
}

@keyframes b64d-modal-in {
  from { opacity: 0; transform: scale(0.9) translateY(-12px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

#b64d-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(139, 92, 246, 0.06);
}

#b64d-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #c4b5fd;
  letter-spacing: 0.01em;
}

#b64d-title svg { flex-shrink: 0; }

#b64d-close {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.4);
  transition: background 0.15s, color 0.15s;
}

#b64d-close:hover {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.8);
}

#b64d-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.b64d-section-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.3);
  margin: 0 0 8px 0;
}

#b64d-original-box {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  padding: 12px 14px;
}

#b64d-original-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  word-break: break-all;
  white-space: pre-wrap;
  max-height: 48px;
  overflow: hidden;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

#b64d-result-box {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 10px;
  padding: 14px;
}

#b64d-result-box.b64d-error {
  border-color: rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.06);
}

#b64d-result-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  color: #e2e8f0;
  word-break: break-all;
  white-space: pre-wrap;
  line-height: 1.6;
  max-height: 180px;
  overflow-y: auto;
  margin: 0;
  scrollbar-width: thin;
  scrollbar-color: rgba(139, 92, 246, 0.3) transparent;
}

#b64d-result-box.b64d-error #b64d-result-text {
  color: #fca5a5;
}

#b64d-result-text::-webkit-scrollbar { width: 4px; }
#b64d-result-text::-webkit-scrollbar-track { background: transparent; }
#b64d-result-text::-webkit-scrollbar-thumb {
  background: rgba(139, 92, 246, 0.3);
  border-radius: 99px;
}

#b64d-url-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#b64d-url-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.2);
  border-radius: 10px;
  color: #6ee7b7;
  font-size: 12px;
  font-family: 'JetBrains Mono', monospace;
  text-decoration: none;
  word-break: break-all;
  transition: background 0.15s, border-color 0.15s;
}

#b64d-url-link:hover {
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(16, 185, 129, 0.4);
  color: #a7f3d0;
}

#b64d-footer {
  display: flex;
  gap: 10px;
  padding: 0 20px 20px;
}

.b64d-btn {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px;
  border-radius: 10px;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s;
  white-space: nowrap;
}

.b64d-btn-primary {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #fff;
  box-shadow: 0 2px 12px rgba(109, 40, 217, 0.35);
  flex: 1;
}

.b64d-btn-primary:hover {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  box-shadow: 0 4px 16px rgba(109, 40, 217, 0.5);
  transform: translateY(-1px);
}

.b64d-btn-primary:active { transform: translateY(0); }

.b64d-btn-primary.b64d-copied {
  background: linear-gradient(135deg, #059669, #047857);
  box-shadow: 0 2px 12px rgba(5, 150, 105, 0.35);
}

.b64d-btn-secondary {
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.b64d-btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.85);
}
  `;
    document.head.appendChild(style);
}

// ---------- Utilitários ----------

function isValidUrl(str: string): boolean {
    try {
        const url = new URL(str);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function decodeBase64(text: string): { success: boolean; result: string } {
    try {
        const cleaned = text.replace(/\s/g, "");
        const decoded = atob(cleaned);
        return { success: true, result: decoded };
    } catch {
        return {
            success: false,
            result:
                "Erro: o texto selecionado não é um Base64 válido.\n\nCertifique-se de selecionar apenas o conteúdo Base64.",
        };
    }
}

// ---------- Ícones SVG ----------

const ICON_LOGO = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#c4b5fd" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M2 17l10 5 10-5" stroke="#c4b5fd" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M2 12l10 5 10-5" stroke="#c4b5fd" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const ICON_CLOSE = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

const ICON_COPY = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/>
  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" stroke-width="1.5"/>
</svg>`;

const ICON_CHECK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const ICON_LINK = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// ---------- Construção do Modal ----------

function createModal(original: string, decoded: string, isError: boolean): HTMLElement {
    const isUrl = !isError && isValidUrl(decoded);

    const overlay = document.createElement("div");
    overlay.id = "b64d-overlay";

    const modal = document.createElement("div");
    modal.id = "b64d-modal";

    // Header
    const header = document.createElement("div");
    header.id = "b64d-header";

    const title = document.createElement("div");
    title.id = "b64d-title";
    title.innerHTML = `${ICON_LOGO} Base64 Decoder`;

    const closeBtn = document.createElement("button");
    closeBtn.id = "b64d-close";
    closeBtn.title = "Fechar";
    closeBtn.innerHTML = ICON_CLOSE;
    closeBtn.addEventListener("click", removeModal);

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Body
    const body = document.createElement("div");
    body.id = "b64d-body";

    // Original text
    const originalBox = document.createElement("div");
    originalBox.id = "b64d-original-box";

    const originalLabel = document.createElement("div");
    originalLabel.className = "b64d-section-label";
    originalLabel.textContent = "Texto original (Base64)";

    const originalText = document.createElement("pre");
    originalText.id = "b64d-original-text";
    originalText.textContent = original;

    originalBox.appendChild(originalLabel);
    originalBox.appendChild(originalText);

    // Result box
    const resultBox = document.createElement("div");
    resultBox.id = "b64d-result-box";
    if (isError) resultBox.classList.add("b64d-error");

    const resultLabel = document.createElement("div");
    resultLabel.className = "b64d-section-label";
    resultLabel.textContent = isError ? "Erro na decodificação" : "Resultado decodificado";

    const resultText = document.createElement("pre");
    resultText.id = "b64d-result-text";
    resultText.textContent = decoded;

    resultBox.appendChild(resultLabel);
    resultBox.appendChild(resultText);

    body.appendChild(originalBox);
    body.appendChild(resultBox);

    // URL section
    if (isUrl) {
        const urlSection = document.createElement("div");
        urlSection.id = "b64d-url-section";

        const urlLabel = document.createElement("div");
        urlLabel.className = "b64d-section-label";
        urlLabel.textContent = "Link detectado — clique para abrir";

        const urlLink = document.createElement("a");
        urlLink.id = "b64d-url-link";
        urlLink.href = decoded;
        urlLink.target = "_blank";
        urlLink.rel = "noopener noreferrer";
        urlLink.innerHTML = `${ICON_LINK} ${decoded}`;

        urlSection.appendChild(urlLabel);
        urlSection.appendChild(urlLink);
        body.appendChild(urlSection);
    }

    // Footer
    const footer = document.createElement("div");
    footer.id = "b64d-footer";

    if (!isError) {
        const copyBtn = document.createElement("button");
        copyBtn.className = "b64d-btn b64d-btn-primary";
        copyBtn.innerHTML = `${ICON_COPY} Copiar`;

        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(decoded);
            } catch {
                // Fallback
                const textarea = document.createElement("textarea");
                textarea.value = decoded;
                textarea.style.cssText = "position:fixed;opacity:0;pointer-events:none";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            copyBtn.classList.add("b64d-copied");
            copyBtn.innerHTML = `${ICON_CHECK} Copiado!`;
            setTimeout(() => {
                copyBtn.classList.remove("b64d-copied");
                copyBtn.innerHTML = `${ICON_COPY} Copiar`;
            }, 2000);
        });

        footer.appendChild(copyBtn);
    }

    const dismissBtn = document.createElement("button");
    dismissBtn.className = "b64d-btn b64d-btn-secondary";
    dismissBtn.textContent = "Fechar";
    dismissBtn.addEventListener("click", removeModal);
    footer.appendChild(dismissBtn);

    modal.appendChild(header);
    modal.appendChild(body);
    modal.appendChild(footer);

    overlay.appendChild(modal);
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) removeModal();
    });

    return overlay;
}

// ---------- Gerenciamento do Modal ----------

function removeModal(): void {
    const existing = document.getElementById("b64d-overlay");
    if (existing) {
        existing.style.animation = "b64d-overlay-out 0.15s ease forwards";
        setTimeout(() => existing.remove(), 150);
    }
}

function showModal(original: string): void {
    injectStyles();
    removeModal();

    const { success, result } = decodeBase64(original);

    setTimeout(() => {
        const overlay = createModal(original, result, !success);
        document.body.appendChild(overlay);

        const handleKeydown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                removeModal();
                document.removeEventListener("keydown", handleKeydown);
            }
        };
        document.addEventListener("keydown", handleKeydown);
    }, 50);
}

// ---------- Listener de Mensagens ----------

chrome.runtime.onMessage.addListener((message: DecodeMessage) => {
    if (message.action === "decode" && message.text) {
        showModal(message.text);
    }
});
