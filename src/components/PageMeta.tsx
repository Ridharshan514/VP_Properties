import { useEffect } from "react";

interface PageMetaProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
}

const SITE_ORIGIN = "https://vpproperties.lk";
const DEFAULT_OG = `${SITE_ORIGIN}/og-image.jpg`;

const PageMeta = ({ title, description, canonical, ogImage }: PageMetaProps) => {
  useEffect(() => {
    document.title = title;

    const setMeta = (attr: string, attrVal: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${attrVal}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);

    const img = ogImage || DEFAULT_OG;
    setMeta("property", "og:image", img);
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:alt", title);
    setMeta("name", "twitter:image", img);

    // Compute canonical: use prop if provided, else derive from current path
    const resolvedCanonical = canonical
      ? canonical
      : `${SITE_ORIGIN}${window.location.pathname.replace(/\/+$/, "") || "/"}`;

    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = resolvedCanonical;
  }, [title, description, canonical, ogImage]);

  return null;
};

export default PageMeta;
