"use client";

import dynamic from "next/dynamic";

// recharts は SSR 非対応のため ssr:false で CSR のみにする
// ssr:false は Client Component 内でのみ使用可能
export const CategoryPieChart = dynamic(
  () => import("./category-pie-chart"),
  { ssr: false },
);

export const MonthlyLineChart = dynamic(
  () => import("./monthly-line-chart"),
  { ssr: false },
);
