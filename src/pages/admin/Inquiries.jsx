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

  // UI State for custom dropdowns
  const [activeDropdown, setActiveDropdown] = useState(null);

  useEffect(() => {
    fetchData();

    // Close custom dropdowns on outside click
    const handleClickOutside = () => setActiveDropdown(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const fetchData = async () => {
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

  // ===== CSV EXPORT FUNCTIONALITY =====
  const exportToCSV = () => {
    const headers = ["Name", "Email", "Phone", "State", "City", "Inquiry", "Type", "Date"];
    const csvRows = [headers.join(",")];

    filteredData.forEach((item) => {
      const name = `${item.firstName || ""} ${item.lastName || ""}`.trim();
      const row = [
        `"${name}"`,
        `"${item.email || ""}"`,
        `"${item.phone || ""}"`,
        `"${item.state || ""}"`,
        `"${item.city || ""}"`,
        `"${item.Inquiry_for || ""}"`,
        `"${item.interest || ""}"`,
        `"${item.date || ""}"`
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inquiries_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 🔥 UNIQUE OPTIONS (Dynamic)
  const states = [...new Set(data
    .filter(item => !type || item.interest === type)
    .map(item => item.state)
    .filter(Boolean)
  )];

  const cities = [...new Set(data
    .filter(item => (!type || item.interest === type) &&
                    (!stateFilter || item.state === stateFilter))
    .map(item => item.city)
    .filter(Boolean)
  )];

  const inquiries = [...new Set(data
    .filter(item => (!type || item.interest === type) &&
                    (!stateFilter || item.state === stateFilter) &&
                    (!city || item.city === city))
    .map(item => item.Inquiry_for)
    .filter(Boolean)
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

    if (sortConfig.key === "name") {
      valA = `${a.firstName || ""} ${a.lastName || ""}`;
      valB = `${b.firstName || ""} ${b.lastName || ""}`;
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

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <span className="inquire-sort-icon">↕</span>;
    return <span className="inquire-sort-icon active">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="inquire-wrapper">
      
      {/* HEADER SECTION */}
      <div className="inquire-header-row">
        <div>
          <h2 className="inquire-title">Inquiries Management</h2>
          <p className="inquire-subtitle">Track and manage all customer requests and bookings</p>
        </div>
        
        <button className="inquire-btn-export" onClick={exportToCSV}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
            <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
          </svg>
          Export CSV
        </button>
      </div>

      {/* TABS */}
      <div className="inquire-tabs-container">
        <button className={`inquire-tab ${type === "" ? "active" : ""}`} onClick={() => setType("")}>
          All Inquiries
        </button>
        <button className={`inquire-tab ${type === "General Inquiry" ? "active" : ""}`} onClick={() => setType("General Inquiry")}>
          General
        </button>
        <button className={`inquire-tab ${type === "Booking" ? "active" : ""}`} onClick={() => setType("Booking")}>
          Booking
        </button>
      </div>

      {/* FILTERS TOOLBAR */}
      <div className="inquire-filters-card">
        
        <div className="inquire-filter-group">
          <label>Search</label>
          <input
            type="text"
            placeholder="Name or email..."
            className="inquire-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* CUSTOM DROPDOWN: STATE */}
        <div className="inquire-filter-group" onClick={(e) => e.stopPropagation()}>
          <label>State</label>
          <div className="inquire-custom-dropdown">
            <div 
              className="inquire-dropdown-trigger" 
              onClick={() => setActiveDropdown(activeDropdown === 'state' ? null : 'state')}
            >
              <span>{stateFilter || "All States"}</span>
              <svg className="inquire-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            <div className={`inquire-dropdown-menu ${activeDropdown === 'state' ? 'open' : ''}`}>
              <div 
                className={`inquire-dropdown-item ${stateFilter === "" ? "active" : ""}`}
                onClick={() => { setStateFilter(""); setCity(""); setInquiry(""); setActiveDropdown(null); }}
              >
                All States
              </div>
              {states.map((s, i) => (
                <div 
                  key={i} 
                  className={`inquire-dropdown-item ${stateFilter === s ? "active" : ""}`}
                  onClick={() => { setStateFilter(s); setCity(""); setInquiry(""); setActiveDropdown(null); }}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CUSTOM DROPDOWN: CITY */}
        <div className="inquire-filter-group" onClick={(e) => e.stopPropagation()}>
          <label>City</label>
          <div className="inquire-custom-dropdown">
            <div 
              className={`inquire-dropdown-trigger ${!stateFilter ? 'disabled' : ''}`} 
              onClick={() => stateFilter && setActiveDropdown(activeDropdown === 'city' ? null : 'city')}
            >
              <span>{city || "All Cities"}</span>
              <svg className="inquire-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            <div className={`inquire-dropdown-menu ${activeDropdown === 'city' ? 'open' : ''}`}>
              <div 
                className={`inquire-dropdown-item ${city === "" ? "active" : ""}`}
                onClick={() => { setCity(""); setInquiry(""); setActiveDropdown(null); }}
              >
                All Cities
              </div>
              {cities.map((c, i) => (
                <div 
                  key={i} 
                  className={`inquire-dropdown-item ${city === c ? "active" : ""}`}
                  onClick={() => { setCity(c); setInquiry(""); setActiveDropdown(null); }}
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CUSTOM DROPDOWN: INQUIRY */}
        <div className="inquire-filter-group" onClick={(e) => e.stopPropagation()}>
          <label>Inquiry Context</label>
          <div className="inquire-custom-dropdown">
            <div 
              className="inquire-dropdown-trigger" 
              onClick={() => setActiveDropdown(activeDropdown === 'inquiry' ? null : 'inquiry')}
            >
              <span>{inquiry || "All Inquiries"}</span>
              <svg className="inquire-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            <div className={`inquire-dropdown-menu ${activeDropdown === 'inquiry' ? 'open' : ''}`}>
              <div 
                className={`inquire-dropdown-item ${inquiry === "" ? "active" : ""}`}
                onClick={() => { setInquiry(""); setActiveDropdown(null); }}
              >
                All Inquiries
              </div>
              {inquiries.map((inq, i) => (
                <div 
                  key={i} 
                  className={`inquire-dropdown-item ${inquiry === inq ? "active" : ""}`}
                  onClick={() => { setInquiry(inq); setActiveDropdown(null); }}
                >
                  {inq}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="inquire-filter-actions">
          <button className="inquire-btn-reset" onClick={() => {
            setType("");
            setStateFilter("");
            setCity("");
            setInquiry("");
            setSearch("");
            setSortConfig({ key: "", direction: "asc" });
          }}>
            Reset Filters
          </button>
        </div>

      </div>

      {/* TABLE SECTION */}
      <div className="inquire-table-container">
        <table className="inquire-table">
          <thead>
            <tr>
              <th onClick={() => handleSort("name")} className="sortable">
                User Details <SortIcon columnKey="name" />
              </th>
              <th onClick={() => handleSort("phone")} className="sortable">
                Contact <SortIcon columnKey="phone" />
              </th>
              <th onClick={() => handleSort("state")} className="sortable">
                Location <SortIcon columnKey="state" />
              </th>
              <th onClick={() => handleSort("Inquiry_for")} className="sortable">
                Inquiry Topic <SortIcon columnKey="Inquiry_for" />
              </th>
              <th onClick={() => handleSort("interest")} className="sortable">
                Type <SortIcon columnKey="interest" />
              </th>
              <th onClick={() => handleSort("date")} className="sortable">
                Date <SortIcon columnKey="date" />
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, i) => (
                <tr key={i}>
                  {/* Name & Email Grouped */}
                  <td>
                    <div className="inquire-cell-primary">{item.firstName} {item.lastName}</div>
                    <div className="inquire-cell-secondary">{item.email}</div>
                  </td>
                  
                  {/* Phone */}
                  <td>
                    <div className="inquire-cell-primary">{item.phone || "-"}</div>
                  </td>
                  
                  {/* Location Grouped */}
                  <td>
                    <div className="inquire-cell-primary">{item.city || "-"}</div>
                    <div className="inquire-cell-secondary">{item.state || "-"}</div>
                  </td>
                  
                  {/* Inquiry Topic */}
                  <td>
                    <span className="inquire-badge inquire-badge-gray">
                      {item.Inquiry_for || "-"}
                    </span>
                  </td>
                  
                  {/* Interest/Type Badge */}
                  <td>
                    <span className={`inquire-badge ${item.interest === 'Booking' ? 'inquire-badge-green' : 'inquire-badge-blue'}`}>
                      {item.interest || "-"}
                    </span>
                  </td>
                  
                  {/* Date */}
                  <td>
                    <div className="inquire-cell-primary">{item.date || "-"}</div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="inquire-no-data">
                  <div className="inquire-empty-state">
                    <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    <p>No inquiries match your current filters.</p>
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