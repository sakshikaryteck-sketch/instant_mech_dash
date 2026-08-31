"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CarFront,
  ChevronDown,
  Download,
  Gauge,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wrench,
  X,
} from "lucide-react";

// Types
type Status = "Completed" | "In progress" | "Pending" | "Cancelled" | "Assigned" | "Mechanic On The Way";
type Booking = {
  id: string;
  customer: string;
  vehicle: string;
  service: string;
  mechanic: string;
  status: string;
  amount: number;
  time: string;
  date: string;
};

type Mechanic = {
  id: string;
  name: string;
  status: string;
  jobs_completed: number;
  current_booking: string | null;
};

type DashboardMetrics = {
  total_bookings: number;
  today_bookings: number;
  completed: number;
  pending: number;
  cancelled: number;
  total_revenue: number;
  active_mechanics: number;
  new_customers: number;
};

// Fallback seed data for offline mode
const seedBookings: Booking[] = Array.from({ length: 18 }, (_, index) => ({
  id: `IM-${4821 - index}`,
  customer: ["Olivia Martin", "James Wilson", "Amelia Davis", "Lucas Moore", "Isla Taylor"][index % 5],
  vehicle: ["BMW 3 Series", "Toyota Corolla", "Tesla Model 3", "Ford Focus"][index % 4],
  service: ["Oil & Filter Change", "Brake Inspection", "Battery Replacement", "Full Service", "Tyre Repair"][index % 5],
  mechanic: ["Maya Chen", "Ethan Brooks", "Noah Williams", "Sofia Patel", "Liam Garcia", "Ava Thompson"][index % 6],
  status: ["Completed", "In progress", "Pending", "Completed", "Cancelled"][index % 5],
  amount: [189, 245, 129, 320, 89][index % 5],
  time: `${String(8 + (index % 9)).padStart(2, "0")}:${index % 2 ? "30" : "00"}`,
  date: index < 5 ? "Today" : `${index + 2} Jun 2024`,
}));

const defaultMetrics: DashboardMetrics = {
  total_bookings: 1284,
  today_bookings: 86,
  completed: 62,
  pending: 14,
  cancelled: 6,
  total_revenue: 48290,
  active_mechanics: 24,
  new_customers: 12,
};

const defaultTrend = [
  { day: "Mon", bookings: 42, revenue: 4200 },
  { day: "Tue", bookings: 56, revenue: 5800 },
  { day: "Wed", bookings: 49, revenue: 5100 },
  { day: "Thu", bookings: 71, revenue: 7300 },
  { day: "Fri", bookings: 64, revenue: 6800 },
  { day: "Sat", bookings: 82, revenue: 8500 },
  { day: "Sun", bookings: 69, revenue: 7200 },
];

// API base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Helper: Format currency
const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

