import { notFound } from "next/navigation";
import { SubscriptionForm } from "@/components/subscriptions/subscription-form";
import { getSubscription } from "@/lib/actions/subscriptions";

export const dynamic = "force-dynamic";

type EditSubscriptionPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditSubscriptionPage({
  params,
}: EditSubscriptionPageProps) {
  const { id } = await params;
  const subscription = await getSubscription(id);
  if (!subscription) {
    notFound();
  }

  return (
    <main className="container mx-auto max-w-2xl p-4 sm:p-6">
      <SubscriptionForm
        mode={{ kind: "edit", id: subscription.id }}
        defaults={{
          name: subscription.name,
          amount: subscription.amount,
          billing_cycle: subscription.billing_cycle,
          tags: subscription.tags,
          note: subscription.note,
        }}
      />
    </main>
  );
}
