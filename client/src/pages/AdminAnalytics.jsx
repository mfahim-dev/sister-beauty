import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import api from "../api/axios";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/analytics").then((res) => setData(res.data)).catch(() => setData(null));
  }, []);

  if (!data) return <p className="mx-auto max-w-4xl px-6 py-20">Loading analytics...</p>;

  return (
    <section className="mx-auto max-w-4xl px-6 py-20">
      <h1 className="text-2xl font-semibold text-stone-900">Analytics</h1>
      <p className="mt-2 text-stone-600">Total bookings: {data.totalBookings}</p>

      <div className="mt-10">
        <h2 className="text-lg font-medium text-stone-900">Bookings by Service</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.byService}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#78716c" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-medium text-stone-900">Bookings by Month</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.byMonth}>
            <XAxis dataKey="_id" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#78716c" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}