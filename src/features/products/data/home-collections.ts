/** Homepage merchandising — weave tiles (Padmora) & occasion edits (Sudathi). */

export type HomeTile = {
  name: string;
  href: string;
  subtitle?: string;
};

/** Shop by weave / fabric — search-driven until collection pages exist. */
export const HOME_WEAVE_TILES: HomeTile[] = [
  { name: "Banarasi", subtitle: "Zari & silk", href: "/products?q=banarasi" },
  { name: "Kanjivaram", subtitle: "Temple border", href: "/products?q=kanjivaram" },
  { name: "Patola", subtitle: "Woven motifs", href: "/products?q=patola" },
  { name: "Organza", subtitle: "Sheer & light", href: "/products?q=organza" },
  { name: "Cotton", subtitle: "Daily comfort", href: "/products?q=cotton" },
  { name: "Chiffon", subtitle: "Dupattas", href: "/products?q=dupatta" },
];

export const HOME_OCCASION_TILES: HomeTile[] = [
  { name: "Wedding guest", href: "/category/sarees" },
  { name: "Festive kurtis", href: "/category/kurti-sets" },
  { name: "New launched", href: "/products?sort=newest" },
  { name: "Best offers", href: "/products?sale=1" },
];