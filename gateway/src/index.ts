import {
  WorkerEnv,
  base64ToUtf8,
  buildCorsHeaders,
  createOAuthState,
  extractBearerToken,
  jsonResponse,
  sealSession,
  unsealSession,
  utf8ToBase64,
  verifyOAuthState,
} from "./session"

interface PublishRequestBody {
  mode?: "essay" | "now"
  title?: string
  content?: string
  tags?: string[]
  slug?: string
  mood?: string
}

interface NowEntry {
  id: string
  date: string
  content: string
  mood?: string
}

interface GitHubContentGetResponse {
  content?: string
  sha?: string
}

interface GitHubCommitResponse {
  content?: { path?: string }
  commit?: { html_url?: string }
  message?: string
}

function readConfig(env: WorkerEnv) {
  return Object.freeze({
    githubClientId: env.GITHUB_CLIENT_ID ?? "",
    githubClientSecret: env.GITHUB_CLIENT_SECRET ?? "",
    sessionSecret: env.SESSION_SECRET ?? "",
    allowedUser: env.ALLOWED_GITHUB_USER ?? "skyswordx",
    repoOwner: env.GITHUB_REPO_OWNER ?? "skyswordx",
    repoName: env.GITHUB_REPO_NAME ?? "skyswordx.github.io",
    repoBranch: env.GITHUB_REPO_BRANCH ?? "main",
    blogOrigin: (env.BLOG_ORIGIN ?? "https://www.circlemoon.top").replace(/\/$/, ""),
    gatewayOrigin: (env.GATEWAY_ORIGIN ?? "https://api.circlemoon.top").replace(/\/$/, ""),
    sessionTtlSeconds: 7 * 24 * 60 * 60,
    stateTtlSeconds: 10 * 60,
  })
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
    dateTimeStr: `${year}-${month}-${day} ${hour}:${minute}`,
    nowId: `${year}-${month}-${day}-${hour}${minute}${second}`,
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

async function handleLogin(env: WorkerEnv): Promise<Response> {
  const config = readConfig(env)
  if (!config.githubClientId || !config.sessionSecret) {
    return new Response("Gateway environment variables are not configured.", { status: 500 })
  }
  const state = await createOAuthState(config.sessionSecret)
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize")
  authorizeUrl.searchParams.set("client_id", config.githubClientId)
  authorizeUrl.searchParams.set("redirect_uri", `${config.gatewayOrigin}/auth/callback`)
  authorizeUrl.searchParams.set("scope", "public_repo")
  authorizeUrl.searchParams.set("state", state)
  return Response.redirect(authorizeUrl.toString(), 302)
}

async function handleCallback(request: Request, env: WorkerEnv): Promise<Response> {
  const config = readConfig(env)
  if (!config.githubClientId || !config.githubClientSecret || !config.sessionSecret) {
    return new Response("Gateway environment variables are not configured.", { status: 500 })
  }

  const redirectErr = (code: string) =>
    Response.redirect(`${config.blogOrigin}/write#error=${encodeURIComponent(code)}`, 302)

  const url = new URL(request.url)
  const code = url.searchParams.get("code") ?? ""
  const state = url.searchParams.get("state") ?? ""
  if (
    !code ||
    !state ||
    !(await verifyOAuthState(state, config.sessionSecret, config.stateTtlSeconds))
  ) {
    return redirectErr("invalid_state")
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: config.githubClientId,
      client_secret: config.githubClientSecret,
      code,
      redirect_uri: `${config.gatewayOrigin}/auth/callback`,
    }),
  })
  if (!tokenRes.ok) return redirectErr("token_exchange_failed")

  const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string }
  if (!tokenData.access_token) return redirectErr(tokenData.error ?? "missing_token")

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${tokenData.access_token}`,
      "User-Agent": "circlemoon-write-gateway",
    },
  })
  if (!userRes.ok) return redirectErr("user_lookup_failed")

  const userData = (await userRes.json()) as { login?: string; avatar_url?: string }
  const login = userData.login ?? ""
  if (login.toLowerCase() !== config.allowedUser.toLowerCase()) {
    return redirectErr("forbidden_user")
  }

  const sessionToken = await sealSession(
    {
      login,
      avatarUrl: userData.avatar_url ?? "",
      ghToken: tokenData.access_token,
      exp: Date.now() + config.sessionTtlSeconds * 1000,
    },
    config.sessionSecret,
  )

  return Response.redirect(
    `${config.blogOrigin}/write#session=${encodeURIComponent(sessionToken)}`,
    302,
  )
}

