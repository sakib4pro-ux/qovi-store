# QOVI BD — custom e-commerce starter

This is a responsive starter storefront with product browsing, size selection, a cart, WhatsApp checkout, and a Supabase-powered admin dashboard.

## Included
- `index.html` — customer storefront
- `styles.css` — responsive black/white styling
- `store.js` — catalogue, product modal, cart and WhatsApp checkout
- `admin.html` — mobile-friendly admin login/dashboard
- `admin.css`, `admin.js` — admin styling and product/order management
- `config.js` — your store settings (edit this before launch)
- `supabase_setup.sql` — database, security policies and image bucket setup

## Important before launch
The storefront initially displays three sample/demo products when Supabase is not configured. Replace them with your own products in the admin dashboard after setup. Do not advertise the demo products as your stock.

## A. Create Supabase database
1. Create a project at https://supabase.com/dashboard.
2. Open SQL Editor > New query.
3. Paste all contents of `supabase_setup.sql`, then Run.
4. Open Project Settings > API. Copy the Project URL and the `anon` / publishable public key.
5. Open `config.js`. Replace:
   - `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE`
   - `PASTE_YOUR_SUPABASE_ANON_PUBLIC_KEY_HERE`
6. Set `WHATSAPP_NUMBER` to your own WhatsApp number in international digits-only format. For Bangladesh use `8801XXXXXXXXX`, without `+`, spaces or dashes.
7. Save `config.js`.

Never put a Supabase `service_role` or secret key in any browser file or GitHub repository.

## B. Create your private admin account
1. In Supabase open Authentication > Users.
2. Add a user with your own email and a strong password. Confirm/verify the user if the dashboard asks.
3. Copy that user's UUID from the Users list.
4. Open SQL Editor and run this, replacing the sample UUID with your real user UUID:

   `insert into public.admin_users (user_id) values ('PASTE-USER-UUID-HERE');`

5. In Authentication settings, disable public sign-ups if you do not want customers creating accounts. This store does not require customer accounts.
6. Open `qovibd.com/admin.html` after deployment and sign in.

Only add trusted admin user IDs to `admin_users`. The public anon key is expected to be visible in the website; security comes from the Row Level Security policies.

## C. Run a local preview
You can open `index.html` directly for a visual preview. For a better local test, use VS Code Live Server or Python's local server:
- `python -m http.server 8000`
- Open `http://localhost:8000`

The demo products and cart are only local preview data until Supabase is configured. Admin features require Supabase.

## D. Deploy free with GitHub + Cloudflare Pages
1. Create a GitHub account: https://github.com
2. Create a new repository named `qovi-store`. Public is okay for this static website; do not upload private credentials or secret keys.
3. Upload the files in this folder to the repository root (not inside an extra nested folder).
4. Create a Cloudflare account: https://dash.cloudflare.com/sign-up
5. Open Workers & Pages > Create > Pages > Connect to Git.
6. Authorize GitHub and choose `qovi-store`.
7. Framework preset: None. Build command: leave blank. Build output directory: `/` (or `.` if the dashboard requires it).
8. Deploy. Cloudflare gives you a `*.pages.dev` preview address.

## E. Connect your domain after buying it
1. Add your purchased domain to Cloudflare.
2. Cloudflare shows the nameservers assigned to your domain. At your registrar, replace the domain's nameservers with those exact values.
3. Wait until Cloudflare reports the domain as Active.
4. In your Pages project > Custom domains > Set up a domain, add `qovibd.com`.
5. Add `www.qovibd.com` too if desired, following Cloudflare's prompts.
6. Enable/confirm SSL/TLS (Full/Strict where available) and wait for DNS/SSL activation.

Do not change nameservers until you are ready. If you already use email on the domain, copy the existing MX/TXT records into Cloudflare DNS before switching nameservers.

## F. Test before taking real orders
- Open the site on an Android phone.
- Add a product to the bag, choose a size, and test the WhatsApp message.
- Check the WhatsApp number is correct.
- Sign into `/admin.html`, add a real product and image, and check it appears on the storefront.
- Create a test order and verify it appears in admin.
- Test stock and order status manually.

## Current limitations / production notes
- WhatsApp checkout opens a prefilled message. The customer still has to tap Send in WhatsApp; this is not automatic order confirmation.
- The order record stores cart items and total, but this starter does not yet collect customer name/address in a web form. Collect delivery details in the WhatsApp conversation before confirming.
- This starter does not automatically decrement stock or reserve inventory.
- The public order-insert policy is intentionally simple for a starter. Before significant sales, add server-side validation/rate limiting (e.g. Supabase Edge Function) and stricter order schema/anti-spam controls.
- Product images are public because customers need to view them. Do not upload private photos or documents.
- Supabase free projects may pause after inactivity; review its current plan terms.
