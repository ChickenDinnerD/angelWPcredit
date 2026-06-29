import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, RotateCcw } from "lucide-react";
import heroVideo from "@/imports/IMG_1732.mp4";

const NAV_ITEMS = [
  { id: "hero",        label: "Home",        index: "00" },
  { id: "about",       label: "About",       index: "01" },
  { id: "works",       label: "Works",       index: "02" },
  { id: "performance", label: "Performance", index: "03" },
  { id: "contact",     label: "Contact",     index: "04" },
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
          style={{ fontFamily: "'Unbounded', sans-serif" }}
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
        style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.58rem", letterSpacing: "0.3em" }}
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
      style={{ fontFamily: "'DM Mono', monospace" }}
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
                  style={{ fontFamily: "'DM Mono', monospace" }}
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
                      style={{ fontFamily: "'DM Mono', monospace" }}
                    >
                      {index}
                    </span>
                    <span
                      className="text-3xl font-black uppercase tracking-tighter text-foreground/40 group-hover:text-foreground transition-colors duration-300 leading-none"
                      style={{ fontFamily: "'Unbounded', sans-serif" }}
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
                  style={{ fontFamily: "'DM Mono', monospace" }}
                >
                  Experimental Audiovisual © 2025
                </p>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      <HeroSection preloaderDone={preloaderDone} />
      <AboutSection />
      <WorksSection />
      <PerformanceSection />
      <ContactSection />
    </div>
  );
}

/* ─────────────────────────────────────────────────────── hero */

function HeroSection({ preloaderDone }: { preloaderDone: boolean }) {
  const videoRef   = useRef<HTMLVideoElement>(null);
  const [ended,    setEnded]   = useState(false);
  const [hovered,  setHovered] = useState(false);
  const [subtitleVisible, setSubtitleVisible] = useState(false);

  // Start playback once preloader fades out
  useEffect(() => {
    if (!preloaderDone) return;
    const t = setTimeout(() => videoRef.current?.play().catch(() => {}), 150);
    return () => clearTimeout(t);
  }, [preloaderDone]);

  const handleEnded = useCallback(() => {
    setEnded(true);
    setTimeout(() => setSubtitleVisible(true), 400);
  }, []);

  const handleReplay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setEnded(false);
    setSubtitleVisible(false);
    v.currentTime = 0;
    v.play().catch(() => {});
  }, []);

  return (
    <section
      id="hero"
      className="relative h-screen w-full overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Video — fades in after preloader */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: preloaderDone ? 1 : 0 }}
        transition={{ duration: 0.7 }}
      >
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
      </motion.div>

      {/* Grain */}
      <GrainOverlay />

      {/* Vignette — slides in subtly after video ends */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 45%, transparent 100%)",
          opacity: ended ? 1 : 0,
          transition: "opacity 1.4s ease",
        }}
      />

      {/* Subtitle — only this, no big title */}
      <div
        className="absolute bottom-12 left-8 md:left-16 pointer-events-none"
        style={{
          opacity: subtitleVisible ? 1 : 0,
          transform: subtitleVisible ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 1s ease, transform 1s ease",
        }}
      >
        <p
          className="text-foreground/45 uppercase"
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "0.62rem",
            letterSpacing: "0.45em",
          }}
        >
          Audiovisual Performance — Est. 2024
        </p>
      </div>

      {/* Replay button — hover after video ends */}
      <AnimatePresence>
        {ended && hovered && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleReplay}
            aria-label="Replay video"
            className="absolute inset-0 w-full h-full flex items-center justify-center cursor-pointer"
            style={{ background: "transparent", border: "none" }}
          >
            <div className="flex flex-col items-center gap-3 pointer-events-none">
              <div
                className="flex items-center justify-center rounded-full"
                style={{
                  width: 60,
                  height: 60,
                  border: "1px solid rgba(240,238,234,0.25)",
                  background: "rgba(0,0,0,0.35)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <RotateCcw size={20} strokeWidth={1.5} className="text-foreground/65" />
              </div>
              <p
                className="text-foreground/35 uppercase"
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "0.55rem",
                  letterSpacing: "0.45em",
                }}
              >
                Replay
              </p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll cue */}
      <div
        className="absolute bottom-10 right-8 pointer-events-none"
        style={{ opacity: subtitleVisible ? 0.25 : 0, transition: "opacity 1s ease 0.6s" }}
      >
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
      className="min-h-screen flex items-center py-32 md:py-40 px-8 md:px-20 lg:px-32"
      style={{ borderTop: "1px solid rgba(240,238,234,0.05)" }}
    >
      <div
        className="max-w-6xl w-full"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(40px)",
          transition: "opacity 1s ease, transform 1s ease",
        }}
      >
        <SectionLabel index="01" label="About" />
        <div className="mt-16 grid md:grid-cols-[160px_1fr] gap-12 md:gap-20">
          <div className="flex flex-col gap-6 pt-2">
            {[["Origin","2024"],["Form","Experimental"],["Medium","Live A/V"]].map(([k,v]) => (
              <div key={k}>
                <p className="text-foreground/20 uppercase" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.4em" }}>{k}</p>
                <p className="text-foreground/50 mt-1" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.75rem" }}>{v}</p>
              </div>
            ))}
          </div>
          <div>
            <p
              className="text-foreground/85 leading-tight"
              style={{ fontFamily:"'Unbounded',sans-serif", fontSize:"clamp(1.4rem,2.6vw,2.4rem)", fontWeight:900, letterSpacing:"-0.025em", textTransform:"uppercase", lineHeight:1.15 }}
            >
              Angel Grinder is an experimental audiovisual performance project exploring
              the relationships between{" "}
              <span style={{ color:"var(--accent)" }}>sound</span>,{" "}
              <span className="italic" style={{ fontWeight:400, fontFamily:"'DM Mono',monospace", fontSize:"0.75em" }}>fiction</span>,
              {" "}body, memory and spatial perception.
            </p>
            <div className="mt-10 w-16" style={{ height:1, background:"rgba(240,238,234,0.12)" }} />
            <p
              className="mt-8 text-foreground/35 leading-relaxed max-w-xl"
              style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.8rem", lineHeight:1.9 }}
            >
              The project operates at the intersection of live performance, recorded
              sound, and spatial installation — questioning how bodies orient themselves
              within constructed sonic architectures. Each work destabilizes the
              boundary between observer and participant.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── works */

