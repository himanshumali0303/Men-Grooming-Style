import React, { useState } from "react";

const FONT_STACK =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', " +
  "Roboto, 'Helvetica Neue', Arial, sans-serif";

const beardsDatabase = [
  { id: "b1", name: "Corporate Beard", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-corporate.png", description: "Neat, medium-density beard contouring the lower jawline cleanly." },
  { id: "b2", name: "Full Beard", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-full beard.png", description: "Thick, full coverage style optimizing maximum masculine structure." },
  { id: "b3", name: "Goatee Style", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-goatee.png", description: "Classic pointed chin layout connected smoothly around the lips." },
  { id: "b4", name: "Classic Mustache", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-mustache.png", description: "Prominent upper lip hair paired with clean-shaven cheeks." },
  { id: "b5", name: "Sharp Stubble", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-stubble.png", description: "A dark uniform 3-day shadow outline giving a rugged look." },
  { id: "b6", name: "Van Dyke Beard", faceShape: "Oval", imageUrl: "/assest/Beards/oval/oval-van dyke.png", description: "Sleek detached pointed goatee paired with a floating mustache." }
];

const SECTION_CONFIG = [
  {
    id: "faceShape",
    label: "Face Shape",
    hint: "Select the geometry of your face to define your structural profile.",
    options: ["Oval", "Round", "Square", "Oblong", "Heart", "Diamond"],
    gridClass: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
  },
  {
    id: "hairType",
    label: "Hair Type",
    hint: "Define your natural texture so the engine can weigh compatibility.",
    options: ["Straight", "Wavy", "Curly", "Coily", "Taper", "Wolf Cut"],
    gridClass: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
  },
  {
    id: "length",
    label: "Length",
    hint: "Choose the target length for your next cut.",
    options: ["Short", "Medium", "Long"],
    gridClass: "grid-cols-1 sm:grid-cols-3",
  },
];

function SelectionCard({ label, selected, onClick, wide }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`${label}${selected ? ", selected" : ""}`}
      className={[
        "group relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden",
        "rounded-xl border px-4 py-6 text-center transition-all duration-300 ease-in-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0F19]",
        wide ? "min-h-[5.5rem]" : "min-h-[7.5rem]",
        selected
          ? "border-blue-500 bg-blue-500/10 shadow-[0_0_0_1px_rgba(59,130,246,0.45),0_0_28px_-8px_rgba(59,130,246,0.75)]"
          : "border-slate-800 bg-[#161B22] hover:border-slate-700 hover:bg-[#1A1D29]",
      ].join(" ")}
    >
      {selected && (
        <span
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent"
          aria-hidden="true"
        />
      )}

      <span
        className={[
          "pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t transition-colors duration-300",
          selected ? "border-blue-500" : "border-slate-700/70",
        ].join(" ")}
        aria-hidden="true"
      />
      <span
        className={[
          "pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r transition-colors duration-300",
          selected ? "border-blue-500" : "border-slate-700/70",
        ].join(" ")}
        aria-hidden="true"
      />

      <span
        className={[
          "relative text-sm font-semibold uppercase tracking-[0.18em] transition-colors duration-300 sm:text-base",
          selected ? "text-white" : "text-slate-400 group-hover:text-slate-200",
        ].join(" ")}
      >
        {label}
      </span>

      <span
        className={[
          "relative h-1 w-8 rounded-full transition-all duration-300",
          selected ? "bg-blue-500" : "bg-slate-700/60 group-hover:bg-slate-600",
        ].join(" ")}
        aria-hidden="true"
      />
    </button>
  );
}

export default function HairstyleSelection() {
  const [activeFaceShape, setActiveFaceShape] = useState("Oval");
  const [activeHair, setActiveHair] = useState(null);
  const [activeLength, setActiveLength] = useState(null);
  const [appliedProfile, setAppliedProfile] = useState(null);

  const handleApply = () => {
    const traits = [activeFaceShape, activeHair, activeLength].filter(Boolean);
    if (traits.length === 0) return;
    setAppliedProfile(traits);
  };

  const handleClear = () => {
    setActiveFaceShape("Oval");
    setActiveHair(null);
    setActiveLength(null);
    setAppliedProfile(null);
  };

  const selectionSummary = [activeFaceShape, activeHair, activeLength].filter(Boolean);
  const hasSelection = selectionSummary.length > 0;
  const currentBeards = beardsDatabase.filter((b) => b.faceShape === activeFaceShape);

  return (
    <div
      style={{ fontFamily: FONT_STACK }}
      className="min-h-screen w-full bg-[#0B0F19] px-4 py-10 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 text-center">
          <span className="inline-flex items-center rounded-full border border-slate-800 bg-[#161B22] px-4 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-slate-400">
            Manual Configuration
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Build Your Style Profile
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Configure your traits manually across each dimension. Your selections
            are scored against the catalog by the transparent rule-based engine.
          </p>
        </header>

        <div className="space-y-8">
          <section aria-labelledby="section-face-shape">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2
                  id="section-face-shape"
                  className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-500"
                >
                  Section 01 — Face Shape
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  {SECTION_CONFIG[0].hint}
                </p>
              </div>
              {activeFaceShape && (
                <span className="shrink-0 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                  {activeFaceShape}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {SECTION_CONFIG[0].options.map((option) => (
                <SelectionCard
                  key={option}
                  label={option}
                  selected={activeFaceShape === option}
                  onClick={() => setActiveFaceShape(option)}
                />
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {currentBeards.map((beard) => (
              <div
                key={beard.id}
                className="bg-[#161B22] border border-slate-800 rounded-xl overflow-hidden"
              >
                <img
                  src={beard.imageUrl}
                  alt={beard.name}
                  className="w-full h-auto object-contain"
                />
                <div className="flex flex-col gap-2 p-4">
                  <h3 className="text-base font-bold text-white">{beard.name}</h3>
                  <p className="text-sm text-slate-400">{beard.description}</p>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    + Add to Compare
                  </button>
                </div>
              </div>
            ))}
          </div>

          <section aria-labelledby="section-hair-type">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2
                  id="section-hair-type"
                  className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-500"
                >
                  Section 02 — Hair Type
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  {SECTION_CONFIG[1].hint}
                </p>
              </div>
              {activeHair && (
                <span className="shrink-0 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                  {activeHair}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {SECTION_CONFIG[1].options.map((option) => (
                <SelectionCard
                  key={option}
                  label={option}
                  selected={activeHair === option}
                  onClick={() =>
                    setActiveHair((current) => (current === option ? null : option))
                  }
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="section-length">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2
                  id="section-length"
                  className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-500"
                >
                  Section 03 — Length
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  {SECTION_CONFIG[2].hint}
                </p>
              </div>
              {activeLength && (
                <span className="shrink-0 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                  {activeLength}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SECTION_CONFIG[2].options.map((option) => (
                <SelectionCard
                  key={option}
                  label={option}
                  wide
                  selected={activeLength === option}
                  onClick={() =>
                    setActiveLength((current) =>
                      current === option ? null : option
                    )
                  }
                />
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={handleApply}
              disabled={!hasSelection}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-6 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-white/5"
            >
              Clear
            </button>
          </div>

          {appliedProfile && (
            <section className="mt-6 rounded-xl border border-slate-800 bg-[#161B22] p-6">
              <h2 className="text-lg font-semibold text-white">Applied Profile</h2>
              <p className="mt-2 text-sm text-slate-400">
                {appliedProfile.join(" • ")}
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
