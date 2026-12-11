
import { useMemo, useState } from "react";
import { Search, Eye, X } from "lucide-react";

type EarningStatus = "Pending" | "Approved" | "Paid";

type PayoutStatus =
  | "Requested"
  | "Approved"
  | "Processing"
  | "Paid"
  | "Failed"
  | "Reconciled";

type Earning = {
  id: string;
  bookingReference: string;
  provider: string;
  grossBookingAmount: number;
  discount: number;
  taxesAndFees: number;
  commission: number;
  refunds: number;
  adjustments: number;
  netEarnings: number;
  status: EarningStatus;
  serviceCompleted: boolean;
  disputeHold: boolean;
  date: string;
};

type Payout = {
  id: string;
  provider: string;
  providerType: "Individual" | "Company";
  amount: number;
  method: string;
  accountReference: string;
  requestedDate: string;
  processedDate: string | null;
  transactionReference: string;
  status: PayoutStatus;
  failureReason?: string;
};

const initialEarnings: Earning[] = [
  {
    id: "ERN-2026-001",
    bookingReference: "BKG-2026-104",
    provider: "Dawit Plumbing",
    grossBookingAmount: 2500,
    discount: 0,
    taxesAndFees: 0,
    commission: 250,
    refunds: 0,
    adjustments: 0,
    netEarnings: 2250,
    status: "Approved",
    serviceCompleted: true,
    disputeHold: false,
    date: "2026-12-08",
  },
  {
    id: "ERN-2026-002",
    bookingReference: "BKG-2026-105",
    provider: "Mekdes Cleaning",
    grossBookingAmount: 1800,
    discount: 100,
    taxesAndFees: 0,
    commission: 170,
    refunds: 0,
    adjustments: 0,
    netEarnings: 1530,
    status: "Pending",
    serviceCompleted: false,
    disputeHold: false,
    date: "2026-12-09",
  },
  {
    id: "ERN-2026-003",
    bookingReference: "BKG-2026-106",
    provider: "Biniyam Electrical",
    grossBookingAmount: 3200,
    discount: 0,
    taxesAndFees: 0,
    commission: 384,
    refunds: 0,
    adjustments: 100,
    netEarnings: 2916,
    status: "Approved",
    serviceCompleted: true,
    disputeHold: false,
    date: "2026-12-09",
  },
  {
    id: "ERN-2026-004",
    bookingReference: "BKG-2026-081",
    provider: "Abebe Cleaning",
    grossBookingAmount: 1500,
    discount: 0,
    taxesAndFees: 0,
    commission: 150,
    refunds: 1500,
    adjustments: 0,
    netEarnings: -150,
    status: "Pending",
    serviceCompleted: true,
    disputeHold: true,
    date: "2026-12-05",
  },
  {
    id: "ERN-2026-005",
    bookingReference: "BKG-2026-077",
    provider: "Dawit Plumbing",
    grossBookingAmount: 2000,
    discount: 0,
    taxesAndFees: 0,
    commission: 200,
    refunds: 0,
    adjustments: 0,
    netEarnings: 1800,
    status: "Paid",
    serviceCompleted: true,
    disputeHold: false,
    date: "2026-12-03",
  },
];

const initialPayouts: Payout[] = [
  {
    id: "PAY-2026-001",
    provider: "Dawit Plumbing",
    providerType: "Company",
    amount: 1800,
    method: "Bank Transfer",
    accountReference: "**** **** 4521",
    requestedDate: "2026-12-03",
    processedDate: "2026-12-04",
    transactionReference: "BANK-PAY-10001",
    status: "Paid",
  },
  {
    id: "PAY-2026-002",
    provider: "Biniyam Electrical",
    providerType: "Individual",
    amount: 2916,
    method: "Telebirr",
    accountReference: "**** *** 782",
    requestedDate: "2026-12-09",
    processedDate: null,
    transactionReference: "TB-PAY-10002",
    status: "Processing",
  },
  {
    id: "PAY-2026-003",
    provider: "Mekdes Cleaning",
    providerType: "Company",
    amount: 1530,
    method: "CBE Birr",
    accountReference: "**** **** 2390",
    requestedDate: "2026-12-09",
    processedDate: null,
    transactionReference: "CBE-PAY-10003",
    status: "Requested",
  },
  {
    id: "PAY-2026-004",
    provider: "Abebe Cleaning",
    providerType: "Individual",
    amount: 1200,
    method: "Bank Transfer",
    accountReference: "**** **** 9012",
    requestedDate: "2026-12-07",
    processedDate: null,
    transactionReference: "BANK-PAY-10004",
    status: "Failed",
    failureReason: "Payment provider rejected the transaction.",
  },
  {
    id: "PAY-2026-005",
    provider: "Dawit Plumbing",
    providerType: "Company",
    amount: 2250,
    method: "Bank Transfer",
    accountReference: "**** **** 4521",
    requestedDate: "2026-12-10",
    processedDate: "2026-12-10",
    transactionReference: "BANK-PAY-10005",
    status: "Reconciled",
  },
];

