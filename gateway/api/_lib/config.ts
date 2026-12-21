export interface GatewayConfig {
  readonly githubClientId: string
  readonly githubClientSecret: string
  readonly sessionSecret: string
  readonly allowedUser: string
  readonly repoOwner: string
  readonly repoName: string
  readonly repoBranch: string
  readonly blogOrigin: string
  readonly gatewayOrigin: string
  readonly sessionTtlSeconds: number
  readonly stateTtlSeconds: number
}

export function loadGatewayConfig(): GatewayConfig {
  return Object.freeze({
    githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
    githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    sessionSecret: process.env.SESSION_SECRET ?? "",
    allowedUser: process.env.ALLOWED_GITHUB_USER ?? "skyswordx",
    repoOwner: process.env.GITHUB_REPO_OWNER ?? "skyswordx",
    repoName: process.env.GITHUB_REPO_NAME ?? "skyswordx.github.io",
    repoBranch: process.env.GITHUB_REPO_BRANCH ?? "main",
    blogOrigin: (process.env.BLOG_ORIGIN ?? "https://www.circlemoon.top").replace(/\/$/, ""),
    gatewayOrigin: (process.env.GATEWAY_ORIGIN ?? "https://api.circlemoon.top").replace(/\/$/, ""),
    sessionTtlSeconds: 7 * 24 * 60 * 60,
    stateTtlSeconds: 10 * 60,
  })
}
