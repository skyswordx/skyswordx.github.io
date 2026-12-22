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
      <div class="bf-now-toolbar">
        <span class="bf-now-subtitle">按时间倒序记录近期的进展、阅读与随想</span>
        <a class="bf-now-write-link" href="/write#mode=now">
          写一条近况
        </a>
      </div>

      {entries.length === 0 ? (
        <p class="bf-now-empty">还没有记录近况。</p>
      ) : (
        <div class="bf-now-list">
          {entries.map((entry) => {
            const paragraphs = entry.content
              .replace(/\r\n/g, "\n")
              .split(/\n{2,}/)
              .map((block) => block.trim())
              .filter(Boolean)
            const term = `now/${entry.id}`

            return (
              <article class="bf-now-item" id={`now-${entry.id}`}>
                <div class="bf-now-meta">
                  <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
                  <a class="bf-now-anchor" href={`#now-${entry.id}`} aria-label="本条近况锚点">
                    #{entry.id}
                  </a>
                </div>
                <div class="bf-now-body">
                  {paragraphs.map((paragraph) => (
                    <p>
                      {paragraph.split("\n").map((line, index) => (
                        <>
                          {index > 0 && <br />}
                          {line}
                        </>
                      ))}
                    </p>
                  ))}
                </div>
                <div class="bf-now-actions">
                  <button
                    class="bf-now-reply-btn"
                    type="button"
                    data-term={term}
                    aria-expanded="false"
                  >
                    回复这条近况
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
        '<div class="bf-now-comment-hint">尚未配置 Giscus 评论参数（需先在 GitHub 仓库开启 Discussions，并在 <code>quartz/giscusConfig.ts</code> 中填入 <code>repoId</code> 与 <code>categoryId</code>）。</div>';
      return;
    }

    feed.querySelectorAll(".giscus").forEach((el) => {
      el.classList.remove("giscus");
      el.classList.add("bf-giscus-ready");
    });

    const loading = document.createElement("div");
    loading.className = "bf-now-comment-hint";
    loading.textContent = "正在加载 GitHub 评论区...";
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
    button.textContent = willOpen ? "收起回复" : "回复这条近况";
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
