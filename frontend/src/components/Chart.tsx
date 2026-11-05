import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { money } from "../lib/engine";
export type ChartRow = {
  label: string;
  actual?: number;
  estimate?: number;
  low?: number;
  high?: number;
  value?: number;
  cash?: number;
};
export default function Chart({
  data,
  kind = "revenue",
}: {
  data: ChartRow[];
  kind?: string;
}) {
  const forecast = kind === "forecast",
    bar = kind === "inventory" || kind === "categories",
    key =
      kind === "cash"
        ? "cash"
        : forecast
          ? "estimate"
          : bar
            ? "value"
            : "actual";
  const chartProps = {
    data,
    margin: { top: 15, right: 10, left: 0, bottom: 0 },
  };
  return (
    <>
      <div
        className="chart"
        role="img"
        aria-label={`${kind} chart. Values available in the data table below.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          {bar ? (
            <BarChart {...chartProps}>
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={50}
                tick={{ fill: "var(--muted)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text)",
                }}
              />
              <Bar dataKey={key} fill="var(--accent)" radius={[3, 3, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart {...chartProps}>
              <defs>
                <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--accent)"
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--accent)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 5"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={25}
              />
              <YAxis
                width={50}
                tickFormatter={(v) => `${Number(v) / 1000}k`}
                tick={{ fill: "var(--muted)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v) => money(Number(v))}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {forecast && (
                <Area
                  type="monotone"
                  dataKey="high"
                  name="Upper sensitivity"
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                  fill="transparent"
                  isAnimationActive={false}
                />
              )}
              {forecast && (
                <Area
                  type="monotone"
                  dataKey="low"
                  name="Lower sensitivity"
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                  fill="transparent"
                  isAnimationActive={false}
                />
              )}
              <Area
                type="monotone"
                dataKey={key}
                name={
                  forecast
                    ? "Modeled estimate"
                    : kind === "cash"
                      ? "Projected cash"
                      : "Synthetic actual"
                }
                stroke="var(--accent)"
                strokeWidth={2.5}
                fill="url(#chart-fill)"
                isAnimationActive={false}
              />
              {kind === "comparison" && (
                <Area
                  type="monotone"
                  dataKey="estimate"
                  name="Weekday benchmark"
                  stroke="var(--positive)"
                  strokeDasharray="5 5"
                  fill="transparent"
                  isAnimationActive={false}
                />
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      <details className="data-details">
        <summary>View chart data</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Period / category</th>
                <th>{bar ? "Value" : "INR"}</th>
                {forecast && (
                  <>
                    <th>Lower</th>
                    <th>Upper</th>
                  </>
                )}
                {kind === "comparison" && <th>Weekday benchmark (INR)</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={i}>
                  <th>{d.label}</th>
                  <td>{d[key as keyof ChartRow]?.toLocaleString("en-IN")}</td>
                  {forecast && (
                    <>
                      <td>{money(d.low || 0)}</td>
                      <td>{money(d.high || 0)}</td>
                    </>
                  )}
                  {kind === "comparison" && (
                    <td>
                      {d.estimate === undefined
                        ? "No previous week"
                        : money(d.estimate)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
