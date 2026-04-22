"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatJPY } from "@/lib/calc";

type MonthlyLineChartProps = {
  data: { yearMonth: string; total: number }[];
};

const config = {
  total: {
    label: "月次合計",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export default function MonthlyLineChart({ data }: MonthlyLineChartProps) {
  return (
    <ChartContainer config={config} className="h-56 w-full">
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
      >
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="yearMonth"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
          tickFormatter={(v: string) => v.slice(2)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={48}
          tickFormatter={(v: number) =>
            v >= 10000 ? `${Math.round(v / 1000)}k` : `${v}`
          }
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelKey="yearMonth"
              formatter={(value) => (
                <span className="font-mono tabular-nums">
                  {formatJPY(Number(value))}
                </span>
              )}
            />
          }
        />
        <Line
          dataKey="total"
          type="monotone"
          stroke="var(--color-total)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ChartContainer>
  );
}
