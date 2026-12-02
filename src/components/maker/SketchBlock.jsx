import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, Download, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SketchBlock({ name, url }) {
  const [copied, setCopied] = useState(false);
  const { data: code, isLoading } = useQuery({
    queryKey: ["sketch", url],
    queryFn: () => fetch(url).then((r) => r.text()),
  });
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-xl border border-border/60 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-muted/40 border-b border-border/40">
        <FileCode size={14} className="text-primary" />
        <span className="font-mono text-xs text-foreground flex-1">{name}</span>
        <Button size="sm" variant="outline" className="rounded-full gap-1.5 text-xs h-7" onClick={copy} disabled={!code}>
          {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
        </Button>
        <a href={url} download={name}>
          <Button size="sm" variant="outline" className="rounded-full gap-1.5 text-xs h-7"><Download size={12} /> Download</Button>
        </a>
      </div>
      <pre className="max-h-[420px] overflow-auto p-3 text-[11px] leading-relaxed font-mono bg-card text-foreground whitespace-pre">
        {isLoading ? "Loading the sketch..." : code}
      </pre>
    </div>
  );
}
