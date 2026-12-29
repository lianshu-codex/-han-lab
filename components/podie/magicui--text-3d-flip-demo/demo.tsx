"use client";

import { useState } from "react";
import Text3DFlip from "@/components/podie/magicui--text-3d-flip-demo/components/ui/text-3d-flip";

const specimens = [
  {
    id: "field",
    label: "Field note 04",
    text: "Observe before naming",
    note: "A working principle recorded in the margins of 1978 coastal survey ledger.",
  },
  {
    id: "press",
    label: "Press proof 12",
    text: "Make room for doubt",
    note: "A compositor's correction retained because uncertainty was part of the method.",
  },
  {
    id: "archive",
    label: "Archive seal 27",
    text: "Keep the trace visible",
    note: "The final line from a damaged index card, preserved as found.",
  },
];

export default function ArchiveMottoTypeLab() {
  const [activeId, setActiveId] = useState("field");
  const active = specimens.find((specimen) => specimen.id === activeId) ?? specimens[0];

  return (
    <main className="min-h-screen bg-[#eee9df] px-6 py-8 text-[#24231f] sm:px-10 sm:py-12">
      <div className="mx-auto flex min-h-[80vh] max-w-6xl flex-col justify-between border-y border-[#24231f]/30 py-6 sm:py-8">
        <header className="flex flex-col gap-5 border-b border-[#24231f]/20 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#6e685c]">
              Northline Print Archive / Type Room 03
            </p>
            <h1 className="mt-3 max-w-xl font-serif text-3xl leading-tight sm:text-5xl">
              Motto fragments for an unfinished record
            </h1>
          </div>
          <p className="max-w-xs font-mono text-xs leading-relaxed text-[#6e685c]">
            Move across the specimen on desktop. On touch devices, select a preserved phrase below.
          </p>
        </header>

        <section className="grid gap-10 py-12 lg:grid-cols-[1fr_18rem] lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8b4e35]">
              <span className="h-2 w-2 rounded-full bg-[#8b4e35]" aria-hidden="true" />
              <span>{active.label}</span>
            </div>
            <div className="[perspective:900px]">
              <Text3DFlip
                className="archive-wordmark max-w-4xl font-serif text-5xl leading-[0.95] sm:text-7xl md:text-[clamp(4rem,9vw,8.5rem)]"
                textClassName="bg-[#eee9df] text-[#24231f]"
                flipTextClassName="bg-[#eee9df] text-[#8b4e35]"
                rotateDirection="top"
                staggerDuration={0.035}
                staggerFrom="first"
                transition={{ type: "spring", damping: 25, stiffness: 160 }}
              >
                {active.text}
              </Text3DFlip>
            </div>
            <p className="mt-8 max-w-md font-mono text-sm leading-relaxed text-[#6e685c]">
              {active.note}
            </p>
          </div>

          <aside className="border-l border-[#24231f]/25 pl-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6e685c]">
              Select a trace
            </p>
            <div className="mt-4 flex flex-col gap-2" aria-label="Archive phrase specimens">
              {specimens.map((specimen) => (
                <button
                  key={specimen.id}
                  type="button"
                  className="archive-specimen-button flex items-center justify-between border-b border-[#24231f]/20 py-3 text-left font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:text-[#8b4e35]"
                  aria-pressed={activeId === specimen.id}
                  onClick={() => setActiveId(specimen.id)}
                >
                  <span>{specimen.label}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </aside>
        </section>

        <footer className="flex flex-col gap-2 border-t border-[#24231f]/20 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6e685c] sm:flex-row sm:justify-between">
          <span>Specimen 03 / 03</span>
          <span>Grapheme motion study / 1978–2024</span>
        </footer>
      </div>
    </main>
  );
}