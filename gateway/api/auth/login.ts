import { loadGatewayConfig } from "../_lib/config.js"
import { createOAuthState } from "../_lib/session.js"

export function GET(): Response {
  const config = loadGatewayConfig()
  if (!config.githubClientId || !config.sessionSecret) {
    return new Response("Gateway environment variables are not configured.", { status: 500 })
  }

  const state = createOAuthState(config.sessionSecret)
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize")
  authorizeUrl.searchParams.set("client_id", config.githubClientId)
  authorizeUrl.searchParams.set("redirect_uri", `${config.gatewayOrigin}/auth/callback`)
  authorizeUrl.searchParams.set("scope", "public_repo")
  authorizeUrl.searchParams.set("state", state)

  return Response.redirect(authorizeUrl.toString(), 302)
}
