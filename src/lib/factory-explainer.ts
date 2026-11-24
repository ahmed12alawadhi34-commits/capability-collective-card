export const FACTORY_EXPLAINER_AUDIO = "/media/audio/factory-explainer-ar.mp3";
export const FACTORY_EXPLAINER_CAPTIONS = "/media/audio/factory-explainer-ar.vtt";

export const factoryExplainerScenes = ["intro", "production", "products", "values", "cta"] as const;
export type FactoryExplainerScene = (typeof factoryExplainerScenes)[number];

export type FactoryExplainerCue = {
  start: number;
  end: number;
  text: string;
  scene: FactoryExplainerScene;
  item: number;
};

function timestamp(value: string) {
  const parts = value.trim().replace(",", ".").split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return Number.NaN;
  if (parts.length === 2) return parts[0]! * 60 + parts[1]!;
  if (parts.length === 3) return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  return Number.NaN;
}

function cleanCaption(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fallbackScene(index: number): FactoryExplainerScene {
  if (index === 0) return "intro";
  if (index <= 6) return "production";
  if (index <= 12) return "products";
  if (index <= 15) return "values";
  return "cta";
}

/** Parses WebVTT and uses cue identifiers such as production-1 to direct the GSAP scenes. */
export function parseFactoryExplainerVtt(source: string): FactoryExplainerCue[] {
  const cues: FactoryExplainerCue[] = [];
  const blocks = source.replace(/^\uFEFF/, "").replace(/\r/g, "").split(/\n{2,}/);

  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length || /^WEBVTT|^NOTE|^STYLE|^REGION/.test(lines[0]!)) continue;
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex < 0) continue;
    const identifier = timingIndex > 0 ? lines[timingIndex - 1]! : "";
    const timing = lines[timingIndex]!.split("-->");
    const start = timestamp(timing[0]!);
    const end = timestamp(timing[1]!.trim().split(/\s+/)[0]!);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;

    const idMatch = /^(intro|production|products|values|cta)(?:-(\d+))?$/.exec(identifier);
    const scene = (idMatch?.[1] as FactoryExplainerScene | undefined) ?? fallbackScene(cues.length);
    const sameSceneIndex = cues.filter((cue) => cue.scene === scene).length;
    const item = idMatch?.[2] ? Math.max(0, Number(idMatch[2]) - 1) : sameSceneIndex;
    cues.push({ start, end, text: cleanCaption(lines.slice(timingIndex + 1).join(" ")), scene, item });
  }

  return cues.sort((a, b) => a.start - b.start);
}

export function factoryAudioFilePresent(status: number, contentType: string | null) {
  return status >= 200 && status < 300 && !(contentType ?? "").includes("text/html");
}

export function factoryCueAt(cues: FactoryExplainerCue[], time: number) {
  return cues.find((cue) => time >= cue.start && time < cue.end)
    ?? (time >= (cues.at(-1)?.end ?? 0) ? cues.at(-1) : undefined);
}