const formatETB = (amount: number) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(amount);

const earningStatusStyles: Record<EarningStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-700",
  Approved: "bg-blue-100 text-blue-700",
  Paid: "bg-green-100 text-green-700",
};

const payoutStatusStyles: Record<PayoutStatus, string> = {
  Requested: "bg-yellow-100 text-yellow-700",
  Approved: "bg-blue-100 text-blue-700",
  Processing: "bg-purple-100 text-purple-700",
  Paid: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
  Reconciled: "bg-teal-100 text-teal-700",
};

export default function Earnings() {
  const [earnings] = useState(initialEarnings);
  const [payouts] = useState(initialPayouts);

  const [search, setSearch] = useState("");
  const [earningFilter, setEarningFilter] = useState("All");
  const [payoutFilter, setPayoutFilter] = useState("All");

  const [selectedEarning, setSelectedEarning] =
    useState<Earning | null>(null);

  const [selectedPayout, setSelectedPayout] =
    useState<Payout | null>(null);

  const totalEarnings = earnings
    .filter((item) => item.netEarnings > 0)
    .reduce((sum, item) => sum + item.netEarnings, 0);

  const pendingEarnings = earnings
    .filter((item) => item.status === "Pending")
    .reduce((sum, item) => sum + Math.max(item.netEarnings, 0), 0);

  const approvedEarnings = earnings
    .filter((item) => item.status === "Approved")
    .reduce((sum, item) => sum + item.netEarnings, 0);

  const paidEarnings = earnings
    .filter((item) => item.status === "Paid")
    .reduce((sum, item) => sum + item.netEarnings, 0);

  const totalPayouts = payouts
    .filter((item) => item.status === "Paid" || item.status === "Reconciled")
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredEarnings = useMemo(() => {
    return earnings.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.bookingReference,
        item.provider,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        earningFilter === "All" || item.status === earningFilter;

      return matchesSearch && matchesStatus;
    });
  }, [earnings, search, earningFilter]);

  const filteredPayouts = useMemo(() => {
    return payouts.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        item.id,
        item.provider,
        item.transactionReference,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        payoutFilter === "All" || item.status === payoutFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payouts, search, payoutFilter]);

  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Provider Earnings & Payouts
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor provider earnings, deductions, payout requests and settlement history.
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Net Earnings</p>
          <h2 className="mt-2 text-xl font-bold text-gray-900">
            {formatETB(totalEarnings)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Pending Earnings</p>
          <h2 className="mt-2 text-xl font-bold text-yellow-600">
            {formatETB(pendingEarnings)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Approved Earnings</p>
          <h2 className="mt-2 text-xl font-bold text-blue-600">
            {formatETB(approvedEarnings)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Paid Earnings</p>
          <h2 className="mt-2 text-xl font-bold text-green-600">
            {formatETB(paidEarnings)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Completed Payouts</p>
          <h2 className="mt-2 text-xl font-bold text-gray-900">
            {formatETB(totalPayouts)}
          </h2>
        </div>
      </div>

      {/* SHARED SEARCH */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by provider, booking, earnings ID, payout ID or transaction reference..."
          className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-blue-500"
        />
      </div>

      {/* PROVIDER EARNINGS */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Provider Earnings
            </h2>
            <p className="text-sm text-gray-500">
              Booking revenue, deductions and provider net earnings.
            </p>
          </div>

          <select
            value={earningFilter}
            onChange={(e) => setEarningFilter(e.target.value)}
            className="rounded-lg border bg-white px-4 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="All">All Earnings</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Earning ID</th>
                  <th className="px-5 py-4 font-semibold">Booking</th>
                  <th className="px-5 py-4 font-semibold">Provider</th>
                  <th className="px-5 py-4 font-semibold">Gross Amount</th>
                  <th className="px-5 py-4 font-semibold">Commission</th>
                  <th className="px-5 py-4 font-semibold">Net Earnings</th>
                  <th className="px-5 py-4 font-semibold">Eligibility</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredEarnings.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">
                      {item.id}
                    </td>
                    <td className="px-5 py-4">{item.bookingReference}</td>
                    <td className="px-5 py-4">{item.provider}</td>
                    <td className="px-5 py-4">
                      {formatETB(item.grossBookingAmount)}
                    </td>
                    <td className="px-5 py-4">
                      {formatETB(item.commission)}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {formatETB(item.netEarnings)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.serviceCompleted && !item.disputeHold
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.disputeHold
                          ? "Dispute Hold"
                          : item.serviceCompleted
                            ? "Completed"
                            : "Awaiting Completion"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${earningStatusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedEarning(item)}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredEarnings.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-10 text-center text-gray-500">
                      No earnings records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PAYOUT RECORDS */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payout Records
            </h2>
            <p className="text-sm text-gray-500">
              Review provider payout requests and settlement history.
            </p>
          </div>

          <select
            value={payoutFilter}
            onChange={(e) => setPayoutFilter(e.target.value)}
            className="rounded-lg border bg-white px-4 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="All">All Payout Statuses</option>
            <option value="Requested">Requested</option>
            <option value="Approved">Approved</option>
            <option value="Processing">Processing</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Reconciled">Reconciled</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Payout ID</th>
                  <th className="px-5 py-4 font-semibold">Provider</th>
                  <th className="px-5 py-4 font-semibold">Provider Type</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Method</th>
                  <th className="px-5 py-4 font-semibold">Requested Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPayouts.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">
                      {item.id}
                    </td>
                    <td className="px-5 py-4">{item.provider}</td>
                    <td className="px-5 py-4">{item.providerType}</td>
                    <td className="px-5 py-4 font-semibold">
                      {formatETB(item.amount)}
                    </td>
                    <td className="px-5 py-4">{item.method}</td>
                    <td className="px-5 py-4">{item.requestedDate}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${payoutStatusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedPayout(item)}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredPayouts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center text-gray-500">
                      No payout records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* EARNING DETAILS MODAL */}
      {selectedEarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Earnings Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedEarning.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedEarning(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Provider</p>
                <p className="mt-1 font-medium">{selectedEarning.provider}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Booking Reference</p>
                <p className="mt-1 font-medium">
                  {selectedEarning.bookingReference}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="mt-1 font-medium">{selectedEarning.date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Earning Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${earningStatusStyles[selectedEarning.status]}`}
                >
                  {selectedEarning.status}
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-lg bg-gray-50 p-4">
              {[
                ["Gross Booking Amount", selectedEarning.grossBookingAmount],
                ["Discount", -selectedEarning.discount],
                ["Taxes and Fees", selectedEarning.taxesAndFees],
                ["Marketplace Commission", -selectedEarning.commission],
                ["Refunds", -selectedEarning.refunds],
                ["Adjustments", selectedEarning.adjustments],
              ].map(([label, amount]) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <span className="text-sm text-gray-600">{label}</span>
                  <span className="text-sm font-medium">
                    {formatETB(Number(amount))}
                  </span>
                </div>
              ))}

              <div className="mt-2 flex justify-between border-t pt-3">
                <span className="font-semibold">Net Earnings</span>
                <span className="font-bold text-green-600">
                  {formatETB(selectedEarning.netEarnings)}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-sm font-semibold text-gray-700">
                Settlement Eligibility
              </p>
              <p className="text-sm text-gray-600">
                Service completion:{" "}
                {selectedEarning.serviceCompleted ? "Confirmed" : "Not confirmed"}
              </p>
              <p className="text-sm text-gray-600">
                Dispute or refund hold:{" "}
                {selectedEarning.disputeHold ? "Active" : "None"}
              </p>
              <p className="text-sm text-gray-500">
                Eligibility must be verified against the authoritative ServiceOps
                completion and dispute records before payout approval.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedEarning(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYOUT DETAILS MODAL */}
      {selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Payout Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedPayout.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedPayout(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Provider</p>
                <p className="mt-1 font-medium">{selectedPayout.provider}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Provider Type</p>
                <p className="mt-1 font-medium">{selectedPayout.providerType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="mt-1 font-medium">{selectedPayout.method}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Account Reference</p>
                <p className="mt-1 font-medium">
                  {selectedPayout.accountReference}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Requested Date</p>
                <p className="mt-1 font-medium">
                  {selectedPayout.requestedDate}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Processed Date</p>
                <p className="mt-1 font-medium">
                  {selectedPayout.processedDate ?? "Not processed"}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Payout Amount</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatETB(selectedPayout.amount)}
              </p>
              <div className="mt-3 border-t pt-3">
                <p className="text-sm text-gray-500">Transaction Reference</p>
                <p className="mt-1 break-all font-medium">
                  {selectedPayout.transactionReference}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm text-gray-500">Payout Status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${payoutStatusStyles[selectedPayout.status]}`}
              >
                {selectedPayout.status}
              </span>
            </div>

            {selectedPayout.failureReason && (
              <div className="mt-4 rounded-lg bg-red-50 p-3">
                <p className="text-sm font-semibold text-red-700">
                  Failure Reason
                </p>
                <p className="mt-1 text-sm text-red-600">
                  {selectedPayout.failureReason}
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedPayout(null)}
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
