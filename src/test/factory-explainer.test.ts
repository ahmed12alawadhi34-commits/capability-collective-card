import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { FACTORY_EXPLAINER_AUDIO as AUDIO_SRC_FOR_TEST, FACTORY_EXPLAINER_CAPTIONS as CAPTIONS_SRC_FOR_TEST, factoryAudioFilePresent, factoryCueAt, parseFactoryExplainerVtt } from "@/lib/factory-explainer";

const source = readFileSync("public/media/audio/factory-explainer-ar.vtt", "utf8");
const cues = parseFactoryExplainerVtt(source);

describe("narrated factory explainer captions", () => {
  it("routes all 17 caption cues through the five requested scenes", () => {
    expect(cues).toHaveLength(17);
    expect(cues.map((cue) => cue.scene)).toEqual([
      "intro",
      ...Array(6).fill("production"),
      ...Array(6).fill("products"),
      ...Array(3).fill("values"),
      "cta",
    ]);
    expect(cues.filter((cue) => cue.scene === "production").map((cue) => cue.item)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(cues.filter((cue) => cue.scene === "products").map((cue) => cue.item)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("renders only for a real audio response, not a missing file or HTML fallback", () => {
    expect(factoryAudioFilePresent(404, "audio/mpeg")).toBe(false);
    expect(factoryAudioFilePresent(200, "text/html")).toBe(false);
    expect(factoryAudioFilePresent(200, "audio/mpeg")).toBe(true);
  });

  it("keeps every scene on the local narrated-media path", () => {
    expect(AUDIO_SRC_FOR_TEST).toBe("/media/audio/factory-explainer-ar.mp3");
    expect(CAPTIONS_SRC_FOR_TEST).toBe("/media/audio/factory-explainer-ar.vtt");
  });

  it("shows the exact Arabic caption belonging to the current narration time", () => {
    expect(factoryCueAt(cues, 0)?.text).toBe("من قلب صنعاء، خبرة تتجاوز خمسين عاماً في عالم الزجاج.");
    expect(factoryCueAt(cues, 11)?.text).toBe("وفي فرن التقسية يكتسب الزجاج قوته وقدرته على التحمل.");
    expect(factoryCueAt(cues, 31)?.text).toBe("والزجاج المزدوج، دبل جلاس، لعزل الحرارة والصوت.");
    expect(factoryCueAt(cues, 46)?.text).toBe("اطلب عرض سعرك الآن من العواضي لصناعة الزجاج.");
    expect(factoryCueAt(cues, 49.999)?.text).toBe("اطلب عرض سعرك الآن من العواضي لصناعة الزجاج.");
  });
});
