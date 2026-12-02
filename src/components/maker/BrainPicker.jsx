import { Check, Cpu, Wifi } from "lucide-react";
import { BRAINS, BRAIN_ORDER } from "@/data/round2wdBrains";

const ICONS = { arduino: Cpu, esp32: Wifi };

export default function BrainPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Choose the controller">
      {BRAIN_ORDER.map((id) => {
        const b = BRAINS[id];
        const Icon = ICONS[id];
        const on = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(id)}
            className={`text-left rounded-2xl border-2 p-4 transition-colors ${on ? "border-primary bg-primary/5" : "border-border/60 bg-card hover:border-primary/40"}`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Icon size={18} className="text-primary" />
              <span className="font-poppins font-bold text-base text-foreground">{b.name}</span>
              <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{b.tag}</span>
            </div>
            <p className="text-sm text-foreground/75 leading-relaxed">{b.blurb}</p>
            <ul className="mt-2 space-y-0.5">
              {b.good.map((g) => (
                <li key={g} className="flex items-center gap-1.5 text-xs text-muted-foreground"><Check size={12} className="text-green-600" /> {g}</li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  );
}
