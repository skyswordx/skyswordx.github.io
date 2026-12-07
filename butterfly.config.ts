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
      { label: "友链", href: "/link", icon: "link" },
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
      { label: "友链", href: "/link" },
      { label: "RSS", href: "/index.xml" },
      { label: "Email", href: "mailto:1140527828@qq.com" },
    ],
  },
  linksSlug: "link",
  links: [
    {
      class_name: "友情链接",
      class_desc: "这里是我的好友网站的链接啦",
      link_list: [
        {
          name: "LIke's blog",
          link: "https://humble-learner006.github.io/",
          avatar: "https://humble-learner006.github.io/img/like.png",
          descr: "非常好哥们的博客",
        },
        {
          name: "The Second State 第二态 zhangzw0170's blog",
          link: "https://zhangzw0170.github.io",
          avatar: "https://zhangzw0170.github.io/assets/image/first_avatar.jpg",
          descr: "zhangzw0170，一个致力于安全通信事业的年轻人",
        },
        {
          name: "高盛元的 bilibili 空间",
          link: "https://space.bilibili.com/484417428",
          avatar:
            "https://i2.hdslb.com/bfs/face/61279ce2c0393f1e78c158a11bad1b53bd6dd07a.jpg@128w_128h_1c_1s.webp",
          descr: "人生导师 在最好的年纪，遇见他真是太好了",
        },
      ],
    },
    {
      class_name: "网站推荐",
      class_desc: "我收藏夹的那些网站",
      link_list: [
        {
          name: "Hexo-Butterfly 主题",
          link: "https://butterfly.js.org/",
          avatar: "https://i.loli.net/2021/02/24/5O1day2nriDzjSu.png",
          descr: "快速、简单且强大的网站框架主题",
        },
        {
          name: "BiliBili",
          link: "https://www.bilibili.com/",
          avatar: "https://s3-symbol-logo.tradingview.com/bilibili--600.png",
          descr: "不必多说了吧哈哈哈",
        },
        {
          name: "Hello-算法",
          link: "https://www.hello-algo.com/",
          avatar: "https://www.hello-algo.com/assets/images/logo.svg",
          descr: "不错的算法入门学习网站",
        },
      ],
    },
  ],
}
