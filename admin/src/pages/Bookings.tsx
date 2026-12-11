
import { useState } from "react";
import {
  Search,
  Eye,
  X,
} from "lucide-react";

type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "In Progress"
  | "Completed"
  | "Cancelled";

type Booking = {
  id: string;
  customer: string;
  provider: string;
  service: string;
  date: string;
  amount: number;
  status: BookingStatus;
};

const initialBookings: Booking[] = [
  {
    id: "BK-1001",
    customer: "Abebe Kebede",
    provider: "Dawit Tesfaye",
    service: "Plumbing",
    date: "2026-12-10",
    amount: 1500,
    status: "Pending",
  },
  {
    id: "BK-1002",
    customer: "Sara Ahmed",
    provider: "Clean Home Services",
    service: "Home Cleaning",
    date: "2026-12-11",
    amount: 2000,
    status: "Confirmed",
  },
  {
    id: "BK-1003",
    customer: "Hana Bekele",
    provider: "Power Solutions",
    service: "Electrical Repair",
    date: "2026-12-12",
    amount: 3500,
    status: "In Progress",
  },
  {
    id: "BK-1004",
    customer: "Dawit Girma",
    provider: "Pro Painters",
    service: "Painting",
    date: "2026-12-13",
    amount: 4500,
    status: "Completed",
  },
  {
    id: "BK-1005",
    customer: "Mekdes Alemu",
    provider: "Abebe Kebede",
    service: "Carpentry",
    date: "2026-12-14",
    amount: 2500,
    status: "Cancelled",
  },
];

export default function Bookings() {
  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const updateStatus = (id: string, status: BookingStatus) => {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === id ? { ...booking, status } : booking
      )
    );

    setSelectedBooking((current) =>
      current?.id === id ? { ...current, status } : current
    );
  };

  const filteredBookings = bookings.filter((booking) => {
    const query = search.toLowerCase();

    const matchesSearch =
      booking.id.toLowerCase().includes(query) ||
      booking.customer.toLowerCase().includes(query) ||
      booking.provider.toLowerCase().includes(query);

    const matchesStatus =
      filter === "All" || booking.status === filter;

    return matchesSearch && matchesStatus;
  });

  const statusStyles: Record<BookingStatus, string> = {
    Pending: "bg-yellow-100 text-yellow-700",
    Confirmed: "bg-blue-100 text-blue-700",
    "In Progress": "bg-purple-100 text-purple-700",
    Completed: "bg-green-100 text-green-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  const counts = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "Pending").length,
    progress: bookings.filter((b) => b.status === "In Progress").length,
    completed: bookings.filter((b) => b.status === "Completed").length,
  };

  const formatETB = (amount: number) =>
    `ETB ${amount.toLocaleString("en-US")}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Bookings Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage customer service bookings.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Bookings", value: counts.total },
          { label: "Pending", value: counts.pending },
          { label: "In Progress", value: counts.progress },
          { label: "Completed", value: counts.completed },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Booking table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
          <div>
            <h2 className="font-bold text-slate-800">All Bookings</h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage service requests.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bookings..."
                className="w-full py-2 text-sm outline-none sm:w-48"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Booking ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-blue-600">
                    {booking.id}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {booking.customer}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {booking.provider}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {booking.service}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {booking.date}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                    {formatETB(booking.amount)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      title="View booking"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking details */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Booking Details
              </h2>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["Booking ID", selectedBooking.id],
                ["Customer", selectedBooking.customer],
                ["Provider", selectedBooking.provider],
                ["Service", selectedBooking.service],
                ["Date", selectedBooking.date],
                ["Amount", formatETB(selectedBooking.amount)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="font-medium text-slate-800">{value}</p>
                </div>
              ))}

              <div>
                <label className="mb-2 block text-xs text-slate-400">
                  Booking Status
                </label>

                <select
                  value={selectedBooking.status}
                  onChange={(e) =>
                    updateStatus(
                      selectedBooking.id,
                      e.target.value as BookingStatus
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-7 w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
