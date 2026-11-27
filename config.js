/*
  QOVI BD SETUP
  1) Create a Supabase project.
  2) In Supabase: Project Settings > API, copy Project URL and anon/public key.
  3) Paste them below. These are public browser keys; never paste a service_role key here.
  4) Set WHATSAPP_NUMBER to your business WhatsApp number, country code included,
     digits only. Example Bangladesh: 8801779650020 (no +, spaces or dashes).
*/
window.QOVI_CONFIG = {
  SUPABASE_URL: "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE",
  SUPABASE_ANON_KEY: "PASTE_YOUR_SUPABASE_ANON_PUBLIC_KEY_HERE",
  WHATSAPP_NUMBER: "8801779650020",
  STORE_NAME: "QOVI BD",
  CURRENCY: "৳"
};
