import { describe, expect, it } from "vitest";
import { activeFilmScene, FILM_DURATION, FILM_SCENES, filmCompanyGroups, filmAgencies } from "@/lib/group-film";

describe("group film timing and supplied facts", () => {
  it("runs the six exact scene intervals for 47 seconds", () => {
    expect(FILM_DURATION).toBe(47);
    expect(FILM_SCENES.map(({ start, end }) => [start, end])).toEqual([[0, 5], [5, 11], [11, 19], [19, 30], [30, 41], [41, 47]]);
  });
  it("has continuous scene coverage and loops to intro", () => {
    expect([0, 5, 11, 19, 30, 41, 46.99, 47].map(activeFilmScene)).toEqual(["intro", "identity", "sectors", "companies", "agencies", "outro", "outro", "intro"]);
  });
  it("keeps the supplied company years whole and country assignments exact", () => {
    expect(filmCompanyGroups.map(group => group.companies.map(company => company.year))).toEqual([[1974, 2008, 2021], [2018], [2024]]);
  });
  it("includes precisely the thirteen requested agencies including Profilglass", () => {
    expect(filmAgencies.map(agency => agency.name)).toEqual(["Profilglass", "Wacker", "Dow", "Yale", "GIANT", "MAB (ASSA ABLOY)", "Casma", "Alucobond", "Saint-Gobain", "Guardian", "Şişecam", "Taiwan Glass", "Mr. Build"]);
  });
});