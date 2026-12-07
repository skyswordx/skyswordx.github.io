import type { ButterflyThemeConfig } from "quartz-theme-butterfly"
import { siteMetadata } from "./quartz/siteMetadata"

export const butterflyConfig: ButterflyThemeConfig = {
  nav: {
    displayTitle: true,
    fixed: false,
    menu: [
      { label: "首页", href: "/", icon: "home" },
      {
        label: "文章",
        icon: "book",
        children: [
          { label: "最新记录", href: "#latest", icon: "compass" },
          { label: "全部博客", href: "/blog/", icon: "archive" },
          { label: "标签", href: "/tags/", icon: "tag" },
        ],
      },
      {
        label: "GitHub",
        href: siteMetadata.github,
        icon: "github",
        external: true,
      },
    ],
  },
  hero: {
    wallpaper: "/static/interstellar-hero.webp",
    wallpaperAlt: "星际穿越风格的黑洞与地平线上的房屋",
    title: "circLΣMoon",
    subtitles: ["knowledge isn't free. You have to pay attention"],
    mask: true,
    scrollTargetId: "latest",
  },
  feed: {
    heading: "最近的记录",
    allPostsLabel: "全部文章 ↗",
    allPostsHref: "/blog/",
    blogPrefix: "blog/",
    maxPosts: 8,
    defaultTag: "笔记与写作",
  },
  profile: {
    name: "circLΣMoon",
    avatar: "/img/avatar/avatarX.jpg",
    description: siteMetadata.description,
    ctaLabel: "走进我的博客 ↗",
    ctaHref: "/blog/",
    links: [
      { label: "GitHub", href: siteMetadata.github },
      { label: "RSS", href: "/index.xml" },
      { label: "Email", href: "mailto:1140527828@qq.com" },
    ],
  },
}