async function handleMe(request: Request, env: WorkerEnv): Promise<Response> {
  const config = readConfig(env)
  const cors = buildCorsHeaders(request, config.blogOrigin)
  const token = extractBearerToken(request)
  if (!token || !config.sessionSecret) {
    return jsonResponse({ authenticated: false }, 401, cors)
  }

  const session = await unsealSession(token, config.sessionSecret)
  if (!session || session.login.toLowerCase() !== config.allowedUser.toLowerCase()) {
    return jsonResponse({ authenticated: false }, 401, cors)
  }

  return jsonResponse(
    {
      authenticated: true,
      login: session.login,
      avatarUrl: session.avatarUrl,
      expiresAt: session.exp,
    },
    200,
    cors,
  )
}

async function publishNowEntry(
  content: string,
  mood: string,
  ghToken: string,
  config: ReturnType<typeof readConfig>,
  cors: HeadersInit,
): Promise<Response> {
  const filePath = "data/now.json"
  const apiUrl = `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/contents/${filePath}`
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${ghToken}`,
    "User-Agent": "circlemoon-write-gateway",
  }

  let existingEntries: NowEntry[] = []
  let existingSha: string | undefined

  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(config.repoBranch)}`, { headers })
  if (getRes.ok) {
    const getData = (await getRes.json()) as GitHubContentGetResponse
    existingSha = getData.sha
    if (getData.content) {
      try {
        const parsed = JSON.parse(base64ToUtf8(getData.content)) as unknown
        if (Array.isArray(parsed)) existingEntries = parsed as NowEntry[]
      } catch {
        existingEntries = []
      }
    }
  } else if (getRes.status === 401) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  const { nowId, dateTimeStr } = getBeijingTimeParts(new Date())
  const cleanedMood = mood.trim().slice(0, 32)
  const nextEntries: NowEntry[] = [
    {
      id: nowId,
      date: dateTimeStr,
      content: content.replace(/\r\n/g, "\n").trim(),
      ...(cleanedMood ? { mood: cleanedMood } : {}),
    },
    ...existingEntries,
  ]

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: `content(now): append ${nowId}`,
      content: utf8ToBase64(`${JSON.stringify(nextEntries, null, 2)}\n`),
      branch: config.repoBranch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  })

  const putData = (await putRes.json()) as GitHubCommitResponse
  if (!putRes.ok) {
    const status = putRes.status === 401 ? 401 : 502
    return jsonResponse(
      { ok: false, error: putData.message ?? "github_commit_failed" },
      status,
      cors,
    )
  }

  return jsonResponse(
    {
      ok: true,
      mode: "now",
      id: nowId,
      path: putData.content?.path ?? filePath,
      commitUrl: putData.commit?.html_url ?? "",
      articleUrl: `${config.blogOrigin}/now`,
    },
    200,
    cors,
  )
}

async function handlePublish(request: Request, env: WorkerEnv): Promise<Response> {
  const config = readConfig(env)
  const cors = buildCorsHeaders(request, config.blogOrigin)
  const token = extractBearerToken(request)
  if (!token || !config.sessionSecret) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  const session = await unsealSession(token, config.sessionSecret)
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

  if (body.mode === "now") {
    return publishNowEntry(content, body.mood ?? "", session.ghToken, config, cors)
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
      content: utf8ToBase64(markdown),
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
      mode: "essay",
      slug,
      path: ghData.content?.path ?? filePath,
      commitUrl: ghData.commit?.html_url ?? "",
      articleUrl: `${config.blogOrigin}/blog/${slug}`,
    },
    200,
    cors,
  )
}

interface UploadRequestBody {
  filename?: string
  contentBase64?: string
  mimeType?: string
}

const uploadPolicy = Object.freeze({
  maxBase64Length: 11_000_000,
  imageExts: new Set(["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"]),
  fileExts: new Set(["pdf", "zip", "txt", "md", "csv", "json", "mp4", "mp3", "wav"]),
})

