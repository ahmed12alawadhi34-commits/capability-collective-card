import { createFileRoute } from "@tanstack/react-router";
import { GroupFilm } from "@/components/GroupFilm";

export const Route = createFileRoute("/brand-film")({
  head: () => ({
    meta: [
      { title: "Al-Awadhi Group | Brand Film" },
      { name: "description", content: "A bilingual introduction to Al-Awadhi Group, its family heritage, companies and global agencies." },
      { property: "og:title", content: "Al-Awadhi Group | Brand Film" },
      { property: "og:description", content: "Meet Al-Awadhi Group through a cinematic bilingual brand film." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@500;600;700&display=swap" }],
  }),
  component: GroupFilm,
});