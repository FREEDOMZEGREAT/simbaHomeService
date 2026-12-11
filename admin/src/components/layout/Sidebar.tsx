import { NavLink } from "react-router-dom";
import { Percent, RefreshCcw } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  BriefcaseBusiness,
  CreditCard,
  Settings,
  LogOut,
  House,
  ClipboardList,
  MessageSquareWarning,
  Wallet,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Providers", path: "/providers", icon: UserRound },
  { name: "Bookings", path: "/bookings", icon: CalendarDays },
  { name: "Disputes", path: "/disputes", icon: MessageSquareWarning },
  { name: "Services", path: "/services", icon: BriefcaseBusiness },
  { name: "Payments", path: "/payments", icon: CreditCard },
  { name: "Commissions", path: "/commissions", icon: Percent },
  { name: "Refunds", path: "/refunds", icon: RefreshCcw },
  {name: "Earnings & Payouts",path: "/earnings",icon: Wallet,},
  {name: "Service Listings", path: "/service-listings", icon: ClipboardList}
];

type SidebarProps = {
  open: boolean;
  onNavigate: () => void;
  onSignOut: () => void;
};

export default function Sidebar({
  open,
  onNavigate,
  onSignOut,
}: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-slate-950 text-white transition-transform duration-200 lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-blue-600 p-2">
          <House size={24} />
        </div>

        <div>
          <h1 className="text-lg font-bold">Simbatech</h1>
          <p className="text-xs text-slate-400">Home Services</p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-4">
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <Settings size={19} />
          Settings
        </NavLink>

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}