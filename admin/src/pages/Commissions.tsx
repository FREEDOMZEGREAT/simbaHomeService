
import { useMemo, useState } from "react";
import { Search, Eye, X } from "lucide-react";

type CommissionStatus = "Pending" | "Calculated" | "Settled" | "Reversed";

type Commission = {
  id: string;
  bookingReference: string;
  customer: string;
  provider: string;
  service: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  providerEarnings: number;
  status: CommissionStatus;
  date: string;
};

const initialCommissions: Commission[] = [
  {
    id: "COM-2026-001",
    bookingReference: "BKG-2026-104",
    customer: "Abebe Kebede",
    provider: "Dawit Plumbing",
    service: "Plumbing Repair",
    grossAmount: 2500,
    commissionRate: 10,
    commissionAmount: 250,
    providerEarnings: 2250,
    status: "Settled",
    date: "2026-12-08",
  },
  {
    id: "COM-2026-002",
    bookingReference: "BKG-2026-105",
    customer: "Sara Ahmed",
    provider: "Mekdes Cleaning",
    service: "Home Cleaning",
    grossAmount: 1800,
    commissionRate: 10,
    commissionAmount: 180,
    providerEarnings: 1620,
    status: "Pending",
    date: "2026-12-09",
  },
  {
    id: "COM-2026-003",
    bookingReference: "BKG-2026-106",
    customer: "Daniel Tesfaye",
    provider: "Biniyam Electrical",
    service: "Electrical Repair",
    grossAmount: 3200,
    commissionRate: 12,
    commissionAmount: 384,
    providerEarnings: 2816,
    status: "Calculated",
    date: "2026-12-09",
  },
  {
    id: "COM-2026-004",
    bookingReference: "BKG-2026-081",
    customer: "Hana Bekele",
    provider: "Abebe Cleaning",
    service: "Deep Cleaning",
    grossAmount: 1500,
    commissionRate: 10,
    commissionAmount: 150,
    providerEarnings: 1350,
    status: "Reversed",
    date: "2026-12-05",
  },
];

const formatETB = (amount: number) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(amount);

const statusStyles: Record<CommissionStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-700",
  Calculated: "bg-blue-100 text-blue-700",
  Settled: "bg-green-100 text-green-700",
  Reversed: "bg-red-100 text-red-700",
};

export default function Commissions() {
  const [commissions] = useState(initialCommissions);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCommission, setSelectedCommission] =
    useState<Commission | null>(null);

  const filteredCommissions = useMemo(() => {
    return commissions.filter((commission) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        commission.id,
        commission.bookingReference,
        commission.customer,
        commission.provider,
        commission.service,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || commission.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [commissions, search, statusFilter]);

  const totalCommission = commissions
    .filter((item) => item.status !== "Reversed")
    .reduce((sum, item) => sum + item.commissionAmount, 0);

  const pendingCommission = commissions
    .filter((item) => item.status === "Pending")
    .reduce((sum, item) => sum + item.commissionAmount, 0);

  const settledCommission = commissions
    .filter((item) => item.status === "Settled")
    .reduce((sum, item) => sum + item.commissionAmount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Commission Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor platform commissions earned from provider bookings.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Commission</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {formatETB(totalCommission)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Pending Commission</p>
          <h2 className="mt-2 text-2xl font-bold text-yellow-600">
            {formatETB(pendingCommission)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Settled Commission</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {formatETB(settledCommission)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Commission Records</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {commissions.length}
          </h2>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search commission, booking, customer or provider..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border bg-white px-4 py-2.5 outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Calculated">Calculated</option>
          <option value="Settled">Settled</option>
          <option value="Reversed">Reversed</option>
        </select>
      </div>

      {/* COMMISSION TABLE */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">Commission ID</th>
                <th className="px-5 py-4 font-semibold">Booking</th>
                <th className="px-5 py-4 font-semibold">Provider</th>
                <th className="px-5 py-4 font-semibold">Gross Amount</th>
                <th className="px-5 py-4 font-semibold">Rate</th>
                <th className="px-5 py-4 font-semibold">Commission</th>
                <th className="px-5 py-4 font-semibold">Provider Earnings</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCommissions.map((commission) => (
                <tr key={commission.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {commission.id}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {commission.bookingReference}
                  </td>
                  <td className="px-5 py-4 text-gray-700">
                    {commission.provider}
                  </td>
                  <td className="px-5 py-4">
                    {formatETB(commission.grossAmount)}
                  </td>
                  <td className="px-5 py-4">
                    {commission.commissionRate}%
                  </td>
                  <td className="px-5 py-4 font-semibold text-gray-900">
                    {formatETB(commission.commissionAmount)}
                  </td>
                  <td className="px-5 py-4">
                    {formatETB(commission.providerEarnings)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[commission.status]}`}
                    >
                      {commission.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedCommission(commission)}
                      className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCommissions.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No commission records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* COMMISSION DETAILS MODAL */}
      {selectedCommission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Commission Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedCommission.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedCommission(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Booking Reference</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.bookingReference}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Transaction Date</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.date}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.customer}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Provider</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.provider}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Service</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.service}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Commission Rate</p>
                  <p className="mt-1 font-medium">
                    {selectedCommission.commissionRate}%
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Gross Amount</span>
                  <span className="font-medium">
                    {formatETB(selectedCommission.grossAmount)}
                  </span>
                </div>

                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Platform Commission</span>
                  <span className="font-semibold text-blue-600">
                    {formatETB(selectedCommission.commissionAmount)}
                  </span>
                </div>

                <div className="mt-2 flex justify-between border-t pt-3">
                  <span className="font-semibold">Provider Earnings</span>
                  <span className="font-bold text-green-600">
                    {formatETB(selectedCommission.providerEarnings)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Commission Status</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[selectedCommission.status]}`}
                >
                  {selectedCommission.status}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedCommission(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
