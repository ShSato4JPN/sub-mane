"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  subscriptionSchema,
  parseTagsInput,
  type SubscriptionInput,
} from "@/lib/validations/subscription";
import {
  createSubscription,
  updateSubscription,
} from "@/lib/actions/subscriptions";
import type { BillingCycle } from "@/lib/types";

type Mode =
  | { kind: "create" }
  | { kind: "edit"; id: string };

type Defaults = {
  name?: string;
  amount?: number;
  billing_cycle?: BillingCycle;
  tags?: string[];
  note?: string | null;
};

type SubscriptionFormProps = {
  mode: Mode;
  defaults?: Defaults;
};

export function SubscriptionForm({ mode, defaults }: SubscriptionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [name, setName] = useState(defaults?.name ?? "");
  const [amount, setAmount] = useState<string>(
    defaults?.amount !== undefined ? String(defaults.amount) : "",
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    defaults?.billing_cycle ?? "monthly",
  );
  const [tagsText, setTagsText] = useState<string>(
    (defaults?.tags ?? []).join(", "),
  );
  const [note, setNote] = useState<string>(defaults?.note ?? "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const amountStr = amount.trim();
    const parsedAmount = amountStr === "" ? undefined : Number(amountStr);
    const input: SubscriptionInput = {
      name,
      amount:
        typeof parsedAmount === "number" && Number.isFinite(parsedAmount)
          ? parsedAmount
          : (undefined as unknown as number),
      billing_cycle: billingCycle,
      tags: parseTagsInput(tagsText),
      note: note.trim() === "" ? null : note,
    };

    const check = subscriptionSchema.safeParse(input);
    if (!check.success) {
      setErrorMessage(check.error.issues[0]?.message ?? "入力が不正です");
      return;
    }

    startTransition(async () => {
      const result =
        mode.kind === "create"
          ? await createSubscription(check.data)
          : await updateSubscription(mode.id, check.data);

      if (result && !result.ok) {
        setErrorMessage(result.error);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode.kind === "create" ? "サブスクを新規登録" : "サブスクを編集"}
        </CardTitle>
        <CardDescription>
          サービス名と金額、支払い周期は必須です。
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">サービス名</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              disabled={isPending}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="amount">金額（円）</Label>
              <Input
                id="amount"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="billing_cycle">支払い周期</Label>
              <Select
                value={billingCycle}
                onValueChange={(v) => setBillingCycle(v as BillingCycle)}
                disabled={isPending}
              >
                <SelectTrigger id="billing_cycle" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">月額</SelectItem>
                  <SelectItem value="yearly">年額</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tags">タグ（カンマ区切り）</Label>
            <Input
              id="tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="エンタメ, 仕事, AI"
              disabled={isPending}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note">メモ</Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              maxLength={1000}
              disabled={isPending}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-destructive">{errorMessage}</p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/subscriptions")}
              disabled={isPending}
            >
              キャンセル
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "保存中..." : "保存"}
            </Button>
          </div>

          {mode.kind === "create" ? (
            <p className="text-xs text-muted-foreground">
              登録後は{" "}
              <Link href="/subscriptions" className="underline">
                一覧
              </Link>{" "}
              に戻ります。
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
