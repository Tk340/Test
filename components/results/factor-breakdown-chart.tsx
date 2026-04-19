"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import type { RankedOption } from "@/lib/types";

interface FactorBreakdownChartProps {
  ranked: RankedOption[];
}

const COLORS = ["#2563eb", "#64748b", "#94a3b8", "#cbd5e1"];

export function FactorBreakdownChart({ ranked }: FactorBreakdownChartProps) {
  if (ranked.length === 0) return null;

  const factorNames = ranked[0].contributions.map((c) => c.factorName);
  const data = factorNames.map((factorName, i) => {
    const row: Record<string, string | number> = { factor: factorName };
    for (const opt of ranked) {
      row[opt.optionName] = Math.round(opt.contributions[i].weightedScore);
    }
    return row;
  });

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="factor"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#64748b" }}
            interval={0}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#64748b" }}
          />
          <Tooltip
            cursor={{ fill: "rgba(148, 163, 184, 0.1)" }}
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {ranked.map((opt, i) => (
            <Bar
              key={opt.optionId}
              dataKey={opt.optionName}
              fill={COLORS[i % COLORS.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
