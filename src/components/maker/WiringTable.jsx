import { useState } from "react";
import { AlertTriangle, Check } from "lucide-react";

export default function WiringTable({ rows, resetKey }) {
  const [done, setDone] = useState({});
  const key = (i) => `${resetKey}-${i}`;
  const count = rows.filter((_, i) => done[key(i)]).length;
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Tap a row when that wire is in place. {count} / {rows.length} done.</p>
      <div className="rounded-xl border border-border/60 overflow-hidden divide-y divide-border/40">
        {rows.map((r, i) => {
          const on = !!done[key(i)];
          return (
            <button
              key={key(i)}
              type="button"
              onClick={() => setDone((d) => ({ ...d, [key(i)]: !on }))}
              className={`w-full text-left grid grid-cols-[22px_1fr] sm:grid-cols-[22px_1fr_1fr] gap-x-3 gap-y-0.5 px-3 py-2.5 ${on ? "bg-green-50" : r.warn ? "bg-amber-50" : "bg-card"}`}
            >
              <span className={`mt-0.5 w-[18px] h-[18px] rounded-full border flex items-center justify-center ${on ? "bg-green-600 border-green-600 text-white" : "border-border"}`}>
                {on && <Check size={12} />}
              </span>
              <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                {r.warn && <AlertTriangle size={13} className="text-amber-600 flex-shrink-0" />}{r.part}
              </span>
              <span className="col-start-2 sm:col-start-3 text-sm">
                <span className="font-mono text-xs text-primary">{r.to}</span>
                {r.note && <span className="block text-xs text-muted-foreground">{r.note}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
