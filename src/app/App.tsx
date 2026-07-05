import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Copy, X } from "lucide-react";
import { Toaster, toast } from "sonner";
import heroVideo from "@/imports/IMG_1732.mp4";
import slideOne from "@/imports/1.png";
import slideTwo from "@/imports/2.png";

const NAV_ITEMS = [
  { id: "hero",  label: "Home",  index: "00" },
  { id: "about", label: "About", index: "01" },
  { id: "shows", label: "Shows", index: "02" },
];

/* ─────────────────────────────────────────────────────── hooks */

function useScrollReveal(threshold = 0.12) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function useActiveSection() {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const handler = () => {
      const sections = NAV_ITEMS.map(({ id }) => document.getElementById(id));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = sections[i];
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          setActive(NAV_ITEMS[i].id);
          return;
        }
      }
      setActive("hero");
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);
  return active;
}

/* ─────────────────────────────────────────────────────── preloader */

function Preloader({ onDone }: { onDone: () => void }) {
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 2600;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setProgress(Math.pow(p, 0.55)); // ease-out: slow near end
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setFading(true);
        setTimeout(onDone, 550);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.55, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
      style={{ pointerEvents: fading ? "none" : "all" }}
    >
      {/* Name */}
      <div className="overflow-hidden mb-10">
        <motion.p
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="text-foreground/75 uppercase font-black text-xs tracking-[0.55em]"
          style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
        >
          Angel Grinder
        </motion.p>
      </div>

      {/* Progress bar */}
      <div
        className="relative overflow-hidden"
        style={{ width: "min(260px, 48vw)", height: 1, background: "rgba(240,238,234,0.08)" }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "var(--foreground)",
            transformOrigin: "left center",
            transform: `scaleX(${progress})`,
          }}
        />
      </div>

      {/* Counter */}
      <p
        className="mt-4 text-foreground/20"
        style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif", fontSize: "0.58rem", letterSpacing: "0.3em" }}
      >
        {String(Math.round(progress * 100)).padStart(3, "0")}
      </p>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────── app root */

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [navOpen, setNavOpen]             = useState(false);
  const activeSection                     = useActiveSection();

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setNavOpen(false);
  }, []);

  return (
    <div
      className="bg-background text-foreground overflow-x-hidden"
      style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
    >
      <Preloader onDone={() => setPreloaderDone(true)} />

      {/* ── Menu trigger ── */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: preloaderDone ? 1 : 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        onClick={() => setNavOpen(true)}
        aria-label="Open navigation"
        className="fixed top-7 right-8 z-50 group flex items-center gap-3 cursor-pointer"
      >
        <span className="text-[10px] tracking-[0.35em] text-foreground/40 uppercase group-hover:text-foreground/80 transition-colors duration-300">
          Menu
        </span>
        <div className="flex flex-col gap-[5px]">
          <span className="block w-5 h-px bg-foreground/40 group-hover:bg-foreground/80 transition-all duration-300" />
          <span className="block w-3 h-px bg-foreground/40 group-hover:bg-foreground/80 transition-all duration-300 group-hover:w-5" />
        </div>
      </motion.button>

      {/* ── Section dots (left) ── */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-3">
        {NAV_ITEMS.map(({ id }) => (
          <button
            key={id}
            onClick={() => scrollTo(id)}
            aria-label={`Go to ${id}`}
            style={{
              display: "block",
              width: 1,
              height: activeSection === id ? 32 : 12,
              background: activeSection === id
                ? "rgba(240,238,234,0.7)"
                : "rgba(240,238,234,0.15)",
              border: "none",
              padding: 0,
              cursor: "pointer",
              transition: "height 0.5s ease, background 0.5s ease",
            }}
          />
        ))}
      </div>

      {/* ── Slide-in nav panel ── */}
      <AnimatePresence>
        {navOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => setNavOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
              style={{
                position: "fixed", right: 0, top: 0,
                height: "100%", width: "min(380px, 90vw)",
                background: "#050505",
                borderLeft: "1px solid rgba(240,238,234,0.06)",
                zIndex: 60, display: "flex", flexDirection: "column",
              }}
            >
              <div
                className="flex items-center justify-between px-10 py-8"
                style={{ borderBottom: "1px solid rgba(240,238,234,0.05)" }}
              >
                <span
                  className="text-[9px] tracking-[0.5em] text-foreground/25 uppercase"
                  style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Angel Grinder
                </span>
                <button
                  onClick={() => setNavOpen(false)}
                  aria-label="Close navigation"
                  className="text-foreground/25 hover:text-foreground/70 transition-colors duration-200"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 flex flex-col justify-center px-10 gap-1">
                {NAV_ITEMS.map(({ id, label, index }, i) => (
                  <motion.button
                    key={id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                    onClick={() => scrollTo(id)}
                    className="group flex items-baseline gap-5 py-4 text-left"
                    style={{ borderBottom: "1px solid rgba(240,238,234,0.05)" }}
                  >
                    <span
                      className="text-[9px] text-foreground/20 group-hover:text-accent transition-colors duration-300"
                      style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {index}
                    </span>
                    <span
                      className="text-3xl font-black uppercase tracking-tighter text-foreground/40 group-hover:text-foreground transition-colors duration-300 leading-none"
                      style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {label}
                    </span>
                  </motion.button>
                ))}
              </div>

              <div
                className="px-10 py-8"
                style={{ borderTop: "1px solid rgba(240,238,234,0.05)" }}
              >
                <p
                  className="text-[9px] tracking-[0.35em] text-foreground/15 uppercase"
                  style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Experimental Audiovisual © 2025
                </p>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      <Toaster position="bottom-center" expand={false} richColors />
      <HeroSection preloaderDone={preloaderDone} />
      <AboutSection />
      <ShowsSection />
    </div>
  );
}

/* ─────────────────────────────────────────────────────── hero */

function HeroSection({ preloaderDone }: { preloaderDone: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!preloaderDone) return;
    const t = setTimeout(() => videoRef.current?.play().catch(() => {}), 150);
    return () => clearTimeout(t);
  }, [preloaderDone]);

  const handleEnded = useCallback(() => {
    setEnded(true);
  }, []);

  const handleReplay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setEnded(false);
    v.currentTime = 0;
    v.play().catch(() => {});
  }, []);

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: preloaderDone ? 1 : 0 }}
        transition={{ duration: 0.7 }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer"
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
          onClick={() => ended && handleReplay()}
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
      </motion.div>

      <GrainOverlay />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 45%, transparent 100%)",
          opacity: ended ? 1 : 0,
          transition: "opacity 1.4s ease",
        }}
      />

      <div className="absolute bottom-10 right-8 pointer-events-none">
        <ScrollCue />
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── about */

