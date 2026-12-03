export const FILM_DURATION = 47;
export const FILM_SCENES = [
  { id: "intro", start: 0, end: 5 },
  { id: "identity", start: 5, end: 11 },
  { id: "sectors", start: 11, end: 19 },
  { id: "companies", start: 19, end: 30 },
  { id: "agencies", start: 30, end: 41 },
  { id: "outro", start: 41, end: 47 },
] as const;
export const filmCompanyGroups = [
  { ar: "اليمن", en: "Yemen", flag: "🇾🇪", companies: [
    { ar: "العواضي للتجارة المحدودة", en: "AL-AWADHI TRADING CO. LTD", year: 1974, logo: "trading.webp" },
    { ar: "البناء والتعمير للتجارة", en: "Construction & Development for Trading", year: 2008, logo: "cd.webp" },
    { ar: "العواضي لصناعة الزجاج", en: "Al-Awadhi for Glass Industry", year: 2021, logo: "factory.webp" },
  ] },
  { ar: "عُمان", en: "Oman", flag: "🇴🇲", companies: [
    { ar: "شركة العواضي للتجارة والوكالات", en: "Al-Awadhi Trading and Agencies Company", year: 2018, logo: "oman.webp" },
  ] },
  { ar: "السعودية", en: "Saudi Arabia", flag: "🇸🇦", companies: [
    { ar: "شركة العواضي التجارية", en: "Al-Awadhi Trading Company", year: 2024, logo: "saudi.webp" },
  ] },
] as const;
export const filmAgencies: { name: string; logo?: string }[] = [
  { name: "Profilglass", logo: "profilglass.png" }, { name: "Wacker", logo: "wacker.webp" },
  { name: "Dow", logo: "dow.webp" }, { name: "Yale", logo: "yale.webp" },
  { name: "GIANT", logo: "giant.webp" }, { name: "MAB (ASSA ABLOY)", logo: "mab.webp" },
  { name: "Casma", logo: "casma.webp" }, { name: "Alucobond", logo: "alucobond.webp" },
  { name: "Saint-Gobain", logo: "saint-gobain.webp" }, { name: "Guardian", logo: "guardian.webp" }, { name: "Şişecam", logo: "sisecam.webp" },
  { name: "Taiwan Glass", logo: "taiwan-glass.webp" }, { name: "Mr. Build", logo: "mrbuild.webp" },
];
export function activeFilmScene(time: number) {
  const normalized = Math.max(0, time) % FILM_DURATION;
  return FILM_SCENES.find(scene => normalized >= scene.start && normalized < scene.end)?.id ?? "intro";
}