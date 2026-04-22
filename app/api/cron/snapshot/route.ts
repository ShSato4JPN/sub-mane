import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { currentYearMonth, monthlyEquivalent } from "@/lib/calc";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Server misconfiguration" },
      { status: 500 },
    );
  }

  const authHeader = request.headers.get("authorization");
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authHeader ?? "");
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const yearMonth = currentYearMonth();

    const subscriptions = await prisma.subscription.findMany({
      select: { userId: true, amount: true, billingCycle: true },
    });

    const totals = new Map<string, number>();
    for (const s of subscriptions) {
      const monthly = monthlyEquivalent(s.amount, s.billingCycle);
      totals.set(s.userId, (totals.get(s.userId) ?? 0) + monthly);
    }

    const now = new Date();
    const upserts = Array.from(totals.entries()).map(([userId, total]) =>
      prisma.monthlySnapshot.upsert({
        where: {
          userId_yearMonth: { userId, yearMonth },
        },
        create: {
          userId,
          yearMonth,
          totalAmount: total,
          updatedAt: now,
        },
        update: {
          totalAmount: total,
          updatedAt: now,
        },
      }),
    );
    await prisma.$transaction(upserts);

    return NextResponse.json({
      ok: true,
      yearMonth,
      upserted: upserts.length,
    });
  } catch (error) {
    console.error("[cron/snapshot]", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
