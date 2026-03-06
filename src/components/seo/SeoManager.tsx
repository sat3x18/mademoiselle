import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useStoreSettings } from "@/hooks/useStoreSettings";

const CANONICAL_ORIGIN = "https://tbilisiwear.shop";

function ensureMetaTag(selector: string, create: () => HTMLElement) {
  const existing = document.head.querySelector(selector);
  if (existing) return existing as HTMLElement;
  const el = create();
  document.head.appendChild(el);
  return el;
}

function setMetaName(name: string, content: string) {
  const el = ensureMetaTag(`meta[name="${name}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("name", name);
    return m;
  }) as HTMLMetaElement;
  el.setAttribute("content", content);
}

function setMetaProperty(property: string, content: string) {
  const el = ensureMetaTag(`meta[property="${property}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", property);
    return m;
  }) as HTMLMetaElement;
  el.setAttribute("content", content);
}

function setCanonical(href: string) {
  const el = ensureMetaTag('link[rel="canonical"]', () => {
    const l = document.createElement("link");
    l.setAttribute("rel", "canonical");
    return l;
  }) as HTMLLinkElement;
  el.setAttribute("href", href);
}

function titleForPath(storeName: string, pathname: string) {
  if (pathname === "/") return storeName;

  const map: Record<string, string> = {
    "/shop": "Shop",
    "/women": "Women",
    "/men": "Men",
    "/sale": "Sale",
    "/brands": "Brands",
    "/about": "About",
    "/contact": "Contact",
    "/faq": "FAQ",
    "/cart": "Cart",
    "/checkout": "Checkout",
    "/auth": "Sign in",
    "/reset-password": "Reset password",
  };

  const label = map[pathname];
  if (label) return `${storeName} | ${label}`;

  if (pathname.startsWith("/product/")) return `${storeName} | Product`;
  if (pathname.startsWith("/account")) return `${storeName} | Account`;
  if (pathname.startsWith("/admin")) return `${storeName} | Admin`;

  return storeName;
}

const SeoManager = () => {
  const location = useLocation();
  const { settings } = useStoreSettings();

  const storeName = settings.store_name || "TBILISI WEAR";

  const title = useMemo(
    () => titleForPath(storeName, location.pathname),
    [storeName, location.pathname]
  );

  const description = useMemo(() => {
    // Keep under ~160 chars
    return `Discover premium luxury fashion at ${storeName}. Shop curated collections for men and women.`;
  }, [storeName]);

  const canonicalUrl = useMemo(() => {
    return `${CANONICAL_ORIGIN}${location.pathname}`;
  }, [location.pathname]);

  useEffect(() => {
    document.title = title;

    setMetaName("description", description);
    setMetaName("robots", "index, follow");

    setCanonical(canonicalUrl);
    setMetaProperty("og:url", canonicalUrl);

    setMetaProperty("og:title", title);
    setMetaProperty("og:description", description);

    setMetaName("twitter:title", title);
    setMetaName("twitter:description", description);
  }, [title, description, canonicalUrl]);

  return null;
};

export default SeoManager;
