import { loadGatewayConfig } from "../_lib/config.js"
import { sealSession, verifyOAuthState } from "../_lib/session.js"

interface GitHubTokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface GitHubUserResponse {
  login?: string
  avatar_url?: string
}

function redirectWithError(blogOrigin: string, code: string): Response {
  const target = `${blogOrigin}/write#error=${encodeURIComponent(code)}`
  return Response.redirect(target, 302)
}

export async function GET(request: Request): Promise<Response> {
  const config = loadGatewayConfig()
  if (!config.githubClientId || !config.githubClientSecret || !config.sessionSecret) {
    return new Response("Gateway environment variables are not configured.", { status: 500 })
  }

  const url = new URL(request.url)
  const code = url.searchParams.get("code") ?? ""
  const state = url.searchParams.get("state") ?? ""
  if (!code || !state || !verifyOAuthState(state, config.sessionSecret, config.stateTtlSeconds)) {
    return redirectWithError(config.blogOrigin, "invalid_state")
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
  if (!tokenRes.ok) {
    return redirectWithError(config.blogOrigin, "token_exchange_failed")
  }

  const tokenData = (await tokenRes.json()) as GitHubTokenResponse
  if (!tokenData.access_token) {
    return redirectWithError(config.blogOrigin, tokenData.error ?? "missing_token")
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${tokenData.access_token}`,
      "User-Agent": "circlemoon-write-gateway",
    },
  })
  if (!userRes.ok) {
    return redirectWithError(config.blogOrigin, "user_lookup_failed")
  }

  const userData = (await userRes.json()) as GitHubUserResponse
  const login = userData.login ?? ""
  if (login.toLowerCase() !== config.allowedUser.toLowerCase()) {
    return redirectWithError(config.blogOrigin, "forbidden_user")
  }

  const sessionToken = sealSession(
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
