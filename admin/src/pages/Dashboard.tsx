import { stats } from "../data/mockData";
import StatCard from "../components/dashboard/StatCard";
import BookingChart from "../components/dashboard/BookingChart";
import RecentBookings from "../components/dashboard/RecentBookings";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage your home services marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>

      <BookingChart />

      <RecentBookings />
    </div>
  );
}