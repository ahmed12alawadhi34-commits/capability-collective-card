import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Layers3, PanelsTopLeft, Blocks, Wrench, Play, Pause, Volume2, VolumeX, RotateCcw, RectangleHorizontal, RectangleVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FILM_DURATION, FILM_SCENES, filmAgencies, filmCompanyGroups } from "@/lib/group-film";

const media = "/media/brand-film/";
function Bi({ ar, en, heading = false }: { ar: string; en: string; heading?: boolean }) {
  return <div className={heading ? "film-bi film-heading" : "film-bi"}><div lang="ar" dir="rtl">{ar}</div><div lang="en" dir="ltr">{en}</div></div>;
}
function GroupLogo() { return <div className="film-group-logo"><img src={`${media}group.webp`} alt="Al-Awadhi Group for Trading and Manufacturing" /></div>; }

export function GroupFilm() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [landscape, setLandscape] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const holder = stage.current;
    const frame = canvas.current;
    if (!holder || !frame) return;
    const resize = () => {
      const width = landscape ? 1920 : 1080;
      frame.style.transform = `scale(${holder.clientWidth / width})`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(holder);
    return () => observer.disconnect();
  }, [landscape]);

  useEffect(() => {
    const root = canvas.current;
    if (!root) return;
    const context = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      timeline.current = tl;
      const scenes = Array.from(root.querySelectorAll<HTMLElement>(".film-scene"));
      gsap.set(scenes, { opacity: 0 });
      gsap.set(scenes[0] ?? [], { opacity: 1 });
      for (const [index, scene] of FILM_SCENES.entries()) {
        const element = scenes[index];
        if (!element) continue;
        tl.addLabel(scene.id, scene.start);
        if (index > 0) {
          tl.fromTo(element, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .65, ease: "power2.out" }, scene.start - .2);
          const previous = scenes[index - 1];
          if (previous) tl.to(previous, { opacity: 0, duration: .35 }, scene.start + .1);
        }
      }
      tl.fromTo(".film-intro .film-group-logo", { scale: .94 }, { scale: 1, duration: 1.7, ease: "power2.out" }, .15);
      tl.fromTo(".film-identity-first", { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .65 }, 5);
      tl.fromTo(".film-identity-second", { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .65 }, 7.7);
      tl.fromTo(".film-sector", { opacity: 0, y: 35 }, { opacity: 1, y: 0, duration: .7, stagger: .75, ease: "power2.out" }, 11);
      tl.fromTo(".film-factory-line", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .65 }, 14.3);
      tl.fromTo(".film-country", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .65, stagger: .35 }, 19);
      tl.fromTo(".film-agency", { opacity: 0, y: 25, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .65, stagger: .13 }, 30);
      tl.fromTo(".film-outro .film-group-logo", { scale: .96 }, { scale: 1, duration: 1.5 }, 41);
      tl.fromTo(".film-website", { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: .6 }, 41.8);
      // Retain the incoming intro beneath the outro fade: no empty loop boundary.
      tl.to(scenes[0] ?? [], { opacity: 1, duration: .8 }, 46.2);
      tl.to(".film-outro", { opacity: 0, duration: .8 }, 46.2);
      tl.fromTo(".film-light-sweep", { xPercent: -110, opacity: .12 }, { xPercent: 110, opacity: .35, duration: FILM_DURATION, ease: "none" }, 0);
      tl.fromTo(".film-reflection", { xPercent: -110 }, { xPercent: 110, duration: FILM_DURATION, ease: "none" }, 0);
      tl.seek(audio.current?.currentTime ?? 0);
    }, root);
    return () => { context.revert(); timeline.current = null; };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const sync = () => {
      const player = audio.current;
      if (!player) return;
      const current = Math.min(player.currentTime, FILM_DURATION);
      timeline.current?.seek(current);
      setTime(current);
    };
    gsap.ticker.add(sync);
    return () => gsap.ticker.remove(sync);
  }, [playing]);

  useEffect(() => {
    const pauseHidden = () => {
      if (document.hidden) { audio.current?.pause(); setPlaying(false); }
    };
    document.addEventListener("visibilitychange", pauseHidden);
    return () => document.removeEventListener("visibilitychange", pauseHidden);
  }, []);

  const togglePlayback = async () => {
    const player = audio.current;
    if (!player) return;
    if (playing) { player.pause(); setPlaying(false); return; }
    try { await player.play(); setStarted(true); setPlaying(true); setAudioError(false); }
    catch { setAudioError(true); }
  };
  const seek = (value: number) => {
    const player = audio.current;
    if (!player) return;
    player.currentTime = Math.min(value, FILM_DURATION - .01);
    timeline.current?.seek(player.currentTime);
    setTime(player.currentTime);
  };

  return <main className="group-film-page" dir="ltr">
    <div className={`film-stage ${landscape ? "is-landscape" : ""}`} ref={stage} aria-label="Al-Awadhi Group brand film">
      <div className={`film-canvas ${landscape ? "is-landscape" : ""}`} ref={canvas}>
        <div className="film-edge-light" aria-hidden />
        <div className="film-light-sweep" aria-hidden />
        <div className="film-vignette" aria-hidden />
        <section className="film-scene film-intro" data-scene="intro"><GroupLogo /></section>
        <section className="film-scene film-identity" data-scene="identity">
          <div className="film-identity-first"><Bi ar="مجموعة عائلية منذ 1955" en="A family group since 1955" heading /></div>
          <div className="film-hairline" />
          <div className="film-identity-second"><Bi ar="في الزجاج منذ 1974" en="In glass since 1974" heading /></div>
        </section>
        <section className="film-scene film-sectors" data-scene="sectors">
          <div className="film-sector-grid">
            {[{ ar: "زجاج", en: "Glass", Icon: Layers3 }, { ar: "ألمنيوم", en: "Aluminium", Icon: PanelsTopLeft }, { ar: "مواد بناء", en: "Building Materials", Icon: Blocks }, { ar: "إكسسوارات", en: "Hardware", Icon: Wrench }].map(({ ar, en, Icon }) => <div className="film-glass film-sector" key={en}><div className="film-reflection" aria-hidden /><Icon strokeWidth={1} aria-hidden /><Bi ar={ar} en={en} /></div>)}
          </div>
          <div className="film-factory-line"><Bi ar="ولدينا مصنعنا الخاص للزجاج" en="And our own glass factory" /></div>
        </section>
        <section className="film-scene film-companies" data-scene="companies">
          <Bi ar="شركاتنا" en="Our companies" heading />
          <div className="film-countries">{filmCompanyGroups.map(group => <div className="film-country" key={group.en}>
            <div className="film-country-label"><span aria-hidden>{group.flag}</span><Bi ar={group.ar} en={group.en} /></div>
            <div className="film-company-list">{group.companies.map(company => <div className="film-glass film-company" key={company.year}>
              <div className="film-reflection" aria-hidden /><div className="film-logo-tile"><img src={`${media}${company.logo}`} alt={`${company.en} logo`} /></div>
              <div className="film-company-copy"><Bi ar={company.ar} en={company.en} /><span className="film-year">{company.year}</span></div>
            </div>)}</div>
          </div>)}</div>
        </section>
        <section className="film-scene film-agencies" data-scene="agencies">
          <Bi ar="وكالاتنا العالمية" en="Our global agencies" heading />
          <div className="film-agency-wall">{filmAgencies.map(agency => <div className={`film-glass film-agency ${agency.logo ? "has-logo" : ""}`} key={agency.name}>
            <div className="film-reflection" aria-hidden />{agency.logo ? <img src={`${media}${agency.logo}`} alt={agency.name} /> : <span>{agency.name}</span>}
          </div>)}</div>
        </section>
        <section className="film-scene film-outro" data-scene="outro"><GroupLogo /><a className="film-website" href="https://www.alawadhigroup.net/">www.alawadhigroup.net</a></section>
      </div>
      {!started && <div className="film-start"><Button className="film-start-button" variant="ghost" onClick={togglePlayback}><Play aria-hidden /><span>Tap to play with sound</span></Button></div>}
      {audioError && <div className="film-audio-error" role="alert">Sound could not start. Tap play to retry.</div>}
      <div className="film-controls">
        <Button variant="ghost" size="icon" aria-label={playing ? "Pause film" : "Play film"} title={playing ? "Pause" : "Play"} onClick={togglePlayback}>{playing ? <Pause /> : <Play />}</Button>
        <Button variant="ghost" size="icon" aria-label="Replay film" title="Replay" onClick={() => seek(0)}><RotateCcw /></Button>
        <input type="range" aria-label="Film progress" min={0} max={FILM_DURATION} step={.1} value={time} onChange={event => seek(Number(event.target.value))} />
        <Button variant="ghost" size="icon" aria-label={muted ? "Unmute film" : "Mute film"} title={muted ? "Unmute" : "Mute"} onClick={() => setMuted(value => !value)}>{muted ? <VolumeX /> : <Volume2 />}</Button>
        <Button variant="ghost" size="icon" aria-label={landscape ? "Switch to 9:16" : "Switch to 16:9"} title={landscape ? "9:16" : "16:9"} onClick={() => setLandscape(value => !value)}>{landscape ? <RectangleVertical /> : <RectangleHorizontal />}</Button>
      </div>
    </div>
    <audio ref={audio} src={`${media}score.mp3`} preload="auto" muted={muted} loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setAudioError(true)} />
  </main>;
}