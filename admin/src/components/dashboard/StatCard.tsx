import {
  Users,
  UserRound,
  Building2,
  CalendarCheck,
} from "lucide-react";

const icons = {
  customers: Users,
  providers: UserRound,
  companies: Building2,
  bookings: CalendarCheck,
};

type StatCardProps = {
  title: string;
  value: string;
  change: string;
  description: string;
  type: keyof typeof icons;
};

export default function StatCard({
  title,
  value,
  change,
  description,
  type,
}: StatCardProps) {
  const Icon = icons[type];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <Icon size={22} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-slate-800">{value}</h3>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-green-600">
          {change}
        </span>
        <span className="text-xs text-slate-400">{description}</span>
      </div>
    </div>
  );
}