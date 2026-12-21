import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto"
import { GatewayConfig } from "./config.js"

export interface SessionPayload {
  login: string
  avatarUrl: string
  ghToken: string
  exp: number
}

function deriveAesKey(secret: string): Buffer {
  return createHash("sha256").update(secret).digest()
}

export function createOAuthState(secret: string): string {
  const ts = Math.floor(Date.now() / 1000).toString(36)
  const nonce = randomBytes(12).toString("base64url")
  const payload = `${ts}.${nonce}`
  const sig = createHmac("sha256", secret).update(payload).digest("base64url")
  return `${payload}.${sig}`
}

export function verifyOAuthState(state: string, secret: string, ttlSeconds: number): boolean {
  const parts = state.split(".")
  if (parts.length !== 3) return false
  const [tsRaw, nonce, sig] = parts
  const payload = `${tsRaw}.${nonce}`
  const expected = createHmac("sha256", secret).update(payload).digest("base64url")
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  const ts = Number.parseInt(tsRaw, 36)
  if (!Number.isFinite(ts)) return false
  const now = Math.floor(Date.now() / 1000)
  return now >= ts - 30 && now - ts <= ttlSeconds
}

export function sealSession(payload: SessionPayload, secret: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", deriveAesKey(secret), iv)
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8")
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, encrypted]).toString("base64url")
}

export function unsealSession(token: string, secret: string): SessionPayload | null {
  try {
    const raw = Buffer.from(token, "base64url")
    if (raw.length <= 28) return null
    const iv = raw.subarray(0, 12)
    const tag = raw.subarray(12, 28)
    const encrypted = raw.subarray(28)
    const decipher = createDecipheriv("aes-256-gcm", deriveAesKey(secret), iv)
    decipher.setAuthTag(tag)
    const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8")
    const parsed = JSON.parse(plaintext) as SessionPayload
    if (!parsed.login || !parsed.ghToken || typeof parsed.exp !== "number") return null
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function buildCorsHeaders(request: Request, config: GatewayConfig): HeadersInit {
  const origin = request.headers.get("origin") ?? ""
  const allowedOrigins = new Set([
    config.blogOrigin,
    "http://localhost:8080",
    "http://127.0.0.1:8080",
  ])
  const allowOrigin = allowedOrigins.has(origin) ? origin : config.blogOrigin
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
