create table if not exists public.store_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key default gen_random_uuid()::text,
  name text not null unique,
  image_url text,
  discount_percent numeric(5, 2) not null default 0 check (discount_percent >= 0 and discount_percent <= 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories add column if not exists discount_percent numeric(5, 2) not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'categories_discount_percent_range'
      and conrelid = 'public.categories'::regclass
  ) then
    alter table public.categories
    add constraint categories_discount_percent_range
    check (discount_percent >= 0 and discount_percent <= 100);
  end if;
end
$$;

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  price numeric(12, 2) not null check (price >= 0),
  old_price numeric(12, 2),
  rating numeric(2, 1) not null default 5,
  reviews integer not null default 0 check (reviews >= 0),
  tag text,
  category_id text not null references public.categories (id) on delete restrict,
  image_url text not null,
  image_urls text[] not null default '{}',
  description text not null default '',
  colors text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists image_urls text[] not null default '{}';
alter table public.products add column if not exists description text not null default '';
alter table public.products add column if not exists colors text[] not null default '{}';

create table if not exists public.hero_images (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id smallint primary key check (id = 1),
  slideshow_enabled boolean not null default false
);

create table if not exists public.orders (
  id text primary key,
  access_token text not null,
  customer_name text not null,
  customer_mobile text not null,
  customer_address text not null,
  items jsonb not null,
  total numeric(12, 2) not null check (total >= 0),
  promo jsonb,
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists access_token text;
update public.orders
set access_token = gen_random_uuid()::text
where access_token is null;
alter table public.orders alter column access_token set not null;
create unique index if not exists orders_access_token_idx on public.orders (access_token);

alter table public.orders enable row level security;
revoke all on public.orders from public, anon, authenticated;
grant insert on public.orders to anon, authenticated;

drop policy if exists "Customers can create orders" on public.orders;
create policy "Customers can create orders"
  on public.orders for insert to anon, authenticated
  with check (true);

create or replace function public.get_customer_order(order_access_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'id', o.id,
    'createdAt', o.created_at,
    'customer', pg_catalog.jsonb_build_object(
      'name', o.customer_name,
      'mobile', o.customer_mobile,
      'address', o.customer_address
    ),
    'items', o.items,
    'total', o.total,
    'promo', o.promo
  )
  from public.orders as o
  where o.access_token = $1;
$$;

revoke all on function public.get_customer_order(text) from public;
grant execute on function public.get_customer_order(text) to anon, authenticated;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.store_admins
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_store_admin() to anon, authenticated;
grant select on public.categories, public.products, public.hero_images, public.store_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.hero_images, public.store_settings to authenticated;
grant select on public.store_admins to authenticated;

alter table public.store_admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.hero_images enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Admins can read their own membership" on public.store_admins;
create policy "Admins can read their own membership"
  on public.store_admins for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select to anon, authenticated using (true);
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Public can read hero images" on public.hero_images;
create policy "Public can read hero images"
  on public.hero_images for select to anon, authenticated using (true);
drop policy if exists "Admins manage hero images" on public.hero_images;
create policy "Admins manage hero images"
  on public.hero_images for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select to anon, authenticated using (true);
drop policy if exists "Admins manage store settings" on public.store_settings;
create policy "Admins manage store settings"
  on public.store_settings for all to authenticated
  using (public.is_store_admin()) with check (public.is_store_admin());

insert into public.categories (id, name, sort_order) values
  ('Mens', 'Mens', 1),
  ('Ladies', 'Ladies', 2),
  ('Kids', 'Kids', 3),
  ('Sports and outdoor', 'Sports and outdoor', 4),
  ('Office and school', 'Office and school', 5),
  ('Electronics', 'Electronics', 6)
on conflict (name) do nothing;

insert into public.products (
  id, name, price, old_price, rating, reviews, tag, category_id, image_url
) values
  ('product-1', 'Elegant Chronograph Watch', 89990, null, 4.8, 124, 'New', 'Mens', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400&h=400'),
  ('product-2', 'Diamond Elegance Watch', 74990, 88990, 4.9, 98, '-15%', 'Ladies', 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=400&h=400'),
  ('product-3', 'Royal Essence Perfume', 24990, 31990, 4.7, 112, '-20%', 'Ladies', 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=400&h=400'),
  ('product-4', 'Bloom Charm Perfume', 22990, 27990, 4.8, 76, '-18%', 'Ladies', 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=400&h=400')
on conflict (id) do nothing;

insert into public.hero_images (id, name, image_url, sort_order)
values (
  'hero-default',
  'Luxury background',
  'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&q=80&w=1920&h=1080',
  1
)
on conflict (id) do nothing;

insert into public.store_settings (id, slideshow_enabled)
values (1, false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-assets', 'store-assets', true, 10485760, array['image/*'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read store assets" on storage.objects;
create policy "Public can read store assets"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'store-assets');

drop policy if exists "Admins manage store assets" on storage.objects;
create policy "Admins manage store assets"
  on storage.objects for all to authenticated
  using (bucket_id = 'store-assets' and public.is_store_admin())
  with check (bucket_id = 'store-assets' and public.is_store_admin());
