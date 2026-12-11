import { Link } from "react-router-dom";
import { recentBookings } from "../../data/mockData";

export default function RecentBookings() {
  const statusStyles: Record<string, string> = {
    Completed: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
        <div>
          <h3 className="font-bold text-slate-800">Recent Bookings</h3>
          <p className="mt-1 text-sm text-slate-500">
            Latest customer service requests
          </p>
        </div>

        <Link
          to="/bookings"
          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-4">Booking ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Service</th>
              <th className="px-6 py-4">Provider</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {recentBookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-6 py-4 font-medium text-blue-600">
                  {booking.id}
                </td>
                <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                  {booking.customer}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                  {booking.service}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                  {booking.provider}
                </td>
                <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700">
                  {booking.amount}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[booking.status]
                    }`}
                  >
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}