function AboutSection() {
  const { ref, visible } = useScrollReveal();

  return (
    <section
      id="about"
      ref={ref as React.Ref<HTMLElement>}
      className="relative min-h-screen w-full bg-[#f4efe7]"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 24 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full"
      >
        <img
          src={slideOne}
          alt="Angel Grinder manifesto slide"
          className="w-full h-auto block"
          style={{ minHeight: "100vh" }}
        />
      </motion.div>
    </section>
  );
}

function ShowsSection() {
  const { ref, visible } = useScrollReveal();
  const [copied, setCopied] = useState(false);
  const email = "angelgrinder@gmail.com";

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success("Copied to clipboard", { description: email });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy email");
    }
  }, [email]);

  return (
    <section
      id="shows"
      ref={ref as React.Ref<HTMLElement>}
      className="w-full bg-[#eef4e8]"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 24 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full"
      >
        <img
          src={slideTwo}
          alt="Angel Grinder shows and rider slide"
          className="w-full h-auto block"
        />
      </motion.div>

      <div className="border-t border-black/10 bg-black py-8">
        <div className="mx-auto flex max-w-6xl justify-center px-4">
          <button
            onClick={copyEmail}
            className="inline-flex items-center gap-3 rounded-full border border-emerald-500 bg-black px-6 py-4 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-950"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span className="text-emerald-300">{email}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function GrainOverlay() {
  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position:"absolute", inset:"-50%", width:"200%", height:"200%",
          backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat:"repeat", backgroundSize:"128px 128px",
          opacity:0.03,
          animation:"grainShift 0.8s steps(1) infinite",
          pointerEvents:"none", zIndex:5,
        }}
      />
      <style>{`
        @keyframes grainShift {
          0%,100% { transform:translate(0,0); }
          10%     { transform:translate(-2%,-3%); }
          30%     { transform:translate(3%,2%); }
          50%     { transform:translate(-1%,3%); }
          70%     { transform:translate(2%,-2%); }
          90%     { transform:translate(-3%,1%); }
        }
        ::-webkit-scrollbar { width:0; }
      `}</style>
    </>
  );
}

function ScrollCue() {
  return (
    <>
      <div style={{ width:1, height:48, background:"linear-gradient(to bottom, transparent, rgba(240,238,234,0.7))", animation:"scrollCueDrop 2s ease-in-out infinite" }} />
      <style>{`
        @keyframes scrollCueDrop {
          0%   { opacity:0; transform:translateY(-12px); }
          40%  { opacity:1; }
          100% { opacity:0; transform:translateY(8px); }
        }
      `}</style>
    </>
  );
}

declare module "react" {
  interface RefObject<T> { readonly current: T | null; }
}
