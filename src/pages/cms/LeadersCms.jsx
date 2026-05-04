import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./LeadersCms.css";
import api from "../../services/api";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  
  const base = import.meta.env.VITE_IMAGE_BASE_URL;
  let cleanPath = path.replace(/\\/g, "/").replace(/\/+/g, "/");
  
  if (!cleanPath.includes("uploads")) {
    cleanPath = `uploads/images/${cleanPath}`;
  }
  return `${base}/${cleanPath}`;
};

const CATEGORY_OPTIONS = [
  { label: "Founder", value: "FOUNDER" },
  { label: "Trustees", value: "TRUSTEES" },
  { label: "Executive", value: "EXECUTIVE" },
  { label: "Advisory", value: "ADVISORY" },
  { label: "Management", value: "MANAGEMENT" },
  { label: "Member", value: "MEMBER" }
];

export default function LeadersCms() {
  const [data, setData] = useState({
    hero: { image: "" },
    heading: { title: "", desc: "" },
    tabs: [],
    leaders: [],
    selectedLeader: 0
  });

  const [files, setFiles] = useState({});
  const [previews, setPreviews] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [changedData, setChangedData] = useState({});
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  
  // Accordion State: Default active is the first card ('hero')
  const [activeCard, setActiveCard] = useState("hero");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/api/admin/cms/leaders");
      const backendData = res.data?.data || {};

      setData({
        hero: backendData.hero || { image: "" },
        heading: backendData.heading || { title: "", desc: "" },
        tabs: backendData.tabs || [],
        leaders: backendData.leaders || [],
        selectedLeader: backendData.selectedLeader || 0
      });
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHeadingChange = (field, value) => {
    setData((prev) => ({
      ...prev,
      heading: { ...prev.heading, [field]: value }
    }));
  };

  const handleLeaderChange = (index, field, value) => {
    const updatedLeaders = [...data.leaders];
    updatedLeaders[index][field] = value;
    
    setData((prev) => ({ ...prev, leaders: updatedLeaders }));

    setChangedData((prev) => {
      const updated = { ...prev };
      if (!updated.leaders) updated.leaders = [];
      if (!updated.leaders[index]) updated.leaders[index] = {};

      const leader = data.leaders[index];
      if (leader._id) updated.leaders[index]._id = leader._id;
      else if (leader.id) updated.leaders[index].id = leader.id;

      updated.leaders[index][field] = value;
      return updated;
    });
  };

  const addLeader = () => {
    setData((prev) => ({
      ...prev,
      leaders: [
        ...prev.leaders,
        { name: "", designation: "", category: "MEMBER", image: "", desc: "" }
      ]
    }));
  };

  const removeLeader = async (index) => {
    const leader = data.leaders[index];
    const leaderId = leader?._id || leader?.id;

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this leader?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      if (leaderId) {
        setIsLoading(true);
        await api.delete(`/api/admin/cms/leaders/${leaderId}`);
      }

      const updatedLeaders = data.leaders.filter((_, i) => i !== index);
      setData((prev) => ({ ...prev, leaders: updatedLeaders }));

      setChangedData((prev) => {
        if (!prev.leaders) return prev;
        const newChangedLeaders = [...prev.leaders];
        newChangedLeaders.splice(index, 1);
        return { ...prev, leaders: newChangedLeaders };
      });

      Swal.fire("Deleted!", "Leader removed successfully!", "success");
    } catch (err) {
      console.error("Delete error:", err);
      Swal.fire("Error!", "Failed to delete leader.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleHeroImage = (file) => {
    if (!file) return;
    setFiles((prev) => ({ ...prev, hero: file }));
    setPreviews((prev) => ({ ...prev, hero: URL.createObjectURL(file) }));
    setChangedData((prev) => ({ ...prev, hero: { image: file.name } }));
  };

  const handleLeaderImage = (index, file) => {
    if (!file) return;
    const leader = data.leaders[index];

    setFiles((prev) => ({ ...prev, [`image_${index}`]: file }));
    setPreviews((prev) => ({ ...prev, [`leaders_${index}`]: URL.createObjectURL(file) }));

    setChangedData((prev) => {
      const updated = { ...prev };
      if (!updated.leaders) updated.leaders = [];
      if (!updated.leaders[index]) updated.leaders[index] = {};

      if (leader._id) updated.leaders[index]._id = leader._id;
      else if (leader.id) updated.leaders[index].id = leader.id;

      updated.leaders[index].image = file.name;
      return updated;
    });
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      const formData = new FormData();
      const payloadToSend = { ...changedData };
      formData.append("data", JSON.stringify(payloadToSend));

      if (files.hero) formData.append("hero", files.hero); 

      Object.keys(files).forEach((key) => {
        if (key.startsWith("image_")) formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/leaders", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Leadership CMS Updated Successfully 🚀");
      setFiles({});
      setPreviews({});
      setChangedData({});
      await fetchData(); 
    } catch (err) {
      console.error("Save error:", err.response?.data || err);
      toast.error(err.response?.data?.message || "Failed to update CMS. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAccordion = (card) => {
    setActiveCard((prev) => (prev === card ? "" : card));
  };

  const filteredLeaders = data.leaders.filter((leader) => {
    const matchesSearch = leader.name?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeTab === "ALL" || leader.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  if (isLoading && !data.leaders.length) return <div className="leader-loading-state">Loading CMS Data...</div>;

  return (
    <div className="leader-cms-container">
      
      <div className="leader-cms-header-bar">
        <h1>Leaders Page Content</h1>
      </div>

      {/* HERO SECTION */}
      <div className="leader-cms-card">
        <div className={`leader-card-heading ${activeCard === "hero" ? "active" : ""}`} onClick={() => toggleAccordion("hero")}>
          <h2>
            <svg className={`leader-accordion-icon ${activeCard === "hero" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Hero Section
          </h2>
          <div className="leader-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="leader-info-icon">i</i>
            <span className="leader-tooltip-text">Main banner covering the leadership roster.</span>
          </div>
        </div>

        <div className={`leader-accordion-content-wrapper ${activeCard === "hero" ? "active" : ""}`}>
          <div className="leader-accordion-content">
            <div className="leader-input-group">
              <label className="leader-field-label">Hero Cover Image</label>
              <div className="leader-media-upload-wrapper">
                {(previews.hero || data.hero.image) && (
                  <img src={previews.hero || getImageUrl(data.hero.image)} alt="Hero" className="leader-preview-img" />
                )}
                <input type="file" className="leader-file-input" accept="image/*" onChange={(e) => handleHeroImage(e.target.files[0])} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HEADING SECTION */}
      <div className="leader-cms-card">
        <div className={`leader-card-heading ${activeCard === "heading" ? "active" : ""}`} onClick={() => toggleAccordion("heading")}>
          <h2>
            <svg className={`leader-accordion-icon ${activeCard === "heading" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Heading Content
          </h2>
          <div className="leader-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="leader-info-icon">i</i>
            <span className="leader-tooltip-text">Primary text introducing the leadership board.</span>
          </div>
        </div>

        <div className={`leader-accordion-content-wrapper ${activeCard === "heading" ? "active" : ""}`}>
          <div className="leader-accordion-content">
            <div className="leader-input-group">
              <label className="leader-field-label">Main Title</label>
              <input
                type="text"
                className="leader-text-input"
                value={data.heading.title || ""}
                onChange={(e) => handleHeadingChange("title", e.target.value)}
                placeholder="e.g. Leadership & Governance"
              />
            </div>
            <div className="leader-input-group">
              <label className="leader-field-label">Description Block</label>
              <ReactQuill value={data.heading.desc || ""} onChange={(value) => handleHeadingChange("desc", value)} />
            </div>
          </div>
        </div>
      </div>

      {/* ROSTER SECTION */}
      <div className="leader-cms-card">
        <div className={`leader-card-heading ${activeCard === "roster" ? "active" : ""}`} onClick={() => toggleAccordion("roster")}>
          <h2>
            <svg className={`leader-accordion-icon ${activeCard === "roster" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Leaders
          </h2>
          <div className="leader-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="leader-info-icon">i</i>
            <span className="leader-tooltip-text">Manage all board members and executives here.</span>
          </div>
        </div>

        <div className={`leader-accordion-content-wrapper ${activeCard === "roster" ? "active" : ""}`}>
          <div className="leader-accordion-content">
            {/* SEARCH & TABS */}
            <div className="leader-roster-controls">
              <div className="leader-search-wrapper">
                <span className="leader-search-icon"><i className="fas fa-search"></i></span>
                <input
                  type="text"
                  className="leader-text-input"
                  placeholder="Search by leader name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="leader-tabs">
                <button className={`leader-tab-btn ${activeTab === "ALL" ? "active" : ""}`} onClick={() => setActiveTab("ALL")}>All</button>
                {CATEGORY_OPTIONS.map((cat) => (
                  <button key={cat.value} className={`leader-tab-btn ${activeTab === cat.value ? "active" : ""}`} onClick={() => setActiveTab(cat.value)}>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* LEADER LIST */}
            {filteredLeaders.map((leader) => {
              // Important Fix: Get the real index from the un-filtered array
              const originalIndex = data.leaders.indexOf(leader);

              return (
                <div key={originalIndex} className="leader-cms-subcard">
                  <button className="leader-remove-btn" onClick={() => removeLeader(originalIndex)}>✖ Remove</button>
                  
                  <h4 className="leader-subcard-title">Profile Data</h4>

                  <div className="leader-input-group">
                    <label className="leader-field-label">Profile Image</label>
                    <div className="leader-media-upload-wrapper">
                      {(previews[`leaders_${originalIndex}`] || leader.image) && (
                        <img src={previews[`leaders_${originalIndex}`] || getImageUrl(leader.image)} alt="Profile" className="leader-preview-img leader-profile-preview" />
                      )}
                      <input type="file" className="leader-file-input" accept="image/*" onChange={(e) => handleLeaderImage(originalIndex, e.target.files[0])} />
                    </div>
                  </div>

                  <div className="leader-grid-row">
                    <div className="leader-input-group">
                      <label className="leader-field-label">Full Name</label>
                      <input
                        type="text"
                        className="leader-text-input"
                        value={leader.name || ""}
                        onChange={(e) => handleLeaderChange(originalIndex, "name", e.target.value)}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div className="leader-input-group">
                      <label className="leader-field-label">Designation</label>
                      <input
                        type="text"
                        className="leader-text-input"
                        value={leader.designation || ""}
                        onChange={(e) => handleLeaderChange(originalIndex, "designation", e.target.value)}
                        placeholder="e.g. Chief Executive Officer"
                      />
                    </div>
                  </div>

                  <div className="leader-input-group">
                    <label className="leader-field-label">Board Category</label>
                    <select
                      className="leader-select-input"
                      value={leader.category || "MEMBER"}
                      onChange={(e) => handleLeaderChange(originalIndex, "category", e.target.value)}
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="leader-input-group">
                    <label className="leader-field-label">Biographical Information</label>
                    <ReactQuill value={leader.desc || ""} onChange={(value) => handleLeaderChange(originalIndex, "desc", value)} />
                  </div>
                </div>
              );
            })}

            {filteredLeaders.length === 0 && (
              <div className="leader-empty-state">No leaders found matching your search.</div>
            )}

            <button className="leader-add-btn" onClick={addLeader}>
              <span><i className="fa-solid fa-plus"></i></span> Add New Leader Profile
            </button>
          </div>
        </div>
      </div>

      <div className="leader-cms-footer-bar">
        <button className="leader-save-btn leader-large" onClick={handleSave} disabled={isLoading}>
          {isLoading ? "Saving Database..." : "Save All Changes"}
        </button>
      </div>
    </div>
  );
}