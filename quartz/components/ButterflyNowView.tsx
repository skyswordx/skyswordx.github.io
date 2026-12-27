import fs from "node:fs"
import path from "node:path"
import { butterflyConfig } from "../../butterfly.config"
import { giscusConfig } from "../giscusConfig"

export interface NowTimelineEntry {
  id: string
  date: string
  content: string
  mood?: string
}

function loadNowEntries(): NowTimelineEntry[] {
  const filePath = path.resolve("data/now.json")
  if (!fs.existsSync(filePath)) return []
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown
    return Array.isArray(parsed) ? (parsed as NowTimelineEntry[]) : []
  } catch {
    return []
  }
}

function formatEntryDate(rawDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/.exec(rawDate.trim())
  if (!match) return rawDate
  const [, year, month, day, time] = match
  const base = `${year}年${Number(month)}月${Number(day)}日`
  return time ? `${base} ${time}` : base
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function sanitizeHref(raw: string): string {
  const trimmed = raw.trim()
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:")
  ) {
    return escapeHtml(trimmed)
  }
  return "#"
}

function renderInlineMarkdown(text: string): string {
  const codeSlots: string[] = []
  let out = escapeHtml(text).replace(/`([^`\n]+)`/g, (_, code: string) => {
    const idx = codeSlots.length
    codeSlots.push(`<code>${code}</code>`)
    return `\u0000CODE${idx}\u0000`
  })

  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt: string, src: string) => {
    const safeSrc = sanitizeHref(src)
    return `<img src="${safeSrc}" alt="${alt}" loading="lazy" />`
  })
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const safeHref = sanitizeHref(href)
    const external = safeHref.startsWith("http://") || safeHref.startsWith("https://")
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : ""
    return `<a href="${safeHref}"${attrs}>${label}</a>`
  })
  out = out.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
  out = out.replace(/~~([^~\n]+)~~/g, "<del>$1</del>")
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")

  return out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx: string) => codeSlots[Number(idx)] ?? "")
}

function renderNowMarkdown(raw: string): string {
  const normalized = raw.replace(/\r\n/g, "\n").trim()
  if (!normalized) return ""

  const fenceSlots: string[] = []
  const withPlaceholders = normalized.replace(
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,
    (_, lang: string, code: string) => {
      const idx = fenceSlots.length
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : ""
      fenceSlots.push(`<pre><code${cls}>${escapeHtml(code.replace(/\n$/, ""))}</code></pre>`)
      return `\n\n\u0000FENCE${idx}\u0000\n\n`
    },
  )

  const blocks = withPlaceholders
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
  const htmlBlocks = blocks.map((block) => {
    const fenceMatch = /^\u0000FENCE(\d+)\u0000$/.exec(block)
    if (fenceMatch) return fenceSlots[Number(fenceMatch[1])] ?? ""

    const lines = block.split("\n")
    if (lines.every((line) => /^[-*]\s+/.test(line.trim()))) {
      const items = lines
        .map((line) => `<li>${renderInlineMarkdown(line.trim().replace(/^[-*]\s+/, ""))}</li>`)
        .join("")
      return `<ul>${items}</ul>`
    }
    if (lines.every((line) => /^\d+\.\s+/.test(line.trim()))) {
      const items = lines
        .map((line) => `<li>${renderInlineMarkdown(line.trim().replace(/^\d+\.\s+/, ""))}</li>`)
        .join("")
      return `<ol>${items}</ol>`
    }
    if (lines.every((line) => /^>\s?/.test(line.trim()))) {
      const inner = lines
        .map((line) => renderInlineMarkdown(line.trim().replace(/^>\s?/, "")))
        .join("<br />")
      return `<blockquote><p>${inner}</p></blockquote>`
    }
    if (lines.length === 1) {
      if (block.startsWith("### ")) return `<h3>${renderInlineMarkdown(block.slice(4))}</h3>`
      if (block.startsWith("## ")) return `<h2>${renderInlineMarkdown(block.slice(3))}</h2>`
      if (block.startsWith("# ")) return `<h1>${renderInlineMarkdown(block.slice(2))}</h1>`
    }
    return `<p>${lines.map((line) => renderInlineMarkdown(line)).join("<br />")}</p>`
  })

  return htmlBlocks.join("")
}

export function ButterflyNowView() {
  const entries = loadNowEntries()
  const authorName = butterflyConfig.profile.name
  const avatarSrc = butterflyConfig.profile.avatar

  return (
    <section
      class="bf-now-feed"
      data-giscus-repo={giscusConfig.repo}
      data-giscus-repo-id={giscusConfig.repoId}
      data-giscus-category={giscusConfig.category}
      data-giscus-category-id={giscusConfig.categoryId}
      data-giscus-lang={giscusConfig.lang}
    >
      <div class="bf-now-header-bar">
        <span class="bf-now-count">{entries.length} 条记录</span>
        <a class="bf-now-new-btn" href="/write#mode=now">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.763a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z" />
          </svg>
          <span>写近况</span>
        </a>
      </div>

      {entries.length === 0 ? (
        <p class="bf-now-empty">还没有记录近况。</p>
      ) : (
        <div class="bf-now-list">
          {entries.map((entry) => {
            const term = `now/${entry.id}`
            const mood = entry.mood?.trim()
            return (
              <article class="bf-now-item" id={`now-${entry.id}`}>
                <div class="bf-now-rail">
                  {mood ? (
                    <span class="bf-now-mood-avatar" aria-label={`心情 ${mood}`}>
                      {mood}
                    </span>
                  ) : (
                    <img
                      class="bf-now-avatar"
                      src={avatarSrc}
                      alt={authorName}
                      width="40"
                      height="40"
                      loading="lazy"
                    />
                  )}
                </div>

                <div class="bf-now-bubble">
                  <div class="bf-now-head">
                    <div class="bf-now-head-left">
                      <strong class="bf-now-author">{authorName}</strong>
                      <span class="bf-now-verb">记录于</span>
                      <a class="bf-now-date-link" href={`#now-${entry.id}`}>
                        <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
                      </a>
                    </div>
                  </div>

                  <div
                    class="bf-now-body"
                    dangerouslySetInnerHTML={{ __html: renderNowMarkdown(entry.content) }}
                  />

                  <div class="bf-now-bubble-footer">
                    <button
                      class="bf-now-reply-btn"
                      type="button"
                      data-term={term}
                      aria-expanded="false"
                    >
                      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z" />
                      </svg>
                      <span class="bf-now-reply-label">回复</span>
                    </button>
                  </div>

                  <div class="bf-now-comments" data-term={term} hidden />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export const butterflyNowScript = `
document.addEventListener("nav", () => {
  const feed = document.querySelector(".bf-now-feed");
  if (!feed) return;

  const repo = feed.getAttribute("data-giscus-repo") || "";
  const repoId = feed.getAttribute("data-giscus-repo-id") || "";
  const category = feed.getAttribute("data-giscus-category") || "Announcements";
  const categoryId = feed.getAttribute("data-giscus-category-id") || "";
  const lang = feed.getAttribute("data-giscus-lang") || "zh-CN";

  const currentTheme = () =>
    document.documentElement.getAttribute("saved-theme") === "dark" ? "dark" : "light";

  const syncGiscusTheme = () => {
    const theme = currentTheme();
    feed.querySelectorAll("iframe.giscus-frame").forEach((iframe) => {
      iframe.contentWindow?.postMessage(
        { giscus: { setConfig: { theme } } },
        "https://giscus.app",
      );
    });
  };

  const mountGiscus = (container, term) => {
    if (container.getAttribute("data-mounted") === "true") return;
    container.setAttribute("data-mounted", "true");

    if (!repo || !repoId || !categoryId) {
      container.innerHTML =
        '<div class="bf-now-comment-hint">尚未配置评论参数。</div>';
      return;
    }

    feed.querySelectorAll(".giscus").forEach((el) => {
      el.classList.remove("giscus");
      el.classList.add("bf-giscus-ready");
    });

    const loading = document.createElement("div");
    loading.className = "bf-now-comment-hint";
    loading.textContent = "正在加载评论...";
    const slot = document.createElement("div");
    slot.className = "giscus";
    container.appendChild(loading);
    container.appendChild(slot);

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-repo", repo);
    script.setAttribute("data-repo-id", repoId);
    script.setAttribute("data-category", category);
    script.setAttribute("data-category-id", categoryId);
    script.setAttribute("data-mapping", "specific");
    script.setAttribute("data-term", term);
    script.setAttribute("data-strict", "1");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", currentTheme());
    script.setAttribute("data-lang", lang);
    script.addEventListener("load", () => {
      setTimeout(() => loading.remove(), 600);
    });
    slot.appendChild(script);
  };

  const buttons = Array.from(feed.querySelectorAll(".bf-now-reply-btn"));
  const onReplyClick = (event) => {
    const button = event.currentTarget;
    const term = button.getAttribute("data-term");
    if (!term) return;
    const item = button.closest(".bf-now-item");
    const container = item?.querySelector(".bf-now-comments");
    if (!container) return;

    const willOpen = container.hidden;
    container.hidden = !willOpen;
    button.setAttribute("aria-expanded", willOpen ? "true" : "false");
    button.classList.toggle("is-open", willOpen);
    const label = button.querySelector(".bf-now-reply-label");
    if (label) label.textContent = willOpen ? "收起" : "回复";
    if (willOpen) {
      mountGiscus(container, term);
    }
  };

  buttons.forEach((btn) => btn.addEventListener("click", onReplyClick));
  document.addEventListener("themechange", syncGiscusTheme);

  window.addCleanup(() => {
    buttons.forEach((btn) => btn.removeEventListener("click", onReplyClick));
    document.removeEventListener("themechange", syncGiscusTheme);
  });
});
`
