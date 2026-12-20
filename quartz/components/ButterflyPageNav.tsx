import { ButterflyNavbar } from "quartz-theme-butterfly"
import { butterflyConfig } from "../../butterfly.config"
import { concatenateResources } from "../util/resources"
import DarkmodeConstructor from "./Darkmode"
import SearchConstructor from "./Search"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

const pageNavScript = `
document.addEventListener("nav", () => {
  const wrap = document.querySelector(".bf-page-nav-wrap");
  if (!wrap) return;
  const toggleBtn = wrap.querySelector("#toggle-menu");
  const drawer = wrap.querySelector("#bf-drawer");
  const drawerMask = wrap.querySelector("#bf-drawer-mask");
  const drawerClose = wrap.querySelector("#bf-drawer-close");
  if (!toggleBtn || !drawer || !drawerMask) return;

  const setOpen = (open) => {
    drawer.classList.toggle("open", open);
    drawerMask.classList.toggle("open", open);
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  };

  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  const onKeydown = (e) => {
    if (e.key === "Escape") setOpen(false);
  };

  toggleBtn.addEventListener("click", onOpen);
  drawerMask.addEventListener("click", onClose);
  drawerClose?.addEventListener("click", onClose);
  document.addEventListener("keydown", onKeydown);

  const drawerLinks = drawer.querySelectorAll("a");
  drawerLinks.forEach((link) => link.addEventListener("click", onClose));

  window.addCleanup(() => {
    toggleBtn.removeEventListener("click", onOpen);
    drawerMask.removeEventListener("click", onClose);
    drawerClose?.removeEventListener("click", onClose);
    document.removeEventListener("keydown", onKeydown);
    drawerLinks.forEach((link) => link.removeEventListener("click", onClose));
    document.body.style.overflow = "";
  });
});
`

export default (() => {
  const Search = SearchConstructor()
  const Darkmode = DarkmodeConstructor()

  const ButterflyPageNav: QuartzComponent = (props) => {
    if (props.fileData.slug === "index") return null
    return (
      <div class="bf-page-nav-wrap">
        <ButterflyNavbar
          siteTitle={props.cfg.pageTitle}
          nav={butterflyConfig.nav}
          searchSlot={<Search {...props} />}
          darkmodeSlot={<Darkmode {...props} />}
        />
      </div>
    )
  }

  ButterflyPageNav.css = concatenateResources(Search.css, Darkmode.css)
  ButterflyPageNav.afterDOMLoaded = concatenateResources(Search.afterDOMLoaded, pageNavScript)
  ButterflyPageNav.beforeDOMLoaded = Darkmode.beforeDOMLoaded
  return ButterflyPageNav
}) satisfies QuartzComponentConstructor