function resolveUploadExt(filename: string, mimeType: string): string {
  const extMatch = /\.([a-zA-Z0-9]{1,8})$/.exec(filename.trim())
  if (extMatch) {
    const ext = extMatch[1].toLowerCase()
    if (uploadPolicy.imageExts.has(ext) || uploadPolicy.fileExts.has(ext)) return ext
  }
  const mimeMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
    "image/avif": "avif",
    "application/pdf": "pdf",
    "text/plain": "txt",
    "text/markdown": "md",
  }
  return mimeMap[mimeType.toLowerCase()] ?? ""
}

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

async function handleUpload(request: Request, env: WorkerEnv): Promise<Response> {
  const config = readConfig(env)
  const cors = buildCorsHeaders(request, config.blogOrigin)
  const token = extractBearerToken(request)
  if (!token || !config.sessionSecret) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  const session = await unsealSession(token, config.sessionSecret)
  if (!session || session.login.toLowerCase() !== config.allowedUser.toLowerCase()) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401, cors)
  }

  let body: UploadRequestBody
  try {
    body = (await request.json()) as UploadRequestBody
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400, cors)
  }

  const rawFilename = (body.filename ?? "attachment").trim() || "attachment"
  const rawBase64 = (body.contentBase64 ?? "")
    .replace(/^data:[^;]+;base64,/, "")
    .replace(/\s+/g, "")
  if (!rawBase64) {
    return jsonResponse({ ok: false, error: "empty_file" }, 400, cors)
  }
  if (rawBase64.length > uploadPolicy.maxBase64Length) {
    return jsonResponse({ ok: false, error: "file_too_large" }, 413, cors)
  }

  const ext = resolveUploadExt(rawFilename, body.mimeType ?? "")
  if (!ext) {
    return jsonResponse({ ok: false, error: "unsupported_file_type" }, 400, cors)
  }

  const isImage = uploadPolicy.imageExts.has(ext)
  const { compactStamp } = getBeijingTimeParts(new Date())
  const storedName = `${compactStamp}-${randomHex(3)}.${ext}`
  const repoPath = isImage ? `content/img/web/${storedName}` : `quartz/static/uploads/${storedName}`
  const publicUrl = isImage ? `/img/web/${storedName}` : `/static/uploads/${storedName}`

  const apiUrl = `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/contents/${repoPath}`
  const ghRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${session.ghToken}`,
      "Content-Type": "application/json",
      "User-Agent": "circlemoon-write-gateway",
    },
    body: JSON.stringify({
      message: `assets(web): upload ${storedName}`,
      content: rawBase64,
      branch: config.repoBranch,
    }),
  })

  const ghData = (await ghRes.json()) as GitHubCommitResponse
  if (!ghRes.ok) {
    const status = ghRes.status === 401 ? 401 : 502
    return jsonResponse(
      { ok: false, error: ghData.message ?? "github_upload_failed" },
      status,
      cors,
    )
  }

  const safeLabel = rawFilename.replace(/[\[\]()\r\n]/g, "")
  return jsonResponse(
    {
      ok: true,
      isImage,
      filename: rawFilename,
      path: ghData.content?.path ?? repoPath,
      url: publicUrl,
      markdown: isImage ? `![${safeLabel}](${publicUrl})` : `[${safeLabel}](${publicUrl})`,
    },
    200,
    cors,
  )
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const config = readConfig(env)
    const url = new URL(request.url)

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(request, config.blogOrigin),
      })
    }

    if (request.method === "GET" && url.pathname === "/auth/login") {
      return handleLogin(env)
    }
    if (request.method === "GET" && url.pathname === "/auth/callback") {
      return handleCallback(request, env)
    }
    if (request.method === "GET" && url.pathname === "/api/me") {
      return handleMe(request, env)
    }
    if (request.method === "POST" && url.pathname === "/api/publish") {
      return handlePublish(request, env)
    }
    if (request.method === "POST" && url.pathname === "/api/upload") {
      return handleUpload(request, env)
    }
    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse({ ok: true }, 200, buildCorsHeaders(request, config.blogOrigin))
    }

    return new Response("Not Found", { status: 404 })
  },
}
