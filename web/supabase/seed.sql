-- Herde Clothing seed: 3 collections, 8 dresses, their photos, and 4 sizes each.
-- Photos live in the public "products" bucket as <slug>.webp.
-- Stock starts at 0 until it is set in the admin panel.

insert into public.collections (slug, title, description, image_path, position, is_active) values
  ('new-arrivals', 'New arrivals', 'The newest party dresses for girls.', 'burgundy-embroidered-tulle-dress.webp', 1, true),
  ('occasion-wear', 'Occasion wear', 'Party and celebration dresses.', 'navy-collar-party-dress.webp', 2, true),
  ('for-her', 'For her', 'Soft, easy dresses for every day.', 'blush-pink-bow-dress.webp', 3, true)
on conflict (slug) do nothing;

insert into public.products (slug, name, description, price, is_active, is_new) values
  ('burgundy-embroidered-tulle-dress', 'Burgundy Embroidered Tulle', 'Burgundy tulle party dress with embroidered flowers at the waist and a full skirt.', 5500, true, true),
  ('lilac-floral-tulle-dress', 'Lilac Floral Tulle', 'Lilac tulle dress with floral applique and sheer puff sleeves.', 4850, true, true),
  ('ivory-floral-party-dress', 'Ivory Floral Party Dress', 'Ivory party dress with small floral sprigs, a bow at the waist, and a flared skirt.', 3850, true, true),
  ('navy-collar-party-dress', 'Navy Collar Party Dress', 'Navy party dress with a rounded collar, a bow at the waist, and a pleated skirt.', 3450, true, true),
  ('blush-pink-bow-dress', 'Blush Pink Bow Dress', 'Blush pink textured dress with a large bow at the waist.', 2150, true, false),
  ('sage-green-bow-dress', 'Sage Green Bow Dress', 'Sage green dress with flutter sleeves and a bow at the waist.', 2499, true, false),
  ('blue-floral-smocked-dress', 'Blue Floral Smocked Dress', 'Light blue floral dress with smocking and a gathered skirt.', 1850, true, false),
  ('sage-peter-pan-collar-dress', 'Sage Peter Pan Collar Dress', 'Sage green dress with a Peter Pan collar and embroidered flowers.', 3650, true, false)
on conflict (slug) do nothing;

-- Collections hold the same groups as the apple-inspir page.
insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from public.products p
join public.collections c on c.slug = 'new-arrivals'
where p.slug in (
  'burgundy-embroidered-tulle-dress',
  'lilac-floral-tulle-dress',
  'ivory-floral-party-dress',
  'navy-collar-party-dress',
  'blush-pink-bow-dress',
  'sage-green-bow-dress',
  'blue-floral-smocked-dress',
  'sage-peter-pan-collar-dress'
)
on conflict do nothing;

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from public.products p
join public.collections c on c.slug = 'occasion-wear'
where p.slug in (
  'burgundy-embroidered-tulle-dress',
  'lilac-floral-tulle-dress',
  'ivory-floral-party-dress',
  'navy-collar-party-dress'
)
on conflict do nothing;

insert into public.product_collections (product_id, collection_id)
select p.id, c.id
from public.products p
join public.collections c on c.slug = 'for-her'
where p.slug in (
  'blush-pink-bow-dress',
  'sage-green-bow-dress',
  'blue-floral-smocked-dress',
  'sage-peter-pan-collar-dress'
)
on conflict do nothing;

-- One photo per dress, stored in the products bucket.
insert into public.product_images (product_id, storage_path, alt, position)
select p.id, p.slug || '.webp', p.name, 0
from public.products p
where not exists (
  select 1 from public.product_images i where i.product_id = p.id
);

-- Four sizes per dress. Stock starts at 0.
insert into public.product_variants (product_id, size_label, stock, position)
select p.id, s.size_label, 0, s.position
from public.products p
cross join (
  values
    ('1–2 years', 0),
    ('2–3 years', 1),
    ('3–4 years', 2),
    ('4–5 years', 3)
) as s(size_label, position)
where not exists (
  select 1 from public.product_variants v
  where v.product_id = p.id and v.size_label = s.size_label
);

-- Shop text and the announcement. Real contact details come later.
insert into public.settings (key, value) values
  ('announcement', to_jsonb('New: the festive collection is here 🎉'::text)),
  ('delivery', jsonb_build_object('fee', 0, 'free_above', 0, 'estimate', '')),
  ('contact', jsonb_build_object('whatsapp', '', 'instagram', '', 'email', ''))
on conflict (key) do nothing;
