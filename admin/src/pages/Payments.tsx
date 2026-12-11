
import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";

type PaymentStatus =
  | "Successful"
  | "Pending"
  | "Failed"
  | "Refunded";

type Payment = {
  id: number;
  transactionReference: string;
  bookingReference: string;
  customer: string;
  provider: string;
  paymentMethod: string;
  amount: number;
  status: PaymentStatus;
  transactionDate: string;
  providerReference: string;
};

const initialPayments: Payment[] = [
  {
    id: 1,
    transactionReference: "TXN-2026-001",
    bookingReference: "BKG-2026-104",
    customer: "Abebe Kebede",
    provider: "Dawit Plumbing",
    paymentMethod: "Telebirr",
    amount: 2500,
    status: "Successful",
    transactionDate: "2026-12-08",
    providerReference: "TB-REF-10001",
  },
  {
    id: 2,
    transactionReference: "TXN-2026-002",
    bookingReference: "BKG-2026-105",
    customer: "Sara Ahmed",
    provider: "Mekdes Cleaning",
    paymentMethod: "CBE Birr",
    amount: 1800,
    status: "Pending",
    transactionDate: "2026-12-09",
    providerReference: "CBE-REF-10002",
  },
  {
    id: 3,
    transactionReference: "TXN-2026-003",
    bookingReference: "BKG-2026-106",
    customer: "Daniel Tesfaye",
    provider: "Biniyam Electrical",
    paymentMethod: "Telebirr",
    amount: 3200,
    status: "Failed",
    transactionDate: "2026-12-09",
    providerReference: "TB-REF-10003",
  },
  {
    id: 4,
    transactionReference: "TXN-2026-004",
    bookingReference: "BKG-2026-081",
    customer: "Hana Bekele",
    provider: "Abebe Cleaning",
    paymentMethod: "Bank Transfer",
    amount: 1500,
    status: "Refunded",
    transactionDate: "2026-12-05",
    providerReference: "BANK-REF-10004",
  },
];

const statusStyles: Record<PaymentStatus, string> = {
  Successful: "bg-green-100 text-green-700",
  Pending: "bg-amber-100 text-amber-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-slate-100 text-slate-700",
};

const formatETB = (amount: number) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(amount);

export default function Payments() {
  const [payments] = useState<Payment[]>(initialPayments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const query = search.toLowerCase();

      const matchesSearch =
        payment.transactionReference.toLowerCase().includes(query) ||
        payment.bookingReference.toLowerCase().includes(query) ||
        payment.customer.toLowerCase().includes(query) ||
        payment.provider.toLowerCase().includes(query) ||
        payment.providerReference.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const totalSuccessful = payments
    .filter((p) => p.status === "Successful")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalFailed = payments.filter(
    (p) => p.status === "Failed"
  ).length;

  const stats = [
    { label: "Successful Payments", value: formatETB(totalSuccessful) },
    { label: "Pending Payments", value: formatETB(totalPending) },
    { label: "Failed Payments", value: totalFailed.toString() },
    { label: "Total Transactions", value: payments.length.toString() },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Financial Administration
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor transactions, commissions, refunds, and provider payouts.
        </p>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search transaction, booking, customer, or provider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="All">All Statuses</option>
          <option value="Successful">Successful</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-bold text-slate-800">
            Payment Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredPayments.length} transactions found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Transaction</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {payment.transactionReference}
                    <p className="mt-1 text-xs text-slate-400">
                      {payment.bookingReference}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {payment.customer}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {payment.provider}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {payment.paymentMethod}
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {formatETB(payment.amount)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {payment.transactionDate}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(payment)}
                      className="flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No payment transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Transaction Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedPayment.transactionReference}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 p-6">
              {[
                ["Booking Reference", selectedPayment.bookingReference],
                ["Customer", selectedPayment.customer],
                ["Provider", selectedPayment.provider],
                ["Payment Method", selectedPayment.paymentMethod],
                ["Provider Reference", selectedPayment.providerReference],
                ["Transaction Date", selectedPayment.transactionDate],
                ["Amount", formatETB(selectedPayment.amount)],
                ["Status", selectedPayment.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="text-right font-medium text-slate-800">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-slate-200 p-5">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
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
