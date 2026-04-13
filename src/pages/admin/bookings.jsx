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

  //   Pagination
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
      temp.sort((a, b) => b.pricing?.txn_amount - a.pricing?.txn_amount);
    }

    setFiltered(temp);
    setCurrentPage(1); // 🔥 reset page
  };

  //   Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="container">
      <h2>🎬 Booking List</h2>

      {/* Controls */}
      <div className="controls">
        <input
          type="text"
          placeholder="Search bookingId / email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Pending">Pending</option>
        </select>

        <select onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price">Price High → Low</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p>No bookings found</p>
      ) : (
        <>
          <div className="list">
            {paginatedData.map((b) => (
              <div className="card" key={b._id}>
                
                <div className="left">
                  <h3>🆔 {b._id}</h3>
                  <p>👤 {b.user?.email}</p>
                  <p>📞 {b.user?.phone}</p>

                  <p>
                    🎟 Seats:{" "}
                    {b.seats?.map((s) => s.seatName + " (" + s.seatCategory + ")").join(", ")} 
                  </p>

             
                </div>

                <div className="right">
                  <span className="status">{b.bookingStatus}</span>
                  <p>💰 ₹{b.pricing?.txn_amount}</p>
                  <p>📍 {b.show?.[0]?.cinemaName || "N/A"}</p>
                  <p>📅 {new Date(b.bookedAt).toLocaleString()}</p>
                </div>

              </div>
            ))}
          </div>

          {/* 🔥 Pagination UI */}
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