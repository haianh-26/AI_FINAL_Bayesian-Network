import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DiseasePrediction } from "../types/api";
import { formatPercent } from "../utils/format";

interface Datum {
  name: string;
  probability: number;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: Datum }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-navy">{d.name}</p>
      <p className="text-slate-600">Posterior probability: {formatPercent(d.probability, 2)}</p>
    </div>
  );
}

/** Horizontal bar chart of the posterior probabilities returned by the API (single series). */
export function ProbabilityChart({ predictions }: { predictions: DiseasePrediction[] }) {
  const data: Datum[] = predictions.map((p) => ({ name: p.name, probability: p.probability }));
  return (
    <figure aria-label="Posterior probability of the top predicted diseases" data-testid="probability-chart">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 8 }} barCategoryGap={14}>
            <CartesianGrid horizontal={false} stroke="#E5E9EF" />
            <XAxis
              type="number"
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
              stroke="#94A3B8"
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={170}
              stroke="#94A3B8"
              tick={{ fill: "#102B46", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "#EEF3F8" }} />
            <Bar dataKey="probability" fill="#16B8A6" radius={[0, 4, 4, 0]} minPointSize={2} isAnimationActive={false}>
              <LabelList
                dataKey="probability"
                position="right"
                formatter={(v: unknown) => formatPercent(Number(v))}
                style={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-xs text-slate-500">
        Posterior P(disease | selected symptoms) for the top {data.length} diseases, computed by Variable Elimination.
        The full distribution over all diseases sums to 100%; only the top {data.length} are shown.
      </figcaption>
    </figure>
  );
}