const WORKS = [
  { year:"2024", title:"MEMBRANE I",      type:"Live Performance",  duration:"48′" },
  { year:"2024", title:"EROSION STUDIES", type:"Sound Installation",duration:"∞"   },
  { year:"2025", title:"CAVITY",          type:"Audiovisual",       duration:"33′" },
  { year:"2025", title:"PHANTOM ROOM",    type:"Live + Video",      duration:"60′" },
  { year:"2025", title:"DEAD SIGNAL",     type:"Electroacoustic",   duration:"22′" },
];

function WorksSection() {
  const { ref, visible } = useScrollReveal();
  return (
    <section
      id="works"
      ref={ref as React.Ref<HTMLElement>}
      className="py-32 md:py-40 px-8 md:px-20 lg:px-32"
      style={{ borderTop:"1px solid rgba(240,238,234,0.05)" }}
    >
      <div style={{ opacity:visible?1:0, transform:visible?"translateY(0)":"translateY(40px)", transition:"opacity 1s ease, transform 1s ease" }}>
        <SectionLabel index="02" label="Works" />
        <div className="mt-16">
          {WORKS.map((w, i) => <WorkRow key={w.title} work={w} index={i} visible={visible} />)}
        </div>
      </div>
    </section>
  );
}

function WorkRow({ work, index, visible }: { work: typeof WORKS[number]; index: number; visible: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderBottom:"1px solid rgba(240,238,234,0.06)",
        opacity: visible?1:0,
        transform: visible?"translateX(0)":"translateX(-20px)",
        transition:`opacity 0.7s ease ${0.1+index*0.07}s, transform 0.7s ease ${0.1+index*0.07}s`,
      }}
    >
      <div
        className="grid py-7 items-center gap-6"
        style={{
          gridTemplateColumns:"64px 1fr auto auto",
          borderLeft: hovered?"1px solid var(--accent)":"1px solid transparent",
          paddingLeft: hovered?20:0,
          transition:"border-color 0.3s ease, padding-left 0.35s ease",
        }}
      >
        <span className="text-foreground/20" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.65rem" }}>{work.year}</span>
        <div>
          <h3 className="uppercase leading-none" style={{ fontFamily:"'Unbounded',sans-serif", fontWeight:900, fontSize:"clamp(1rem,2vw,1.6rem)", letterSpacing:"-0.02em", color:hovered?"var(--foreground)":"rgba(240,238,234,0.6)", transition:"color 0.3s ease" }}>{work.title}</h3>
          <p className="text-foreground/20 uppercase mt-1" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.35em" }}>{work.type}</p>
        </div>
        <span className="text-foreground/20" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.65rem" }}>{work.duration}</span>
        <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--accent)", opacity:hovered?1:0, transition:"opacity 0.3s ease" }} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────── performance */

