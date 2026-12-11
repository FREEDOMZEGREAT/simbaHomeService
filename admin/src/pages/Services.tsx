
import { useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Power,
  Wrench,
  Sparkles,
  Zap,
  Paintbrush,
  Hammer,
  ChevronDown,
  X,
} from "lucide-react";

type Category = {
  id: number;
  name: string;
  description: string;
  parent: string;
  pricingModels: string[];
  requirements: string[];
  status: "Active" | "Inactive";
};

const initialCategories: Category[] = [
  {
    id: 1,
    name: "Home Cleaning",
    description: "General residential cleaning services.",
    parent: "None",
    pricingModels: ["Fixed Price", "Hourly", "Package"],
    requirements: ["Property size", "Number of rooms"],
    status: "Active",
  },
  {
    id: 2,
    name: "Deep Cleaning",
    description: "Detailed and intensive home cleaning.",
    parent: "Home Cleaning",
    pricingModels: ["Fixed Price", "Hourly"],
    requirements: ["Property size", "Cleaning scope"],
    status: "Active",
  },
  {
    id: 3,
    name: "Plumbing",
    description: "Water systems and plumbing repairs.",
    parent: "None",
    pricingModels: ["Hourly", "Inspection and Quotation"],
    requirements: ["Problem description", "Location"],
    status: "Active",
  },
  {
    id: 4,
    name: "Electrical Services",
    description: "Electrical installation and repairs.",
    parent: "None",
    pricingModels: ["Fixed Price", "Hourly", "Custom Quotation"],
    requirements: ["Problem description", "Property type"],
    status: "Active",
  },
  {
    id: 5,
    name: "Painting",
    description: "Interior and exterior painting.",
    parent: "None",
    pricingModels: ["Per Unit", "Fixed Price"],
    requirements: ["Surface area", "Paint type"],
    status: "Inactive",
  },
  {
    id: 6,
    name: "Carpentry",
    description: "Furniture and woodwork services.",
    parent: "None",
    pricingModels: ["Hourly", "Custom Quotation"],
    requirements: ["Work description"],
    status: "Active",
  },
];

const availablePricingModels = [
  "Fixed Price",
  "Starting From",
  "Hourly",
  "Per Unit",
  "Package",
  "Inspection and Quotation",
  "Custom Quotation",
];

const emptyForm: Omit<Category, "id"> = {
  name: "",
  description: "",
  parent: "None",
  pricingModels: ["Fixed Price"],
  requirements: [],
  status: "Active",
};

const categoryIcons = [
  Sparkles,
  Wrench,
  Zap,
  Paintbrush,
  Hammer,
];

export default function Services() {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [newRequirement, setNewRequirement] = useState("");

  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      category.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filter === "All" || category.status === filter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      description: category.description,
      parent: category.parent,
      pricingModels: [...category.pricingModels],
      requirements: [...category.requirements],
      status: category.status,
    });
    setShowForm(true);
  };

  const saveCategory = () => {
    if (!form.name.trim() || form.pricingModels.length === 0) {
      window.alert("Enter a category name and select a pricing model.");
      return;
    }

    if (
      categories.some(
        (category) =>
          category.name.toLowerCase() === form.name.trim().toLowerCase() &&
          category.id !== editingId
      )
    ) {
      window.alert("A category with this name already exists.");
      return;
    }

    if (editingId !== null) {
      setCategories((current) =>
        current.map((category) =>
          category.id === editingId
            ? { ...category, ...form, name: form.name.trim() }
            : category
        )
      );
    } else {
      setCategories((current) => [
        ...current,
        {
          ...form,
          id: Math.max(0, ...current.map((category) => category.id)) + 1,
          name: form.name.trim(),
        },
      ]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const toggleStatus = (id: number) => {
    setCategories((current) =>
      current.map((category) =>
        category.id === id
          ? {
              ...category,
              status:
                category.status === "Active" ? "Inactive" : "Active",
            }
          : category
      )
    );
  };

  const togglePricing = (model: string) => {
    setForm((current) => ({
      ...current,
      pricingModels: current.pricingModels.includes(model)
        ? current.pricingModels.filter((item) => item !== model)
        : [...current.pricingModels, model],
    }));
  };

  const addRequirement = () => {
    const value = newRequirement.trim();

    if (value && !form.requirements.includes(value)) {
      setForm((current) => ({
        ...current,
        requirements: [...current.requirements, value],
      }));
    }

    setNewRequirement("");
  };

  const removeRequirement = (requirement: string) => {
    setForm((current) => ({
      ...current,
      requirements: current.requirements.filter(
        (item) => item !== requirement
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Service Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure marketplace categories, requirements and pricing.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { label: "Total Categories", value: categories.length },
          { label: "Active Categories", value: activeCount },
          {
            label: "Inactive Categories",
            value: categories.length - activeCount,
          },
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

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row">
          <div>
            <h2 className="font-bold text-slate-800">
              Category Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage categories and their configurations.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full py-2 text-sm outline-none sm:w-48"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Parent Category</th>
                <th className="px-5 py-4">Pricing Models</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCategories.map((category, index) => {
                const Icon = categoryIcons[index % categoryIcons.length];

                return (
                  <tr key={category.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Icon size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">
                            {category.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {category.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {category.parent}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {category.pricingModels.map((model) => (
                          <span
                            key={model}
                            className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                          >
                            {model}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {category.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(category)}
                          title="Edit category"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(category.id)}
                          title="Activate or deactivate"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Category" : "Create Category"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Configure category information and requirements.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Home Cleaning"
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  placeholder="Describe this category..."
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Parent Category
                </label>
                <div className="relative">
                  <select
                    value={form.parent}
                    onChange={(e) =>
                      setForm({ ...form, parent: e.target.value })
                    }
                    className="w-full appearance-none rounded-lg border border-slate-200 p-3 text-sm"
                  >
                    <option value="None">None (Main Category)</option>
                    {categories
                      .filter((c) => c.id !== editingId && c.parent === "None")
                      .map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Available Pricing Models *
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {availablePricingModels.map((model) => (
                    <label
                      key={model}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-600"
                    >
                      <input
                        type="checkbox"
                        checked={form.pricingModels.includes(model)}
                        onChange={() => togglePricing(model)}
                        className="accent-blue-600"
                      />
                      {model}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Required Provider / Booking Information
                </label>

                <div className="flex gap-2">
                  <input
                    value={newRequirement}
                    onChange={(e) => setNewRequirement(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addRequirement();
                      }
                    }}
                    placeholder="e.g. Number of rooms"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 p-3 text-sm outline-none"
                  />
                  <button
                    onClick={addRequirement}
                    className="rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {form.requirements.map((requirement) => (
                    <span
                      key={requirement}
                      className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs text-blue-700"
                    >
                      {requirement}
                      <button onClick={() => removeRequirement(requirement)}>
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "Active" | "Inactive",
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-6">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                onClick={saveCategory}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {editingId ? "Save Changes" : "Create Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
