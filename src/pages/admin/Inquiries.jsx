import { useEffect, useState } from "react";
import api from "../../services/api";
import "./Inquiries.css";

export default function Inquiries() {

  const [data, setData] = useState([]);

  const [search, setSearch] = useState("");

  const [sortConfig, setSortConfig] = useState({
  key: "",
  direction: "asc"
});

  // 🔥 FILTER STATES
  const [type, setType] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [city, setCity] = useState("");
  const [inquiry, setInquiry] = useState("");

  useEffect(()=>{
    fetchData();
  },[]);

  const fetchData = async ()=>{
    try {
      const res = await api.get("/api/admin/bookingEnquiry/Enquiries");
      setData(res.data?.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSort = (key) => {
  let direction = "asc";

  if (sortConfig.key === key && sortConfig.direction === "asc") {
    direction = "desc";
  }

  setSortConfig({ key, direction });
};

  // 🔥 UNIQUE OPTIONS (Dynamic)
  const states = [...new Set(data
    .filter(item => !type || item.interest === type)
    .map(item => item.state)
  )];

  const cities = [...new Set(data
    .filter(item => (!type || item.interest === type) &&
                    (!stateFilter || item.state === stateFilter))
    .map(item => item.city)
  )];

  const inquiries = [...new Set(data
    .filter(item => (!type || item.interest === type) &&
                    (!stateFilter || item.state === stateFilter) &&
                    (!city || item.city === city))
    .map(item => item.Inquiry_for)
  )];

  // 🔥 FINAL FILTER
let filteredData = data.filter(item => {

  const matchesSearch =
    item.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    item.email?.toLowerCase().includes(search.toLowerCase());

  return (
    matchesSearch &&
    (!type || item.interest === type) &&
    (!stateFilter || item.state === stateFilter) &&
    (!city || item.city === city) &&
    (!inquiry || item.Inquiry_for === inquiry)
  );
});

// 🔥 APPLY SORT
filteredData.sort((a, b) => {
  if (!sortConfig.key) return 0;

  let valA;
  let valB;

  // 🔥 special case for name
  if (sortConfig.key === "name") {
    valA = `${a.firstName} ${a.lastName}`;
    valB = `${b.firstName} ${b.lastName}`;
  } else {
    valA = a[sortConfig.key] || "";
    valB = b[sortConfig.key] || "";
  }

  if (typeof valA === "string") {
    valA = valA.toLowerCase();
    valB = valB.toLowerCase();
  }

  if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
  if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;

  return 0;
});

  return (
    <div className="admin-container">
      <h2>Inquiries</h2>
      <div className="tabs">
    <button
      className={type === "" ? "active" : ""}
      onClick={() => setType("")}
    >
      All
    </button>

    <button
      className={type === "General Inquiry" ? "active" : ""}
      onClick={() => setType("General Inquiry")}
    >
      General Inquiry
    </button>

    <button
      className={type === "Booking" ? "active" : ""}
      onClick={() => setType("Booking")}
    >
      Booking
    </button>
  </div>


      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search..."
        className="search-input"
        value={search}
        onChange={(e)=>setSearch(e.target.value)}
      />

      {/* 🔥 CASCADING FILTERS */}
      <div className="advanced-filters">

        {/* TYPE */}
       

        {/* STATE */}
        <select value={stateFilter} onChange={(e)=>{
          setStateFilter(e.target.value);
          setCity("");
          setInquiry("");
        }}>
          <option value="">Select State</option>
          {states.map((s,i)=>(
            <option key={i} value={s}>{s}</option>
          ))}
        </select>

        {/* CITY */}
        <select value={city} onChange={(e)=>{
          setCity(e.target.value);
          setInquiry("");
        }}>
          <option value="">Select City</option>
          {cities.map((c,i)=>(
            <option key={i} value={c}>{c}</option>
          ))}
        </select>

        {/* INQUIRY */}
        <select value={inquiry} onChange={(e)=>setInquiry(e.target.value)}>
          <option value="">Select Inquiry</option>
          {inquiries.map((inq,i)=>(
            <option key={i} value={inq}>{inq}</option>
          ))}
        </select>

        {/* RESET BUTTON */}
        <button className="reset-btn" onClick={()=>{
          setType("");
          setStateFilter("");
          setCity("");
          setInquiry("");
        }}>
          Reset
        </button>

      </div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="admin-table">
          <thead>
  <tr>
    <th>#</th>

    <th onClick={() => handleSort("name")} className="sortable">
      Name {sortConfig.key === "name" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("email")} className="sortable">
      Email {sortConfig.key === "email" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("phone")} className="sortable">
      Phone {sortConfig.key === "phone" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("state")} className="sortable">
      State {sortConfig.key === "state" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("city")} className="sortable">
      City {sortConfig.key === "city" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("Inquiry_for")} className="sortable">
      Inquiry {sortConfig.key === "Inquiry_for" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("interest")} className="sortable">
      Type {sortConfig.key === "interest" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("date")} className="sortable">
      Date {sortConfig.key === "date" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>
  </tr>
</thead>

          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item,i)=>(
                <tr key={i}>
                  <td>{i+1}</td>
                  <td>{item.firstName} {item.lastName}</td>
                  <td>{item.email}</td>
                  <td>{item.phone}</td>
                  <td>{item.state}</td>
                  <td>{item.city}</td>
                  <td>{item.Inquiry_for}</td>
                  <td>{item.interest}</td>
                  <td>{item.date}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="no-data">No Data Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}