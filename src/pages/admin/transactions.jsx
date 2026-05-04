import { useEffect, useState } from "react";
import api from "../../services/api";
import "../admin/transactions.css";

export default function Transactions() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [sort, setSort] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    handleFilter();
  }, [data, search, statusFilter, modeFilter, sort]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/admin/transaction/getalltransactions");
      const transactions = res.data?.data || [];

      setData(Array.isArray(transactions) ? transactions : []);
      setFiltered(Array.isArray(transactions) ? transactions : []);
    } catch (err) {
      console.error(err);
      setData([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    let temp = [...data];

    // SEARCH
    if (search) {
      temp = temp.filter((t) =>
        t?.transactionId?.toLowerCase()?.includes(search.toLowerCase()) ||
        t?.customer_email?.toLowerCase()?.includes(search.toLowerCase()) ||
        t?.user?.customerEmail?.toLowerCase()?.includes(search.toLowerCase()) ||
        t?.paymentStatus?.[0]?.txn_id?.toLowerCase()?.includes(search.toLowerCase()) ||
        t?.booking?.cinemaId?.toLowerCase()?.includes(search.toLowerCase()) ||
        t?.booking?.sessionId?.toLowerCase()?.includes(search.toLowerCase())
      );
    }

    // STATUS
    if (statusFilter) {
      temp = temp.filter((t) => t?.status === statusFilter);
    }

    // MODE
    if (modeFilter) {
      temp = temp.filter(
        (t) =>
          t?.paymentMethod === modeFilter ||
          t?.paymentStatus?.[0]?.payment_method_type === modeFilter
      );
    }

    // SORT
    if (sort === "newest") {
      temp.sort((a, b) => new Date(b?.createdAt) - new Date(a?.createdAt));
    } else if (sort === "oldest") {
      temp.sort((a, b) => new Date(a?.createdAt) - new Date(b?.createdAt));
    } else if (sort === "amount") {
      temp.sort(
        (a, b) =>
          (b?.paymentStatus?.[0]?.effective_amount || 0) -
          (a?.paymentStatus?.[0]?.effective_amount || 0)
      );
    }

    setFiltered(temp);
    setCurrentPage(1);
  };

  // Export CSV Functionality
  const exportToCSV = () => {
    const headers = ["Transaction ID", "Customer Name", "Email", "Cinema", "Show ID", "Show Time", "Seats", "Status", "Amount", "Mode", "Date"];
    const csvRows = [headers.join(",")];

    filtered.forEach((t) => {
      const payment = t?.paymentStatus?.[0];
      const seatsArr = t?.booking?.TicketTypes || t?.booking?.film?.TicketTypes || [];
      const seats = seatsArr.map((s) => s.seatName).join(" | ") || "N/A";
      const showDetails = t?.booking?.sessionDetails?.[0];
      
      const rawDate = t?.film?.sessionDetails[0]?.ShowingRealDateTimeOffset || showDetails?.SessionTime;
      const showTime = rawDate ? new Date(rawDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "N/A";

      const row = [
        t?.transactionId || "N/A",
        t?.customer_name || t?.user?.customerName || "N/A",
        t?.customer_email || t?.user?.customerEmail || "N/A",
        t?.booking?.cinemaId || "N/A",
        t?.booking?.sessionId || "N/A",
        showTime,
        seats,
        t?.status || "N/A",
        payment?.effective_amount || "0",
        t?.paymentMethod || payment?.payment_method_type || "N/A",
        new Date(t?.createdAt || t?.completedAt).toLocaleString()
      ].map(val => `"${val}"`); 
      
      csvRows.push(row.join(","));
    });

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions_list.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Pagination
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="tn-list-wrapper">
      <div className="tn-list-header">
        <h2 className="tn-list-title"><i className="fa-solid fa-money-check-dollar"></i> Transactions</h2>
        <button className="tn-list-btn-blue" onClick={exportToCSV} disabled={filtered.length === 0}>
          <i className="fa-solid fa-file-csv"></i> Export CSV
        </button>
      </div>

      {/* Controls Container */}
      <div className="tn-list-controls-container">
        
        <div className="tn-list-field-group">
          <label>Search Transactions</label>
          <div className="tn-list-input-container">
            <input
              type="text"
              placeholder="Search txn / email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <i className="fa-solid fa-magnifying-glass tn-list-field-icon"></i>
          </div>
        </div>

        <div className="tn-list-field-group">
          <label>Filter by Status</label>
          <div className="tn-list-input-container tn-list-dropdown-wrapper">
            <div
              className="tn-list-custom-select"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("tnStatusDropdown").classList.toggle("open");
              }}
            >
              {statusFilter || "All Status"}
              <i className="fa-solid fa-chevron-down tn-list-field-icon"></i>
            </div>
            <div id="tnStatusDropdown" className="tn-list-dropdown">
              <div className={`tn-list-option ${statusFilter === "" ? "active" : ""}`}
                onClick={() => { setStatusFilter(""); document.getElementById("tnStatusDropdown").classList.remove("open"); }}>
                All Status
              </div>
              <div className={`tn-list-option ${statusFilter === "Success" ? "active" : ""}`}
                onClick={() => { setStatusFilter("Success"); document.getElementById("tnStatusDropdown").classList.remove("open"); }}>
                Success
              </div>
              <div className={`tn-list-option ${statusFilter === "Failed" ? "active" : ""}`}
                onClick={() => { setStatusFilter("Failed"); document.getElementById("tnStatusDropdown").classList.remove("open"); }}>
                Failed
              </div>
            </div>
          </div>
        </div>

        <div className="tn-list-field-group">
          <label>Filter by Mode</label>
          <div className="tn-list-input-container tn-list-dropdown-wrapper">
            <div
              className="tn-list-custom-select"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("tnModeDropdown").classList.toggle("open");
              }}
            >
              {modeFilter || "All Modes"}
              <i className="fa-solid fa-chevron-down tn-list-field-icon"></i>
            </div>
            <div id="tnModeDropdown" className="tn-list-dropdown">
              <div className={`tn-list-option ${modeFilter === "" ? "active" : ""}`}
                onClick={() => { setModeFilter(""); document.getElementById("tnModeDropdown").classList.remove("open"); }}>
                All Modes
              </div>
              <div className={`tn-list-option ${modeFilter === "CARD" ? "active" : ""}`}
                onClick={() => { setModeFilter("CARD"); document.getElementById("tnModeDropdown").classList.remove("open"); }}>
                Card
              </div>
              <div className={`tn-list-option ${modeFilter === "UPI" ? "active" : ""}`}
                onClick={() => { setModeFilter("UPI"); document.getElementById("tnModeDropdown").classList.remove("open"); }}>
                UPI
              </div>
            </div>
          </div>
        </div>

        <div className="tn-list-field-group">
          <label>Sort By</label>
          <div className="tn-list-input-container tn-list-dropdown-wrapper">
            <div
              className="tn-list-custom-select"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById("tnSortDropdown").classList.toggle("open");
              }}
            >
              {sort === "newest" ? "Newest" : sort === "oldest" ? "Oldest" : "Amount High → Low"}
              <i className="fa-solid fa-chevron-down tn-list-field-icon"></i>
            </div>
            <div id="tnSortDropdown" className="tn-list-dropdown">
              <div className={`tn-list-option ${sort === "newest" ? "active" : ""}`}
                onClick={() => { setSort("newest"); document.getElementById("tnSortDropdown").classList.remove("open"); }}>
                Newest
              </div>
              <div className={`tn-list-option ${sort === "oldest" ? "active" : ""}`}
                onClick={() => { setSort("oldest"); document.getElementById("tnSortDropdown").classList.remove("open"); }}>
                Oldest
              </div>
              <div className={`tn-list-option ${sort === "amount" ? "active" : ""}`}
                onClick={() => { setSort("amount"); document.getElementById("tnSortDropdown").classList.remove("open"); }}>
                Amount High → Low
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* LIST */}
      {loading ? (
        <div className="tn-list-status-msg">
          <i className="fa-solid fa-spinner fa-spin"></i> Loading transactions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="tn-list-status-msg">
          <i className="fa-solid fa-receipt"></i> No transactions found
        </div>
      ) : (
        <>
          <div className="tn-list-grid">
            {paginatedData.map((t) => {
              const payment = t?.paymentStatus?.[0];
              const seats = t?.booking?.TicketTypes || t?.booking?.film?.TicketTypes || [];
              const showDetails = t?.booking?.sessionDetails?.[0];

              return (
                <div className="tn-list-cc-card" key={t._id}>
                  
                  {/* Credit Card Top Row */}
                  <div className="tn-list-cc-top">
                    <div className="tn-list-cc-chip">
                      <span className="tn-list-cc-mode">
                         <i className="fa-regular fa-credit-card"></i> {t?.paymentMethod || payment?.payment_method_type || "N/A"}
                      </span>
                    </div>
                    <span className={`tn-list-badge ${t?.status?.toLowerCase()}`}>
                      {t?.status}
                    </span>
                  </div>

                  {/* Credit Card Middle (Txn ID & Amount) */}
                  <div className="tn-list-cc-middle">
                     <p className="tn-list-cc-label">Transaction ID</p>
                     <h3 className="tn-list-cc-number">{t?.transactionId || "N/A"}</h3>
                  </div>

                  {/* Credit Card Bottom (User Info) */}
                  <div className="tn-list-cc-bottom">
                    <div className="tn-list-cc-info-block">
                      <p className="tn-list-cc-label">Cardholder</p>
                      <p className="tn-list-cc-value">{t?.customer_name || t?.user?.customerName || "Guest"}</p>
                      <p className="tn-list-cc-subvalue"><i className="fa-solid fa-envelope"></i> {t?.customer_email || t?.user?.customerEmail || "N/A"}</p>
                    </div>

                    <div className="tn-list-cc-info-block tn-list-text-right">
                      <p className="tn-list-cc-label">Amount Paid</p>
                      <p className="tn-list-cc-amount"><i className="fa-solid fa-indian-rupee-sign"></i> {payment?.effective_amount || 0}</p>
                      <p className="tn-list-cc-subvalue"><i className="fa-solid fa-calendar-days"></i> {new Date(t?.createdAt || t?.completedAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Card Footer for Booking Details */}
                  <div className="tn-list-cc-footer">
                     <div className="tn-list-cc-footer-item">
                        <i className="fa-solid fa-film"></i>
                        <span>{t?.booking?.cinemaId || "N/A"} (ID: {t?.booking?.sessionId || "N/A"})</span>
                     </div>
                     <div className="tn-list-cc-footer-item">
                        <i className="fa-solid fa-clock"></i>
                        <span>
                          {t?.film?.sessionDetails[0]?.ShowingRealDateTimeOffset || showDetails?.SessionTime
                            ? new Date(
                                t?.film?.sessionDetails[0]?.ShowingRealDateTimeOffset || showDetails?.SessionTime
                              ).toLocaleString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric",
                                hour: "2-digit", minute: "2-digit", hour12: true,
                                timeZone: "Asia/Kolkata",
                              })
                            : "N/A"}
                        </span>
                     </div>
                     <div className="tn-list-cc-footer-item">
                        <i className="fa-solid fa-ticket"></i>
                        <span>{seats.map((s) => s.seatName).join(", ") || "N/A"}</span>
                     </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="tn-list-pagination">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
              >
                <i className="fa-solid fa-angle-left"></i> Prev
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={currentPage === i + 1 ? "tn-list-active-page" : ""}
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