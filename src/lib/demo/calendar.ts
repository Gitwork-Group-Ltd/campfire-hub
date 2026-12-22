/**
 * Pure helpers behind the organic-social calendar. They live apart from the
 * component so the fiddly bits (the Monday-first grid offset, the faceted counts)
 * can be tested without a DOM. The component holds the state and calls these.
 */
import { brandName, type Post } from "./data";

export type FacetChip = { value: string; label: string; count: number };

export type PostFacets = {
  shown: Post[];
  brands: FacetChip[];
  channels: FacetChip[];
};

/**
 * The month as a Monday-first grid: leading nulls for the days before the 1st,
 * trailing nulls to fill the last week. getDay() is 0=Sun..6=Sat, so shift by
 * six to make Monday the first column.
 */
export function monthCells(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadBlanks = (first.getDay() + 6) % 7;
  const out: (number | null)[] = [
    ...Array(leadBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (out.length % 7 !== 0) out.push(null);
  return out;
}

/**
 * Filter posts by brand and channel, and build the two chip rows. Each chip's
 * count reflects the *other* filter's selection, so a number always matches what
 * picking that chip would show. "all" means no filter on that axis.
 */
export function facetPosts(posts: Post[], brand: string, channel: string): PostFacets {
  const byBrand = brand === "all" ? posts : posts.filter((p) => p.brand === brand);
  const byChannel = channel === "all" ? posts : posts.filter((p) => p.platform === channel);
  const shown = posts.filter(
    (p) => (brand === "all" || p.brand === brand) && (channel === "all" || p.platform === channel),
  );

  const brandIds = [...new Set(posts.map((p) => p.brand))];
  const brands: FacetChip[] = [
    { value: "all", label: "All brands", count: byChannel.length },
    ...brandIds.map((id) => ({
      value: id,
      label: brandName(id),
      count: byChannel.filter((p) => p.brand === id).length,
    })),
  ];

  const channelNames = [...new Set(posts.map((p) => p.platform))];
  const channels: FacetChip[] = [
    { value: "all", label: "All channels", count: byBrand.length },
    ...channelNames.map((name) => ({
      value: name,
      label: name,
      count: byBrand.filter((p) => p.platform === name).length,
    })),
  ];

  return { shown, brands, channels };
}