const STATS = [
  { label:"Performances",     value:"23"   },
  { label:"Countries",        value:"07"   },
  { label:"Collaborators",    value:"11"   },
  { label:"Hours of archive", value:"140+" },
];

function PerformanceSection() {
  const { ref, visible } = useScrollReveal();
  return (
    <section
      id="performance"
      ref={ref as React.Ref<HTMLElement>}
      className="min-h-screen flex items-center py-32 md:py-40 px-8 md:px-20 lg:px-32"
      style={{ borderTop:"1px solid rgba(240,238,234,0.05)" }}
    >
      <div className="w-full" style={{ opacity:visible?1:0, transform:visible?"translateY(0)":"translateY(40px)", transition:"opacity 1s ease, transform 1s ease" }}>
        <SectionLabel index="03" label="Performance" />
        <div className="mt-16 grid md:grid-cols-2 gap-16 md:gap-24 items-end">
          <div>
            <h2 className="uppercase text-foreground/80 leading-none" style={{ fontFamily:"'Unbounded',sans-serif", fontWeight:900, fontSize:"clamp(3rem,8vw,7rem)", letterSpacing:"-0.04em", lineHeight:0.9 }}>
              Live<br /><span style={{ color:"var(--accent)" }}>Action</span>
            </h2>
            <p className="mt-8 text-foreground/30 leading-relaxed" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.8rem", lineHeight:1.9, maxWidth:400 }}>
              Each performance is a singular event. No two shows are identical. The sonic architecture is built in real time from modular synthesis, granular processing, and the resonant properties of the space itself.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-0" style={{ borderTop:"1px solid rgba(240,238,234,0.07)" }}>
            {STATS.map((stat, i) => (
              <div key={stat.label} className="py-8 pr-6" style={{ borderBottom:i<2?"1px solid rgba(240,238,234,0.07)":"none", borderRight:i%2===0?"1px solid rgba(240,238,234,0.07)":"none", paddingLeft:i%2===1?24:0, opacity:visible?1:0, transition:`opacity 0.6s ease ${0.3+i*0.1}s` }}>
                <p className="text-foreground/70" style={{ fontFamily:"'Unbounded',sans-serif", fontWeight:900, fontSize:"clamp(1.8rem,3vw,2.8rem)", letterSpacing:"-0.04em", lineHeight:1 }}>{stat.value}</p>
                <p className="text-foreground/20 uppercase mt-2" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.35em" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── contact */

const CONTACTS = [
  { label:"General",  value:"contact@angelgrinder.net" },
  { label:"Bookings", value:"booking@angelgrinder.net" },
  { label:"Press",    value:"press@angelgrinder.net"   },
];

function ContactSection() {
  const { ref, visible } = useScrollReveal();
  return (
    <section
      id="contact"
      ref={ref as React.Ref<HTMLElement>}
      className="py-32 md:py-40 px-8 md:px-20 lg:px-32"
      style={{ borderTop:"1px solid rgba(240,238,234,0.05)" }}
    >
      <div style={{ opacity:visible?1:0, transform:visible?"translateY(0)":"translateY(40px)", transition:"opacity 1s ease, transform 1s ease" }}>
        <SectionLabel index="04" label="Contact" />
        <div className="mt-16 grid md:grid-cols-2 gap-16 md:gap-24 items-end">
          <h2 className="text-foreground/80 uppercase leading-none" style={{ fontFamily:"'Unbounded',sans-serif", fontWeight:900, fontSize:"clamp(2.8rem,6vw,5.5rem)", letterSpacing:"-0.04em", lineHeight:0.95 }}>
            Get in<br />Touch
          </h2>
          <div>
            {CONTACTS.map(item => (
              <div key={item.label} className="flex justify-between items-center py-5" style={{ borderBottom:"1px solid rgba(240,238,234,0.06)" }}>
                <span className="text-foreground/20 uppercase" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.4em" }}>{item.label}</span>
                <a href={`mailto:${item.value}`} className="text-foreground/45 hover:text-foreground transition-colors duration-300" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.78rem" }}>{item.value}</a>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-24 pt-8 flex flex-col md:flex-row justify-between gap-4" style={{ borderTop:"1px solid rgba(240,238,234,0.05)" }}>
          <p className="text-foreground/15 uppercase" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.4em" }}>Angel Grinder © 2025</p>
          <p className="text-foreground/15 uppercase" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.4em" }}>Experimental Audiovisual Performance</p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────── shared */

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-5">
      <span className="text-accent" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.3em" }}>{index}</span>
      <div style={{ flex:1, height:1, maxWidth:40, background:"rgba(240,238,234,0.1)" }} />
      <span className="text-foreground/25 uppercase" style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.4em" }}>{label}</span>
    </div>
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
