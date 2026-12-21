import { loadGatewayConfig } from "./_lib/config.js"
import {
  buildCorsHeaders,
  extractBearerToken,
  jsonResponse,
  unsealSession,
} from "./_lib/session.js"

interface PublishRequestBody {
  title?: string
  content?: string
  tags?: string[]
  slug?: string
}

interface GitHubCommitResponse {
  content?: { path?: string }
  commit?: { html_url?: string; sha?: string }
  message?: string
}

function getBeijingTimeParts(now: Date) {
  const shifted = new Date(now.getTime() + 8 * 60 * 60 * 1000)
  const pad = (value: number) => String(value).padStart(2, "0")
  const year = shifted.getUTCFullYear()
  const month = pad(shifted.getUTCMonth() + 1)
  const day = pad(shifted.getUTCDate())
  const hour = pad(shifted.getUTCHours())
  const minute = pad(shifted.getUTCMinutes())
  const second = pad(shifted.getUTCSeconds())
  return {
    dateStr: `${year}-${month}-${day}`,
    compactStamp: `${year}${month}${day}-${hour}${minute}${second}`,
    displayTitle: `${year}-${month}-${day} 随笔`,
  }
}

function sanitizeSlug(rawSlug: string, compactStamp: string): string {
  const cleaned = rawSlug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
  return cleaned ? `web-${compactStamp}-${cleaned}` : `web-${compactStamp}`
}

function escapeYamlString(value: string): string {
  return JSON.stringify(value.replace(/\r?\n/g, " ").trim())
}

function buildMarkdownDocument(
  title: string,
  canonicalId: string,
  dateStr: string,
  tags: string[],
  body: string,
): string {
  const uniqueTags = Array.from(new Set(tags.map((item) => item.trim()).filter(Boolean)))
  if (uniqueTags.length === 0) uniqueTags.push("随笔")
  const tagLines = uniqueTags.map((tag) => `  - ${escapeYamlString(tag)}`).join("\n")
  const normalizedBody = body.replace(/\r\n/g, "\n").trimEnd()
  return [
    "---",
    `title: ${escapeYamlString(title)}`,
    `canonical_id: ${canonicalId}`,
    "tags:",
    tagLines,
    `date: ${dateStr}`,
    `lastmod: ${dateStr}`,
    "source: web",
    "---",
    "",
    normalizedBody,
    "",
  ].join("\n")
}

export function OPTIONS(request: Request): Response {
  const config = loadGatewayConfig()
  return new Response(null, { status: 204, headers: buildCorsHeaders(request, config) })
}

export async function POST(request: Request): Promise<Response> {
  const config = loadGatewayConfig()
  const cors = buildCorsHeaders(request, config)
  const token = extractBearerToken(request)
  if (!token || !config.sessionSecret) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  const session = unsealSession(token, config.sessionSecret)
  if (!session || session.login.toLowerCase() !== config.allowedUser.toLowerCase()) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  let body: PublishRequestBody
  try {
    body = (await request.json()) as PublishRequestBody
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400, cors)
  }

  const content = (body.content ?? "").trim()
  if (!content) {
    return jsonResponse({ ok: false, error: "empty_content" }, 400, cors)
  }

  const { dateStr, compactStamp, displayTitle } = getBeijingTimeParts(new Date())
  const title = (body.title ?? "").trim() || displayTitle
  const slug = sanitizeSlug(body.slug ?? "", compactStamp)
  const tags = Array.isArray(body.tags) && body.tags.length > 0 ? body.tags : ["随笔"]
  const filePath = `content/blog/${slug}.md`
  const markdown = buildMarkdownDocument(title, slug, dateStr, tags, content)

  const apiUrl = `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/contents/${filePath}`
  const ghRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${session.ghToken}`,
      "Content-Type": "application/json",
      "User-Agent": "circlemoon-write-gateway",
    },
    body: JSON.stringify({
      message: `content(web): publish ${slug}`,
      content: Buffer.from(markdown, "utf8").toString("base64"),
      branch: config.repoBranch,
    }),
  })

  const ghData = (await ghRes.json()) as GitHubCommitResponse
  if (!ghRes.ok) {
    const status = ghRes.status === 401 ? 401 : 502
    return jsonResponse(
      { ok: false, error: ghData.message ?? "github_commit_failed" },
      status,
      cors,
    )
  }

  return jsonResponse(
    {
      ok: true,
      slug,
      path: ghData.content?.path ?? filePath,
      commitUrl: ghData.commit?.html_url ?? "",
      articleUrl: `${config.blogOrigin}/blog/${slug}`,
    },
    200,
    cors,
  )
}
