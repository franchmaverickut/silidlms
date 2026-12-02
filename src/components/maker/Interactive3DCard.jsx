import { useState } from "react";
import { BookOpen, Box, Maximize2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import EmbeddedHtml from "@/components/maker/EmbeddedHtml";

const MODES = [
  { id: "manual", label: "Step-by-step manual", icon: BookOpen, url: "/round-2wd/manual/index.html", hint: "Swipe to open, then press Next. Each step animates the parts into place; drag to turn the car." },
  { id: "explore", label: "Explore the model", icon: Box, url: "/round-2wd/viewer.html", hint: "Drag to turn, scroll or pinch to zoom, tap a part to name it." },
];

export default function Interactive3DCard({ brainId }) {
  const [mode, setMode] = useState("manual");
  const m = MODES.find((x) => x.id === mode);
  return (
    <Card className="overflow-hidden border-border/60 shadow-md">
      <div className="flex flex-wrap gap-2 px-3 py-2.5 border-b border-border/50 bg-card">
        {MODES.map((x) => {
          const Icon = x.icon;
          const on = x.id === mode;
          return (
            <Button key={x.id} size="sm" variant={on ? "default" : "outline"} className="rounded-full gap-1.5 text-xs" onClick={() => setMode(x.id)}>
              <Icon size={13} /> {x.label}
            </Button>
          );
        })}
      </div>
      {mode === "manual" && brainId === "esp32" && (
        <div className="flex gap-2 items-start px-4 py-2.5 bg-amber-50 border-b border-amber-200">
          <Info size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">The 3D manual shows the Arduino UNO version. Building with the ESP32? Follow it through the chassis, sensors and driver, then use the ESP32 wiring checklist and steps further down this page.</p>
        </div>
      )}
      <div className="relative w-full h-[620px] md:h-[680px] bg-muted/20">
        <EmbeddedHtml key={m.id} src={m.url} title={`Round 2WD Smart Car: ${m.label}`} className="absolute inset-0 w-full h-full border-0" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-border/50 bg-card">
        <span className="text-xs text-muted-foreground">{m.hint}</span>
        <a href={m.url} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm" className="rounded-full gap-1.5 text-xs"><Maximize2 size={13} /> Open full screen</Button>
        </a>
      </div>
    </Card>
  );
}