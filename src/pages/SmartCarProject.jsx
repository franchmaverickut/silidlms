import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronDown, ChevronUp, Clock, Cpu, Wrench, Check, Download, Printer, Lightbulb, Package, Maximize2, BookOpen, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SMART_CAR_4WD } from "@/data/smartcar4wdData";
import ZipStlViewer from "@/components/maker/ZipStlViewer";
import WiringTable from "@/components/maker/WiringTable";
import SketchBlock from "@/components/maker/SketchBlock";
import EmbeddedHtml from "@/components/maker/EmbeddedHtml";

function Section({ title, icon, children, defaultOpen = false, accent = "blue" }) {
  const [open, setOpen] = useState(defaultOpen);
  const accentBg = {
    blue: "bg-blue-50/50 border-blue-200",
    purple: "bg-purple-50/50 border-purple-200",
    amber: "bg-amber-50/50 border-amber-200",
    green: "bg-green-50/50 border-green-200",
    slate: "bg-slate-50/60 border-slate-200",
  }[accent];
  return (
    <Card className={`overflow-hidden border ${accentBg} shadow-sm`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-base">{icon}</span>
          <span className="font-poppins font-bold text-base text-foreground">{title}</span>
        </div>
        {open ? <ChevronUp size={18} className="text-muted-foreground" /> : <ChevronDown size={18} className="text-muted-foreground" />}
      </button>
      {open && <div className="px-6 pb-6 space-y-4 border-t border-border/40 pt-4">{children}</div>}
    </Card>
  );
}

export default function SmartCarProject({ isPublic = false }) {
  const d = SMART_CAR_4WD;
  const allSteps = d.chapters.flatMap((c) => c.steps);
  const [done, setDone] = useState({});
  const doneCount = allSteps.filter((s) => done[s]).length;
  const pct = Math.round((doneCount / allSteps.length) * 100);
  let n = 0;

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      {!isPublic && (
        <Link to="/maker" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft size={16} /> Back to Maker Lessons
        </Link>
      )}

      {/* Title */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white">Robotics</span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white">3D Printing</span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-600 text-white">Beginner</span>
        </div>
        <h1 className="font-poppins font-bold text-3xl md:text-4xl text-foreground leading-tight">{d.title}</h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl">{d.subtitle}</p>
        <div className="flex flex-wrap gap-5 text-muted-foreground text-sm">
          <span className="flex items-center gap-1.5"><Clock size={15} /> {d.buildTime}</span>
          <span className="flex items-center gap-1.5"><Cpu size={15} /> {d.skill}</span>
          <span className="flex items-center gap-1.5"><Wrench size={15} /> {allSteps.length} Steps</span>
        </div>
      </div>

      {/* Interactive 3D manual */}
      <Card className="overflow-hidden border-border/60 shadow-md">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/50 bg-card">
          <BookOpen size={14} className="text-primary" />
          <span className="font-poppins font-bold text-sm text-foreground">Interactive 3D assembly manual</span>
        </div>
        <div className="relative w-full h-[620px] md:h-[700px] bg-muted/20">
          <EmbeddedHtml src={d.manualUrl} title="4WD Smart Car: interactive 3D assembly manual" className="absolute inset-0 w-full h-full border-0" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-border/50 bg-card">
          <span className="text-xs text-muted-foreground">Open the cover, then press Next. Drag to turn the car, scroll or pinch to zoom. The print studio is in the Print the parts step.</span>
          <a href={d.manualUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="rounded-full gap-1.5 text-xs"><Maximize2 size={13} /> Open full screen</Button>
          </a>
        </div>
      </Card>

      {/* Intro + specs */}
      <Card className="p-6 border-border/60 shadow-sm space-y-4">
        <p className="text-sm text-foreground/80 leading-relaxed">{d.intro}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {d.specs.map((s) => (
            <div key={s.label} className="rounded-xl border border-border/60 px-3 py-2 bg-white">
              <p className="font-poppins font-bold text-sm text-foreground">{s.value}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span>Build progress</span>
            <span className="font-medium">{doneCount} / {allSteps.length} steps</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </Card>

      {/* Projects */}
      <Section title="What the Car Can Do" icon="🧭" defaultOpen={true} accent="blue">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {d.projects.map((p) => (
            <div key={p.title} className="rounded-xl border border-border/60 bg-white p-4 space-y-1">
              <p className="font-poppins font-bold text-sm text-foreground">{p.title}</p>
              <p className="text-sm text-foreground/75 leading-relaxed">{p.desc}</p>
              <p className="text-[11px] font-mono text-muted-foreground">{p.uses}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">One sketch runs all four. Upload it once, then switch between obstacle avoidance and line following just by putting tape on the floor.</p>
      </Section>

      {/* Print */}
      <Section title="3D Print the Upgrade Parts" icon="🖨️" defaultOpen={false} accent="purple">
        <p className="text-sm text-foreground/80 leading-relaxed">Start the prints first, because they take a few hours. Preview each part below or in the manual's print studio, then download the STL files.</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{d.stlNote}</p>
        <a href={d.stlZipUrl} download>
          <Button variant="outline" className="w-full rounded-xl gap-2 border-purple-300 text-purple-700 hover:bg-purple-50">
            <Download size={16} /> Download all STL files (ZIP)
          </Button>
        </a>
        <ZipStlViewer zipUrl={d.stlZipUrl} label="Preview the printable parts" height={320} />
        <div className="space-y-2">
          <h3 className="font-poppins font-bold text-sm text-foreground flex items-center gap-2"><Printer size={14} className="text-primary" /> Printed parts</h3>
          <div className="overflow-x-auto rounded-xl border border-border/60">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-semibold">File</th>
                  <th className="px-3 py-2 font-semibold">Size (mm)</th>
                  <th className="px-3 py-2 font-semibold">Qty</th>
                  <th className="px-3 py-2 font-semibold">What it is</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {d.stlFiles.map((f) => (
                  <tr key={f.file} className="align-top hover:bg-muted/20">
                    <td className="px-3 py-2 text-xs font-mono whitespace-nowrap">
                      <a href={`${d.stlDir}${f.file}`} download className="text-primary underline underline-offset-2">{f.file}</a>
                    </td>
                    <td className="px-3 py-2 text-xs whitespace-nowrap">{f.size}</td>
                    <td className="px-3 py-2 text-xs">{f.qty}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{f.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="font-poppins font-bold text-sm text-foreground">Recommended print settings</h3>
          <div className="overflow-x-auto rounded-xl border border-border/60">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-border/40">
                {d.printSettings.map((row) => (
                  <tr key={row.setting} className="hover:bg-muted/20 align-top">
                    <td className="px-4 py-2 font-medium text-foreground text-xs whitespace-nowrap w-1/3">{row.setting}</td>
                    <td className="px-4 py-2 text-muted-foreground text-xs">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      {/* Parts */}
      <Section title="Parts and Tools" icon="📦" defaultOpen={false} accent="slate">
        {d.inventory.map((g) => (
          <div key={g.group} className="space-y-2">
            <h3 className="font-poppins font-bold text-sm text-foreground">{g.group}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {g.items.map(([name, qty]) => (
                <div key={name} className="flex gap-3 items-center rounded-xl border border-border/60 bg-white px-3 py-2">
                  <span className="font-poppins font-bold text-sm w-7 text-right flex-shrink-0">{qty}</span>
                  <p className="text-sm text-foreground">{name}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex gap-2 items-start p-3 rounded-lg bg-amber-50 border border-amber-200">
          <Package size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">{d.inventoryNote}</p>
        </div>
      </Section>

      {/* Build checklist */}
      <Section title="Build Checklist" icon="🔧" defaultOpen={true} accent="amber">
        <p className="text-sm text-muted-foreground leading-relaxed">These are the same steps as the 3D manual above. Work through the manual, then tick each step here when it is done on your real car.</p>
        <div className="space-y-4">
          {d.chapters.map((c) => (
            <div key={c.name} className="space-y-1.5">
              <h3 className="font-poppins font-bold text-sm text-foreground">{c.name}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {c.steps.map((s) => {
                  n += 1;
                  const on = !!done[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDone((x) => ({ ...x, [s]: !on }))}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${on ? "border-green-300 bg-green-50" : "border-border/60 bg-white hover:bg-muted/30"}`}
                    >
                      <span className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center flex-shrink-0 ${on ? "bg-green-600 border-green-600 text-white" : "border-border"}`}>
                        {on && <Check size={12} />}
                      </span>
                      <span className="text-xs text-muted-foreground w-5 flex-shrink-0">{n}</span>
                      <span className="text-sm text-foreground">{s}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2 items-start p-3 rounded-lg bg-amber-50 border border-amber-200">
          <Lightbulb size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">Keep the battery switch off while the USB cable is plugged in. Hot glue and the soldering iron need an adult nearby for younger learners.</p>
        </div>
      </Section>

      {/* Wiring */}
      <Section title="Wiring" icon="🔌" defaultOpen={false} accent="green">
        <p className="text-sm text-foreground/80 leading-relaxed">Signal wires go on the S pins of the Sensor Shield. The 3D manual shows every wire on its own diagram in the Wiring chapter.</p>
        <WiringTable rows={d.wiring} resetKey="4wd" />
      </Section>

      {/* Code */}
      <Section title="Code" icon="💻" defaultOpen={false} accent="blue">
        <h3 className="font-poppins font-bold text-sm text-foreground">Set up your computer once</h3>
        <ol className="list-decimal pl-5 space-y-1 text-sm text-foreground/80">
          {d.setup.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <SketchBlock name={d.sketchName} url={d.sketchUrl} />
        <h3 className="font-poppins font-bold text-sm text-foreground">Run it</h3>
        <ol className="list-decimal pl-5 space-y-1 text-sm text-foreground/80">
          {d.howToRun.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="text-xs text-muted-foreground leading-relaxed">With the battery off and the USB cable in, open the Serial Monitor at 9600 baud: the waiting car prints what the probes and the sensor see.</p>
      </Section>

      {/* Fixes */}
      <Section title="Fix Common Problems" icon="🛠️" defaultOpen={false} accent="slate">
        <p className="text-sm text-foreground/80 leading-relaxed">Most problems are fixed by changing one line near the top of the sketch. Change it, then upload again with the battery off.</p>
        <div className="space-y-2">
          {d.fixes.map((f) => (
            <div key={f.title} className="rounded-xl border border-border/60 bg-white p-3 space-y-1">
              <p className="font-poppins font-bold text-sm text-foreground">{f.title}</p>
              <p className="text-sm text-foreground/75 leading-relaxed">{f.text}</p>
              <code className="block text-xs font-mono bg-slate-900 text-slate-100 rounded-md px-3 py-1.5">{f.code}</code>
            </div>
          ))}
        </div>
        <a href={d.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary underline underline-offset-2">
          <PlayCircle size={15} /> The build order follows Robot Lk's video "How To Make Arduino Obstacle Avoiding Robot"
        </a>
      </Section>
    </div>
  );
}