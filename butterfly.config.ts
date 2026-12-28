import type { ButterflyThemeConfig } from "quartz-theme-butterfly"
import { siteMetadata } from "./quartz/siteMetadata"

export const butterflyConfig: ButterflyThemeConfig = {
  cardShadow: "subtle",
  nav: {
    displayTitle: true,
    fixed: false,
    menu: [
      { label: "主页", href: "/", icon: "home" },
      {
        label: "文章",
        icon: "book",
        children: [
          { label: "归档", href: "/blog/", icon: "archive" },
          { label: "标签", href: "/tags/", icon: "tag" },
          { label: "分类", href: "/blog/", icon: "folder" },
        ],
      },
      { label: "近况", href: "/now", icon: "compass" },
      { label: "友链", href: "/link", icon: "link" },
      { label: "致谢", href: "/thanks", icon: "heart" },
      {
        label: "开往",
        href: "https://www.travellings.cn/go.html",
        icon: "train",
        external: true,
      },
      { label: "关于", href: "/about", icon: "info" },
    ],
  },
  hero: {
    wallpaper: ["/img/setup/hiroshige-moon.webp", "/img/setup/zhuJiang.jpg", "/img/setup/top1.jpg"],
    wallpaperAlt: "circLΣMoon 首屏幕布壁纸",
    title: "circLΣMoon's blog",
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
    button: {
      label: "Follow Me",
      href: siteMetadata.github,
      icon: "github",
      external: true,
    },
    socials: [
      { label: "GitHub", href: siteMetadata.github, icon: "github", external: true },
      { label: "友链", href: "/link", icon: "link" },
      { label: "RSS", href: "/index.xml", icon: "rss" },
      { label: "Email", href: "mailto:1140527828@qq.com", icon: "mail" },
    ],
  },
  aside: {
    showTags: true,
    tagsTitle: "标签",
    seriesTitle: "系列文章",
    series: [
      { title: "博客文章目录", href: "/blog/", date: "持续更新" },
      { title: "友情链接", href: "/link", date: "Friends" },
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
          link: "https://cai-like.com/",
          avatar: "/static/flink/friend_404.gif",
          descr: "非常好哥们的博客",
        },
        {
          name: "The Second State 第二态 zhangzw0170's blog",
          link: "https://zhangzw0170.github.io",
          avatar: "/static/flink/zhangzw0170.png",
          descr: "zhangzw0170，一个致力于安全通信事业的年轻人",
        },
        {
          name: "高盛元的 bilibili 空间",
          link: "https://space.bilibili.com/484417428",
          avatar:
            "https://i2.hdslb.com/bfs/face/61279ce2c0393f1e78c158a11bad1b53bd6dd07a.jpg@128w_128h_1c_1s.webp",
          descr: "人生导师 在最好的年纪，遇见他真是太好了",
        },
        {
          name: "Hemios",
          link: "https://triwalt.github.io/",
          avatar: "/static/flink/triwalt.svg",
          descr: "电路、代码，和一些慢下来的念头。",
        },
        {
          name: "Aaron的博客",
          link: "https://blog.aaron-test.top/",
          avatar: "/static/flink/aaron.jpg",
          descr: "记录 AI、后端开发与生活随笔",
        },
        {
          name: "锦恢",
          link: "https://kirigaya.cn/home",
          avatar: "/static/flink/kirigaya.png",
          descr: "语言的边界并非思想的边界",
        },
        {
          name: "cubk",
          link: "https://cubk.cn/",
          avatar: "/static/flink/cubk.png",
          descr: "cubk 的个人网站，谈编程、测评、逆向。",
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
          avatar: "/static/flink/hello-algo.png",
          descr: "不错的算法入门学习网站",
        },
      ],
    },
  ],
}
