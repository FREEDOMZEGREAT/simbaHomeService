import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";

type ResolutionOutcome =
  | "Pending"
  | "No Action Required"
  | "Provider Warning"
  | "Customer Warning"
  | "Partial Refund"
  | "Full Refund"
  | "Provider Compensation Adjustment"
  | "Booking Cancellation"
  | "Provider Suspension"
  | "Further Investigation";

type DisputeStatus = "Open" | "Under Investigation" | "Resolved" | "Closed";

type Dispute = {
  id: number;
  complaintNumber: string;
  bookingReference: string;
  customer: string;
  provider: string;
  category: string;
  description: string;
  submittedDate: string;
  assignedAdmin: string;
  status: DisputeStatus;
  priority: "Low" | "Medium" | "High";
  resolution: string;
  internalNotes: string[];
  resolutionOutcome: ResolutionOutcome;
};

const initialDisputes: Dispute[] = [
  {
    id: 1,
    complaintNumber: "DSP-2026-001",
    bookingReference: "BKG-2026-104",
    customer: "Abebe Kebede",
    provider: "Dawit Plumbing",
    category: "Service not completed",
    description: "The provider left before completing the plumbing work.",
    submittedDate: "2026-12-08",
    assignedAdmin: "Admin User",
    status: "Open",
    priority: "High",
    resolution: "Pending",
    internalNotes: [],
    resolutionOutcome: "Pending",
  },
  {
    id: 2,
    complaintNumber: "DSP-2026-002",
    bookingReference: "BKG-2026-098",
    customer: "Sara Ahmed",
    provider: "Mekdes Cleaning",
    category: "Poor service quality",
    description: "The cleaning service did not meet the expected quality.",
    submittedDate: "2026-12-07",
    assignedAdmin: "Admin User",
    status: "Under Investigation",
    priority: "Medium",
    resolution: "Pending",
    internalNotes: [],
    resolutionOutcome: "Pending",
  },
  {
    id: 3,
    complaintNumber: "DSP-2026-003",
    bookingReference: "BKG-2026-081",
    customer: "Daniel Tesfaye",
    provider: "Biniyam Electrical",
    category: "Incorrect price",
    description: "The provider requested an additional payment.",
    submittedDate: "2026-12-05",
    assignedAdmin: "Admin User",
    status: "Resolved",
    priority: "Low",
    resolution: "Provider issued a price correction.",
    internalNotes: [],
    resolutionOutcome: "Provider Warning",
  },
];

const statusStyles: Record<DisputeStatus, string> = {
  Open: "bg-red-100 text-red-700",
  "Under Investigation": "bg-amber-100 text-amber-700",
  Resolved: "bg-green-100 text-green-700",
  Closed: "bg-slate-100 text-slate-700",
};

