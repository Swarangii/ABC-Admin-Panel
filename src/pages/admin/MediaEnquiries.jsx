import { useEffect, useState, useRef } from "react";
import api from "../../services/api";
import "./MediaEnquiries.css";

export default function MediaEnquiries() {

  const defaultData = [
    {
      name: "Amit Sharma",
      email: "amit@gmail.com",
      phone: "9999999999",
      message: "I want to collaborate for a media event."
    },
    {
      name: "Neha Verma",
      email: "neha@gmail.com",
      phone: "8888888888",
      message: "Looking for press coverage and partnerships. We are launching a new product line next month and would love to discuss an exclusive story feature."
    }
  ];

  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");

  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "asc"
  });

  // 🔥 SORT + FILTER
  const [sortBy, setSortBy] = useState("latest");
  const [messageFilter, setMessageFilter] = useState("");
  
  // UI State for custom dropdown
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchData();

    // Close custom dropdowns on outside click
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsSortDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchData = async () => {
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

  // ===== CSV EXPORT FUNCTIONALITY =====
  const exportToCSV = () => {
    const headers = ["Name", "Email", "Phone", "Message Length", "Message"];
    const csvRows = [headers.join(",")];

    filteredData.forEach((item) => {
      const name = `"${(item.name || "").replace(/"/g, '""')}"`;
      const email = `"${item.email || ""}"`;
      const phone = `"${item.phone || ""}"`;
      const msgLength = `"${(item.message?.length >= 50) ? 'Detailed' : 'Brief'}"`;
      const message = `"${(item.message || "").replace(/"/g, '""')}"`; // Escape quotes inside message
      
      csvRows.push([name, email, phone, msgLength, message].join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "media_enquiries.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
  } else if (sortBy === "name") {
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

  // Helper for generating initials for the avatar
  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <span className="med-inquire-sort-icon">↕</span>;
    return <span className="med-inquire-sort-icon active">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="med-inquire-container">
      
      {/* ===== HEADER ===== */}
      <div className="med-inquire-header-row">
        <div>
          <h2 className="med-inquire-title">Media Enquiries</h2>
          <p className="med-inquire-subtitle">Manage press, collaborations, and media requests.</p>
        </div>
        <button className="med-inquire-btn-export" onClick={exportToCSV}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
            <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
          </svg>
          Export CSV
        </button>
      </div>

      {/* ===== TOOLBAR (Search & Filters) ===== */}
      <div className="med-inquire-toolbar">
        
        <div className="med-inquire-search-wrapper">
          <svg className="med-inquire-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input
            type="text"
            placeholder="Search name, email, phone, message..."
            className="med-inquire-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="med-inquire-filters">
          
          {/* CUSTOM DIV DROPDOWN FOR SORTING */}
          <div className="med-inquire-dropdown-container" ref={dropdownRef}>
            <div 
              className={`med-inquire-dropdown-trigger ${isSortDropdownOpen ? 'open' : ''}`}
              onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
            >
              <span>{sortBy === 'latest' ? 'Sort: Latest' : 'Sort: Name A-Z'}</span>
              <svg className="med-inquire-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            
            <div className={`med-inquire-dropdown-menu ${isSortDropdownOpen ? 'show' : ''}`}>
              <div 
                className={`med-inquire-dropdown-item ${sortBy === 'latest' ? 'active' : ''}`}
                onClick={() => {
                  setSortBy('latest');
                  setSortConfig({ key: "", direction: "asc" });
                  setIsSortDropdownOpen(false);
                }}
              >
                Sort: Latest
              </div>
              <div 
                className={`med-inquire-dropdown-item ${sortBy === 'name' ? 'active' : ''}`}
                onClick={() => {
                  setSortBy('name');
                  setSortConfig({ key: "", direction: "asc" });
                  setIsSortDropdownOpen(false);
                }}
              >
                Sort: Name A-Z
              </div>
            </div>
          </div>

          <button 
            className="med-inquire-btn-reset"
            onClick={() => {
              setSearch("");
              setSortBy("latest");
              setMessageFilter("");
              setSortConfig({ key: "", direction: "asc" });
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="med-inquire-table-wrapper">
        <table className="med-inquire-table">
          <thead>
            <tr>
              <th onClick={() => handleSort("name")} className="sortable">
                User Details <SortIcon columnKey="name" />
              </th>
              <th onClick={() => handleSort("phone")} className="sortable">
                Contact <SortIcon columnKey="phone" />
              </th>
              <th onClick={() => handleSort("message")} className="sortable">
                Message <SortIcon columnKey="message" />
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, i) => {
                const isLongMessage = item.message?.length >= 50;
                
                return (
                  <tr key={i}>
                    
                    {/* User Details with Avatar Badge */}
                    <td>
                      <div className="med-inquire-user-cell">
                        <div className="med-inquire-avatar">{getInitials(item.name)}</div>
                        <div className="med-inquire-user-info">
                          <span className="med-inquire-primary-text">{item.name}</span>
                          <span className="med-inquire-secondary-text">{item.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Contact details */}
                    <td>
                      <span className="med-inquire-primary-text">{item.phone || "-"}</span>
                    </td>

                    {/* Message Box with semantic badges */}
                    <td>
                      <div className="med-inquire-message-cell">
                        <span className={`med-inquire-badge ${isLongMessage ? 'med-inquire-badge-purple' : 'med-inquire-badge-blue'}`}>
                          {isLongMessage ? 'Detailed' : 'Brief'}
                        </span>
                        <div className="med-inquire-message-box">
                          {item.message || "No message provided."}
                        </div>
                      </div>
                    </td>

                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="3">
                  <div className="med-inquire-empty-state">
                    <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                    <p>No media enquiries found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}