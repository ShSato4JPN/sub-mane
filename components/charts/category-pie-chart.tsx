"use client";

import { Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatJPY } from "@/lib/calc";

type Slice = {
  category: string;
  amount: number;
};

type CategoryPieChartProps = {
  data: Slice[];
};

const PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "oklch(0.72 0.12 260)",
  "oklch(0.72 0.12 160)",
  "oklch(0.72 0.12 60)",
];

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        カテゴリ別データがまだありません。
      </p>
    );
  }

  const config: ChartConfig = data.reduce((acc, slice, i) => {
    acc[slice.category] = {
      label: slice.category,
      color: PALETTE[i % PALETTE.length],
    };
    return acc;
  }, {} as ChartConfig);

  const chartData = data.map((s, i) => ({
    category: s.category,
    amount: s.amount,
    fill: PALETTE[i % PALETTE.length],
  }));

  return (
    <div className="space-y-3">
      <ChartContainer config={config} className="mx-auto aspect-square max-h-60">
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name) => (
                  <div className="flex w-full justify-between gap-4">
                    <span className="text-muted-foreground">{String(name)}</span>
                    <span className="font-mono tabular-nums">
                      {formatJPY(Number(value))}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Pie
            data={chartData}
            dataKey="amount"
            nameKey="category"
            innerRadius={50}
            outerRadius={90}
            strokeWidth={1}
          />
        </PieChart>
      </ChartContainer>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
        {chartData.map((s) => (
          <li key={s.category} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 truncate">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: s.fill }}
              />
              <span className="truncate text-muted-foreground">{s.category}</span>
            </span>
            <span className="font-mono tabular-nums">{formatJPY(s.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
