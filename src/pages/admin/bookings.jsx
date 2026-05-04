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

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    handleFilter();
  }, [data, search, statusFilter, sort]);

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
    setCurrentPage(1); // reset page
  };

  // Export CSV Functionality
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
      ].map(val => `"${val}"`); // Handle commas in text
      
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

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="bk-list-wrapper">
      <div className="bk-list-header">
        <h2 className="bk-list-title"><i className="fa-solid fa-list-check"></i> Booking List</h2>
        <button className="bk-list-btn-blue" onClick={exportToCSV} disabled={filtered.length === 0}>
          <i className="fa-solid fa-file-csv"></i> Export CSV
        </button>
      </div>

      {/* Controls Container */}
      <div className="bk-list-controls-container">
        <div className="bk-list-field-group">
          <label>Search Bookings</label>
          <div className="bk-list-input-container">
            <input
              type="text"
              placeholder="Search ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <i className="fa-solid fa-magnifying-glass bk-list-field-icon"></i>
          </div>
        </div>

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

      {/* List */}
      {loading ? (
        <div className="bk-list-status-msg">
          <i className="fa-solid fa-spinner fa-spin"></i> Loading tickets...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bk-list-status-msg">
          <i className="fa-solid fa-ticket-simple"></i> No bookings found
        </div>
      ) : (
        <>
          <div className="bk-list-grid">
            {paginatedData.map((b) => (
              <div className="bk-list-ticket-card" key={b._id}>
                
                {/* Top Section */}
                <div className="bk-list-ticket-top">
                  <div className="bk-list-col">
                    <h3 className="bk-list-id"><i className="fa-solid fa-hashtag"></i> {b._id}</h3>
                    <p className="bk-list-text"><i className="fa-solid fa-user"></i> {b.user?.email || "Guest"}</p>
                    <p className="bk-list-text"><i className="fa-solid fa-phone"></i> {b.user?.phone || "N/A"}</p>
                  </div>
                  <div className="bk-list-col bk-list-text-right">
                    <span className={`bk-list-badge ${b.bookingStatus?.toLowerCase()}`}>
                      {b.bookingStatus}
                    </span>
                    <p className="bk-list-text bk-list-mt-2"><i className="fa-solid fa-location-dot"></i> {b.show?.[0]?.cinemaName || "N/A"}</p>
                    <p className="bk-list-text"><i className="fa-regular fa-calendar-days"></i> {new Date(b.bookedAt).toLocaleString()}</p>
                  </div>
                </div>

                {/* Perforated Divider */}
                <div className="bk-list-ticket-divider"></div>

                {/* Bottom Section */}
                <div className="bk-list-ticket-bottom">
                  <div className="bk-list-details-grid">
                    <div className="bk-list-detail-item">
                      <div className="bk-list-detail-icon"><i className="fa-solid fa-couch"></i></div>
                      <div>
                        <span className="bk-list-label">Seats</span>
                        <p className="bk-list-val">
                          {b.seats?.map((s) => `${s.seatName} (${s.seatCategory})`).join(", ") || "No seats"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="bk-list-detail-item">
                      <div className="bk-list-detail-icon"><i className="fa-solid fa-indian-rupee-sign"></i></div>
                      <div>
                        <span className="bk-list-label">Amount Paid</span>
                        <p className="bk-list-val bk-list-price">₹{b.pricing?.txn_amount || 0}</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Container */}
                  <div className="bk-list-qr-container">
                     <img 
                       src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${b._id}&color=000000&bgcolor=ffffff`} 
                       alt="Ticket QR" 
                     />
                     <span>Admit 1</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* Pagination UI */}
          {totalPages > 1 && (
            <div className="bk-list-pagination">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
              >
                <i className="fa-solid fa-angle-left"></i> Prev
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={currentPage === i + 1 ? "bk-list-active-page" : ""}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages}
              >
                Next <i className="fa-solid fa-angle-right"></i>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}