// Helper: Parse date from API
const parseDate = (dateStr: string | Date) => {
  if (typeof dateStr === "string") {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  return dateStr.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// Components
function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  change: string;
  icon: typeof Activity;
  tone: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon ${tone}`}>
          <Icon size={17} />
        </span>
      </div>
      <strong>{value}</strong>
      <div className="metric-change">
        <ArrowUpRight size={14} /> {change} <em>vs last week</em>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase().replace(/\s+/g, "-");
  return (
    <span className={`status ${normalizedStatus}`}>
      <i />{status}
    </span>
  );
}

function Overview({
  metrics,
  trend,
  statusDist,
  serviceDist,
}: {
  metrics: DashboardMetrics;
  trend: any[];
  statusDist: any[];
  serviceDist: any[];
}) {
  return (
    <>
      <div className="metrics-grid">
        <MetricCard label="Total bookings" value={metrics.total_bookings.toLocaleString()} change="12.8%" icon={CalendarDays} tone="teal" />
        <MetricCard label="Today's bookings" value={metrics.today_bookings.toString()} change="8.4%" icon={CalendarDays} tone="gold" />
        <MetricCard label="Total revenue" value={formatCurrency(metrics.total_revenue)} change="14.2%" icon={Gauge} tone="coral" />
        <MetricCard label="Active mechanics" value={`${metrics.active_mechanics} / 32`} change="6.1%" icon={Wrench} tone="blue" />
      </div>

      <div className="section-title">
        <div>
          <h2>Live performance</h2>
          <p>Service activity across the last 7 days</p>
        </div>
        <button className="filter-button">
          <SlidersHorizontal size={15} />
          This week <ChevronDown size={14} />
        </button>
      </div>

      <div className="charts-grid">
        <div className="chart-card wide">
          <div className="chart-header">
            <div>
              <h3>Bookings & revenue</h3>
              <p>Booking volume and gross revenue</p>
            </div>
            <div className="legend">
              <span>
                <i className="teal-dot" />
                Bookings
              </span>
              <span>
                <i className="gold-dot" />
                Revenue
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={235}>
            <AreaChart data={trend} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2e8b75" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#2e8b75" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#e8ecea" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#83908e", fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#83908e", fontSize: 11 }} />
              <Tooltip contentStyle={{ border: "0", borderRadius: "8px" }} />
              <Area type="monotone" dataKey="bookings" stroke="#2e8b75" strokeWidth={2.5} fill="url(#bookingsFill)" />
              <Area type="monotone" dataKey="revenue" stroke="#e9a23b" strokeWidth={2} fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Booking status</h3>
              <p>Current distribution</p>
            </div>
            <MoreHorizontal size={18} />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie dataKey="count" data={statusDist} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={2}>
                {statusDist.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={["#2e8b75", "#e9a23b", "#6f879d", "#d9665b"][index % 4]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `${value} bookings`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {statusDist.map((item: any, i: number) => (
              <span key={i}>
                <i style={{ background: ["#2e8b75", "#e9a23b", "#6f879d", "#d9665b"][i % 4] }} /> {item.status}
              </span>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Service breakdown</h3>
              <p>By category</p>
            </div>
            <MoreHorizontal size={18} />
          </div>
          <div className="chart-list">
            {serviceDist.map((item: any, i: number) => (
              <div key={i} className="chart-item">
                <div className="chart-item-label">
                  <span className="chart-dot" style={{ background: ["#2e8b75", "#e9a23b", "#6f879d", "#d9665b"][i % 4] }} />
                  <strong>{item.service}</strong>
                </div>
                <span className="chart-value">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function BookingsView({
  filtered,
  query,
  setQuery,
  statusFilter,
  setStatusFilter,
  isLoading,
}: {
  filtered: Booking[];
  query: string;
  setQuery: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  isLoading: boolean;
}) {
  return (
    <div className="booking-view">
      <div className="section-title">
        <div>
          <h2>Bookings</h2>
          <p>Manage and monitor all service appointments</p>
        </div>
        <button className="primary-button">
          <CalendarDays size={16} />
          New booking
        </button>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bookings..." />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All statuses</option>
            <option>Completed</option>
            <option>In progress</option>
            <option>Pending</option>
            <option>Cancelled</option>
            <option>Assigned</option>
            <option>Mechanic On The Way</option>
          </select>
          <button className="filter-button">
            <SlidersHorizontal size={15} />
            Filters
          </button>
        </div>

        <div className="table-scroll">
          {isLoading ? (
            <p style={{ padding: "20px", textAlign: "center", color: "#82908b" }}>Loading bookings...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer & vehicle</th>
                  <th>Service</th>
                  <th>Mechanic</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Date & time</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong className="booking-id">{booking.id}</strong>
                    </td>
                    <td>
                      <strong>{booking.customer}</strong>
                      <small>
                        <CarFront size={12} />
                        {booking.vehicle}
                      </small>
                    </td>
                    <td>{booking.service}</td>
                    <td>{booking.mechanic}</td>
                    <td>
                      <StatusPill status={booking.status} />
                    </td>
                    <td>
                      <strong>${booking.amount}</strong>
                    </td>
                    <td>
                      <strong>{booking.date}</strong>
                      <small>{booking.time}</small>
                    </td>
                    <td>
                      <MoreHorizontal size={17} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="table-footer">
          <span>Showing {filtered.length} of {filtered.length} bookings</span>
          <div>
            <button className="page-button">Previous</button>
            <button className="page-button current">1</button>
            <button className="page-button">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MechanicsView({ mechanics, isLoading }: { mechanics: Mechanic[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="booking-view">
        <p style={{ padding: "20px", textAlign: "center", color: "#82908b" }}>Loading mechanics...</p>
      </div>
    );
  }

  return (
    <div className="booking-view">
      <div className="section-title">
        <div>
          <h2>Mechanics</h2>
          <p>Track your field team and current workload</p>
        </div>
        <button className="filter-button">
          <SlidersHorizontal size={15} />
          All mechanics <ChevronDown size={14} />
        </button>
      </div>

      <div className="mechanic-grid">
        {mechanics.map((mechanic) => (
          <div className="mechanic-card" key={mechanic.id}>
            <div className="mechanic-head">
              <div className="mechanic-avatar">{mechanic.name.split(" ").map((n) => n[0]).join("")}</div>
              <MoreHorizontal size={17} />
            </div>
            <h3>{mechanic.name}</h3>
            <span className={`mechanic-status ${mechanic.status.toLowerCase().replace(/\s+/g, "-")}`}>
              <i />
              {mechanic.status}
            </span>
            <div className="mechanic-meta">
              <span>
                Jobs completed
                <strong>{mechanic.jobs_completed}</strong>
              </span>
              <span>
                Current booking
                <strong>{mechanic.current_booking || "Ready for dispatch"}</strong>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomersView() {
  return (
    <div className="booking-view">
      <div className="section-title">
        <div>
          <h2>Customers</h2>
          <p>Browse your customer base</p>
        </div>
      </div>
      <p style={{ padding: "20px", textAlign: "center", color: "#82908b" }}>Customers data will load here</p>
    </div>
  );
}

// Main Dashboard Component
export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>(seedBookings);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>(defaultMetrics);
  const [trend, setTrend] = useState(defaultTrend);
  const [statusDist, setStatusDist] = useState<any[]>([]);
  const [serviceDist, setServiceDist] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [activeView, setActiveView] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);

  // Fetch dashboard data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Try to fetch dashboard metrics
        const dashRes = await fetch(`${API_URL}/api/dashboard`, { method: "GET" });
        if (dashRes.ok) {
          const data = await dashRes.json();
          setMetrics(data.metrics);
          setTrend(data.bookings_over_time || defaultTrend);
          setStatusDist(data.status_distribution || []);
          setServiceDist(data.service_breakdown || []);
          setApiAvailable(true);
        }

        // Fetch bookings
        const bookingsRes = await fetch(`${API_URL}/api/bookings?limit=100`, { method: "GET" });
        if (bookingsRes.ok) {
          const data = await bookingsRes.json();
          setBookings(
            data.items.map((b: any) => ({
              ...b,
              date: parseDate(b.date),
              time: typeof b.time === "string" ? b.time : new Date(b.date).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
            }))
          );
        }

        // Fetch mechanics
        const mechRes = await fetch(`${API_URL}/api/mechanics`, { method: "GET" });
        if (mechRes.ok) {
          const data = await mechRes.json();
          setMechanics(data.items || []);
        }
      } catch (error) {
        console.warn("API unavailable, using fallback data:", error);
        setApiAvailable(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Subscribe to SSE events for live updates
  useEffect(() => {
    if (!apiAvailable) return;

    const eventSource = new EventSource(`${API_URL}/api/events`);

    eventSource.addEventListener("booking.updated", (event) => {
      try {
        const booking = JSON.parse(event.data);
        setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...booking, date: parseDate(booking.date) } : b)));
      } catch (e) {
        console.warn("Failed to parse SSE event:", e);
      }
    });

    eventSource.onerror = () => {
      console.warn("SSE connection lost");
      eventSource.close();
    };

    return () => eventSource.close();
  }, [apiAvailable]);

  // Filter bookings based on search and status
  const filtered = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesFilter = statusFilter === "All statuses" || booking.status === statusFilter;
      const matchesSearch = [booking.id, booking.customer, booking.vehicle, booking.service].some((field) =>
        field.toLowerCase().includes(query.toLowerCase())
      );
      return matchesFilter && matchesSearch;
    });
  }, [bookings, query, statusFilter]);

  const nav = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Bookings", icon: CalendarDays },
    { label: "Mechanics", icon: Wrench },
    { label: "Customers", icon: Users },
  ];

  return (
    <main className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={19} />
          </span>
          <span>
            orbit<span className="brand-dot">.</span>
          </span>
          <button className="close-nav" onClick={() => setMobileNav(false)}>
            <X size={18} />
          </button>
        </div>

        <p className="workspace-label">WORKSPACE</p>

        <nav>
          {nav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activeView === label ? "nav-item active" : "nav-item"}
              onClick={() => {
                setActiveView(label);
                setMobileNav(false);
              }}
            >
              <Icon size={18} />
              {label}
              {label === "Bookings" && <b>{bookings.length}</b>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={18} />
            Settings
          </button>
          <div className="profile">
            <div className="avatar">AK</div>
            <div>
              <strong>Alex Kim</strong>
              <small>Operations lead</small>
            </div>
            <MoreHorizontal size={17} />
          </div>
        </div>
      </aside>

      {mobileNav && <button className="backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}

      {/* Main Content */}
      <section className="content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNav(true)}>
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronDown size={14} />
            <strong>{activeView}</strong>
          </div>
          <div className="top-actions">
            <span className="live-indicator">
              <i />
              {apiAvailable ? "Live updates" : "Demo mode"}
            </span>
            <button className="icon-button">
              <Bell size={18} />
              <i className="notification-dot" />
            </button>
            <div className="mini-avatar">AK</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                <span />
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase()}
              </p>
              <h1>Good morning, Alex</h1>
              <p className="subheading">Here's what's happening across your service network today.</p>
            </div>
            <div className="heading-actions">
              <button className="secondary-button">
                <Download size={16} />
                Export report
              </button>
              <button className="primary-button">
                <CalendarDays size={16} />
                Today <ChevronDown size={15} />
              </button>
            </div>
          </div>

          {activeView === "Overview" && <Overview metrics={metrics} trend={trend} statusDist={statusDist} serviceDist={serviceDist} />}
          {activeView === "Bookings" && (
            <BookingsView
              filtered={filtered}
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              isLoading={isLoading}
            />
          )}
          {activeView === "Mechanics" && <MechanicsView mechanics={mechanics} isLoading={isLoading} />}
          {activeView === "Customers" && <CustomersView />}
        </div>
      </section>
    </main>
  );
}
