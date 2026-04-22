import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubscriptionListItem } from "@/components/subscriptions/subscription-list-item";
import { getSubscriptions } from "@/lib/actions/subscriptions";
import { formatJPY, monthlyEquivalent } from "@/lib/calc";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage() {
  const subscriptions = await getSubscriptions();

  const monthlyTotal = subscriptions.reduce(
    (sum, s) => sum + monthlyEquivalent(s.amount, s.billing_cycle),
    0,
  );

  return (
    <main className="container mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            サブスクリプション
          </h1>
          <p className="text-sm text-muted-foreground">
            {subscriptions.length} 件 ／ 月額合計{" "}
            <span className="text-foreground">{formatJPY(monthlyTotal)}</span>
          </p>
        </div>
        <Button
          render={
            <Link href="/subscriptions/new">
              <Plus />
              新規追加
            </Link>
          }
          nativeButton={false}
        />
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/60 p-10 text-center text-sm text-muted-foreground">
          まだサブスクリプションが登録されていません。
          <br />
          右上の「新規追加」から登録してください。
        </div>
      ) : (
        <ul className="space-y-3">
          {subscriptions.map((s) => (
            <li key={s.id}>
              <SubscriptionListItem subscription={s} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
