import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/axios";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get("/analytics")
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, []);

  if (!data)
    return <p className="mx-auto max-w-4xl px-6 py-20">Loading analytics...</p>;

  const monthlyTrend = (data.byMonth || []).map((item) => ({
    month: item._id,
    bookings: item.count,
  }));
  const topServices = (data.byService || []).slice(0, 4);
  const maxServiceCount = Math.max(
    ...topServices.map((service) => service.count),
    1,
  );

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="rounded-[28px] border border-rosegold-200 bg-white/80 p-8 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-warmgrey">
              Studio performance
            </p>
            <h1 className="mt-2 font-display text-3xl text-ink">Analytics</h1>
            <p className="mt-3 max-w-2xl text-sm text-warmgrey">
              Track how bookings are growing and which services are drawing the
              most attention.
            </p>
          </div>
          <div className="rounded-full bg-wine/10 px-4 py-2 text-sm font-medium text-wine">
            {data.totalBookings} total bookings
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Completed revenue", value: `€${Number(data.estimatedCompletedRevenue || 0).toLocaleString("en-IE")}` },
            { label: "Slot occupancy", value: `${data.occupancy?.rate || 0}%` },
            { label: "Booked slots", value: `${data.occupancy?.bookedSlots || 0}/${data.occupancy?.totalSlots || 0}` },
            { label: "Repeat customers", value: data.repeatCustomers || 0 },
          ].map((metric) => (
            <div key={metric.label} className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-warmgrey">{metric.label}</p>
              <p className="mt-2 font-display text-2xl font-semibold text-wine">{metric.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-2xl border border-rosegold-200 bg-gradient-to-br from-white via-rosegold-50 to-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Booking trend</p>
                <p className="text-sm text-warmgrey">
                  Monthly bookings across the studio
                </p>
              </div>
            </div>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyTrend}
                  margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="analyticsPageGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#8a3b4f"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="100%"
                        stopColor="#8a3b4f"
                        stopOpacity={0.04}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="#efe2d5"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8b6f61", fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8b6f61", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ stroke: "#d7b79f", strokeDasharray: "4 4" }}
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: "#efe2d5",
                      boxShadow: "0 10px 30px rgba(81,49,37,0.08)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#8a3b4f"
                    strokeWidth={2.8}
                    fill="url(#analyticsPageGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-rosegold-200 bg-white/80 p-4 shadow-sm">
              <p className="text-sm font-semibold text-ink">Top services</p>
              <p className="mt-1 text-sm text-warmgrey">
                Best-performing offerings
              </p>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[...topServices].reverse()}
                    layout="vertical"
                    margin={{ top: 6, right: 16, left: 6, bottom: 6 }}
                  >
                    <CartesianGrid
                      stroke="#efe2d5"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      hide
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      width={100}
                      tick={{ fill: "#8b6f61", fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(138, 59, 79, 0.08)" }}
                      contentStyle={{
                        borderRadius: 12,
                        borderColor: "#efe2d5",
                        boxShadow: "0 10px 30px rgba(81,49,37,0.08)",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 10, 10, 0]}
                      fill="url(#serviceBarGradient)"
                    />
                    <defs>
                      <linearGradient
                        id="serviceBarGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0%" stopColor="#8a3b4f" />
                        <stop offset="100%" stopColor="#d7a35f" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/70 p-4 shadow-sm">
              <p className="text-sm font-semibold text-ink">Planning tip</p>
              <p className="mt-2 text-sm text-warmgrey">
                Use these insights to schedule your most popular services more
                confidently during peak months.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
