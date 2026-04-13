import { useEffect, useState } from "react";
import api from "../../services/api";
import "./MediaEnquiries.css";

export default function MediaEnquiries(){

  const defaultData = [
    {
      name:"Amit Sharma",
      email:"amit@gmail.com",
      phone:"9999999999",
      message:"I want to collaborate for a media event."
    },
    {
      name:"Neha Verma",
      email:"neha@gmail.com",
      phone:"8888888888",
      message:"Looking for press coverage and partnerships."
    }
  ];

  const [data,setData] = useState([]);
  const [search,setSearch] = useState("");

  const [sortConfig, setSortConfig] = useState({
  key: "",
  direction: "asc"
});

  // 🔥 SORT + FILTER
  const [sortBy,setSortBy] = useState("latest");
  const [messageFilter,setMessageFilter] = useState("");

  useEffect(()=>{
    fetchData();
  },[]);

  const fetchData = async ()=>{
    try {
      const res = await api.get("/api/admin/mediaEnquiry/Enquiries");
      const backendData = res.data?.data || [];
      setData(backendData.length > 0 ? backendData : defaultData);
    } catch (err) {
      console.error(err);
      setData(defaultData);
    }
  };

  const handleSort = (key) => {
  let direction = "asc";

  if (sortConfig.key === key && sortConfig.direction === "asc") {
    direction = "desc";
  }

  setSortConfig({ key, direction });
};

  // 🔍 FILTER
  let filteredData = data.filter(item => {

    const matchesSearch =
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.email?.toLowerCase().includes(search.toLowerCase()) ||
      item.phone?.includes(search) ||
      item.message?.toLowerCase().includes(search.toLowerCase());

    const matchesMessage =
      messageFilter === "" ||
      (messageFilter === "short" && item.message.length < 50) ||
      (messageFilter === "long" && item.message.length >= 50);

    return matchesSearch && matchesMessage;
  });
  

  // 🔥 SORT
 // 🔥 DROPDOWN SORT (Latest / Name)
if (sortBy === "latest") {
  filteredData = [...filteredData].reverse(); // latest first
} 
else if (sortBy === "name") {
  filteredData = [...filteredData].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

// 🔥 TABLE HEADER SORT
if (sortConfig.key) {
  filteredData.sort((a, b) => {
    let valA = a[sortConfig.key] || "";
    let valB = b[sortConfig.key] || "";

    if (typeof valA === "string") {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
    if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;

    return 0;
  });
}

  return(
    <div className="admin-container">
      <h2>Media Enquiries</h2>

      {/* 🔍 SEARCH */}
      <input
        type="text"
        placeholder="Search name, email, phone, message..."
        className="search-input"
        value={search}
        onChange={(e)=>setSearch(e.target.value)}
      />

      {/* 🔥 FILTERS */}
      <div className="media-filters">

        <select
  value={sortBy}
  onChange={(e)=>{
    setSortBy(e.target.value);
    setSortConfig({ key: "", direction: "asc" }); // reset table sort
  }}
>
          <option value="latest">Sort: Latest</option>
          <option value="name">Sort: Name</option>
        </select>

        {/* <select value={messageFilter} onChange={(e)=>setMessageFilter(e.target.value)}>
          <option value="">All Messages</option>
          <option value="short">Short Message</option>
          <option value="long">Long Message</option>
        </select> */}

        <button className="reset-btn"
         onClick={()=>{
  setSearch("");
  setSortBy("latest");
  setMessageFilter("");
  setSortConfig({ key: "", direction: "asc" }); // important
}}
        >
          Reset
        </button>

      </div>

      <div className="table-wrapper">
        <table className="admin-table">

         <thead>
  <tr>
    <th>S.No</th>

    <th onClick={() => handleSort("name")} className="sortable">
      Name {sortConfig.key === "name" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("email")} className="sortable">
      Email {sortConfig.key === "email" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("phone")} className="sortable">
      Phone {sortConfig.key === "phone" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>

    <th onClick={() => handleSort("message")} className="sortable">
      Message {sortConfig.key === "message" ? (sortConfig.direction === "asc" ? "↑" : "↓") : ""}
    </th>
  </tr>
</thead>

          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item,i)=>(
                <tr key={i}>
                  <td>{i+1}</td>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.phone}</td>

                  <td>
                    <div className="message-box">
                      {item.message}
                    </div>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-data">No Data Found</td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}