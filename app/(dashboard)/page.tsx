import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CategoryPieChart } from "@/components/charts/category-pie-chart";
import { MonthlyLineChart } from "@/components/charts/monthly-line-chart";
import { getSubscriptions } from "@/lib/actions/subscriptions";
import { getRecentMonthlyTotals } from "@/lib/actions/snapshots";
import { formatJPY, monthlyEquivalent } from "@/lib/calc";
import type { Subscription } from "@/lib/types";

export const dynamic = "force-dynamic";

const UNCATEGORIZED = "未分類";

function aggregateByCategory(subs: Subscription[]) {
  const map = new Map<string, number>();
  for (const s of subs) {
    const monthly = monthlyEquivalent(s.amount, s.billing_cycle);
    const categories = s.tags.length > 0 ? s.tags : [UNCATEGORIZED];
    const split = Math.round(monthly / categories.length);
    for (const c of categories) {
      map.set(c, (map.get(c) ?? 0) + split);
    }
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export default async function DashboardPage() {
  const [subscriptions, monthly] = await Promise.all([
    getSubscriptions(),
    getRecentMonthlyTotals(),
  ]);

  const monthlyTotal = subscriptions.reduce(
    (sum, s) => sum + monthlyEquivalent(s.amount, s.billing_cycle),
    0,
  );
  const yearlyProjection = monthlyTotal * 12;
  const categoryData = aggregateByCategory(subscriptions);

  const recentTable = [...monthly].reverse().slice(0, 12);

  return (
    <main className="container mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardDescription>今月のコスト（月額換算合計）</CardDescription>
            <CardTitle className="font-mono text-4xl tabular-nums sm:text-5xl">
              {formatJPY(monthlyTotal)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              年換算 <span className="text-foreground">{formatJPY(yearlyProjection)}</span>
              <span className="mx-2">/</span>
              登録 {subscriptions.length} 件
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>サブスクを管理</CardTitle>
            <CardDescription>登録・編集・削除</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              render={
                <Link href="/subscriptions">
                  管理画面へ
                  <ArrowRight />
                </Link>
              }
              nativeButton={false}
              className="w-full"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>カテゴリ別内訳</CardTitle>
          <CardDescription>
            タグをカテゴリとして月額換算で集計。複数タグは均等按分。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryPieChart data={categoryData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>月次推移（直近36ヶ月）</CardTitle>
          <CardDescription>
            週次バッチが集計したスナップショットの推移。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <MonthlyLineChart data={monthly} />
          <div className="rounded-lg border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>月</TableHead>
                  <TableHead className="text-right">合計金額</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTable.map((row) => (
                  <TableRow key={row.yearMonth}>
                    <TableCell className="font-mono tabular-nums">
                      {row.yearMonth}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatJPY(row.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
