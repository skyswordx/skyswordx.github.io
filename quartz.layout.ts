import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [
    Component.ConditionalRender({
      component: Component.ButterflyPageNav(),
      condition: (page) => page.fileData.slug !== "index",
    }),
  ],
  afterBody: [],
  footer: Component.Footer({
    links: {
      GitHub: "https://github.com/skyswordx",
      Public_Content: "https://github.com/skyswordx/skyswordx.github.io/tree/main/content",
    },
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.TagList(),
  ],
  left: [],
  right: [
    Component.ButterflyProfileCard(),
    Component.ButterflyStickyGroup({
      components: [
        Component.Graph(),
        Component.DesktopOnly(Component.TableOfContents()),
        Component.Backlinks(),
        Component.ButterflyTagsCard(),
      ],
    }),
  ],
}

for (const region of ["beforeBody", "left", "right"] as const) {
  defaultContentPageLayout[region] = defaultContentPageLayout[region].map((component) =>
    Component.ConditionalRender({
      component,
      condition: (page) => page.fileData.slug !== "index",
    }),
  )
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.Breadcrumbs(), Component.ArticleTitle(), Component.ContentMeta()],
  left: [],
  right: [
    Component.ButterflyProfileCard(),
    Component.ButterflyStickyGroup({
      components: [Component.ButterflyTagsCard()],
    }),
  ],
}
