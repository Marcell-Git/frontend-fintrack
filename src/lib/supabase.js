import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  // PKCE: token tidak pernah muncul di URL saat kembali dari Google
  { auth: { flowType: "pkce" } }
);
