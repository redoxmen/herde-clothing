// Static seed data for the Home page, copied from apple-inspir.
// Step 1 replaces this with the database.

export type Product = {
  slug: string;
  name: string;
  price: number;
  image: string;
};

export const SIZES = ["1–2 years", "2–3 years", "3–4 years", "4–5 years"];

export const PRODUCTS: Product[] = [
  { slug: "burgundy-embroidered-tulle-dress", name: "Burgundy Embroidered Tulle", price: 5500, image: "/photos/burgundy-embroidered-tulle-dress.webp" },
  { slug: "lilac-floral-tulle-dress", name: "Lilac Floral Tulle", price: 4850, image: "/photos/lilac-floral-tulle-dress.webp" },
  { slug: "ivory-floral-party-dress", name: "Ivory Floral Party Dress", price: 3850, image: "/photos/ivory-floral-party-dress.webp" },
  { slug: "navy-collar-party-dress", name: "Navy Collar Party Dress", price: 3450, image: "/photos/navy-collar-party-dress.webp" },
  { slug: "blush-pink-bow-dress", name: "Blush Pink Bow Dress", price: 2150, image: "/photos/blush-pink-bow-dress.webp" },
  { slug: "sage-green-bow-dress", name: "Sage Green Bow Dress", price: 2499, image: "/photos/sage-green-bow-dress.webp" },
  { slug: "blue-floral-smocked-dress", name: "Blue Floral Smocked Dress", price: 1850, image: "/photos/blue-floral-smocked-dress.webp" },
  { slug: "sage-peter-pan-collar-dress", name: "Sage Peter Pan Collar Dress", price: 3650, image: "/photos/sage-peter-pan-collar-dress.webp" },
];

export type HomeSection = {
  id: "new" | "occ" | "her";
  title: string;
  slugs: string[];
  newTag?: boolean;
};

const NEW_ARRIVALS = [
  "burgundy-embroidered-tulle-dress",
  "lilac-floral-tulle-dress",
  "ivory-floral-party-dress",
  "navy-collar-party-dress",
  "blush-pink-bow-dress",
  "sage-green-bow-dress",
  "blue-floral-smocked-dress",
  "sage-peter-pan-collar-dress",
];

const OCCASION_WEAR = NEW_ARRIVALS.slice(0, 4);
const FOR_HER = NEW_ARRIVALS.slice(4);

export const HOME_SECTIONS: HomeSection[] = [
  { id: "new", title: "New arrivals", slugs: NEW_ARRIVALS, newTag: true },
  { id: "occ", title: "Occasion wear", slugs: OCCASION_WEAR },
  { id: "her", title: "For her", slugs: FOR_HER },
];

export const HOME_TILES = [
  { href: "#new", title: "New arrivals", bg: "#E9DEC8", slug: "burgundy-embroidered-tulle-dress" },
  { href: "#occ", title: "Occasion wear", bg: "#D5E8CF", slug: "navy-collar-party-dress" },
  { href: "#her", title: "For her", bg: "#F3D9DE", slug: "blush-pink-bow-dress" },
];

export function inr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}
