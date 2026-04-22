import { createBrowserClient } from "@supabase/ssr";

// Client Component で使う Supabase クライアント。
// publishable key のみ使用（secret key は絶対にここで扱わない）。
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
