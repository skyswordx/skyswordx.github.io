import { loadGatewayConfig } from "./_lib/config.js"
import {
  buildCorsHeaders,
  extractBearerToken,
  jsonResponse,
  unsealSession,
} from "./_lib/session.js"

export function OPTIONS(request: Request): Response {
  const config = loadGatewayConfig()
  return new Response(null, { status: 204, headers: buildCorsHeaders(request, config) })
}

export function GET(request: Request): Response {
  const config = loadGatewayConfig()
  const cors = buildCorsHeaders(request, config)
  const token = extractBearerToken(request)
  if (!token || !config.sessionSecret) {
    return jsonResponse({ authenticated: false }, 401, cors)
  }

  const session = unsealSession(token, config.sessionSecret)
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
