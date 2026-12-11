
import { useMemo, useState } from "react";
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  MessageSquare,
  X,
  ClipboardList,
} from "lucide-react";

type ListingStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "More Information";

type ServiceListing = {
  id: string;
  title: string;
  provider: string;
  providerType: "Individual" | "Company";
  category: string;
  description: string;
  pricingModel: string;
  price: number;
  city: string;
  serviceArea: string;
  status: ListingStatus;
  submittedAt: string;
  adminNote: string;
};

const initialListings: ServiceListing[] = [
  {
    id: "SL-1001",
    title: "Residential Plumbing Repair",
    provider: "Abebe Kebede",
    providerType: "Individual",
    category: "Plumbing",
    description: "Home plumbing repairs, pipe replacement and leak detection.",
    pricingModel: "Hourly",
    price: 500,
    city: "Addis Ababa",
    serviceArea: "Bole, Sarbet, Kazanchis",
    status: "Pending",
    submittedAt: "2026-12-09",
    adminNote: "",
  },
  {
    id: "SL-1002",
    title: "Professional Home Cleaning",
    provider: "Clean Home Services",
    providerType: "Company",
    category: "Home Cleaning",
    description: "Residential cleaning for apartments and family homes.",
    pricingModel: "Fixed Price",
    price: 2000,
    city: "Addis Ababa",
    serviceArea: "Bole, CMC, Summit",
    status: "Pending",
    submittedAt: "2026-12-09",
    adminNote: "",
  },
  {
    id: "SL-1003",
    title: "Electrical Installation",
    provider: "Dawit Tesfaye",
    providerType: "Individual",
    category: "Electrical Services",
    description: "Electrical wiring, socket installation and troubleshooting.",
    pricingModel: "Inspection and Quotation",
    price: 0,
    city: "Addis Ababa",
    serviceArea: "Piazza, Arat Kilo",
    status: "Approved",
    submittedAt: "2026-12-07",
    adminNote: "Listing approved.",
  },
  {
    id: "SL-1004",
    title: "Interior Wall Painting",
    provider: "Pro Painters",
    providerType: "Company",
    category: "Painting",
    description: "Interior wall painting for residential properties.",
    pricingModel: "Per Unit",
    price: 350,
    city: "Adama",
    serviceArea: "Adama town",
    status: "More Information",
    submittedAt: "2026-12-08",
    adminNote: "Please provide more details about the materials included.",
  },
  {
    id: "SL-1005",
    title: "Custom Furniture Repair",
    provider: "Samuel Girma",
    providerType: "Individual",
    category: "Carpentry",
    description: "Furniture repair and woodwork services.",
    pricingModel: "Custom Quotation",
    price: 0,
    city: "Addis Ababa",
    serviceArea: "All Addis Ababa",
    status: "Rejected",
    submittedAt: "2026-12-06",
    adminNote: "The submitted service description was incomplete.",
  },
];

const statusStyles: Record<ListingStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  "More Information": "bg-blue-100 text-blue-700",
};

export default function ServiceListings() {
  const [listings, setListings] = useState(initialListings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<ServiceListing | null>(null);
  const [adminNote, setAdminNote] = useState("");

  const counts = useMemo(
    () => ({
      total: listings.length,
      pending: listings.filter((item) => item.status === "Pending").length,
      approved: listings.filter((item) => item.status === "Approved").length,
      needsInfo: listings.filter(
        (item) => item.status === "More Information"
      ).length,
      rejected: listings.filter((item) => item.status === "Rejected").length,
    }),
    [listings]
  );

  const filteredListings = listings.filter((item) => {
    const query = search.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(query) ||
      item.title.toLowerCase().includes(query) ||
      item.provider.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesStatus = filter === "All" || item.status === filter;

    return matchesSearch && matchesStatus;
  });

  const openDetails = (listing: ServiceListing) => {
    setSelected(listing);
    setAdminNote(listing.adminNote);
  };

  const updateListing = (status: ListingStatus) => {
    if (!selected) return;

    if (
      (status === "Rejected" || status === "More Information") &&
      !adminNote.trim()
    ) {
      window.alert("Please provide an explanation for this decision.");
      return;
    }

    const updated = {
      ...selected,
      status,
      adminNote: adminNote.trim(),
    };

    setListings((current) =>
      current.map((item) =>
        item.id === selected.id ? updated : item
      )
    );

    setSelected(null);
    setAdminNote("");
  };

  const formatPrice = (price: number) =>
    price === 0 ? "Quotation required" : `ETB ${price.toLocaleString("en-US")}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Service Listing Moderation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review and manage services submitted by individual providers and companies.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Listings", value: counts.total },
          { label: "Pending Review", value: counts.pending },
          { label: "Approved", value: counts.approved },
          { label: "Needs More Information", value: counts.needsInfo },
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

      {/* Listings table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
          <div>
            <h2 className="font-bold text-slate-800">
              Submitted Service Listings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review submitted service information and moderation status.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="w-full py-2 text-sm outline-none sm:w-48"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="More Information">More Information</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Listing</th>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Pricing</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredListings.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-semibold text-slate-700">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.id}</p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-slate-700">{item.provider}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.providerType}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {item.category}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {item.pricingModel}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {item.submittedAt}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <button
                      onClick={() => openDetails(item)}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                    >
                      <Eye size={16} />
                      Review
                    </button>
                  </td>
                </tr>
              ))}

              {filteredListings.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No service listings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Review Service Listing
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selected.id}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="flex items-center gap-2">
                  <ClipboardList size={19} className="text-blue-600" />
                  <h3 className="font-semibold text-slate-800">
                    {selected.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {selected.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["Provider", selected.provider],
                  ["Provider Type", selected.providerType],
                  ["Category", selected.category],
                  ["Pricing Model", selected.pricingModel],
                  ["Price", formatPrice(selected.price)],
                  ["City", selected.city],
                  ["Service Area", selected.serviceArea],
                  ["Submitted Date", selected.submittedAt],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className="mt-1 font-medium text-slate-800">{value}</p>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Admin Review Note
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={3}
                  placeholder="Explain the decision or information required..."
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-slate-400">
                  A note is required when rejecting or requesting more information.
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-400">Current Status</p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selected.status]}`}
                >
                  {selected.status}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-6">
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>

              <button
                onClick={() => updateListing("More Information")}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
              >
                <MessageSquare size={16} />
                Request Information
              </button>

              <button
                onClick={() => updateListing("Rejected")}
                className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
              >
                <XCircle size={16} />
                Reject
              </button>

              <button
                onClick={() => updateListing("Approved")}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                <CheckCircle size={16} />
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
