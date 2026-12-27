import { ButterflyIcon } from "quartz-theme-butterfly"
import { butterflyConfig } from "../../butterfly.config"
import { moodAvatars } from "../moodAvatars"

const gatewayOrigin = "https://api.circlemoon.top"

export function ButterflyWriteView() {
  return (
    <section class="bf-write-panel" data-gateway={gatewayOrigin}>
      <div class="bf-write-top">
        <div class="bf-write-mode-tabs" role="tablist" aria-label="发布模式">
          <button class="bf-write-mode-btn active" type="button" data-publish-mode="now">
            近况
          </button>
          <button class="bf-write-mode-btn" type="button" data-publish-mode="essay">
            随笔
          </button>
        </div>
        <div class="bf-write-account-bar">
          <a class="bf-write-login-link" id="bf-write-login" href={`${gatewayOrigin}/auth/login`}>
            <ButterflyIcon name="github" />
            <span>GitHub 登录</span>
          </a>
          <span class="bf-write-account" id="bf-write-user-label" hidden />
          <span class="bf-write-dot-sep" id="bf-write-dot-sep" hidden>
            ·
          </span>
          <button class="bf-write-text-btn" id="bf-write-logout" type="button" hidden>
            退出
          </button>
        </div>
      </div>

      <div class="bf-write-notice" id="bf-write-notice" hidden />

      <form class="bf-write-form" id="bf-write-form">
        <div class="bf-write-mood-bar" id="bf-write-mood-bar">
          <span class="bf-write-mood-label">心情头像</span>
          <div class="bf-write-mood-list" role="radiogroup" aria-label="选择心情头像">
            <button
              class="bf-mood-btn active"
              type="button"
              data-mood=""
              title="使用默认头像"
              aria-pressed="true"
            >
              <img src={butterflyConfig.profile.avatar} alt="默认头像" width="20" height="20" />
            </button>
            {moodAvatars.map((item) => (
              <button
                class="bf-mood-btn"
                type="button"
                data-mood={item.id}
                title={item.label}
                aria-pressed="false"
              >
                <img src={item.src} alt={item.label} width="24" height="24" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div class="bf-write-essay-meta" id="bf-write-essay-meta" hidden>
          <div class="bf-write-row">
            <label class="bf-write-field">
              <span>标题</span>
              <input
                id="bf-write-title"
                type="text"
                placeholder="留空按日期命名"
                autocomplete="off"
              />
            </label>
            <label class="bf-write-field">
              <span>标签</span>
              <input id="bf-write-tags" type="text" value="随笔" autocomplete="off" />
            </label>
            <label class="bf-write-field">
              <span>路径后缀</span>
              <input id="bf-write-slug" type="text" placeholder="可选英文短名" autocomplete="off" />
            </label>
          </div>
        </div>

        <div class="bf-gh-box" id="bf-gh-box">
          <div class="bf-gh-header">
            <div class="bf-gh-tabs">
              <button class="bf-write-tab active" type="button" data-mode="edit">
                编辑
              </button>
              <button class="bf-write-tab" type="button" data-mode="preview">
                预览
              </button>
            </div>
            <div class="bf-gh-toolbar" id="bf-gh-toolbar" aria-label="格式工具栏">
              <button type="button" class="bf-tool-btn" data-md-action="heading" title="标题">
                H
              </button>
              <button
                type="button"
                class="bf-tool-btn bf-tool-bold"
                data-md-action="bold"
                title="加粗"
              >
                B
              </button>
              <button
                type="button"
                class="bf-tool-btn bf-tool-italic"
                data-md-action="italic"
                title="斜体"
              >
                I
              </button>
              <button
                type="button"
                class="bf-tool-btn bf-tool-strike"
                data-md-action="strike"
                title="删除线"
              >
                S
              </button>
              <button type="button" class="bf-tool-btn" data-md-action="quote" title="引用">
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M1.75 2.5h12.5a.75.75 0 0 1 0 1.5H1.75a.75.75 0 0 1 0-1.5Zm4 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5ZM2.5 7.75v5.5a.75.75 0 0 1-1.5 0v-5.5a.75.75 0 0 1 1.5 0Z" />
                </svg>
              </button>
              <button type="button" class="bf-tool-btn" data-md-action="code" title="行内代码">
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="m11.28 3.22 4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L13.94 8l-3.72-3.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-6.56 0a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.06 8l3.72 3.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L.47 8.53a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </button>
              <button
                type="button"
                class="bf-tool-btn bf-tool-mono"
                data-md-action="codeblock"
                title="代码块"
              >
                {"</>"}
              </button>
              <button type="button" class="bf-tool-btn" data-md-action="math" title="数学公式">
                ∑
              </button>
              <button type="button" class="bf-tool-btn" data-md-action="ul" title="无序列表">
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M5.75 2.5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5ZM2 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-6a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM2 4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
                </svg>
              </button>
              <button type="button" class="bf-tool-btn" data-md-action="link" title="插入链接">
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 1.998 1.998 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-4.69 9.64a1.998 1.998 0 0 0 2.83 0l1.25-1.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-1.25 1.25a3.5 3.5 0 1 1-4.95-4.95l2.5-2.5a3.5 3.5 0 0 1 4.95 0 .751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018 1.998 1.998 0 0 0-2.83 0l-2.5 2.5a1.998 1.998 0 0 0 0 2.83Z" />
                </svg>
              </button>
            </div>
          </div>

          <div class="bf-gh-body">
            <textarea id="bf-write-content" rows={13} placeholder="写点什么..." />
            <div class="bf-write-preview" id="bf-write-preview" hidden />
          </div>

          <label class="bf-gh-attach-bar" id="bf-gh-attach-bar">
            <input
              id="bf-write-file-input"
              type="file"
              multiple
              accept="image/*,.pdf,.zip,.txt,.md,.csv,.json,.mp4,.mp3,.wav"
              hidden
            />
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M12.212 3.02a1.753 1.753 0 0 0-2.478.003l-5.83 5.83a3.007 3.007 0 0 0-.88 2.127c0 .795.315 1.551.88 2.116.567.567 1.333.89 2.126.89.79 0 1.548-.321 2.116-.89l5.48-5.48a.75.75 0 0 1 1.061 1.06l-5.48 5.48a4.492 4.492 0 0 1-3.177 1.33c-1.2 0-2.345-.487-3.187-1.33a4.483 4.483 0 0 1-1.32-3.177c0-1.195.475-2.341 1.32-3.186l5.83-5.83a3.25 3.25 0 0 1 5.553 2.297c0 .863-.343 1.691-.953 2.301L7.439 12.39c-.375.377-.884.59-1.416.593a1.998 1.998 0 0 1-1.412-.593 1.992 1.992 0 0 1 0-2.828l5.48-5.48a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-5.48 5.48a.492.492 0 0 0 0 .7.499.499 0 0 0 .352.153.51.51 0 0 0 .356-.15l5.833-5.827a1.75 1.75 0 0 0 0-2.478Z" />
            </svg>
            <span id="bf-write-attach-label">粘贴、拖拽或点击添加图片或附件</span>
          </label>
        </div>

        <div class="bf-write-footer">
          <span class="bf-write-draft-tip" id="bf-write-draft-tip">
            支持 Markdown，Ctrl + Enter 发布
          </span>
          <button class="bf-gh-submit" id="bf-write-submit" type="submit" disabled>
            发布
          </button>
        </div>
      </form>
    </section>
  )
}

export const butterflyWriteScript = `
document.addEventListener("nav", () => {
  const panel = document.querySelector(".bf-write-panel");
  if (!panel) return;

  const gateway = panel.getAttribute("data-gateway") || "https://api.circlemoon.top";
  const storageKeys = {
    session: "bf_write_session_v1",
    draft: "bf_write_draft_v2",
  };

  const loginLink = panel.querySelector("#bf-write-login");
  const logoutBtn = panel.querySelector("#bf-write-logout");
  const userLabel = panel.querySelector("#bf-write-user-label");
  const dotSep = panel.querySelector("#bf-write-dot-sep");
  const notice = panel.querySelector("#bf-write-notice");
  const form = panel.querySelector("#bf-write-form");
  const moodBar = panel.querySelector("#bf-write-mood-bar");
  const essayMeta = panel.querySelector("#bf-write-essay-meta");
  const titleInput = panel.querySelector("#bf-write-title");
  const tagsInput = panel.querySelector("#bf-write-tags");
  const slugInput = panel.querySelector("#bf-write-slug");
  const contentInput = panel.querySelector("#bf-write-content");
  const previewBox = panel.querySelector("#bf-write-preview");
  const submitBtn = panel.querySelector("#bf-write-submit");
  const draftTip = panel.querySelector("#bf-write-draft-tip");
  const ghBox = panel.querySelector("#bf-gh-box");
  const toolbar = panel.querySelector("#bf-gh-toolbar");
  const fileInput = panel.querySelector("#bf-write-file-input");
  const attachLabel = panel.querySelector("#bf-write-attach-label");
  const tabBtns = Array.from(panel.querySelectorAll(".bf-write-tab"));
  const modeBtns = Array.from(panel.querySelectorAll(".bf-write-mode-btn"));
  const toolBtns = Array.from(panel.querySelectorAll(".bf-tool-btn"));
  const moodBtns = Array.from(panel.querySelectorAll(".bf-mood-btn"));

  let publishMode = "now";
  let selectedMood = "";
  const localPreviewUrls = new Map();

  const showNotice = (type, html) => {
    notice.className = "bf-write-notice is-" + type;
    notice.innerHTML = html;
    notice.hidden = false;
  };

  const hideNotice = () => {
    notice.hidden = true;
    notice.innerHTML = "";
  };

  const applyPublishMode = (mode) => {
    publishMode = mode === "essay" ? "essay" : "now";
    modeBtns.forEach((btn) =>
      btn.classList.toggle("active", btn.getAttribute("data-publish-mode") === publishMode),
    );
    essayMeta.hidden = publishMode === "now";
    moodBar.hidden = publishMode !== "now";
  };

  const applyMood = (mood) => {
    selectedMood = mood || "";
    moodBtns.forEach((btn) => {
      const active = (btn.getAttribute("data-mood") || "") === selectedMood;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };

  const setSignedInState = (authenticated, loginName) => {
    if (authenticated) {
      userLabel.textContent = "@" + loginName;
      userLabel.hidden = false;
      dotSep.hidden = false;
      loginLink.hidden = true;
      logoutBtn.hidden = false;
      submitBtn.disabled = false;
    } else {
      userLabel.hidden = true;
      dotSep.hidden = true;
      loginLink.hidden = false;
      logoutBtn.hidden = true;
      submitBtn.disabled = true;
    }
  };

  const escapeHtml = (str) =>
    str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const sanitizeHref = (raw) => {
    const trimmed = raw.trim();
    if (
      trimmed.startsWith("/") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("blob:")
    ) {
      return escapeHtml(trimmed);
    }
    return "#";
  };

  const renderInline = (text) => {
    const codeSlots = [];
    let out = escapeHtml(text).replace(/\`([^\`\\n]+)\`/g, (_, code) => {
      const idx = codeSlots.length;
      codeSlots.push("<code>" + code + "</code>");
      return "\\u0000C" + idx + "\\u0000";
    });
    out = out.replace(/!\\[([^\\]]*)\\]\\(([^)\\s]+)\\)/g, (_, alt, src) => {
      const resolved = localPreviewUrls.get(src) || src;
      return '<img src="' + sanitizeHref(resolved) + '" alt="' + alt + '" />';
    });
    out = out.replace(/\\[([^\\]]+)\\]\\(([^)\\s]+)\\)/g, (_, label, href) => {
      return '<a href="' + sanitizeHref(href) + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
    });
    out = out.replace(/\\*\\*([^*\\n]+)\\*\\*/g, "<strong>$1</strong>");
    out = out.replace(/~~([^~\\n]+)~~/g, "<del>$1</del>");
    out = out.replace(/(^|[^*])\\*([^*\\n]+)\\*/g, "$1<em>$2</em>");
    return out.replace(/\\u0000C(\\d+)\\u0000/g, (_, idx) => codeSlots[Number(idx)] || "");
  };

  const renderMarkdownPreview = (md) => {
    const normalized = md.replace(/\\r\\n/g, "\\n").trim();
    if (!normalized) return '<p class="bf-preview-empty">暂无预览内容</p>';

    const fenceSlots = [];
    const replaced = normalized.replace(/\`\`\`([a-zA-Z0-9_-]*)\\n([\\s\\S]*?)\`\`\`/g, (_, lang, code) => {
      const idx = fenceSlots.length;
      const cls = lang ? ' class="language-' + escapeHtml(lang) + '"' : "";
      fenceSlots.push("<pre><code" + cls + ">" + escapeHtml(code.replace(/\\n$/, "")) + "</code></pre>");
      return "\\n\\n\\u0000F" + idx + "\\u0000\\n\\n";
    });

    return replaced
      .split(/\\n{2,}/)
      .map((block) => {
        const trimmed = block.trim();
        if (!trimmed) return "";
        const fenceMatch = /^\\u0000F(\\d+)\\u0000$/.exec(trimmed);
        if (fenceMatch) return fenceSlots[Number(fenceMatch[1])] || "";
        const lines = trimmed.split("\\n");
        if (lines.every((line) => /^[-*]\\s+/.test(line.trim()))) {
          return "<ul>" + lines.map((line) => "<li>" + renderInline(line.trim().replace(/^[-*]\\s+/, "")) + "</li>").join("") + "</ul>";
        }
        if (lines.every((line) => /^\\d+\\.\\s+/.test(line.trim()))) {
          return "<ol>" + lines.map((line) => "<li>" + renderInline(line.trim().replace(/^\\d+\\.\\s+/, "")) + "</li>").join("") + "</ol>";
        }
        if (lines.every((line) => /^>\\s?/.test(line.trim()))) {
          return "<blockquote><p>" + lines.map((line) => renderInline(line.trim().replace(/^>\\s?/, ""))).join("<br/>") + "</p></blockquote>";
        }
        if (lines.length === 1) {
          if (trimmed.startsWith("### ")) return "<h3>" + renderInline(trimmed.slice(4)) + "</h3>";
          if (trimmed.startsWith("## ")) return "<h2>" + renderInline(trimmed.slice(3)) + "</h2>";
          if (trimmed.startsWith("# ")) return "<h1>" + renderInline(trimmed.slice(2)) + "</h1>";
        }
        return "<p>" + lines.map((line) => renderInline(line)).join("<br/>") + "</p>";
      })
      .join("");
  };

  const insertAroundSelection = (before, after, placeholder) => {
    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;
    const current = contentInput.value;
    const selected = current.slice(start, end) || placeholder;
    const next = current.slice(0, start) + before + selected + after + current.slice(end);
    contentInput.value = next;
    contentInput.focus();
    const cursorStart = start + before.length;
    contentInput.setSelectionRange(cursorStart, cursorStart + selected.length);
    saveDraft();
  };

  const prefixLines = (prefix) => {
    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;
    const current = contentInput.value;
    const lineStart = current.lastIndexOf("\\n", start - 1) + 1;
    const selectedBlock = current.slice(lineStart, end);
    const updated = selectedBlock
      .split("\\n")
      .map((line) => prefix + line)
      .join("\\n");
    contentInput.value = current.slice(0, lineStart) + updated + current.slice(end);
    contentInput.focus();
    contentInput.setSelectionRange(lineStart + prefix.length, lineStart + updated.length);
    saveDraft();
  };

  const insertAtCursor = (snippet) => {
    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;
    const current = contentInput.value;
    contentInput.value = current.slice(0, start) + snippet + current.slice(end);
    contentInput.focus();
    const pos = start + snippet.length;
    contentInput.setSelectionRange(pos, pos);
    saveDraft();
  };

  const onToolClick = (event) => {
    const action = event.currentTarget.getAttribute("data-md-action");
    if (action === "heading") prefixLines("## ");
    else if (action === "bold") insertAroundSelection("**", "**", "加粗文字");
    else if (action === "italic") insertAroundSelection("*", "*", "斜体文字");
    else if (action === "strike") insertAroundSelection("~~", "~~", "删除文字");
    else if (action === "quote") prefixLines("> ");
    else if (action === "code") insertAroundSelection("\`", "\`", "code");
    else if (action === "codeblock") insertAroundSelection("\\n\`\`\`\\n", "\\n\`\`\`\\n", "代码内容");
    else if (action === "math") insertAroundSelection("$", "$", "x^2");
    else if (action === "ul") prefixLines("- ");
    else if (action === "link") insertAroundSelection("[", "](https://)", "链接文字");
  };

  const readFileAsBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const maybeCompressImage = async (file) => {
    const compressible =
      file.type.startsWith("image/") &&
      file.type !== "image/gif" &&
      file.type !== "image/svg+xml" &&
      file.size > 1200 * 1024;
    if (!compressible) {
      return { blob: file, filename: file.name, mimeType: file.type };
    }
    try {
      const bitmap = await createImageBitmap(file);
      const maxEdge = 1920;
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const compressed = await new Promise((resolve) =>
        canvas.toBlob((out) => resolve(out), "image/webp", 0.85),
      );
      if (compressed && compressed.size < file.size) {
        const base = file.name.replace(/\\.[^.]+$/, "");
        return { blob: compressed, filename: base + ".webp", mimeType: "image/webp" };
      }
    } catch {
      return { blob: file, filename: file.name, mimeType: file.type };
    }
    return { blob: file, filename: file.name, mimeType: file.type };
  };

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const token = localStorage.getItem(storageKeys.session);
    if (!token) {
      showNotice("error", "请先点击右上角 GitHub 登录，再上传图片或附件。");
      return;
    }

    hideNotice();
    for (const file of files) {
      attachLabel.textContent = "正在上传 " + file.name + "...";
      try {
        const prepared = await maybeCompressImage(file);
        const dataUrl = await readFileAsBase64(prepared.blob);
        const res = await fetch(gateway + "/api/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            filename: prepared.filename,
            mimeType: prepared.mimeType,
            contentBase64: dataUrl,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          if (res.status === 401) {
            localStorage.removeItem(storageKeys.session);
            setSignedInState(false);
            showNotice("error", "登录已过期，请重新登录。");
          } else {
            showNotice("error", "上传失败（" + escapeHtml(data.error || "upload_failed") + "）。");
          }
          break;
        }
        if (data.isImage && data.url) {
          localPreviewUrls.set(data.url, URL.createObjectURL(prepared.blob));
        }
        insertAtCursor((contentInput.value && !contentInput.value.endsWith("\\n") ? "\\n" : "") + data.markdown + "\\n");
      } catch {
        showNotice("error", "上传请求失败，请检查网络连接。");
        break;
      }
    }
    attachLabel.textContent = "粘贴、拖拽或点击添加图片或附件";
    fileInput.value = "";
  };

  const consumeAuthHash = () => {
    if (!window.location.hash) return;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const session = params.get("session");
    const err = params.get("error");
    const mode = params.get("mode");
    if (mode === "essay" || mode === "now") applyPublishMode(mode);
    if (session) {
      localStorage.setItem(storageKeys.session, session);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      hideNotice();
    } else if (err) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      const errMap = {
        forbidden_user: "当前 GitHub 账号不在白名单内，已拒绝登录。",
        invalid_state: "登录校验已过期，请重新登录。",
        token_exchange_failed: "GitHub 授权失败，请重试。",
      };
      showNotice("error", errMap[err] || "登录失败（" + escapeHtml(err) + "）。");
    } else if (mode) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(storageKeys.draft);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft.mode === "essay" || draft.mode === "now") applyPublishMode(draft.mode);
      if (typeof draft.mood === "string") applyMood(draft.mood);
      if (draft.title) titleInput.value = draft.title;
      if (draft.tags) tagsInput.value = draft.tags;
      if (draft.slug) slugInput.value = draft.slug;
      if (draft.content) contentInput.value = draft.content;
    } catch {
      localStorage.removeItem(storageKeys.draft);
    }
  };

  const saveDraft = () => {
    localStorage.setItem(
      storageKeys.draft,
      JSON.stringify({
        mode: publishMode,
        mood: selectedMood,
        title: titleInput.value,
        tags: tagsInput.value,
        slug: slugInput.value,
        content: contentInput.value,
      }),
    );
    draftTip.textContent = "已暂存，Ctrl + Enter 发布";
  };

  const verifySession = async () => {
    const token = localStorage.getItem(storageKeys.session);
    if (!token) {
      setSignedInState(false);
      return;
    }
    try {
      const res = await fetch(gateway + "/api/me", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) {
        localStorage.removeItem(storageKeys.session);
        setSignedInState(false);
        return;
      }
      const data = await res.json();
      if (data.authenticated) {
        setSignedInState(true, data.login);
      } else {
        localStorage.removeItem(storageKeys.session);
        setSignedInState(false);
      }
    } catch {
      setSignedInState(false);
    }
  };

  const onModeClick = (event) => {
    applyPublishMode(event.currentTarget.getAttribute("data-publish-mode"));
    saveDraft();
  };

  const onMoodClick = (event) => {
    applyMood(event.currentTarget.getAttribute("data-mood") || "");
    saveDraft();
  };

  const onTabClick = (event) => {
    const mode = event.currentTarget.getAttribute("data-mode");
    tabBtns.forEach((btn) => btn.classList.toggle("active", btn === event.currentTarget));
    if (mode === "preview") {
      previewBox.innerHTML = renderMarkdownPreview(contentInput.value);
      previewBox.hidden = false;
      contentInput.hidden = true;
      toolbar.classList.add("is-muted");
    } else {
      previewBox.hidden = true;
      contentInput.hidden = false;
      toolbar.classList.remove("is-muted");
    }
  };

  const onLogout = () => {
    localStorage.removeItem(storageKeys.session);
    setSignedInState(false);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem(storageKeys.session);
    if (!token) {
      showNotice("error", "请先使用 GitHub 登录。");
      return;
    }
    const content = contentInput.value.trim();
    if (!content) {
      showNotice("error", "内容不能为空。");
      return;
    }

    const tags = tagsInput.value
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean);

    submitBtn.disabled = true;
    submitBtn.textContent = "发布中...";
    hideNotice();

    try {
      const res = await fetch(gateway + "/api/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(
          publishMode === "now"
            ? { mode: "now", content, mood: selectedMood }
            : {
                mode: "essay",
                title: titleInput.value.trim(),
                tags: tags.length > 0 ? tags : ["随笔"],
                slug: slugInput.value.trim(),
                content,
              },
        ),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          localStorage.removeItem(storageKeys.session);
          setSignedInState(false);
          showNotice("error", "登录已过期，请重新登录。");
        } else {
          showNotice("error", "发布失败（" + escapeHtml(data.error || "unknown_error") + "）。");
        }
        return;
      }

      localStorage.removeItem(storageKeys.draft);
      titleInput.value = "";
      slugInput.value = "";
      contentInput.value = "";
      tagsInput.value = "随笔";
      applyMood("");
      draftTip.textContent = "支持 Markdown，Ctrl + Enter 发布";

      const links = [];
      if (data.commitUrl) {
        links.push('<a href="' + escapeHtml(data.commitUrl) + '" target="_blank" rel="noopener noreferrer">查看提交</a>');
      }
      if (data.articleUrl) {
        const label = publishMode === "now" ? "约 30 秒后查看近况" : "约 30 秒后查看文章";
        links.push('<a href="' + escapeHtml(data.articleUrl) + '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
      }
      showNotice("success", "已发布。" + (links.length ? " " + links.join(" · ") : ""));
    } catch {
      showNotice("error", "网络请求失败，请稍后重试。");
    } finally {
      submitBtn.textContent = "发布";
      submitBtn.disabled = !localStorage.getItem(storageKeys.session);
    }
  };

  const onEditorKeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (!submitBtn.disabled) form.requestSubmit();
    }
  };

  const onFileChange = (event) => uploadFiles(event.target.files);
  const onPaste = (event) => {
    const items = event.clipboardData?.files;
    if (items && items.length > 0) {
      event.preventDefault();
      uploadFiles(items);
    }
  };
  const onDragOver = (event) => {
    event.preventDefault();
    ghBox.classList.add("is-dragover");
  };
  const onDragLeave = () => ghBox.classList.remove("is-dragover");
  const onDrop = (event) => {
    event.preventDefault();
    ghBox.classList.remove("is-dragover");
    if (event.dataTransfer?.files?.length) uploadFiles(event.dataTransfer.files);
  };

  restoreDraft();
  consumeAuthHash();
  verifySession();

  modeBtns.forEach((btn) => btn.addEventListener("click", onModeClick));
  moodBtns.forEach((btn) => btn.addEventListener("click", onMoodClick));
  tabBtns.forEach((btn) => btn.addEventListener("click", onTabClick));
  toolBtns.forEach((btn) => btn.addEventListener("click", onToolClick));
  logoutBtn.addEventListener("click", onLogout);
  form.addEventListener("submit", onSubmit);
  titleInput.addEventListener("input", saveDraft);
  tagsInput.addEventListener("input", saveDraft);
  slugInput.addEventListener("input", saveDraft);
  contentInput.addEventListener("input", saveDraft);
  contentInput.addEventListener("keydown", onEditorKeydown);
  contentInput.addEventListener("paste", onPaste);
  fileInput.addEventListener("change", onFileChange);
  ghBox.addEventListener("dragover", onDragOver);
  ghBox.addEventListener("dragleave", onDragLeave);
  ghBox.addEventListener("drop", onDrop);

  window.addCleanup(() => {
    modeBtns.forEach((btn) => btn.removeEventListener("click", onModeClick));
    moodBtns.forEach((btn) => btn.removeEventListener("click", onMoodClick));
    tabBtns.forEach((btn) => btn.removeEventListener("click", onTabClick));
    toolBtns.forEach((btn) => btn.removeEventListener("click", onToolClick));
    logoutBtn.removeEventListener("click", onLogout);
    form.removeEventListener("submit", onSubmit);
    titleInput.removeEventListener("input", saveDraft);
    tagsInput.removeEventListener("input", saveDraft);
    slugInput.removeEventListener("input", saveDraft);
    contentInput.removeEventListener("input", saveDraft);
    contentInput.removeEventListener("keydown", onEditorKeydown);
    contentInput.removeEventListener("paste", onPaste);
    fileInput.removeEventListener("change", onFileChange);
    ghBox.removeEventListener("dragover", onDragOver);
    ghBox.removeEventListener("dragleave", onDragLeave);
    ghBox.removeEventListener("drop", onDrop);
    localPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    localPreviewUrls.clear();
  });
});
`