export default function Disputes() {
  const [disputes, setDisputes] = useState<Dispute[]>(initialDisputes);

  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);

  const [newNote, setNewNote] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const updateSelectedDispute = (updates: Partial<Dispute>) => {
    if (!selectedDispute) return;

    const updatedDispute = {
      ...selectedDispute,
      ...updates,
    };

    setSelectedDispute(updatedDispute);

    setDisputes((current) =>
      current.map((dispute) =>
        dispute.id === updatedDispute.id ? updatedDispute : dispute,
      ),
    );
  };

  const addInternalNote = () => {
    if (!selectedDispute || !newNote.trim()) return;

    updateSelectedDispute({
      internalNotes: [...selectedDispute.internalNotes, newNote.trim()],
    });

    setNewNote("");
  };

  const filteredDisputes = useMemo(() => {
    return disputes.filter((dispute) => {
      const matchesSearch =
        dispute.complaintNumber.toLowerCase().includes(search.toLowerCase()) ||
        dispute.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
        dispute.customer.toLowerCase().includes(search.toLowerCase()) ||
        dispute.provider.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || dispute.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [disputes, search, statusFilter]);

  const stats = [
    {
      label: "Total Disputes",
      value: disputes.length,
      color: "text-slate-800",
    },
    {
      label: "Open Cases",
      value: disputes.filter((d) => d.status === "Open").length,
      color: "text-red-600",
    },
    {
      label: "Under Investigation",
      value: disputes.filter((d) => d.status === "Under Investigation").length,
      color: "text-amber-600",
    },
    {
      label: "Resolved Cases",
      value: disputes.filter(
        (d) => d.status === "Resolved" || d.status === "Closed",
      ).length,
      color: "text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dispute Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review complaints, investigate cases, and manage resolutions.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <h2 className={`mt-2 text-2xl font-bold ${item.color}`}>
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
            placeholder="Search complaint, booking, customer, or provider..."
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
          <option value="Open">Open</option>
          <option value="Under Investigation">Under Investigation</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Disputes Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-bold text-slate-800">Dispute Cases</h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredDisputes.length} cases found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Complaint</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Resolution</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredDisputes.map((dispute) => (
                <tr key={dispute.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {dispute.complaintNumber}
                    <p className="mt-1 text-xs text-slate-400">
                      {dispute.bookingReference}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {dispute.customer}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {dispute.provider}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {dispute.category}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        dispute.priority === "High"
                          ? "bg-red-100 text-red-700"
                          : dispute.priority === "Medium"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {dispute.priority}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[dispute.status]}`}
                    >
                      {dispute.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {dispute.resolutionOutcome}
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {dispute.submittedDate}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      className="flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
                      onClick={() => {
                        setSelectedDispute(dispute);
                        setNewNote("");
                      }}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredDisputes.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No dispute cases match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DISPUTE DETAILS MODAL */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Dispute Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedDispute.complaintNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Complaint Information */}
              <section>
                <h3 className="mb-4 font-semibold text-slate-800">
                  Complaint Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Booking Reference</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.bookingReference}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Submission Date</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.submittedDate}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Customer</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Provider</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.provider}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Complaint Category</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.category}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Priority</p>
                    <p className="mt-1 font-medium text-slate-800">
                      {selectedDispute.priority}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Complaint Description
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {selectedDispute.description}
                  </p>
                </div>
              </section>

              {/* Evidence */}
              <section>
                <h3 className="mb-3 font-semibold text-slate-800">
                  Evidence Attachments
                </h3>

                <div className="rounded-lg border border-dashed border-slate-300 p-5 text-center">
                  <p className="text-sm text-slate-500">
                    No evidence attachments uploaded for this sample case.
                  </p>
                </div>
              </section>

              {/* Case Management */}
              <section className="space-y-4">
                <h3 className="font-semibold text-slate-800">
                  Case Management
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Assigned Administrator
                    </label>

                    <input
                      type="text"
                      value={selectedDispute.assignedAdmin}
                      onChange={(e) =>
                        updateSelectedDispute({
                          assignedAdmin: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Case Status
                    </label>

                    <select
                      value={selectedDispute.status}
                      onChange={(e) =>
                        updateSelectedDispute({
                          status: e.target.value as DisputeStatus,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="Open">Open</option>
                      <option value="Under Investigation">
                        Under Investigation
                      </option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Resolution Outcome
                  </label>

                  <select
                    value={selectedDispute.resolutionOutcome}
                    onChange={(e) =>
                      updateSelectedDispute({
                        resolutionOutcome: e.target.value as ResolutionOutcome,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Pending">Pending Decision</option>
                    <option value="No Action Required">
                      No Action Required
                    </option>
                    <option value="Provider Warning">Provider Warning</option>
                    <option value="Customer Warning">Customer Warning</option>
                    <option value="Partial Refund">Partial Refund</option>
                    <option value="Full Refund">Full Refund</option>
                    <option value="Provider Compensation Adjustment">
                      Provider Compensation Adjustment
                    </option>
                    <option value="Booking Cancellation">
                      Booking Cancellation
                    </option>
                    <option value="Provider Suspension">
                      Provider Suspension
                    </option>
                    <option value="Further Investigation">
                      Further Investigation
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Resolution / Decision
                  </label>

                  <textarea
                    rows={3}
                    value={selectedDispute.resolution}
                    onChange={(e) =>
                      updateSelectedDispute({
                        resolution: e.target.value,
                      })
                    }
                    placeholder="Record the investigation outcome or resolution..."
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </section>

              {/* Internal Notes */}
              <section>
                <h3 className="mb-3 font-semibold text-slate-800">
                  Internal Administrator Notes
                </h3>

                <div className="space-y-3">
                  {selectedDispute.internalNotes.map((note, index) => (
                    <div
                      key={index}
                      className="rounded-lg bg-blue-50 p-3 text-sm text-slate-700"
                    >
                      {note}
                    </div>
                  ))}

                  <textarea
                    rows={2}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Write an internal note..."
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                  />

                  <button
                    type="button"
                    onClick={addInternalNote}
                    disabled={!newNote.trim()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add Internal Note
                  </button>
                </div>
              </section>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-slate-200 p-5">
              <button
                type="button"
                onClick={() => setSelectedDispute(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
