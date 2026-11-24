import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { gsap } from "@/lib/motion";
import { products, steps } from "@/lib/content";
import { getProductCatalog } from "@/lib/product-catalog";
import { quoteUrl } from "@/lib/whatsapp";
import { useLang } from "@/lib/i18n";
import { FACTORY_EXPLAINER_AUDIO, FACTORY_EXPLAINER_CAPTIONS, factoryAudioFilePresent, factoryCueAt, parseFactoryExplainerVtt, type FactoryExplainerCue, type FactoryExplainerScene } from "@/lib/factory-explainer";
import { SectionHeading } from "@/components/SectionHeading";
import logoWhite from "@/assets/logo-white.png";

const AUDIO_SRC = FACTORY_EXPLAINER_AUDIO;
const CAPTIONS_SRC = FACTORY_EXPLAINER_CAPTIONS;
const sceneOrder: FactoryExplainerScene[] = ["intro", "production", "products", "values", "cta"];
const explainerProducts = products.slice(0, 6);
const values = ["رقابة صارمة على الجودة", "توريد سريع", "دعم فني متخصص"];

function timeLabel(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const seconds = Math.max(0, Math.floor(value));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function FactoryExplainer() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [cues, setCues] = useState<FactoryExplainerCue[]>([]);
  const [caption, setCaption] = useState("");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioState, setAudioState] = useState<"loading" | "ready" | "error">("loading");
  const [audioExists, setAudioExists] = useState(false);
  const canRender = audioExists && cues.length > 0 && audioState !== "error";

  useEffect(() => {
    const controller = new AbortController();
    fetch(AUDIO_SRC, { method: "HEAD", signal: controller.signal })
      .then((response) => {
        setAudioExists(factoryAudioFilePresent(response.status, response.headers.get("content-type")));
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) setAudioExists(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(CAPTIONS_SRC, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Captions unavailable");
        return response.text();
      })
      .then((source) => setCues(parseFactoryExplainerVtt(source)))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setCues([]);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onReady = () => {
      setAudioState("ready");
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onTime = () => setCurrentTime(audio.currentTime);
    const onVolume = () => setMuted(audio.muted);
    const onError = () => { setAudioState("error"); setPlaying(false); };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onPause);
    audio.addEventListener("loadedmetadata", onReady);
    audio.addEventListener("canplay", onReady);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("seeked", onTime);
    audio.addEventListener("volumechange", onVolume);
    audio.addEventListener("error", onError);
    if (audio.readyState >= 1) onReady();
    if (audio.error) onError();
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onPause);
      audio.removeEventListener("loadedmetadata", onReady);
      audio.removeEventListener("canplay", onReady);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("seeked", onTime);
      audio.removeEventListener("volumechange", onVolume);
      audio.removeEventListener("error", onError);
    };
  }, [canRender]);

  useEffect(() => {
    const section = root.current;
    const audio = audioRef.current;
    if (!canRender || !section || !audio || !cues.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = duration || cues.at(-1)?.end || 0;
    let frame = 0;
    const context = gsap.context(() => {
      const scenes = sceneOrder.map((name) => section.querySelector<HTMLElement>(`[data-explainer-scene="${name}"]`));
      gsap.set(scenes, { autoAlpha: 0 });
      gsap.set("[data-explainer-item]", { opacity: 0 });
      if (counterRef.current) counterRef.current.textContent = "0";

      const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      timelineRef.current = timeline;
      timeline.to({}, { duration: total }, 0);
      const poster = section.querySelector("[data-explainer-poster]");
      if (poster && !reduced) timeline.fromTo(poster, { scale: 1.02 }, { scale: 1.09, duration: total, ease: "none" }, 0);

      sceneOrder.forEach((sceneName, sceneIndex) => {
        const scene = scenes[sceneIndex];
        const sceneCues = cues.filter((cue) => cue.scene === sceneName);
        const first = sceneCues[0];
        if (!scene || !first) return;
        const enterDuration = reduced ? 0.01 : 0.55;
        timeline.fromTo(scene, { autoAlpha: 0, scale: reduced ? 1 : 0.985 }, { autoAlpha: 1, scale: 1, duration: enterDuration }, first.start);
        const nextScene = sceneOrder.slice(sceneIndex + 1).map((name) => cues.find((cue) => cue.scene === name)).find(Boolean);
        if (nextScene) timeline.to(scene, { autoAlpha: 0, duration: reduced ? 0.01 : 0.35 }, nextScene.start);

        if (sceneName === "intro") {
          const count = { value: 0 };
          const countEnd = sceneCues.at(-1)?.end ?? first.end;
          timeline.to(count, {
            value: 50,
            duration: reduced ? 0.01 : Math.max(0.5, countEnd - first.start - 0.4),
            ease: "power2.out",
            onUpdate: () => { if (counterRef.current) counterRef.current.textContent = String(Math.round(count.value)); },
          }, first.start);
          return;
        }

        sceneCues.forEach((cue) => {
          const item = scene.querySelector<HTMLElement>(`[data-explainer-item="${cue.item}"]`);
          if (!item) return;
          const horizontal = sceneName === "products";
          timeline.fromTo(item,
            { opacity: 0, x: reduced ? 0 : horizontal ? (cue.item % 2 ? 26 : -26) : 0, y: reduced ? 0 : horizontal ? 0 : 22 },
            { opacity: 1, x: 0, y: 0, duration: reduced ? 0.01 : 0.5 },
            cue.start,
          );
        });
      });
    }, section);

    const sync = () => {
      const time = audio.currentTime;
      timelineRef.current?.time(Math.min(time, total), false);
      const active = factoryCueAt(cues, time);
      const nextCaption = active?.text ?? "";
      setCaption((previous) => previous === nextCaption ? previous : nextCaption);
    };
    const onTime = () => { sync(); setCurrentTime(audio.currentTime); };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("seeked", onTime);
    const tick = () => {
      if (!audio.paused) sync();
      frame = requestAnimationFrame(tick);
    };
    sync();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("seeked", onTime);
      timelineRef.current = null;
      context.revert();
    };
  }, [canRender, cues, duration]);

  useEffect(() => {
    const section = root.current;
    const audio = audioRef.current;
    if (!canRender || !section || !audio) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting && !audio.paused) audio.pause();
    }, { threshold: 0.12 });
    observer.observe(section);
    const onVisibility = () => { if (document.hidden) audio.pause(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, [canRender]);

  const togglePlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || audioState !== "ready" || !cues.length) return;
    if (!audio.paused) { audio.pause(); return; }
    if (audio.ended) audio.currentTime = 0;
    try { await audio.play(); } catch { setPlaying(false); }
  }, [audioState, cues.length]);

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = value;
    timelineRef.current?.time(value, false);
    setCurrentTime(value);
    setCaption(factoryCueAt(cues, value)?.text ?? "");
  };

  if (!canRender) return null;
  const unavailable = audioState !== "ready";
  return (
    <section ref={root} className="factory-explainer-section">
      <div className="factory-explainer-heading">
        <SectionHeading
          eyebrow={t({ ar: "داخل العواضي", en: "INSIDE AL-AWADHI" })}
          title={t({ ar: "تعرّف على مصنعنا", en: "Meet our factory" })}
          description={t({ ar: "شاهد رحلة الزجاج واستمع إلى قصة المصنع في أقل من دقيقة.", en: "Watch the glass journey and listen to our factory story in under a minute." })}
          index="01 / FACTORY FILM"
        />
      </div>
      <div className="factory-explainer-stage" data-playing={playing} dir="rtl">
        <img data-explainer-poster className="factory-explainer-poster" src="/media/posters/factory-hero-poster-v4.jpg" alt="" aria-hidden />
        <div className="factory-explainer-shade" aria-hidden />

        <div className="factory-explainer-scenes">
          <div className="factory-explainer-scene factory-intro-scene" data-explainer-scene="intro">
            <img src={logoWhite} alt="العواضي لصناعة الزجاج" className="factory-intro-logo" />
            <div className="factory-intro-count" dir="rtl"><strong>+</strong><span ref={counterRef}>0</span></div>
            <p>عاماً في الزجاج</p>
          </div>

          <div className="factory-explainer-scene" data-explainer-scene="production">
            <div className="factory-scene-kicker">من اللوح إلى مشروعك</div>
            <ol className="factory-production-grid">
              {steps.map((step, index) => (
                <li key={step.ar} data-explainer-item={index}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{step.ar}</strong>
                </li>
              ))}
            </ol>
          </div>

          <div className="factory-explainer-scene" data-explainer-scene="products">
            <div className="factory-scene-kicker">زجاج لكل تفصيل في مشروعك</div>
            <div className="factory-products-grid">
              {explainerProducts.map((product, index) => (
                <figure key={product.icon} data-explainer-item={index}>
                  <img src={getProductCatalog(product.icon).image} alt={product.name.ar} width="1600" height="900" loading="lazy" />
                  <figcaption>{product.name.ar}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="factory-explainer-scene" data-explainer-scene="values">
            <div className="factory-scene-kicker">وعدنا في كل طلب</div>
            <div className="factory-values-grid">
              {values.map((value, index) => <div key={value} data-explainer-item={index}><span>0{index + 1}</span><strong>{value}</strong></div>)}
            </div>
          </div>

          <div className="factory-explainer-scene factory-cta-scene" data-explainer-scene="cta">
            <img src={logoWhite} alt="" aria-hidden className="factory-cta-logo" />
            <p>زجاجٌ بمعايير عالمية، صُنع في صنعاء لمشاريع اليمن.</p>
            <a href={quoteUrl("ar")} target="_blank" rel="noopener noreferrer" className="factory-explainer-cta">
              <MessageCircle size={20} aria-hidden /> اطلب عرض سعرك
            </a>
          </div>
        </div>

        <div className="factory-caption-shade" aria-hidden />
        <p className="factory-explainer-caption" dir="rtl" lang="ar" aria-live="off">{caption}</p>

        {!playing && (currentTime === 0 || (duration > 0 && currentTime >= duration)) && (
          <button type="button" className="factory-big-play" onClick={togglePlayback} disabled={unavailable} aria-label={currentTime >= duration && duration > 0 ? t({ ar: "إعادة تشغيل الشرح", en: "Replay factory film" }) : t({ ar: "تشغيل الشرح الصوتي", en: "Play narrated factory film" })}>
            {currentTime >= duration && duration > 0 ? <RotateCcw size={30} aria-hidden /> : <Play size={32} fill="currentColor" aria-hidden />}
          </button>
        )}

        <div className="factory-audio-controls" dir="ltr">
          <audio ref={audioRef} src={AUDIO_SRC} preload="metadata" />
          <button type="button" onClick={togglePlayback} disabled={unavailable} aria-label={playing ? t({ ar: "إيقاف مؤقت", en: "Pause" }) : t({ ar: "تشغيل", en: "Play" })}>
            {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
          </button>
          <span className="factory-time">{timeLabel(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.01"
            value={Math.min(currentTime, duration || 0)}
            disabled={!duration}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label={t({ ar: "تقدم الشرح الصوتي", en: "Narration progress" })}
            style={{ "--factory-progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as React.CSSProperties}
          />
          <span className="factory-time">{timeLabel(duration)}</span>
          <button type="button" onClick={() => { if (audioRef.current) audioRef.current.muted = !audioRef.current.muted; }} aria-label={muted ? t({ ar: "تشغيل الصوت", en: "Unmute" }) : t({ ar: "كتم الصوت", en: "Mute" })} aria-pressed={muted}>
            {muted ? <VolumeX size={19} aria-hidden /> : <Volume2 size={19} aria-hidden />}
          </button>
        </div>
      </div>
    </section>
  );
}
