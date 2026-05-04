import { useEffect, useState } from "react";
import api from "../../services/api";
import "../admin/bookings.css";

export default function Bookings() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    handleFilter();
  }, [data, search, statusFilter, sort]);

  // ✅ NEW (close dropdown on outside click)
  useEffect(() => {
    const handleClick = () => {
      document.querySelectorAll(".bk-list-dropdown").forEach(d =>
        d.classList.remove("open")
      );
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/admin/bookings/getallbookings");
      const bookings = res.data?.data || res.data || [];
      setData(bookings);
      setFiltered(bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    let temp = [...data];

    if (search) {
      temp = temp.filter((b) =>
        b._id?.toLowerCase().includes(search.toLowerCase()) ||
        b.user?.email?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter) {
      temp = temp.filter((b) => b.bookingStatus === statusFilter);
    }

    if (sort === "newest") {
      temp.sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));
    } else if (sort === "oldest") {
      temp.sort((a, b) => new Date(a.bookedAt) - new Date(b.bookedAt));
    } else if (sort === "price") {
      temp.sort((a, b) => (b.pricing?.txn_amount || 0) - (a.pricing?.txn_amount || 0));
    }

    setFiltered(temp);
    setCurrentPage(1);
  };

  const exportToCSV = () => {
    const headers = ["Booking ID", "Email", "Phone", "Status", "Amount", "Cinema", "Date", "Seats"];
    const csvRows = [headers.join(",")];

    filtered.forEach((b) => {
      const seats = b.seats?.map((s) => `${s.seatName} (${s.seatCategory})`).join(" | ") || "N/A";
      const row = [
        b._id,
        b.user?.email || "N/A",
        b.user?.phone || "N/A",
        b.bookingStatus || "N/A",
        b.pricing?.txn_amount || "0",
        b.show?.[0]?.cinemaName || "N/A",
        new Date(b.bookedAt).toLocaleString(),
        seats
      ].map(val => `"${val}"`);
      
      csvRows.push(row.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bookings_list.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="bk-list-wrapper">

      <div className="bk-list-controls-container">

        {/* 🔍 SEARCH */}
        <div className="bk-list-field-group">
          <label>Search Bookings</label>
          <div className="bk-list-input-container">
            <input
              type="text"
              placeholder="Search ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* ✅ STATUS DROPDOWN */}
        <div className="bk-list-field-group">
          <label>Filter by Status</label>

          <div className="bk-list-input-container bk-list-dropdown-wrapper">

            <div
              className="bk-list-custom-select"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("statusDropdown").classList.toggle("open");
              }}
            >
              {statusFilter || "All Status"}
              <i className="fa-solid fa-chevron-down bk-list-field-icon"></i>
            </div>

            <div id="statusDropdown" className="bk-list-dropdown">
              <div className={`bk-list-option ${statusFilter === "" ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter("");
                  document.getElementById("statusDropdown").classList.remove("open");
                }}>
                All Status
              </div>

              <div className={`bk-list-option ${statusFilter === "Confirmed" ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter("Confirmed");
                  document.getElementById("statusDropdown").classList.remove("open");
                }}>
                Confirmed
              </div>

              <div className={`bk-list-option ${statusFilter === "Pending" ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter("Pending");
                  document.getElementById("statusDropdown").classList.remove("open");
                }}>
                Pending
              </div>
            </div>

          </div>
        </div>

        {/* ✅ SORT DROPDOWN */}
        <div className="bk-list-field-group">
          <label>Sort By</label>

          <div className="bk-list-input-container bk-list-dropdown-wrapper">

            <div
              className="bk-list-custom-select"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("sortDropdown").classList.toggle("open");
              }}
            >
              {sort === "newest" ? "Newest" : sort === "oldest" ? "Oldest" : "Price High → Low"}
              <i className="fa-solid fa-chevron-down bk-list-field-icon"></i>
            </div>

            <div id="sortDropdown" className="bk-list-dropdown">
              <div className={`bk-list-option ${sort === "newest" ? "active" : ""}`}
                onClick={() => {
                  setSort("newest");
                  document.getElementById("sortDropdown").classList.remove("open");
                }}>
                Newest
              </div>

              <div className={`bk-list-option ${sort === "oldest" ? "active" : ""}`}
                onClick={() => {
                  setSort("oldest");
                  document.getElementById("sortDropdown").classList.remove("open");
                }}>
                Oldest
              </div>

              <div className={`bk-list-option ${sort === "price" ? "active" : ""}`}
                onClick={() => {
                  setSort("price");
                  document.getElementById("sortDropdown").classList.remove("open");
                }}>
                Price High → Low
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}