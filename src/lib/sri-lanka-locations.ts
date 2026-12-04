// Sri Lanka district + Colombo-area location reference data.

export const SRI_LANKA_DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kalutara",
  "Kandy",
  "Matale",
  "Nuwara Eliya",
  "Galle",
  "Matara",
  "Hambantota",
  "Jaffna",
  "Kilinochchi",
  "Mannar",
  "Mullaitivu",
  "Vavuniya",
  "Batticaloa",
  "Ampara",
  "Trincomalee",
  "Kurunegala",
  "Puttalam",
  "Anuradhapura",
  "Polonnaruwa",
  "Badulla",
  "Monaragala",
  "Ratnapura",
  "Kegalle",
] as const;

export type SriLankaDistrict = (typeof SRI_LANKA_DISTRICTS)[number];

// Colombo-focused predefined area list (~75 entries).
export const COLOMBO_AREAS = [
  "Colombo 1",
  "Colombo 2",
  "Colombo 3",
  "Colombo 4",
  "Colombo 5",
  "Colombo 6",
  "Colombo 7",
  "Colombo 8",
  "Colombo 9",
  "Colombo 10",
  "Colombo 11",
  "Colombo 12",
  "Colombo 13",
  "Colombo 14",
  "Colombo 15",
  "Bambalapitiya",
  "Bloemendhal",
  "Borella",
  "Cinnamon Gardens",
  "Dematagoda",
  "Fort (Colombo)",
  "Grandpass",
  "Havelock Town",
  "Hulftsdorp",
  "Kirulapone",
  "Kollupitiya",
  "Kotahena",
  "Kohuwala",
  "Kotte",
  "Ethul Kotte",
  "Pitakotte",
  "Sri Jayawardenepura Kotte",
  "Madampitiya",
  "Maligawatta",
  "Maradana",
  "Mattakkuliya",
  "Modara",
  "Narahenpita",
  "Pamankada",
  "Panchikawatte",
  "Pettah",
  "Slave Island",
  "Union Place",
  "Wellawatte",
  "Nawala",
  "Nugegoda",
  "Rajagiriya",
  "Welikada",
  "Dehiwala",
  "Kalubowila",
  "Mount-Lavinia",
  "Ratmalana",
  "Angoda",
  "Battaramulla",
  "Gothatuwa",
  "Homagama",
  "Ja-Ela",
  "Kaduwela",
  "Kelaniya",
  "Kolonnawa",
  "Koswatte",
  "Kotikawatta",
  "Kottawa",
  "Maharagama",
  "Malabe",
  "Moratuwa",
  "Mulleriyawa",
  "Pannipitiya",
  "Peliyagoda",
  "Piliyandala",
  "Ragama",
  "Thalawathugoda",
  "Wattala",
  "Wickramasinghapura",
] as const;

const DISTRICT_SET = new Set<string>(SRI_LANKA_DISTRICTS);

export interface ParsedLocation {
  district: string;
  area: string;
  /** True when we couldn't recognise a district — keep raw string in fallback. */
  raw: boolean;
}

/** Combine area + district for storage. Trims & drops empty area. */
export const composeLocation = (area: string, district: string): string => {
  const a = area.trim();
  const d = district.trim();
  if (!d) return a;
  if (!a) return d;
  return `${a}, ${d}`;
};

/** Parse stored location back into area/district. Last comma-segment must be a known district. */
export const parseLocation = (value: string | null | undefined): ParsedLocation => {
  if (!value) return { district: "", area: "", raw: false };
  const parts = value.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return { district: "", area: "", raw: false };
  const last = parts[parts.length - 1];
  if (DISTRICT_SET.has(last)) {
    return {
      district: last,
      area: parts.slice(0, -1).join(", "),
      raw: false,
    };
  }
  return { district: "", area: value, raw: true };
};
