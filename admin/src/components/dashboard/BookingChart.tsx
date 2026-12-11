import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { bookingData } from "../../data/mockData";

export default function BookingChart() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="font-bold text-slate-800">Booking Analytics</h3>
        <p className="mt-1 text-sm text-slate-500">
          Monthly booking performance
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={bookingData}>
            <defs>
              <linearGradient id="bookingColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />

            <Area
              type="monotone"
              dataKey="bookings"
              stroke="#2563eb"
              strokeWidth={3}
              fill="url(#bookingColor)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}