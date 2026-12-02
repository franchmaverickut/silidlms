import { useEffect, useState } from "react";

// The published app sends `Content-Security-Policy: frame-ancestors`, so its own
// static pages cannot be loaded in an <iframe src>. Fetching the HTML and rendering
// it with srcDoc keeps the same content with no response headers to block it.
// A <base> tag is injected so the page's relative scripts and assets still resolve.
export default function EmbeddedHtml({ src, title, className }) {
  const [doc, setDoc] = useState("");

  useEffect(() => {
    let cancelled = false;
    setDoc("");
    const url = new URL(src, window.location.origin).href;
    fetch(url)
      .then((r) => r.text())
      .then((html) => {
        if (cancelled) return;
        setDoc(html.replace(/<head([^>]*)>/i, `<head$1><base href="${url}">`));
      })
      .catch(() => {
        if (!cancelled) setDoc(null);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (doc === "") {
    return (
      <div className={`flex items-center justify-center bg-muted/20 ${className || ""}`}>
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (doc === null) {
    return (
      <div className={`flex items-center justify-center bg-muted/20 text-sm text-muted-foreground ${className || ""}`}>
        This interactive viewer could not load.
      </div>
    );
  }

  return <iframe srcDoc={doc} title={title} className={className} />;
}