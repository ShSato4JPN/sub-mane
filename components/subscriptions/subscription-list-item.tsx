import Link from "next/link";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteSubscriptionButton } from "@/components/subscriptions/delete-subscription-button";
import { formatJPY, monthlyEquivalent } from "@/lib/calc";
import type { Subscription } from "@/lib/types";

type SubscriptionListItemProps = {
  subscription: Subscription;
};

export function SubscriptionListItem({
  subscription,
}: SubscriptionListItemProps) {
  const monthly = monthlyEquivalent(
    subscription.amount,
    subscription.billing_cycle,
  );

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-heading text-sm font-medium">
              {subscription.name}
            </h3>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {subscription.billing_cycle === "monthly" ? "月額" : "年額"}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="text-foreground">
              {formatJPY(subscription.amount)}
            </span>
            {subscription.billing_cycle === "yearly" && (
              <span>月額換算 {formatJPY(monthly)}</span>
            )}
          </div>
          {subscription.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {subscription.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          {subscription.note && (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {subscription.note}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
          <Link
            href={`/subscriptions/${subscription.id}/edit`}
            aria-label={`${subscription.name} を編集`}
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Link>
          <DeleteSubscriptionButton
            id={subscription.id}
            name={subscription.name}
          />
        </div>
      </CardContent>
    </Card>
  );
}
