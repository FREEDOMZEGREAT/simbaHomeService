export const stats = [
  {
    type: "customers",
    title: "Total Customers",
    value: "1,284",
    change: "+12.5%",
    description: "Compared to last month",
  },
  {
    type: "providers",
    title: "Service Providers",
    value: "356",
    change: "+8.2%",
    description: "Compared to last month",
  },
  {
    type: "companies",
    title: "Registered Companies",
    value: "48",
    change: "+5.4%",
    description: "Compared to last month",
  },
  {
    type: "bookings",
    title: "Total Bookings",
    value: "892",
    change: "+18.7%",
    description: "Compared to last month",
  },
] as const;

export const bookingData = [
  { month: "Jan", bookings: 45 },
  { month: "Feb", bookings: 62 },
  { month: "Mar", bookings: 55 },
  { month: "Apr", bookings: 78 },
  { month: "May", bookings: 90 },
  { month: "Jun", bookings: 85 },
  { month: "Jul", bookings: 110 },
  { month: "Aug", bookings: 98 },
  { month: "Sep", bookings: 125 },
  { month: "Oct", bookings: 140 },
  { month: "Nov", bookings: 130 },
  { month: "Dec", bookings: 155 },
];

export const recentBookings = [
  {
    id: "BK-1001",
    customer: "Abebe Kebede",
    service: "Home Cleaning",
    provider: "Clean Home Services",
    amount: "ETB 1,500",
    status: "Completed",
  },
  {
    id: "BK-1002",
    customer: "Sara Ahmed",
    service: "Plumbing",
    provider: "Mekdes Plumbing",
    amount: "ETB 2,000",
    status: "Pending",
  },
  {
    id: "BK-1003",
    customer: "Dawit Tesfaye",
    service: "Electrical Repair",
    provider: "Power Solutions",
    amount: "ETB 3,500",
    status: "In Progress",
  },
  {
    id: "BK-1004",
    customer: "Hana Bekele",
    service: "Painting",
    provider: "Pro Painters",
    amount: "ETB 4,500",
    status: "Cancelled",
  },
];