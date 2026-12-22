import { ButterflyIcon } from "quartz-theme-butterfly"

const gatewayOrigin = "https://api.circlemoon.top"

export function ButterflyWriteView() {
  return (
    <section class="bf-write-panel" data-gateway={gatewayOrigin}>
      <div class="bf-write-auth-bar">
        <div class="bf-write-user" id="bf-write-user">
          <span class="bf-write-status-dot" id="bf-write-dot" />
          <span id="bf-write-user-label">未登录，请使用 GitHub 账号鉴权后发布</span>
        </div>
        <div class="bf-write-auth-actions">
          <a
            class="bf-write-btn bf-write-btn-primary"
            id="bf-write-login"
            href={`${gatewayOrigin}/auth/login`}
          >
            <ButterflyIcon name="github" />
            <span>使用 GitHub 登录</span>
          </a>
          <button class="bf-write-btn bf-write-btn-ghost" id="bf-write-logout" type="button" hidden>
            退出登录
          </button>
        </div>
      </div>

      <div class="bf-write-mode-switch" role="tablist" aria-label="发布模式">
        <button class="bf-write-mode-btn active" type="button" data-publish-mode="now">
          追加一条近况（/now）
        </button>
        <button class="bf-write-mode-btn" type="button" data-publish-mode="essay">
          发布独立随笔（content/blog）
        </button>
      </div>

      <div class="bf-write-notice" id="bf-write-notice" hidden />

      <form class="bf-write-form" id="bf-write-form">
        <div class="bf-write-essay-meta" id="bf-write-essay-meta" hidden>
          <div class="bf-write-row">
            <label class="bf-write-field bf-write-field-grow">
              <span>标题（留空按日期自动生成）</span>
              <input
                id="bf-write-title"
                type="text"
                placeholder="例如 深夜一点的一点想法"
                autocomplete="off"
              />
            </label>
            <label class="bf-write-field">
              <span>标签（逗号分隔）</span>
              <input id="bf-write-tags" type="text" value="随笔" autocomplete="off" />
            </label>
          </div>

          <label class="bf-write-field">
            <span>自定义英文路径后缀（可选，留空自动用时间戳）</span>
            <input
              id="bf-write-slug"
              type="text"
              placeholder="例如 midnight-notes"
              autocomplete="off"
            />
          </label>
        </div>

        <div class="bf-write-editor-wrap">
          <div class="bf-write-editor-head">
            <span id="bf-write-editor-label">近况内容（自动附加当前时间戳并置顶）</span>
            <div class="bf-write-tabs">
              <button class="bf-write-tab active" type="button" data-mode="edit">
                编辑
              </button>
              <button class="bf-write-tab" type="button" data-mode="preview">
                预览
              </button>
            </div>
          </div>
          <textarea
            id="bf-write-content"
            rows={12}
            placeholder="写下此刻的想法、进度或一段随笔，按 Ctrl + Enter 可直接发布"
          />
          <div class="bf-write-preview" id="bf-write-preview" hidden />
        </div>

        <div class="bf-write-footer">
          <span class="bf-write-draft-tip" id="bf-write-draft-tip">
            草稿会自动保存在当前浏览器本地
          </span>
          <button
            class="bf-write-btn bf-write-btn-primary"
            id="bf-write-submit"
            type="submit"
            disabled
          >
            发布近况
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
  const dot = panel.querySelector("#bf-write-dot");
  const notice = panel.querySelector("#bf-write-notice");
  const form = panel.querySelector("#bf-write-form");
  const essayMeta = panel.querySelector("#bf-write-essay-meta");
  const editorLabel = panel.querySelector("#bf-write-editor-label");
  const titleInput = panel.querySelector("#bf-write-title");
  const tagsInput = panel.querySelector("#bf-write-tags");
  const slugInput = panel.querySelector("#bf-write-slug");
  const contentInput = panel.querySelector("#bf-write-content");
  const previewBox = panel.querySelector("#bf-write-preview");
  const submitBtn = panel.querySelector("#bf-write-submit");
  const draftTip = panel.querySelector("#bf-write-draft-tip");
  const tabBtns = Array.from(panel.querySelectorAll(".bf-write-tab"));
  const modeBtns = Array.from(panel.querySelectorAll(".bf-write-mode-btn"));

  let publishMode = "now";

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
    editorLabel.textContent =
      publishMode === "now"
        ? "近况内容（自动附加当前时间戳并置顶）"
        : "正文 Markdown";
    submitBtn.textContent = publishMode === "now" ? "发布近况" : "发布随笔";
  };

  const setSignedInState = (authenticated, loginName) => {
    if (authenticated) {
      dot.classList.add("online");
      userLabel.textContent = "已登录 @" + loginName;
      loginLink.hidden = true;
      logoutBtn.hidden = false;
      submitBtn.disabled = false;
    } else {
      dot.classList.remove("online");
      userLabel.textContent = "未登录，请使用 GitHub 账号鉴权后发布";
      loginLink.hidden = false;
      logoutBtn.hidden = true;
      submitBtn.disabled = true;
    }
  };

  const escapeHtml = (str) =>
    str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const renderSimpleMarkdown = (md) => {
    const blocks = md.replace(/\\r\\n/g, "\\n").split(/\\n{2,}/);
    return blocks
      .map((block) => {
        const trimmed = block.trim();
        if (!trimmed) return "";
        if (trimmed.startsWith("### ")) return "<h3>" + escapeHtml(trimmed.slice(4)) + "</h3>";
        if (trimmed.startsWith("## ")) return "<h2>" + escapeHtml(trimmed.slice(3)) + "</h2>";
        if (trimmed.startsWith("# ")) return "<h1>" + escapeHtml(trimmed.slice(2)) + "</h1>";
        if (trimmed.startsWith("> ")) {
          return "<blockquote>" + escapeHtml(trimmed.replace(/^>\\s?/gm, "")).replace(/\\n/g, "<br/>") + "</blockquote>";
        }
        return "<p>" + escapeHtml(trimmed).replace(/\\n/g, "<br/>") + "</p>";
      })
      .join("");
  };

  const consumeAuthHash = () => {
    if (!window.location.hash) return;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const session = params.get("session");
    const err = params.get("error");
    const mode = params.get("mode");
    if (mode === "essay" || mode === "now") {
      applyPublishMode(mode);
    }
    if (session) {
      localStorage.setItem(storageKeys.session, session);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      hideNotice();
    } else if (err) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      const errMap = {
        forbidden_user: "当前 GitHub 账号不在发布白名单内，已拒绝登录。",
        invalid_state: "登录状态校验超时，请重新点击登录。",
        token_exchange_failed: "GitHub 授权交换失败，请稍后重试。",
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
      if (draft.title) titleInput.value = draft.title;
      if (draft.tags) tagsInput.value = draft.tags;
      if (draft.slug) slugInput.value = draft.slug;
      if (draft.content) contentInput.value = draft.content;
    } catch {
      localStorage.removeItem(storageKeys.draft);
    }
  };

  const saveDraft = () => {
    const payload = {
      mode: publishMode,
      title: titleInput.value,
      tags: tagsInput.value,
      slug: slugInput.value,
      content: contentInput.value,
    };
    localStorage.setItem(storageKeys.draft, JSON.stringify(payload));
    draftTip.textContent = "草稿已自动保存";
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
      showNotice("error", "无法连接发布网关 " + escapeHtml(gateway) + "，请确认 Cloudflare Worker 已部署且域名解析生效。");
    }
  };

  const onModeClick = (event) => {
    applyPublishMode(event.currentTarget.getAttribute("data-publish-mode"));
    saveDraft();
  };

  const onTabClick = (event) => {
    const mode = event.currentTarget.getAttribute("data-mode");
    tabBtns.forEach((btn) => btn.classList.toggle("active", btn === event.currentTarget));
    if (mode === "preview") {
      previewBox.innerHTML = renderSimpleMarkdown(contentInput.value || "（暂无内容）");
      previewBox.hidden = false;
      contentInput.hidden = true;
    } else {
      previewBox.hidden = true;
      contentInput.hidden = false;
    }
  };

  const onLogout = () => {
    localStorage.removeItem(storageKeys.session);
    setSignedInState(false);
    showNotice("info", "已退出当前浏览器的发布会话。");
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
    submitBtn.textContent = "正在发布...";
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
            ? { mode: "now", content }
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
          showNotice("error", "登录凭证已过期，请重新点击 GitHub 登录。");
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
      draftTip.textContent = "草稿已清空";

      const links = [];
      if (data.commitUrl) {
        links.push('<a href="' + escapeHtml(data.commitUrl) + '" target="_blank" rel="noopener noreferrer">查看本次提交</a>');
      }
      if (data.articleUrl) {
        const label = publishMode === "now" ? "约 30 秒后打开近况页" : "约 30 秒后打开文章页";
        links.push('<a href="' + escapeHtml(data.articleUrl) + '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
      }
      showNotice("success", "发布成功，已写入 <code>" + escapeHtml(data.path) + "</code>。" + (links.length ? " " + links.join(" · ") : ""));
    } catch {
      showNotice("error", "网络请求失败，请检查与 " + escapeHtml(gateway) + " 的连通性。");
    } finally {
      submitBtn.textContent = publishMode === "now" ? "发布近况" : "发布随笔";
      submitBtn.disabled = !localStorage.getItem(storageKeys.session);
    }
  };

  const onEditorKeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (!submitBtn.disabled) form.requestSubmit();
    }
  };

  restoreDraft();
  consumeAuthHash();
  verifySession();

  modeBtns.forEach((btn) => btn.addEventListener("click", onModeClick));
  tabBtns.forEach((btn) => btn.addEventListener("click", onTabClick));
  logoutBtn.addEventListener("click", onLogout);
  form.addEventListener("submit", onSubmit);
  titleInput.addEventListener("input", saveDraft);
  tagsInput.addEventListener("input", saveDraft);
  slugInput.addEventListener("input", saveDraft);
  contentInput.addEventListener("input", saveDraft);
  contentInput.addEventListener("keydown", onEditorKeydown);

  window.addCleanup(() => {
    modeBtns.forEach((btn) => btn.removeEventListener("click", onModeClick));
    tabBtns.forEach((btn) => btn.removeEventListener("click", onTabClick));
    logoutBtn.removeEventListener("click", onLogout);
    form.removeEventListener("submit", onSubmit);
    titleInput.removeEventListener("input", saveDraft);
    tagsInput.removeEventListener("input", saveDraft);
    slugInput.removeEventListener("input", saveDraft);
    contentInput.removeEventListener("input", saveDraft);
    contentInput.removeEventListener("keydown", onEditorKeydown);
  });
});
`
