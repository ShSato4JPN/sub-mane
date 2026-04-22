"use server";

import { createClient } from "@/lib/supabase/server";
import { currentYearMonth, monthlyEquivalent, recent36Months } from "@/lib/calc";
import type { MonthlySnapshot, Subscription } from "@/lib/types";

export type MonthlyPoint = { yearMonth: string; total: number };

export async function getRecentMonthlyTotals(): Promise<MonthlyPoint[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const months = recent36Months();
  const oldest = months[0];
  const newest = months[months.length - 1];
  const thisMonth = currentYearMonth();

  const { data: snapshots, error } = await supabase
    .from("monthly_snapshots")
    .select("year_month, total_amount")
    .eq("user_id", user.id)
    .gte("year_month", oldest)
    .lte("year_month", newest);

  if (error) {
    console.error("[getRecentMonthlyTotals]", error);
    throw new Error("集計データの取得に失敗しました。");
  }

  const map = new Map<string, number>();
  for (const row of (snapshots ?? []) as Pick<
    MonthlySnapshot,
    "year_month" | "total_amount"
  >[]) {
    map.set(row.year_month, row.total_amount);
  }

  const { data: subs } = await supabase
    .from("subscriptions")
    .select("amount, billing_cycle")
    .eq("user_id", user.id);
  const liveTotal = ((subs ?? []) as Pick<
    Subscription,
    "amount" | "billing_cycle"
  >[]).reduce(
    (sum, s) => sum + monthlyEquivalent(s.amount, s.billing_cycle),
    0,
  );

  return months.map((ym) => ({
    yearMonth: ym,
    total: ym === thisMonth ? liveTotal : (map.get(ym) ?? 0),
  }));
}
