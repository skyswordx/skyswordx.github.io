import fs from "node:fs"
import path from "node:path"
import { giscusConfig } from "../giscusConfig"

export interface NowTimelineEntry {
  id: string
  date: string
  content: string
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

  return (
    <section
      class="bf-now-feed"
      data-giscus-repo={giscusConfig.repo}
      data-giscus-repo-id={giscusConfig.repoId}
      data-giscus-category={giscusConfig.category}
      data-giscus-category-id={giscusConfig.categoryId}
      data-giscus-lang={giscusConfig.lang}
    >
      {entries.length === 0 ? (
        <p class="bf-now-empty">还没有记录近况。</p>
      ) : (
        <div class="bf-now-list">
          {entries.map((entry) => {
            const term = `now/${entry.id}`
            return (
              <article class="bf-now-item" id={`now-${entry.id}`}>
                <div class="bf-now-meta">
                  <a class="bf-now-date-link" href={`#now-${entry.id}`}>
                    <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
                  </a>
                </div>
                <div
                  class="bf-now-body"
                  dangerouslySetInnerHTML={{ __html: renderNowMarkdown(entry.content) }}
                />
                <div class="bf-now-actions">
                  <button
                    class="bf-now-reply-btn"
                    type="button"
                    data-term={term}
                    aria-expanded="false"
                  >
                    回复
                  </button>
                </div>
                <div class="bf-now-comments" data-term={term} hidden />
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
    button.textContent = willOpen ? "收起" : "回复";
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
