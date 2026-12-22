export interface WorkerEnv {
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  SESSION_SECRET?: string
  ALLOWED_GITHUB_USER?: string
  GITHUB_REPO_OWNER?: string
  GITHUB_REPO_NAME?: string
  GITHUB_REPO_BRANCH?: string
  BLOG_ORIGIN?: string
  GATEWAY_ORIGIN?: string
}

export interface SessionPayload {
  login: string
  avatarUrl: string
  ghToken: string
  exp: number
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> {
  const padded =
    input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4)
  const binary = atob(padded)
  const out = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

export function utf8ToBase64(text: string): string {
  const bytes = encoder.encode(text)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export function base64ToUtf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, "")
  const binary = atob(cleaned)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return decoder.decode(bytes)
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  )
}

async function importAesKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret))
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"])
}

export async function createOAuthState(secret: string): Promise<string> {
  const ts = Math.floor(Date.now() / 1000).toString(36)
  const nonceBytes = new Uint8Array(12)
  crypto.getRandomValues(nonceBytes)
  const payload = `${ts}.${toBase64Url(nonceBytes)}`
  const key = await importHmacKey(secret)
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload))
  return `${payload}.${toBase64Url(new Uint8Array(sig))}`
}

export async function verifyOAuthState(
  state: string,
  secret: string,
  ttlSeconds: number,
): Promise<boolean> {
  const parts = state.split(".")
  if (parts.length !== 3) return false
  const [tsRaw, nonce, sig] = parts
  const payload = `${tsRaw}.${nonce}`
  try {
    const key = await importHmacKey(secret)
    const sigBytes = fromBase64Url(sig)
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes, encoder.encode(payload))
    if (!valid) return false
    const ts = Number.parseInt(tsRaw, 36)
    if (!Number.isFinite(ts)) return false
    const now = Math.floor(Date.now() / 1000)
    return now >= ts - 30 && now - ts <= ttlSeconds
  } catch {
    return false
  }
}

export async function sealSession(payload: SessionPayload, secret: string): Promise<string> {
  const iv = new Uint8Array(12)
  crypto.getRandomValues(iv)
  const key = await importAesKey(secret)
  const plaintext = encoder.encode(JSON.stringify(payload))
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext),
  )
  const combined = new Uint8Array(iv.length + ciphertext.length)
  combined.set(iv, 0)
  combined.set(ciphertext, iv.length)
  return toBase64Url(combined)
}

export async function unsealSession(token: string, secret: string): Promise<SessionPayload | null> {
  try {
    const combined = fromBase64Url(token)
    if (combined.length <= 28) return null
    const iv = combined.subarray(0, 12)
    const ciphertext = combined.subarray(12)
    const key = await importAesKey(secret)
    const plainBuffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext)
    const parsed = JSON.parse(decoder.decode(plainBuffer)) as SessionPayload
    if (!parsed.login || !parsed.ghToken || typeof parsed.exp !== "number") return null
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function buildCorsHeaders(request: Request, blogOrigin: string): HeadersInit {
  const origin = request.headers.get("origin") ?? ""
  const allowedOrigins = new Set([blogOrigin, "http://localhost:8080", "http://127.0.0.1:8080"])
  const allowOrigin = allowedOrigins.has(origin) ? origin : blogOrigin
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    Vary: "Origin",
  }
}

export function extractBearerToken(request: Request): string {
  const header = request.headers.get("authorization") ?? ""
  if (!header.startsWith("Bearer ")) return ""
  return header.slice(7).trim()
}

export function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: HeadersInit,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders,
    },
  })
}
