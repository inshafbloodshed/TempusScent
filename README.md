# Tempus Scent

## Supabase setup

The storefront reads its categories, products, hero images, and slideshow setting from Supabase. Admin changes require a signed-in Supabase Auth user with a row in `public.store_admins`. Category and product images are stored in the public `store-assets` Storage bucket; upload and catalog write policies are restricted to store admins.

Products support descriptions, multiple images, and optional color choices. Re-run `supabase/schema.sql` on an existing project to add the product fields required for these options.

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` to the project's API URL (`https://<project-ref>.supabase.co`) and `VITE_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Never put a `service_role` key in this frontend.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor. It creates the tables, public read/admin write RLS policies, storage bucket, and starter catalog.
3. In Supabase Authentication, create an admin user. Copy that user's UUID and add it to the admin allow-list in the SQL Editor:

   ```sql
   insert into public.store_admins (user_id)
   values ('AUTH_USER_UUID');
   ```

4. Restart the Vite dev server, then sign in at `/admin` using that user's email and password.

Orders are saved in Supabase when configured, and the WhatsApp order link uses a private access token to show only that order. Without Supabase configuration, orders remain in this browser's local storage. Carts and favourites remain local to the browser.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` and `npm run lint` to validate changes.
