import { useState } from "react";
import {
  Search,
  UserRound,
  Building2,
  CheckCircle,
  XCircle,
  Clock,
  ShieldAlert,
  Eye,
  Ban,
  X,
  Users,
} from "lucide-react";

// -------------------- TYPES --------------------

type ProviderStatus =
  | "Pending"
  | "Under Review"
  | "Approved"
  | "Rejected"
  | "Suspended";

type CompanyStatus = ProviderStatus;

type Provider = {
  id: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  service: string;
  experience: number;
  status: ProviderStatus;
  documents: VerificationDocument[];
};

type Company = {
  id: number;
  name: string;
  registrationNumber: string;
  city: string;
  phone: string;
  email: string;
  status: CompanyStatus;
  representativeName: string;
  documents: VerificationDocument[];
};

type VerificationDocument = {
  id: number;
  name: string;
  fileName: string;
  submittedAt: string;
  status: "Pending" | "Verified" | "Rejected";
  rejectionReason?: string;
};

type Tab = "individuals" | "companies";

// -------------------- MOCK DATA --------------------

const initialProviders: Provider[] = [
  {
    id: 1,
    name: "Abebe Kebede",
    phone: "+251911234567",
    email: "abebe@example.com",
    city: "Addis Ababa",
    service: "Plumbing",
    experience: 5,
    status: "Pending",
    documents: [
      {
        id: 1,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
  {
    id: 2,
    name: "Dawit Tesfaye",
    phone: "+251922345678",
    email: "dawit@example.com",
    city: "Addis Ababa",
    service: "Electrical Repair",
    experience: 7,
    status: "Approved",
    documents: [
      {
        id: 1,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Verified",
      },
    ],
  },
  {
    id: 3,
    name: "Hana Bekele",
    phone: "+251933456789",
    email: "hana@example.com",
    city: "Adama",
    service: "Home Cleaning",
    experience: 3,
    status: "Under Review",
    documents: [
      {
        id: 1,
        name: "professional_license.pdf",
        fileName: "professional_license.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
  {
    id: 4,
    name: "Mekdes Alemu",
    phone: "+251944567890",
    email: "mekdes@example.com",
    city: "Bishoftu",
    service: "Painting",
    experience: 4,
    status: "Rejected",
    documents: [
      {
        id: 1,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Rejected",
      },
    ],
  },
  {
    id: 5,
    name: "Samuel Girma",
    phone: "+251955678901",
    email: "samuel@example.com",
    city: "Addis Ababa",
    service: "Carpentry",
    experience: 8,
    status: "Suspended",
    documents: [
      {
        id: 6,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
];

const initialCompanies: Company[] = [
  {
    id: 1,
    name: "Clean Home Services",
    registrationNumber: "REG-2026-001",
    city: "Addis Ababa",
    phone: "+251911234567",
    email: "cleanhome@example.com",
    status: "Pending",
    representativeName: "Abebe Kebede",
    documents: [
      {
        id: 1,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
  {
    id: 2,
    name: "Power Solutions",
    registrationNumber: "REG-2026-002",
    city: "Addis Ababa",
    phone: "+251922345678",
    email: "power@example.com",
    status: "Approved",
    representativeName: "Dawit Tesfaye",
    documents: [
      {
        id: 2,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
  {
    id: 3,
    name: "Pro Painters",
    registrationNumber: "REG-2026-003",
    city: "Adama",
    phone: "+251933456789",
    email: "propaint@example.com",
    status: "Pending",
    representativeName: "Abebe Kebede",
    documents: [
      {
        id: 3,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Pending",
      },
    ],
  },
  {
    id: 4,
    name: "Mekdes Plumbing",
    registrationNumber: "REG-2026-004",
    city: "Bishoftu",
    phone: "+251944567890",
    email: "mekdes@example.com",
    status: "Rejected",
    representativeName: "Mekdes Alemu",
    documents: [
      {
        id: 4,
        name: "ID Card",
        fileName: "id_card.pdf",
        submittedAt: "2026-12-01",
        status: "Rejected",
      },
    ],
  },
];

// -------------------- COMPONENT --------------------

export default function Providers() {
  const [activeTab, setActiveTab] = useState<Tab>("individuals");
  const [rejectionReasons, setRejectionReasons] = useState<
    Record<number, string>
  >({});

  const [providers, setProviders] = useState<Provider[]>(initialProviders);

  const [companies, setCompanies] = useState<Company[]>(initialCompanies);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null,
  );

  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  // -------------------- STATUS STYLES --------------------

  const statusStyles: Record<ProviderStatus, string> = {
    Pending: "bg-yellow-100 text-yellow-700",
    "Under Review": "bg-blue-100 text-blue-700",
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
    Suspended: "bg-slate-200 text-slate-700",
  };

  // -------------------- STATUS UPDATES --------------------

  const updateProviderStatus = (
    id: number,
    status: ProviderStatus,
    rejectionReason?: string,
  ) => {
    setProviders((current) =>
      current.map((provider) =>
        provider.id === id
          ? { ...provider, status, rejectionReason }
          : provider,
      ),
    );

    setSelectedProvider((current) =>
      current?.id === id ? { ...current, status, rejectionReason } : current,
    );
  };

  const updateCompanyStatus = (
    id: number,
    status: CompanyStatus,
    rejectionReason?: string,
  ) => {
    setCompanies((current) =>
      current.map((company) =>
        company.id === id ? { ...company, status, rejectionReason } : company,
      ),
    );

    setSelectedCompany((current) =>
      current?.id === id ? { ...current, status, rejectionReason } : current,
    );
  };

  const updateProviderDocument = (
    providerId: number,
    documentId: number,
    status: VerificationDocument["status"],
    rejectionReason?: string,
  ) => {
    setProviders((current) =>
      current.map((provider) =>
        provider.id === providerId
          ? {
              ...provider,
              documents: provider.documents.map((document) =>
                document.id === documentId
                  ? { ...document, status, rejectionReason }
                  : document,
              ),
            }
          : provider,
      ),
    );

    setSelectedProvider((current) =>
      current?.id === providerId
        ? {
            ...current,
            documents: current.documents.map((document) =>
              document.id === documentId
                ? { ...document, status, rejectionReason }
                : document,
            ),
            }
        : current,
    );
  };

  const updateCompanyDocument = (
    companyId: number,
    documentId: number,
    status: VerificationDocument["status"],
    rejectionReason?: string,
  ) => {
    setCompanies((current) =>
      current.map((company) =>
        company.id === companyId
          ? {
              ...company,
              documents: company.documents.map((document) =>
                document.id === documentId
                  ? { ...document, status, rejectionReason }
                  : document,
              ),
            }
          : company,
      ),
    );

    setSelectedCompany((current) =>
      current?.id === companyId
        ? {
            ...current,
            documents: current.documents.map((document) =>
              document.id === documentId
                ? { ...document, status, rejectionReason }
                : document,
            ),
          }
        : current,
    );
  };

  // -------------------- SEARCH AND FILTER --------------------

  const filteredProviders = providers.filter((provider) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      provider.name.toLowerCase().includes(searchText) ||
      provider.phone.includes(searchText) ||
      provider.email.toLowerCase().includes(searchText) ||
      provider.service.toLowerCase().includes(searchText);

    const matchesStatus = filter === "All" || provider.status === filter;

    return matchesSearch && matchesStatus;
  });

  const filteredCompanies = companies.filter((company) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      company.name.toLowerCase().includes(searchText) ||
      company.registrationNumber.toLowerCase().includes(searchText) ||
      company.city.toLowerCase().includes(searchText) ||
      company.email.toLowerCase().includes(searchText);

    const matchesStatus = filter === "All" || company.status === filter;

    return matchesSearch && matchesStatus;
  });

  // -------------------- STATISTICS --------------------

  const currentRecords = activeTab === "individuals" ? providers : companies;

  const counts = {
    total: currentRecords.length,
    pending: currentRecords.filter((item) => item.status === "Pending").length,
    review: currentRecords.filter((item) => item.status === "Under Review")
      .length,
    approved: currentRecords.filter((item) => item.status === "Approved")
      .length,
    suspended: currentRecords.filter((item) => item.status === "Suspended")
      .length,
  };

  // -------------------- STATUS ACTIONS --------------------

  const renderStatusActions = (
    status: ProviderStatus,
    onUpdate: (status: ProviderStatus, rejectionReason?: string) => void,
  ) => {
    if (status === "Pending") {
      return (
        <>
          <button
            title="Start review"
            onClick={() => onUpdate("Under Review")}
            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
          >
            <ShieldAlert size={17} />
          </button>
          <button
            title="Approve"
            onClick={() => onUpdate("Approved")}
            className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100"
          >
            <CheckCircle size={17} />
          </button>
          <button
            title="Reject"
            onClick={() => onUpdate("Rejected")}
            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
          >
            <XCircle size={17} />
          </button>
        </>
      );
    }

    if (status === "Under Review") {
      return (
        <>
          <button
            title="Approve"
            onClick={() => onUpdate("Approved")}
            className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100"
          >
            <CheckCircle size={17} />
          </button>
          <button
            title="Reject"
            onClick={() => onUpdate("Rejected")}
            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
          >
            <XCircle size={17} />
          </button>
        </>
      );
    }

    if (status === "Approved") {
      return (
        <button
          title="Suspend"
          onClick={() => onUpdate("Suspended")}
          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
        >
          <Ban size={17} />
        </button>
      );
    }

    if (status === "Suspended") {
      return (
        <button
          title="Reactivate"
          onClick={() => onUpdate("Approved")}
          className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100"
        >
          <CheckCircle size={17} />
        </button>
      );
    }

    return null;
  };

  // -------------------- RENDER --------------------

  return (
    <div className="space-y-6">
      {/* PAGE HEADING */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Provider Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review, verify, and manage individual providers and service companies.
        </p>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-3 border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab("individuals");
            setSearch("");
            setFilter("All");
          }}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "individuals"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <UserRound size={18} />
          Individual Providers
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
            {providers.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab("companies");
            setSearch("");
            setFilter("All");
          }}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "companies"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 size={18} />
          Companies
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
            {companies.length}
          </span>
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total",
            value: counts.total,
            icon: Users,
          },
          {
            label: "Pending Approval",
            value: counts.pending,
            icon: Clock,
          },
          {
            label: "Under Review",
            value: counts.review,
            icon: ShieldAlert,
          },
          {
            label: "Approved",
            value: counts.approved,
            icon: CheckCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* INDIVIDUAL PROVIDERS TABLE */}
      {activeTab === "individuals" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
            <div>
              <h2 className="font-bold text-slate-800">Individual Providers</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage individual provider accounts and verification.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search providers..."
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
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Provider</th>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Experience</th>
                  <th className="px-5 py-4">City</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProviders.map((provider) => (
                  <tr key={provider.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-blue-50 p-2 text-blue-600">
                          <UserRound size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">
                            {provider.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {provider.phone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {provider.service}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {provider.experience} years
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {provider.city}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[provider.status]}`}
                      >
                        {provider.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View details"
                          onClick={() => setSelectedProvider(provider)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye size={17} />
                        </button>

                        {renderStatusActions(provider.status, (status) =>
                          updateProviderStatus(provider.id, status),
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProviders.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-500"
                    >
                      No individual providers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMPANIES TABLE */}
      {activeTab === "companies" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
            <div>
              <h2 className="font-bold text-slate-800">Registered Companies</h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and manage company registration applications.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies..."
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
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Registration No.</th>
                  <th className="px-5 py-4">City</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Building2 size={20} />
                        </div>
                        <span className="font-semibold text-slate-700">
                          {company.name}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {company.registrationNumber}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {company.city}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-slate-700">{company.phone}</p>
                      <p className="text-xs text-slate-400">{company.email}</p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[company.status]}`}
                      >
                        {company.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View company"
                          onClick={() => setSelectedCompany(company)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye size={17} />
                        </button>

                        {renderStatusActions(company.status, (status) =>
                          updateCompanyStatus(company.id, status),
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCompanies.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-500"
                    >
                      No companies found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INDIVIDUAL PROVIDER DETAILS MODAL */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Individual Provider Details
              </h2>
              <button
                onClick={() => setSelectedProvider(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Full Name" value={selectedProvider.name} />
              <Detail label="Email" value={selectedProvider.email} />
              <Detail label="Phone" value={selectedProvider.phone} />
              <Detail label="City" value={selectedProvider.city} />
              <Detail
                label="Service Category"
                value={selectedProvider.service}
              />
              <Detail
                label="Experience"
                value={`${selectedProvider.experience} years`}
              />

              <div>
                <p className="text-xs text-slate-400">Verification Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedProvider.status]}`}
                >
                  {selectedProvider.status}
                </span>
              </div>
            </div>
            <div className="mt-6">
              <h3 className="mb-3 text-base font-bold text-slate-800">
                Verification Summary
              </h3>

              <VerificationSummary documents={selectedProvider.documents} />
            </div>
            {/* VERIFICATION DOCUMENTS */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <h3 className="text-base font-bold text-slate-800">
                Verification Documents
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Review the documents submitted by this provider.
              </p>

              <div className="mt-4 space-y-3">
                {selectedProvider.documents.map((document) => (
                  <div
                    key={document.id}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {document.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {document.fileName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Submitted: {document.submittedAt}
                        </p>
                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {document.status}
                      </span>
                    </div>

                    <textarea
                      value={rejectionReasons[document.id] || ""}
                      onChange={(e) =>
                        setRejectionReasons((current) => ({
                          ...current,
                          [document.id]: e.target.value,
                        }))
                      }
                      placeholder="Enter reason if rejecting this document..."
                      className="mt-4 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-red-400"
                      rows={5}
                    />

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          updateProviderDocument(
                            selectedProvider.id,
                            document.id,
                            "Verified",
                          )
                        }
                        className="rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-200"
                      >
                        Verify
                      </button>
                      <button
                        onClick={() => {
                          const reason = rejectionReasons[document.id]?.trim();

                          if (!reason) {
                            alert("Please provide a rejection reason.");
                            return;
                          }

                          updateProviderDocument(
                            selectedProvider.id,
                            document.id,
                            "Rejected",
                            reason,
                          );

                          setRejectionReasons((current) => ({
                            ...current,
                            [document.id]: "",
                          }));
                        }}
                        className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}

                {selectedProvider.documents.length === 0 && (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                    No verification documents submitted.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-2">
              {renderStatusActions(selectedProvider.status, (status) =>
                updateProviderStatus(selectedProvider.id, status),
              )}
              <button
                onClick={() => setSelectedProvider(null)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPANY DETAILS MODAL */}
      {selectedCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Company Details
              </h2>
              <button
                onClick={() => setSelectedCompany(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Company Name" value={selectedCompany.name} />
              <Detail
                label="Registration Number"
                value={selectedCompany.registrationNumber}
              />
              <Detail label="Email" value={selectedCompany.email} />
              <Detail label="Phone" value={selectedCompany.phone} />
              <Detail label="City" value={selectedCompany.city} />

              <div>
                <p className="text-xs text-slate-400">Verification Status</p>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedCompany.status]}`}
                >
                  {selectedCompany.status}
                </span>
              </div>
            </div>
            <div className="mt-6">
              <h3 className="mb-3 text-base font-bold text-slate-800">
                Verification Summary
              </h3>

              <VerificationSummary documents={selectedCompany.documents} />
            </div>
            {/* COMPANY VERIFICATION DOCUMENTS */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <h3 className="text-base font-bold text-slate-800">
                Verification Documents
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Review the documents submitted by this company.
              </p>

              <div className="mt-4 space-y-3">
                {selectedCompany.documents.map((document) => (
                  <div
                    key={document.id}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {document.name}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          {document.fileName}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Submitted: {document.submittedAt}
                        </p>
                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {document.status}
                      </span>
                    </div>

                    <textarea
                      value={rejectionReasons[document.id] || ""}
                      onChange={(e) =>
                        setRejectionReasons((current) => ({
                          ...current,
                          [document.id]: e.target.value,
                        }))
                      }
                      placeholder="Enter reason if rejecting this document..."
                      className="mt-4 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-red-400"
                      rows={5}
                    />

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          updateCompanyDocument(
                            selectedCompany.id,
                            document.id,
                            "Verified",
                          )
                        }
                        className="rounded-lg bg-green-100 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-200"
                      >
                        Verify
                      </button>

                      <button
                        onClick={() => {
                          const reason = rejectionReasons[document.id]?.trim();

                          if (!reason) {
                            alert("Please provide a rejection reason.");
                            return;
                          }

                          updateCompanyDocument(
                            selectedCompany.id,
                            document.id,
                            "Rejected",
                            reason,
                          );

                          setRejectionReasons((current) => ({
                            ...current,
                            [document.id]: "",
                          }));
                        }}
                        className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}

                {selectedCompany.documents.length === 0 && (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                    No verification documents submitted.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-2">
              {renderStatusActions(selectedCompany.status, (status) =>
                updateCompanyStatus(selectedCompany.id, status),
              )}
              <button
                onClick={() => setSelectedCompany(null)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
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

type VerificationSummaryProps = {
  documents: VerificationDocument[];
};

const VerificationSummary = ({ documents }: VerificationSummaryProps) => {
  const pending = documents.filter(
    (document) => document.status === "Pending",
  ).length;

  const verified = documents.filter(
    (document) => document.status === "Verified",
  ).length;

  const rejected = documents.filter(
    (document) => document.status === "Rejected",
  ).length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="rounded-lg bg-amber-50 p-3 text-center">
        <p className="text-2xl font-bold text-amber-600">{pending}</p>
        <p className="text-xs font-semibold text-amber-700">Pending</p>
      </div>

      <div className="rounded-lg bg-green-50 p-3 text-center">
        <p className="text-2xl font-bold text-green-600">{verified}</p>
        <p className="text-xs font-semibold text-green-700">Verified</p>
      </div>

      <div className="rounded-lg bg-red-50 p-3 text-center">
        <p className="text-2xl font-bold text-red-600">{rejected}</p>
        <p className="text-xs font-semibold text-red-700">Rejected</p>
      </div>
    </div>
  );
};

// -------------------- REUSABLE DETAIL FIELD --------------------

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-medium text-slate-700">{value}</p>
    </div>
  );
}
