import { z } from "zod";

export const subscriptionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "サービス名を入力してください")
    .max(100, "サービス名は100文字以内で入力してください"),
  amount: z
    .number({ error: "金額を入力してください" })
    .int("金額は整数で入力してください")
    .positive("金額は1以上で入力してください")
    .max(10_000_000, "金額が上限を超えています"),
  billing_cycle: z.enum(["monthly", "yearly"], {
    error: "支払い周期を選択してください",
  }),
  tags: z.array(z.string().trim().min(1).max(30)).max(20).default([]),
  note: z
    .string()
    .trim()
    .max(1000, "メモは1000文字以内で入力してください")
    .optional()
    .nullable(),
});

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;

export function parseTagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0),
    ),
  );
}
