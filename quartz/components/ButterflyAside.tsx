import { ButterflyIcon } from "quartz-theme-butterfly"
import { butterflyConfig } from "../../butterfly.config"
import { concatenateResources } from "../util/resources"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

function collectSiteSummary(props: QuartzComponentProps) {
  const blogPrefix = butterflyConfig.feed?.blogPrefix ?? "blog/"
  const postCount = props.allFiles.filter(
    (page) => page.slug?.startsWith(blogPrefix) && !page.slug.endsWith("/index"),
  ).length

  const tagCounts = new Map<string, number>()
  for (const page of props.allFiles) {
    for (const tag of page.frontmatter?.tags ?? []) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
  }
  const tags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({
      name,
      count,
      href: `/tags/${encodeURIComponent(name)}`,
    }))

  const linkCount =
    butterflyConfig.links?.reduce((sum, group) => sum + group.link_list.length, 0) ?? 0

  return { postCount, tags, linkCount }
}

export const ButterflyProfileCard = (() => {
  const ProfileCard: QuartzComponent = (props) => {
    const { postCount, tags, linkCount } = collectSiteSummary(props)
    const { profile } = butterflyConfig
    const allPostsHref = butterflyConfig.feed?.allPostsHref ?? "/blog/"
    const linksHref = `/${butterflyConfig.linksSlug ?? "link"}`

    return (
      <div class="card-widget card-info bf-aside-card">
        <div class="avatar-img">
          <img src={profile.avatar} alt={profile.name} width="104" height="104" loading="lazy" />
        </div>
        <div class="author-info-name">{profile.name}</div>
        {profile.description && (
          <div class="author-info-description">
            <p>{profile.description}</p>
          </div>
        )}
        <div class="site-data">
          <a href={allPostsHref}>
            <div class="headline">文章</div>
            <div class="length-num">{postCount}</div>
          </a>
          <a href="/tags/">
            <div class="headline">标签</div>
            <div class="length-num">{tags.length}</div>
          </a>
          <a href={linksHref}>
            <div class="headline">友链</div>
            <div class="length-num">{linkCount}</div>
          </a>
        </div>
        {profile.button && (
          <a
            id="card-info-btn"
            href={profile.button.href}
            target={profile.button.external ? "_blank" : undefined}
            rel={profile.button.external ? "noopener noreferrer" : undefined}
          >
            {profile.button.icon && <ButterflyIcon name={profile.button.icon} />}
            <span>{profile.button.label}</span>
          </a>
        )}
        {profile.socials && profile.socials.length > 0 && (
          <div class="card-info-social-icons">
            {profile.socials.map((social) => (
              <a
                class="social-icon"
                href={social.href}
                target={social.external ? "_blank" : undefined}
                rel={social.external ? "noopener noreferrer" : undefined}
                title={social.label}
                aria-label={social.label}
              >
                <ButterflyIcon name={social.icon} />
              </a>
            ))}
          </div>
        )}
      </div>
    )
  }
  return ProfileCard
}) satisfies QuartzComponentConstructor

export const ButterflyTagsCard = (() => {
  const TagsCard: QuartzComponent = (props) => {
    const { tags } = collectSiteSummary(props)
    if (tags.length === 0) return null
    const tagsTitle = butterflyConfig.aside?.tagsTitle ?? "标签"
    return (
      <div class="card-widget card-tags bf-aside-card">
        <div class="item-headline">
          <ButterflyIcon name="tag" />
          <span>{tagsTitle}</span>
        </div>
        <div class="card-tag-cloud">
          {tags.map((tag) => (
            <a href={tag.href} title={`${tag.name} (${tag.count})`}>
              {tag.name}
            </a>
          ))}
        </div>
      </div>
    )
  }
  return TagsCard
}) satisfies QuartzComponentConstructor

interface StickyGroupOptions {
  components: QuartzComponent[]
}

export const ButterflyStickyGroup = ((opts: StickyGroupOptions) => {
  const StickyGroup: QuartzComponent = (props) => (
    <div class="bf-sticky-group">
      {opts.components.map((Component) => (
        <Component {...props} />
      ))}
    </div>
  )

  StickyGroup.css = concatenateResources(...opts.components.map((c) => c.css))
  StickyGroup.afterDOMLoaded = concatenateResources(...opts.components.map((c) => c.afterDOMLoaded))
  StickyGroup.beforeDOMLoaded = concatenateResources(
    ...opts.components.map((c) => c.beforeDOMLoaded),
  )
  return StickyGroup
}) satisfies QuartzComponentConstructor<StickyGroupOptions>
