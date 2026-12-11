
import { useMemo, useState } from "react";
import { Search, Eye, X } from "lucide-react";

type RefundStatus =
  | "Requested"
  | "Under Review"
  | "Approved"
  | "Rejected"
  | "Processed";

type Refund = {
  id: string;
  bookingReference: string;
  customer: string;
  provider: string;
  originalAmount: number;
  refundAmount: number;
  reason: string;
  paymentMethod: string;
  paymentReference: string;
  requestedDate: string;
  status: RefundStatus;
};

const initialRefunds: Refund[] = [
  {
    id: "REF-2026-001",
    bookingReference: "BKG-2026-104",
    customer: "Abebe Kebede",
    provider: "Dawit Plumbing",
    originalAmount: 2500,
    refundAmount: 2500,
    reason: "Service was not completed.",
    paymentMethod: "Telebirr",
    paymentReference: "TB-REF-10001",
    requestedDate: "2026-12-08",
    status: "Requested",
  },
  {
    id: "REF-2026-002",
    bookingReference: "BKG-2026-105",
    customer: "Sara Ahmed",
    provider: "Mekdes Cleaning",
    originalAmount: 1800,
    refundAmount: 900,
    reason: "Customer reported poor service quality.",
    paymentMethod: "CBE Birr",
    paymentReference: "CBE-REF-10002",
    requestedDate: "2026-12-09",
    status: "Under Review",
  },
  {
    id: "REF-2026-003",
    bookingReference: "BKG-2026-106",
    customer: "Daniel Tesfaye",
    provider: "Biniyam Electrical",
    originalAmount: 3200,
    refundAmount: 3200,
    reason: "Duplicate payment.",
    paymentMethod: "Telebirr",
    paymentReference: "TB-REF-10003",
    requestedDate: "2026-12-09",
    status: "Approved",
  },
  {
    id: "REF-2026-004",
    bookingReference: "BKG-2026-081",
    customer: "Hana Bekele",
    provider: "Abebe Cleaning",
    originalAmount: 1500,
    refundAmount: 1500,
    reason: "Refund request did not meet the refund policy.",
    paymentMethod: "Bank Transfer",
    paymentReference: "BANK-REF-10004",
    requestedDate: "2026-12-05",
    status: "Rejected",
  },
  {
    id: "REF-2026-005",
    bookingReference: "BKG-2026-077",
    customer: "Marta Solomon",
    provider: "Dawit Plumbing",
    originalAmount: 2000,
    refundAmount: 1200,
    reason: "Partial refund agreed after dispute resolution.",
    paymentMethod: "Telebirr",
    paymentReference: "TB-REF-10005",
    requestedDate: "2026-12-03",
    status: "Processed",
  },
];

const formatETB = (amount: number) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(amount);

const statusStyles: Record<RefundStatus, string> = {
  Requested: "bg-yellow-100 text-yellow-700",
  "Under Review": "bg-blue-100 text-blue-700",
  Approved: "bg-purple-100 text-purple-700",
  Rejected: "bg-red-100 text-red-700",
  Processed: "bg-green-100 text-green-700",
};

export default function Refunds() {
  const [refunds] = useState(initialRefunds);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);

  const filteredRefunds = useMemo(() => {
    return refunds.filter((refund) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        refund.id,
        refund.bookingReference,
        refund.customer,
        refund.provider,
        refund.paymentReference,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || refund.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [refunds, search, statusFilter]);

  const pendingRefunds = refunds
    .filter(
      (refund) =>
        refund.status === "Requested" || refund.status === "Under Review"
    )
    .reduce((sum, refund) => sum + refund.refundAmount, 0);

  const processedRefunds = refunds
    .filter((refund) => refund.status === "Processed")
    .reduce((sum, refund) => sum + refund.refundAmount, 0);

  const approvedCount = refunds.filter(
    (refund) => refund.status === "Approved"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Refund Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review customer refund requests and monitor refund transactions.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Refund Requests</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {refunds.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Pending Refund Amount</p>
          <h2 className="mt-2 text-2xl font-bold text-yellow-600">
            {formatETB(pendingRefunds)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Processed Refund Amount</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {formatETB(processedRefunds)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Approved Requests</p>
          <h2 className="mt-2 text-2xl font-bold text-purple-600">
            {approvedCount}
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
            placeholder="Search refund, booking, customer or provider..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border bg-white px-4 py-2.5 outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          <option value="Requested">Requested</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Processed">Processed</option>
        </select>
      </div>

      {/* REFUNDS TABLE */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">Refund ID</th>
                <th className="px-5 py-4 font-semibold">Booking</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Provider</th>
                <th className="px-5 py-4 font-semibold">Original Amount</th>
                <th className="px-5 py-4 font-semibold">Refund Amount</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRefunds.map((refund) => (
                <tr key={refund.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {refund.id}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {refund.bookingReference}
                  </td>
                  <td className="px-5 py-4">{refund.customer}</td>
                  <td className="px-5 py-4">{refund.provider}</td>
                  <td className="px-5 py-4">
                    {formatETB(refund.originalAmount)}
                  </td>
                  <td className="px-5 py-4 font-semibold">
                    {formatETB(refund.refundAmount)}
                  </td>
                  <td className="px-5 py-4">{refund.requestedDate}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[refund.status]}`}
                    >
                      {refund.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedRefund(refund)}
                      className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRefunds.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No refund records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* REFUND DETAILS MODAL */}
      {selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Refund Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedRefund.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedRefund(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Booking Reference</p>
                <p className="mt-1 font-medium">
                  {selectedRefund.bookingReference}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Requested Date</p>
                <p className="mt-1 font-medium">
                  {selectedRefund.requestedDate}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Customer</p>
                <p className="mt-1 font-medium">{selectedRefund.customer}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Provider</p>
                <p className="mt-1 font-medium">{selectedRefund.provider}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="mt-1 font-medium">
                  {selectedRefund.paymentMethod}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Payment Reference</p>
                <p className="mt-1 break-all font-medium">
                  {selectedRefund.paymentReference}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Original Amount</span>
                <span className="font-medium">
                  {formatETB(selectedRefund.originalAmount)}
                </span>
              </div>

              <div className="flex justify-between border-t pt-3">
                <span className="font-semibold">Requested Refund</span>
                <span className="font-bold text-blue-600">
                  {formatETB(selectedRefund.refundAmount)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-gray-700">
                Refund Reason
              </p>
              <p className="mt-2 rounded-lg border p-3 text-sm text-gray-600">
                {selectedRefund.reason}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm text-gray-500">Refund Status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[selectedRefund.status]}`}
              >
                {selectedRefund.status}
              </span>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedRefund(null)}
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
