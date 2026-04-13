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
    console.log("Encrypted Stats:", encrypted);

    //   SAME decrypt logic
    const decrypted = decryptData(encrypted);
    console.log("Decrypted Stats:", decrypted);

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

    console.log("API RESPONSE:", decryptData(result));

    //   CORRECT DATA PATH
    const bookings = decryptData(result )?.data|| [];

    console.log("BOOKINGS ARRAY:", bookings);

    //   TOTAL BOOKINGS
    const totalBookings = bookings.length;

    //   TOTAL REVENUE (txn_amount)
    const totalRevenue = bookings.reduce(
      (sum, b) => sum + Number(b?.pricing?.txn_amount || 0),
      0
    ).toFixed(2);

    console.log("TOTAL BOOKINGS:", totalBookings);
    console.log("TOTAL REVENUE:", totalRevenue);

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
    console.log("SESSIONS ARRAY:", sessions);

    const now = new Date();

    sessions.forEach((session) => {
      const showTimeStr = session?.vistaSessionData?.Showtime;

      if (!showTimeStr) return;

      totalShows++;

      const showTime = new Date(showTimeStr);

      // 🔥 compare with current time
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
  fetchStats(); // users wala same
  fetchBookingStats(); // 🔥 ADD
  fetchShowsStats();   // 🔥 ADD
}, []);


  // ===== SORT HANDLER =====
  const handleSort = (key) => {
    let direction = "asc";

    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    setSortConfig({ key, direction });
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

  return (
    <div className="dashboard">

      <h1>Dashboard</h1>


      <div className="stats">

  <div className="card total">
    <h3>Total Users</h3>
    <p>{stats.totalUsers}</p>
  </div>

  <div className="card active">
    <h3>Active Users</h3>
    <p>{stats.activeUsers}</p>
  </div>

  <div className="card blocked">
    <h3>Blocked Users</h3>
    <p>{stats.blockedUsers}</p>
  </div>

  <div className="card booking">
    <h3>Total Bookings</h3>
    <p>{stats.totalBookings}</p>
  </div>

  <div className="card revenue">
    <h3>Total Revenue</h3>
    <p>₹ {stats.totalRevenue}</p>
  </div>

  <div className="card shows">
    <h3>Total Shows</h3>
    <p>{stats.totalShows}</p>
  </div>

  <div className="card upcoming">
    <h3>Upcoming Shows</h3>
    <p>{stats.upcomingShows}</p>
  </div>

  <div className="card completed">
    <h3>Completed Shows</h3>
    <p>{stats.completedShows}</p>
  </div>

</div>

      {/* ===== FILTER BAR ===== */}
      <div className="filters">

        <input
          placeholder="Search name, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
  value={filters.role}
  onChange={(e) => setFilters({ ...filters, role: e.target.value })}
>
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <select
  value={filters.verified}
  onChange={(e) => setFilters({ ...filters, verified: e.target.value })}
>
          <option value="">Verified</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>

        <select
  value={filters.blocked}
  onChange={(e) => setFilters({ ...filters, blocked: e.target.value })}
>
          <option value="">Blocked</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>

        <button
          onClick={() => {
            setFilters({ role: "", verified: "", blocked: "" });
            setSearch("");
            setSortConfig({ key: "", direction: "asc" });
          }}
        >
          Reset
        </button>

      </div>

      {/* ===== TABLE ===== */}
      <div className="table">

        <div className="thead">
          <span onClick={() => handleSort("name")}>Name</span>
          <span onClick={() => handleSort("email")}>Email</span>
          <span onClick={() => handleSort("phoneNumber")}>Phone</span>
          <span onClick={() => handleSort("role")}>Role</span>
          <span onClick={() => handleSort("isVerified")}>Verified</span>
          <span onClick={() => handleSort("isBlocked")}>Blocked</span>
          <span onClick={() => handleSort("createdAt")}>Created</span>
        </div>

        {paginated.map((d, i) => (
          <div key={i} className="row">

            <span>{`${d.firstName || ""} ${d.lastName || ""}`}</span>
            <span>{d.email}</span>
            <span>{d.phoneNumber}</span>
            <span>{d.role}</span>
            <span>{d.isVerified ? "Yes" : "No"}</span>
            <span>{d.isBlocked ? "Yes" : "No"}</span>
            <span>{new Date(d.createdAt).toLocaleDateString()}</span>

          </div>
        ))}

      </div>

      {/* ===== PAGINATION ===== */}
      <div className="pagination">

        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>

        <span>{page} / {totalPages}</span>

        <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>

      </div>

    </div>
  );
}