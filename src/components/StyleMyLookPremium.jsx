
import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Camera,
  ImagePlus,
  ScanFace,
  Scissors,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

const faceShapes = ["Oval", "Round", "Square", "Oblong", "Heart", "Diamond"];

const hairstyles = [
  { name: "Textured Crop", type: "Modern", desc: "Clean sides with textured volume." },
  { name: "Classic Side Part", type: "Classic", desc: "A timeless, polished everyday look." },
  { name: "Modern Quiff", type: "Bold", desc: "Volume at the front with tapered sides." },
  { name: "Low Fade", type: "Minimal", desc: "Subtle fade with a sharp finish." },
];

const beards = [
  { name: "Light Stubble", desc: "Natural, clean and easy to maintain." },
  { name: "Short Boxed Beard", desc: "Defined jawline with a balanced shape." },
  { name: "Corporate Beard", desc: "Neat, professional and structured." },
];

const steps = ["Your photo", "Face shape", "Find your style", "Barber guide"];

export default function StyleMyLookPremium() {
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState("");
  const [faceShape, setFaceShape] = useState("");
  const [hair, setHair] = useState("Textured Crop");
  const [beard, setBeard] = useState("Light Stubble");
  const [tab, setTab] = useState("Haircuts");
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);

  function handlePhoto(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
    setSaved(false);
  }

  function reset() {
    if (photo) URL.revokeObjectURL(photo);
    setPhoto("");
    setFaceShape("");
    setHair("Textured Crop");
    setBeard("Light Stubble");
    setStep(0);
    setSaved(false);
  }

  function next() {
    setStep((current) => Math.min(current + 1, 3));
  }

  function previous() {
    setStep((current) => Math.max(current - 1, 0));
  }

  function saveGuide() {
    setSaved(true);
    window.print();
  }

  return (
    <div className="min-h-screen bg-[#10100f] text-[#f5f1e9] selection:bg-[#d6b77b] selection:text-black">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#10100f]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <button onClick={reset} className="flex items-center gap-3 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d6b77b] text-black">
              <Scissors size={21} />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">StyleMyLook<span className="text-[#d6b77b]">.</span></div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-white/45">The grooming studio</div>
            </div>
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-white/60 sm:flex">
            <ShieldCheck size={15} className="text-[#d6b77b]" />
            Your photo stays in this browser
          </div>
          <button onClick={reset} className="text-sm text-white/60 transition hover:text-white">
            Start over
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 md:px-8 md:pt-12">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#191816] p-6 md:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#b38d4d]/10 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d6b77b]/30 bg-[#d6b77b]/10 px-3 py-1.5 text-xs text-[#e5ca91]">
                <Sparkles size={14} /> PERSONAL GROOMING, REDEFINED
              </div>
              <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Your face. <span className="font-serif italic text-[#d6b77b]">Your style.</span>
                <br />Your next look.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/55 md:text-base">
                Discover hairstyles and beard styles that complement your look.
                Build a personalised guide you can take straight to your barber.
              </p>
              <button
                onClick={() => document.getElementById("style-workspace")?.scrollIntoView({ behavior: "smooth" })}
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#d6b77b] px-5 py-3.5 text-sm font-semibold text-[#17140e] transition hover:bg-[#e7cc94]"
              >
                Find my style <ArrowRight size={17} />
              </button>
            </div>

            <div className="relative mx-auto flex min-h-48 w-full max-w-sm items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-[#29251e] to-[#121212] p-8">
              <div className="absolute inset-4 rounded-xl border border-dashed border-[#d6b77b]/25" />
              <div className="relative text-center">
                <ScanFace size={82} strokeWidth={1} className="mx-auto text-[#d6b77b]" />
                <p className="mt-4 text-sm font-medium">Made for your features</p>
                <p className="mt-1 text-xs text-white/45">Hair · Beard · Face shape</p>
              </div>
              <span className="absolute bottom-4 right-4 rounded-full bg-white/5 px-3 py-1 text-[10px] uppercase tracking-widest text-white/50">Your style journey</span>
            </div>
          </div>
        </section>

        <section id="style-workspace" className="scroll-mt-24 pt-12">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d6b77b]">Your personal studio</p>
            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">Let's find your best look.</h2>
            <p className="mt-2 text-sm text-white/50">Follow the steps to create your personalised barber guide.</p>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {steps.map((label, index) => (
              <button
                key={label}
                onClick={() => setStep(index)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${
                  step === index
                    ? "border-[#d6b77b]/60 bg-[#d6b77b]/10"
                    : step > index
                    ? "border-white/10 bg-white/[0.04]"
                    : "border-white/10 bg-transparent"
                }`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs ${
                  step === index ? "bg-[#d6b77b] text-black" : "bg-white/5 text-white/60"
                }`}>
                  {step > index ? <Check size={16} /> : `0${index + 1}`}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium sm:text-sm">{label}</span>
                  <span className="mt-1 block text-[10px] text-white/40">
                    {index === step ? "Current step" : index < step ? "Completed" : "Up next"}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.78fr]">
            <div className="rounded-2xl border border-white/10 bg-[#191918] p-5 sm:p-7">
              {step === 0 && (
                <>
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#d6b77b]/10 p-3 text-[#d6b77b]"><ImagePlus /></div>
                    <div>
                      <h3 className="text-xl font-semibold">Start with your photo</h3>
                      <p className="mt-2 text-sm leading-6 text-white/50">Use a clear, front-facing photo with good lighting for the best analysis.</p>
                    </div>
                  </div>

                  <button
                    onClick={() => fileRef.current?.click()}
                    className="mt-6 flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/20 p-5 text-center transition hover:border-[#d6b77b]/70 hover:bg-white/[0.03]"
                  >
                    {photo ? (
                      <img src={photo} alt="Your uploaded preview" className="max-h-72 rounded-xl object-contain" />
                    ) : (
                      <>
                        <ImagePlus size={35} className="text-[#d6b77b]" />
                        <span className="mt-4 font-medium">Upload your photo</span>
                        <span className="mt-2 text-xs text-white/40">JPG, PNG or WEBP</span>
                      </>
                    )}
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => handlePhoto(event.target.files?.[0])} />

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-[#d6b77b] px-4 py-3 text-sm font-semibold text-black hover:bg-[#e7cc94]">
                      <ImagePlus size={16} /> Choose photo
                    </button>
                    <button onClick={() => { setPhoto(""); setStep(1); }} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm text-white/75 hover:bg-white/5">
                      <UserRound size={16} /> Continue manually
                    </button>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#d6b77b]/10 p-3 text-[#d6b77b]"><ScanFace /></div>
                    <div>
                      <h3 className="text-xl font-semibold">Choose your face shape</h3>
                      <p className="mt-2 text-sm leading-6 text-white/50">
                        Select your shape manually or connect this step to your existing face detector.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {faceShapes.map((shape) => (
                      <button key={shape} onClick={() => setFaceShape(shape)} className={`rounded-xl border p-4 text-left transition ${faceShape === shape ? "border-[#d6b77b] bg-[#d6b77b]/10" : "border-white/10 hover:border-white/30"}`}>
                        <div className="mb-4 flex h-12 items-center justify-center rounded-lg bg-white/[0.04]">
                          <UserRound size={25} className={faceShape === shape ? "text-[#d6b77b]" : "text-white/45"} />
                        </div>
                        <span className="text-sm font-medium">{shape}</span>
                        {faceShape === shape && <Check size={15} className="mt-2 text-[#d6b77b]" />}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-xs leading-5 text-white/40">Manual selection is available if the automatic result is unclear.</p>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#d6b77b]">Curated for you</p>
                    <h3 className="mt-2 text-xl font-semibold">Explore your style</h3>
                    <p className="mt-2 text-sm text-white/50">Choose a haircut and beard style to build your guide.</p>
                  </div>

                  <div className="mt-6 flex gap-2 rounded-xl bg-black/30 p-1">
                    {["Haircuts", "Beards"].map((item) => (
                      <button key={item} onClick={() => setTab(item)} className={`flex-1 rounded-lg px-4 py-3 text-sm transition ${tab === item ? "bg-[#d6b77b] font-semibold text-black" : "text-white/55 hover:text-white"}`}>
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(tab === "Haircuts" ? hairstyles : beards).map((item) => {
                      const active = tab === "Haircuts" ? hair === item.name : beard === item.name;
                      return (
                        <button key={item.name} onClick={() => tab === "Haircuts" ? setHair(item.name) : setBeard(item.name)} className={`rounded-xl border p-4 text-left transition ${active ? "border-[#d6b77b]/70 bg-[#d6b77b]/[0.07]" : "border-white/10 hover:border-white/30"}`}>
                          <div className="mb-4 flex h-20 items-center justify-center rounded-lg bg-gradient-to-br from-[#302a20] to-[#171716]">
                            <Scissors size={27} className={active ? "text-[#d6b77b]" : "text-white/35"} />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">{item.name}</span>
                            {active && <Check size={16} className="shrink-0 text-[#d6b77b]" />}
                          </div>
                          <p className="mt-2 text-xs leading-5 text-white/45">{item.desc}</p>
                          {item.type && <span className="mt-3 inline-block rounded-full bg-white/5 px-2.5 py-1 text-[10px] text-white/55">{item.type}</span>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#d6b77b]/10 p-3 text-[#d6b77b]"><Scissors /></div>
                    <div>
                      <h3 className="text-xl font-semibold">Your barber guide</h3>
                      <p className="mt-2 text-sm leading-6 text-white/50">Review your selections before printing your guide.</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs text-white/40">FACE SHAPE</p>
                      <p className="mt-2 font-medium">{faceShape || "Not selected"}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs text-white/40">HAIRCUT REQUEST</p>
                      <p className="mt-2 font-medium">{hair}</p>
                      <p className="mt-1 text-sm text-white/45">Ask for a neat finish and a shape that works with your hair texture.</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                      <p className="text-xs text-white/40">BEARD REQUEST</p>
                      <p className="mt-2 font-medium">{beard}</p>
                      <p className="mt-1 text-sm text-white/45">Ask your barber to keep the outline balanced and clean.</p>
                    </div>
                  </div>

                  <button onClick={saveGuide} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#d6b77b] px-5 py-3.5 text-sm font-semibold text-black hover:bg-[#e7cc94]">
                    <Download size={17} /> Print / Save as PDF
                  </button>
                  {saved && <p className="mt-3 text-sm text-[#d6b77b]">Print dialog opened. Choose “Save as PDF” to save your guide.</p>}
                </>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                <button onClick={previous} disabled={step === 0} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:text-white disabled:invisible">
                  <ArrowLeft size={16} /> Back
                </button>
                {step < 3 && (
                  <button onClick={next} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-[#e9e4db]">
                    Continue <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>

            <aside className="rounded-2xl border border-white/10 bg-[#191918] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#d6b77b]">Live summary</p>
                  <h3 className="mt-2 text-xl font-semibold">Your lookbook</h3>
                </div>
                <Sparkles className="text-[#d6b77b]" />
              </div>

              <div className="mt-6 flex min-h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#302a20] to-[#111110]">
                {photo ? (
                  <img src={photo} alt="Your lookbook preview" className="max-h-72 w-full object-contain" />
                ) : (
                  <div className="p-8 text-center">
                    <UserRound size={48} strokeWidth={1} className="mx-auto text-[#d6b77b]/70" />
                    <p className="mt-3 text-sm text-white/55">Your photo will appear here</p>
                    <p className="mt-1 text-xs text-white/35">Upload a photo to personalise your workspace</p>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span className="text-sm text-white/45">Face shape</span>
                  <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs">{faceShape || "Not selected"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span className="text-sm text-white/45">Hairstyle</span>
                  <span className="max-w-40 text-right text-sm">{hair}</span>
                </div>
                <div className="flex items-center justify-between gap-3 pb-1">
                  <span className="text-sm text-white/45">Beard style</span>
                  <span className="max-w-40 text-right text-sm">{beard}</span>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#d6b77b]/20 bg-[#d6b77b]/[0.06] p-4">
                <div className="flex gap-3">
                  <ShieldCheck size={19} className="shrink-0 text-[#d6b77b]" />
                  <div>
                    <p className="text-sm font-medium">Your privacy matters</p>
                    <p className="mt-1 text-xs leading-5 text-white/45">This interface previews your photo locally. No upload to a server is implemented here.</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row">
          <span>© {new Date().getFullYear()} StyleMyLook Studio</span>
          <span>Find the cut. Own the look.</span>
        </footer>

      </main>

      <style>{`
        @media print {
          body { background: white !important; }
          header, #style-workspace > div:first-child, #style-workspace > div:nth-child(2),
          #style-workspace > div:last-child aside, #style-workspace > div:last-child > div:first-child > div:last-child {
            display: none !important;
          }
          #style-workspace > div:last-child { display: block !important; }
          #style-workspace > div:last-child > div:first-child {
            color: #111 !important;
            background: white !important;
            border: 0 !important;
          }
          #style-workspace > div:last-child > div:first-child * { color: #111 !important; }
        }
      `}</style>
    </div>
  );
}
