import { useEffect, useState } from "react";
import "./Dashboard.css";
import { decryptData } from "../../utils/crypto";
import api from "../../services/api";

export default function Dashboard() {
  const API = import.meta.env.VITE_API_BASE_URL;

  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    role: "",
    verified: "",
    blocked: ""
  });

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalShows: 0,
    upcomingShows: 0,
    completedShows: 0
  });

  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "asc"
  });

  const itemsPerPage = 8;

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await fetch(`${API}/api/user/admin/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("API Error:", text);
        return;
      }

      const encrypted = await res.json();
      const decrypted = decryptData(encrypted);

      const finalData =
        decrypted?.data ||
        decrypted?.users ||
        decrypted ||
        [];

      setData(Array.isArray(finalData) ? finalData : []);
    } catch (error) {
      console.error("API Error:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await fetch(`${API}/api/admin/dashboard/summary`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("API Error:", text);
        return;
      }

      const encrypted = await res.json();
      const decrypted = decryptData(encrypted);

      const summary =
        decrypted?.data ||
        decrypted?.summary ||
        decrypted ||
        {};

      setStats((prev) => ({
        ...prev,
        totalUsers: summary.totalUsers || 0,
        activeUsers: summary.activeUsers || 0,
        blockedUsers: summary.blockedUsers || 0,
      }));
    } catch (err) {
      console.error("Stats Error:", err);
    }
  };

  const fetchBookingStats = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await fetch(`${API}/api/admin/bookings/getallbookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await res.json();
      const bookings = decryptData(result)?.data || [];

      const totalBookings = bookings.length;
      const totalRevenue = bookings.reduce(
        (sum, b) => sum + Number(b?.pricing?.txn_amount || 0),
        0
      ).toFixed(2);

      setStats((prev) => ({
        ...prev,
        totalBookings,
        totalRevenue,
      }));
    } catch (err) {
      console.error("Booking Stats Error:", err);
    }
  };

  const fetchShowsStats = async () => {
    try {
      const res = await fetch(`${API}/api/admin/vista/all-data`);
      const result = await res.json();

      const sessions = decryptData(result)?.data?.sessions || [];

      let totalShows = 0;
      let upcomingShows = 0;
      let completedShows = 0;

      const now = new Date();

      sessions.forEach((session) => {
        const showTimeStr = session?.vistaSessionData?.Showtime;
        if (!showTimeStr) return;

        totalShows++;
        const showTime = new Date(showTimeStr);

        if (showTime > now) {
          upcomingShows++;
        } else {
          completedShows++;
        }
      });

      setStats((prev) => ({
        ...prev,
        totalShows,
        upcomingShows,
        completedShows,
      }));
    } catch (err) {
      console.error("Shows Error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchStats();
    fetchBookingStats();
    fetchShowsStats();
  }, []);

  useEffect(() => {
    const handleClick = () => {
      // Updated to target the new dash-dropdown-menu class
      document.querySelectorAll(".dash-dropdown-menu").forEach(d =>
        d.classList.remove("open")
      );
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  // ===== SORT HANDLER =====
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // ===== CSV EXPORT FUNCTIONALITY =====
  const exportToCSV = () => {
    const headers = ["Name", "Email", "Phone", "Role", "Verified", "Blocked", "Created"];
    const csvRows = [headers.join(",")];

    filtered.forEach((d) => {
      const name = `${d.firstName || ""} ${d.lastName || ""}`.trim();
      const row = [
        `"${name}"`,
        `"${d.email || ""}"`,
        `"${d.phoneNumber || ""}"`,
        `"${d.role || ""}"`,
        `"${d.isVerified ? "Yes" : "No"}"`,
        `"${d.isBlocked ? "Yes" : "No"}"`,
        `"${new Date(d.createdAt).toLocaleDateString()}"`
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "dashboard_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ===== FILTER + SEARCH =====
  let filtered = Array.isArray(data)
    ? data.filter((d) => {
        const name = `${d.firstName || ""} ${d.lastName || ""}`.toLowerCase();
        const email = (d.email || "").toLowerCase();
        const searchText = search.toLowerCase();

        const matchSearch =
          name.includes(searchText) ||
          email.includes(searchText) ||
          (d.phoneNumber || "").includes(searchText) ||
          (d.role || "").toLowerCase().includes(searchText);

        const matchRole = filters.role
          ? (d.role || "").toLowerCase() === filters.role.toLowerCase()
          : true;

        const matchVerified =
          filters.verified === "true"
            ? d.isVerified === true
            : filters.verified === "false"
            ? d.isVerified === false
            : true;

        const matchBlocked =
          filters.blocked === "true"
            ? d.isBlocked === true
            : filters.blocked === "false"
            ? d.isBlocked === false
            : true;

        return matchSearch && matchRole && matchVerified && matchBlocked;
      })
    : [];

  // ===== APPLY SORT =====
  if (sortConfig.key) {
    filtered.sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      if (sortConfig.key === "name") {
        valA = `${a.firstName || ""} ${a.lastName || ""}`;
        valB = `${b.firstName || ""} ${b.lastName || ""}`;
      }

      if (sortConfig.key === "createdAt") {
        valA = new Date(valA);
        valB = new Date(valB);
      }

      if (typeof valA === "string") {
        return sortConfig.direction === "asc"
          ? valA?.localeCompare(valB)
          : valB?.localeCompare(valA);
      } else {
        return sortConfig.direction === "asc"
          ? valA - valB
          : valB - valA;
      }
    });
  }

  // ===== PAGINATION =====
  const start = (page - 1) * itemsPerPage;
  const paginated = filtered.slice(start, start + itemsPerPage);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // Helper for Sort Icons
  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <span className="dash-sort-icon">↕</span>;
    return <span className="dash-sort-icon dash-sort-active">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="dash-wrapper">
      
      {/* ===== STATS SECTION ===== */}
      <div className="dash-hero-stats">
        <div className="dash-hero-header">
          <h2>Platform Overview</h2>
          <p>This is all-over Platform Data Generated</p>
        </div>
        <div className="dash-stats-grid">
          <div className="dash-stat-card">
            <h3 className="dash-stat-value">{stats.totalUsers}</h3>
            <p className="dash-stat-label">Total Users</p>
          </div>
          <div className="dash-stat-card">
            <h3 className="dash-stat-value">{stats.activeUsers}</h3>
            <p className="dash-stat-label">Active Users</p>
          </div>
          <div className="dash-stat-card">
            <h3 className="dash-stat-value">₹{stats.totalRevenue}</h3>
            <p className="dash-stat-label">Total Revenue</p>
          </div>
          <div className="dash-stat-card">
            <h3 className="dash-stat-value">{stats.totalBookings}</h3>
            <p className="dash-stat-label">Total Bookings</p>
          </div>
          <div className="dash-stat-card">
            <h3 className="dash-stat-value">{stats.totalShows}</h3>
            <p className="dash-stat-label">Total Shows <span>({stats.upcomingShows} upcoming)</span></p>
          </div>
        </div>
      </div>

      <div className="dash-content-area">
        <div className="dash-table-header-row">
          <h2 className="dash-section-title">Users Management</h2>
          <button className="dash-btn-export" onClick={exportToCSV}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style={{marginRight: '6px', verticalAlign: 'middle'}}>
              <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
              <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
            </svg>
            Export CSV
          </button>
        </div>

        {/* ===== FILTER BAR ===== */}
        <div className="dash-filters-container">
          <div className="dash-filter-group">
            <span className="dash-filter-label">Search</span>
            <div className="dash-input-wrapper">
              <input
                className="dash-search-input"
                placeholder="Name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Custom Role Dropdown */}
          <div className="dash-filter-group">
            <span className="dash-filter-label">Role</span>
            <div className="dash-custom-dropdown">
              <div
                className="dash-dropdown-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  document.querySelectorAll(".dash-dropdown-menu").forEach(d => {
                    if(d.id !== "roleDropdown") d.classList.remove("open");
                  });
                  document.getElementById("roleDropdown").classList.toggle("open");
                }}
              >
                <span>{filters.role ? filters.role.charAt(0).toUpperCase() + filters.role.slice(1) : "All Roles"}</span>
                <svg className="dash-dropdown-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>

              <div id="roleDropdown" className="dash-dropdown-menu">
                <div
                  className={`dash-dropdown-item ${filters.role === "" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, role: "" });
                    document.getElementById("roleDropdown").classList.remove("open");
                  }}
                >
                  All Roles
                </div>
                <div
                  className={`dash-dropdown-item ${filters.role === "user" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, role: "user" });
                    document.getElementById("roleDropdown").classList.remove("open");
                  }}
                >
                  User
                </div>
                <div
                  className={`dash-dropdown-item ${filters.role === "admin" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, role: "admin" });
                    document.getElementById("roleDropdown").classList.remove("open");
                  }}
                >
                  Admin
                </div>
              </div>
            </div>
          </div>

          {/* Custom Verification Dropdown */}
          <div className="dash-filter-group">
            <span className="dash-filter-label">Verification</span>
            <div className="dash-custom-dropdown">
              <div
                className="dash-dropdown-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  document.querySelectorAll(".dash-dropdown-menu").forEach(d => {
                    if(d.id !== "verifiedDropdown") d.classList.remove("open");
                  });
                  document.getElementById("verifiedDropdown").classList.toggle("open");
                }}
              >
                <span>
                  {filters.verified === "true" ? "Verified" : filters.verified === "false" ? "Pending" : "All Status"}
                </span>
                <svg className="dash-dropdown-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>

              <div id="verifiedDropdown" className="dash-dropdown-menu">
                <div
                  className={`dash-dropdown-item ${filters.verified === "" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, verified: "" });
                    document.getElementById("verifiedDropdown").classList.remove("open");
                  }}
                >
                  All Status
                </div>
                <div
                  className={`dash-dropdown-item ${filters.verified === "true" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, verified: "true" });
                    document.getElementById("verifiedDropdown").classList.remove("open");
                  }}
                >
                  Verified
                </div>
                <div
                  className={`dash-dropdown-item ${filters.verified === "false" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, verified: "false" });
                    document.getElementById("verifiedDropdown").classList.remove("open");
                  }}
                >
                  Pending
                </div>
              </div>
            </div>
          </div>

          {/* Custom Blocked Dropdown */}
          <div className="dash-filter-group">
            <span className="dash-filter-label">Account Status</span>
            <div className="dash-custom-dropdown">
              <div
                className="dash-dropdown-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  document.querySelectorAll(".dash-dropdown-menu").forEach(d => {
                    if(d.id !== "blockedDropdown") d.classList.remove("open");
                  });
                  document.getElementById("blockedDropdown").classList.toggle("open");
                }}
              >
                <span>
                  {filters.blocked === "true" ? "Blocked" : filters.blocked === "false" ? "Active" : "All Status"}
                </span>
                <svg className="dash-dropdown-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
              </div>

              <div id="blockedDropdown" className="dash-dropdown-menu">
                <div
                  className={`dash-dropdown-item ${filters.blocked === "" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, blocked: "" });
                    document.getElementById("blockedDropdown").classList.remove("open");
                  }}
                >
                  All Status
                </div>
                <div
                  className={`dash-dropdown-item ${filters.blocked === "false" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, blocked: "false" });
                    document.getElementById("blockedDropdown").classList.remove("open");
                  }}
                >
                  Active
                </div>
                <div
                  className={`dash-dropdown-item ${filters.blocked === "true" ? "active" : ""}`}
                  onClick={() => {
                    setFilters({ ...filters, blocked: "true" });
                    document.getElementById("blockedDropdown").classList.remove("open");
                  }}
                >
                  Blocked
                </div>
              </div>
            </div>
          </div>

          <div className="dash-filter-actions">
            <button
              className="dash-btn-reset"
              onClick={() => {
                setFilters({ role: "", verified: "", blocked: "" });
                setSearch("");
                setSortConfig({ key: "", direction: "asc" });
              }}
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* ===== TABLE ===== */}
        <div className="dash-table-container">
          <div className="dash-table">
            <div className="dash-thead">
              <div className="dash-th" onClick={() => handleSort("name")}>
                User Details <SortIcon columnKey="name" />
              </div>
              <div className="dash-th" onClick={() => handleSort("email")}>
                Contact <SortIcon columnKey="email" />
              </div>
              <div className="dash-th" onClick={() => handleSort("isVerified")}>
                Verification <SortIcon columnKey="isVerified" />
              </div>
              <div className="dash-th" onClick={() => handleSort("isBlocked")}>
                Status <SortIcon columnKey="isBlocked" />
              </div>
              <div className="dash-th" onClick={() => handleSort("createdAt")}>
                Joined Date <SortIcon columnKey="createdAt" />
              </div>
            </div>

            <div className="dash-tbody">
              {paginated.map((d, i) => (
                <div key={i} className="dash-tr">
                  {/* Name and Role Badge */}
                  <div className="dash-td dash-td-combined">
                    <span className="dash-primary-text">
                      {`${d.firstName || ""} ${d.lastName || ""}`.trim() || "Unknown User"}
                    </span>
                    <span className="dash-badge dash-badge-role">{d.role || "user"}</span>
                  </div>

                  {/* Email and Phone */}
                  <div className="dash-td dash-td-combined">
                    <span className="dash-primary-text">{d.email}</span>
                    <span className="dash-secondary-text">{d.phoneNumber || "No phone provided"}</span>
                  </div>

                  {/* Verification Badge */}
                  <div className="dash-td">
                    <span className={`dash-badge ${d.isVerified ? 'dash-badge-success' : 'dash-badge-pending'}`}>
                      {d.isVerified ? "Verified" : "Pending"}
                    </span>
                  </div>

                  {/* Blocked Status Badge */}
                  <div className="dash-td">
                    <span className={`dash-badge ${d.isBlocked ? 'dash-badge-danger' : 'dash-badge-success'}`}>
                      {d.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </div>

                  {/* Created Date */}
                  <div className="dash-td">
                    <span className="dash-primary-text">
                      {new Date(d.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              ))}
              {paginated.length === 0 && (
                <div className="dash-empty">No records found matching your criteria.</div>
              )}
            </div>
          </div>
        </div>

        {/* ===== PAGINATION ===== */}
        {totalPages > 0 && (
          <div className="dash-pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Prev
            </button>
            <span className="dash-page-info">
              Page {page} of {totalPages}
            </span>
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}