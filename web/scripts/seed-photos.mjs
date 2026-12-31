// Upload the 8 dress photos to the public "products" bucket as <slug>.webp.
// Run from web/:  node --env-file=.env.local scripts/seed-photos.mjs

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in web/.env.local first.");
  process.exit(1);
}

const slugs = [
  "burgundy-embroidered-tulle-dress",
  "lilac-floral-tulle-dress",
  "ivory-floral-party-dress",
  "navy-collar-party-dress",
  "blush-pink-bow-dress",
  "sage-green-bow-dress",
  "blue-floral-smocked-dress",
  "sage-peter-pan-collar-dress",
];

const photosDir = fileURLToPath(new URL("../../photos/", import.meta.url));
const supabase = createClient(url, key, { auth: { persistSession: false } });

let failed = 0;
for (const slug of slugs) {
  const body = await readFile(`${photosDir}${slug}.webp`);
  const { error } = await supabase.storage.from("products").upload(`${slug}.webp`, body, {
    contentType: "image/webp",
    upsert: true,
  });
  if (error) {
    failed += 1;
    console.error(`FAILED ${slug}: ${error.message}`);
  } else {
    console.log(`uploaded ${slug}.webp`);
  }
}

console.log(failed === 0 ? "OK: all 8 photos uploaded." : `FAILED: ${failed} photo(s) not uploaded.`);
process.exit(failed === 0 ? 0 : 1);
