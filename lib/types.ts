export type BillingCycle = "monthly" | "yearly";

export type Subscription = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  billing_cycle: BillingCycle;
  tags: string[];
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type MonthlySnapshot = {
  user_id: string;
  year_month: string;
  total_amount: number;
  updated_at: string;
};
