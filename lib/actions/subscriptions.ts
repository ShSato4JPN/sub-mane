"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  subscriptionSchema,
  type SubscriptionInput,
} from "@/lib/validations/subscription";
import type { Subscription } from "@/lib/types";

type ActionResult = { ok: true } | { ok: false; error: string };

const uuidSchema = z.string().uuid();

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return { supabase, user };
}

export async function getSubscriptions(): Promise<Subscription[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[getSubscriptions]", error);
    throw new Error("サブスクリプションの取得に失敗しました。");
  }
  return (data ?? []) as Subscription[];
}

export async function getSubscription(id: string): Promise<Subscription | null> {
  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) return null;

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[getSubscription]", error);
    throw new Error("サブスクリプションの取得に失敗しました。");
  }
  return (data as Subscription | null) ?? null;
}

export async function createSubscription(
  input: SubscriptionInput,
): Promise<ActionResult> {
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "入力が不正です" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("subscriptions").insert({
    user_id: user.id,
    name: parsed.data.name,
    amount: parsed.data.amount,
    billing_cycle: parsed.data.billing_cycle,
    tags: parsed.data.tags,
    note: parsed.data.note ?? null,
  });

  if (error) {
    console.error("[createSubscription]", error);
    return {
      ok: false,
      error: "登録に失敗しました。しばらくしてから再度お試しください。",
    };
  }

  revalidatePath("/");
  revalidatePath("/subscriptions");
  redirect("/subscriptions");
}

export async function updateSubscription(
  id: string,
  input: SubscriptionInput,
): Promise<ActionResult> {
  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, error: "不正なIDです" };
  }

  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "入力が不正です" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("subscriptions")
    .update({
      name: parsed.data.name,
      amount: parsed.data.amount,
      billing_cycle: parsed.data.billing_cycle,
      tags: parsed.data.tags,
      note: parsed.data.note ?? null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[updateSubscription]", error);
    return {
      ok: false,
      error: "更新に失敗しました。しばらくしてから再度お試しください。",
    };
  }

  revalidatePath("/");
  revalidatePath("/subscriptions");
  revalidatePath(`/subscriptions/${id}/edit`);
  redirect("/subscriptions");
}

export async function deleteSubscription(id: string): Promise<ActionResult> {
  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, error: "不正なIDです" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[deleteSubscription]", error);
    return {
      ok: false,
      error: "削除に失敗しました。しばらくしてから再度お試しください。",
    };
  }

  revalidatePath("/");
  revalidatePath("/subscriptions");
  return { ok: true };
}
