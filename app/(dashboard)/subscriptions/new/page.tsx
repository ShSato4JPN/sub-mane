import { SubscriptionForm } from "@/components/subscriptions/subscription-form";

export default function NewSubscriptionPage() {
  return (
    <main className="container mx-auto max-w-2xl p-4 sm:p-6">
      <SubscriptionForm mode={{ kind: "create" }} />
    </main>
  );
}
