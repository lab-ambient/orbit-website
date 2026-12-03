"use client";
/*
  The site's header, the same on every page: the logo, the main navigation (a menu on phones), the language
  switch and "Get in touch". The page decides where the links go and how the header sits over what passes under
  it (the main page tints it to its sections; the Studio keeps it plain).
*/

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h16m-6-6 6 6-6 6"} />
    </svg>
  );
}

export function Logo({ header = false }: { header?: boolean }) {
  return (
    <img
      className="official-logo"
      src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/brand/${header ? "orbit-logo-header" : "orbit-logo"}.svg`}
      alt="ORBIT"
      width={header ? 130 : 136}
      height="40"
    />
  );
}

export type NavItem = [href: string, en: string, cn: string];

// The main navigation, the same everywhere: Build (the page for putting an ORBIT together, the start of buying one),
// our story, and the questions on the main page. `build` carries the build in hand; `home` is "" on the main page.
export const siteNav = (build: string, home: string): NavItem[] => [
  [build, "Build", "选配"],
  [`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/story/`, "Our Story", "我们的故事"],
  [`${home}#faq`, "FAQ", "常见问题"],
];

export default function SiteHeader({
  zh,
  onLang,
  nav,
  menu,
  setMenu,
  home,
  contact,
  current,
  onNav,
  className = "",
  style,
}: {
  zh: boolean;
  onLang: () => void;
  nav: NavItem[];
  menu: boolean;
  setMenu: (open: boolean) => void;
  // where the logo and "Get in touch" lead (on the main page, its own top and contact section)
  home: string;
  contact: string;
  // the link for the page this is (marked as current)
  current?: string;
  // a link with something of its own to do on click (the main page unfolds Build); otherwise the menu just closes
  onNav?: (href: string, e: React.MouseEvent) => boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const t = (en: string, cn: string) => (zh ? cn : en);
  return (
    <header className={"header" + (menu ? " open" : "") + (className ? ` ${className}` : "")} style={style}>
      <a className="brand" href={home} aria-label={t("ORBIT home", "ORBIT 首页")}>
        <Logo header />
      </a>
      <nav className="nav" aria-label={t("Main navigation", "主导航")}>
        {nav.map(([href, en, cn]) => (
          <a
            key={en}
            href={href}
            aria-current={href === current ? "page" : undefined}
            onClick={(e) => {
              if (!onNav?.(href, e)) setMenu(false);
            }}
          >
            {t(en, cn)}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <button className="language" onClick={onLang} aria-label={t("Switch to Chinese", "切换到英文")}>
          {zh ? "EN" : "中文"}
        </button>
        <a className="contact-small" href={contact}>
          {t("Get in touch", "联系团队")}
          <Arrow diagonal />
        </a>
        <button className="menu" aria-label={t("Toggle navigation", "切换导航")} aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
