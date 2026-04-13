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

    // 🔍 SEARCH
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

    // 🎯 STATUS
    if (statusFilter) {
      temp = temp.filter((t) => t?.status === statusFilter);
    }

    // 💳 MODE
    if (modeFilter) {
      temp = temp.filter(
        (t) =>
          t?.paymentMethod === modeFilter ||
          t?.paymentStatus?.[0]?.payment_method_type === modeFilter
      );
    }

    // ↕️ SORT
    if (sort === "newest") {
      temp.sort(
        (a, b) => new Date(b?.createdAt) - new Date(a?.createdAt)
      );
    } else if (sort === "oldest") {
      temp.sort(
        (a, b) => new Date(a?.createdAt) - new Date(b?.createdAt)
      );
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

  //   Pagination
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="container">
      <h2>💳 Transactions</h2>

      {/* Controls */}
      <div className="controls">
        <input
          type="text"
          placeholder="Search txn / email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="Success">Success</option>
          <option value="Failed">Failed</option>
        </select>

        <select onChange={(e) => setModeFilter(e.target.value)}>
          <option value="">All Modes</option>
          <option value="CARD">Card</option>
          <option value="UPI">UPI</option>
        </select>

        <select onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="amount">Amount High → Low</option>
        </select>
      </div>

      {/* LIST */}
      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p>No transactions found</p>
      ) : (
        <>
          <div className="list">
  {paginatedData.map((t) => {
    const payment = t?.paymentStatus?.[0];

    const seats =
      t?.booking?.TicketTypes ||
      t?.booking?.film?.TicketTypes ||
      [];

    const showDetails = t?.booking?.sessionDetails?.[0];

    return (
      <div className="card" key={t._id}>

        {/* LEFT */}
        <div className="left">
          <h3>🆔 {t?.transactionId}</h3>

          <p>👤 {t?.customer_name || t?.user?.customerName}</p>
          <p>📧 {t?.customer_email || t?.user?.customerEmail}</p>
          

          {/* 🎬 Cinema */}
          <p>
            🎬 Cinema: {t?.booking?.cinemaId || "N/A"}
          </p>

          {/* 🎥 Show ID */}
          <p>
            🎞 Show ID: {t?.booking?.sessionId || "N/A"}
          </p>

          {/* ⏰ Show Time */}
        <p>
  ⏰ Time:{" "}
  {t?.film?.sessionDetails[0]?.ShowingRealDateTimeOffset || showDetails?.SessionTime
    ? new Date(
        t?.film?.sessionDetails[0]?.ShowingRealDateTimeOffset || showDetails?.SessionTime
      ).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      })
    : "N/A"}
</p>

          {/* 🎟 Seats */}
          <p>
            🎟 Seats:{" "}
            {seats.map((s) => s.seatName).join(", ") || "N/A"}
          </p>
        </div>

        {/* RIGHT */}
        <div className="right">
          <span className="status">{t?.status}</span>

          <p>💰 ₹{payment?.effective_amount || 0}</p>

          <p>
            💳 {t?.paymentMethod || payment?.payment_method_type}
          </p>

          <p>
            📅{" "}
            {new Date(
              t?.createdAt || t?.completedAt
            ).toLocaleString()}
          </p>
        </div>

      </div>
    );
  })}
</div>

          {/* Pagination */}
          <div className="pagination">
            <button
              onClick={() => setCurrentPage((p) => p - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => p + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}