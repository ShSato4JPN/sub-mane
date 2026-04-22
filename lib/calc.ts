import type { BillingCycle } from "@/lib/types";

export function monthlyEquivalent(
  amount: number,
  cycle: BillingCycle,
): number {
  return cycle === "monthly" ? amount : Math.round(amount / 12);
}

export function formatJPY(amount: number): string {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

export function currentYearMonth(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function recent36Months(reference = new Date()): string[] {
  const months: string[] = [];
  for (let i = 35; i >= 0; i--) {
    const d = new Date(reference.getFullYear(), reference.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    months.push(`${y}-${m}`);
  }
  return months;
}
