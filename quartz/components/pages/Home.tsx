import {
  ButterflyFlinkView,
  ButterflyHomeView,
  butterflyCss,
  butterflyScript,
  createButterflyBeforeDOMLoaded,
  type ButterflyPostSummary,
  type ButterflyTagSummary,
} from "quartz-theme-butterfly"
import { butterflyConfig } from "../../../butterfly.config"
import { QuartzComponent, QuartzComponentConstructor } from "../types"
import ContentConstructor from "./Content"
import SearchConstructor from "../Search"
import DarkmodeConstructor from "../Darkmode"
import { Date } from "../Date"
import { resolveRelative } from "../../util/path"
import { concatenateResources } from "../../util/resources"
import { ButterflyWriteView, butterflyWriteScript } from "../ButterflyWriteView"
import { ButterflyNowView, butterflyNowScript } from "../ButterflyNowView"

export default (() => {
  const Content = ContentConstructor()
  const Search = SearchConstructor()
  const Darkmode = DarkmodeConstructor()

  const Home: QuartzComponent = (props) => {
    const linksSlug = butterflyConfig.linksSlug ?? "link"
    if (props.fileData.slug === "write") {
      return (
        <article class="popover-hint">
          <ButterflyWriteView />
        </article>
      )
    }
    if (props.fileData.slug === "now") {
      return (
        <article class="popover-hint">
          <ButterflyNowView />
        </article>
      )
    }
    if (props.fileData.slug === linksSlug) {
      return (
        <article class="popover-hint">
          <ButterflyFlinkView groups={butterflyConfig.links ?? []} />
          <Content {...props} />
        </article>
      )
    }
    if (props.fileData.slug !== "index") return <Content {...props} />

    const blogPrefix = butterflyConfig.feed?.blogPrefix ?? "blog/"
    const maxPosts = butterflyConfig.feed?.maxPosts ?? 8

    const allBlogPages = props.allFiles
      .filter((page) => page.slug?.startsWith(blogPrefix) && !page.slug.endsWith("/index"))
      .sort((a, b) => (b.dates?.created?.getTime() ?? 0) - (a.dates?.created?.getTime() ?? 0))

    const posts: ButterflyPostSummary[] = allBlogPages.slice(0, maxPosts).map((page) => ({
      title: page.frontmatter?.title ?? "无题",
      href: resolveRelative(props.fileData.slug!, page.slug!),
      description: page.description?.replace(/\s+/g, " ").slice(0, 150),
      createdLabel: page.dates?.created ? (
        <Date date={page.dates.created} locale={props.cfg.locale} />
      ) : undefined,
      modifiedLabel: page.dates?.modified ? (
        <Date date={page.dates.modified} locale={props.cfg.locale} />
      ) : undefined,
      tag: page.frontmatter?.tags?.[0],
    }))

    const tagCounts = new Map<string, number>()
    for (const page of props.allFiles) {
      for (const tag of page.frontmatter?.tags ?? []) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
      }
    }
    const tags: ButterflyTagSummary[] = [...tagCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({
        name,
        count,
        href: `/tags/${encodeURIComponent(name)}`,
      }))

    const linkCount =
      butterflyConfig.links?.reduce((sum, group) => sum + group.link_list.length, 0) ?? 0

    return (
      <ButterflyHomeView
        siteTitle={props.cfg.pageTitle}
        config={butterflyConfig}
        posts={posts}
        stats={{
          posts: allBlogPages.length,
          tags: tags.length,
          links: linkCount,
        }}
        tags={tags}
        searchSlot={<Search {...props} />}
        darkmodeSlot={<Darkmode {...props} />}
      />
    )
  }

  Home.css = [butterflyCss, Search.css, Darkmode.css].join("\n")
  Home.afterDOMLoaded = concatenateResources(
    Search.afterDOMLoaded,
    butterflyScript,
    butterflyWriteScript,
    butterflyNowScript,
  )
  Home.beforeDOMLoaded = concatenateResources(
    Darkmode.beforeDOMLoaded,
    createButterflyBeforeDOMLoaded(butterflyConfig.hero.wallpaper),
  )
  return Home
}) satisfies QuartzComponentConstructor
