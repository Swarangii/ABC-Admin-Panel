


import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./LeadersCms.css";
import api from "../../services/api"; // Keep your existing api import
import { toast } from "react-toastify";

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
        {
          name: "",
          designation: "",
          category: "MEMBER",
          image: "",
          desc: ""
        }
      ]
    }));
  };

const removeLeader = async (index) => {
  const leader = data.leaders[index];
  const leaderId = leader?._id || leader?.id;

  // Confirmation pucho taaki galti se delete na ho
  if (!window.confirm("Are you sure you want to delete this leader?")) return;

  try {
    // 1. Agar DB mein hai toh API hit karo
    if (leaderId) {
      setIsLoading(true);
      await api.delete(`/api/admin/cms/leaders/${leaderId}`);
    }

    // 2. State se remove karo (using filter is safer than splice)
    const updatedLeaders = data.leaders.filter((_, i) => i !== index);
    
    setData((prev) => ({
      ...prev,
      leaders: updatedLeaders
    }));

    // 3. ChangedData se bhi uska index clear karna padega
    setChangedData((prev) => {
      if (!prev.leaders) return prev;
      const newChangedLeaders = [...prev.leaders];
      newChangedLeaders.splice(index, 1);
      return { ...prev, leaders: newChangedLeaders };
    });

    toast.success("Leader removed successfully!  ");
  } catch (err) {
    console.error("Delete error:", err);
    toast.error("Failed to delete leader. Check if Backend API is correct.  ");
  } finally {
    setIsLoading(false);
  }
};

  const handleHeroImage = (file) => {
    if (!file) return;

    setFiles((prev) => ({ ...prev, hero: file }));
    setPreviews((prev) => ({ ...prev, hero: URL.createObjectURL(file) }));

    setChangedData((prev) => ({
      ...prev,
      hero: { image: file.name }
    }));
  };

  const handleLeaderImage = (index, file) => {
    if (!file) return;

    const leader = data.leaders[index];

    setFiles((prev) => ({
      ...prev,
      // 🔥 FIXED: Isko directly "image_0", "image_1" set kar diya taaki backend match kar sake
      [`image_${index}`]: file 
    }));

    setPreviews((prev) => ({
      ...prev,
      [`leaders_${index}`]: URL.createObjectURL(file)
    }));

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

      // 🔥 FIXED: "image" ki jagah "hero" use karna zaroori hai backend ke liye
      if (files.hero) {
        formData.append("hero", files.hero); 
      }

      // 🔥 FIXED: "leader_image_" ki jagah "image_" use kiya kyunki backend "image_X" dhoondhta hai
      Object.keys(files).forEach((key) => {
        if (key.startsWith("image_")) {
          formData.append(key, files[key]);
        }
      });

      console.log("Files ready to upload:", files);
      console.log("Data payload mapped:", payloadToSend);

      await api.post("/api/admin/cms/leaders", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Leadership CMS Updated Successfully  ");

      setFiles({});
      setPreviews({});
      setChangedData({});
      await fetchData(); 

    } catch (err) {
      console.error("Save error:", err.response?.data || err);
      const message = err.response?.data?.message || "Failed to update CMS. Please try again.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const styles = {
    container: { maxWidth: "900px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif", color: "#333" },
    title: { borderBottom: "2px solid #eee", paddingBottom: "10px", marginBottom: "20px" },
    card: { backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", padding: "20px", marginBottom: "24px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" },
    subCard: { backgroundColor: "#fafafa", border: "1px solid #eee", borderRadius: "6px", padding: "16px", marginBottom: "16px", position: "relative" },
    sectionTitle: { marginTop: 0, color: "#444", fontSize: "1.2rem", marginBottom: "15px" },
    input: { width: "100%", padding: "10px", marginBottom: "12px", border: "1px solid #ccc", borderRadius: "4px", boxSizing: "border-box", fontSize: "1rem" },
    select: { width: "100%", padding: "10px", marginBottom: "12px", border: "1px solid #ccc", borderRadius: "4px", backgroundColor: "#fff", fontSize: "1rem" },
    imagePreview: { width: "150px", height: "150px", objectFit: "cover", borderRadius: "8px", marginBottom: "10px", display: "block", border: "1px solid #ddd" },
    fileInput: { marginBottom: "15px", display: "block" },
    quillWrapper: { backgroundColor: "#fff", marginBottom: "15px" },
    btnPrimary: { backgroundColor: "#007BFF", color: "#fff", border: "none", padding: "12px 24px", fontSize: "1rem", borderRadius: "6px", cursor: "pointer", display: "inline-block", fontWeight: "bold" },
    btnSecondary: { backgroundColor: "#28A745", color: "#fff", border: "none", padding: "10px 20px", fontSize: "1rem", borderRadius: "6px", cursor: "pointer", marginBottom: "20px" },
    btnDanger: { position: "absolute", top: "16px", right: "16px", backgroundColor: "#DC3545", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" },
    flexGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }
  };


const filteredLeaders = data.leaders.filter((leader) => {

  const matchesSearch =
    leader.name?.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    activeTab === "ALL" || leader.category === activeTab;

  return matchesSearch && matchesCategory;
});

  if (isLoading && !data.leaders.length) return <div style={styles.container}>Loading CMS Data...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Leaders CMS Configuration</h1>

      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Hero Section</h2>
        {(previews.hero || data.hero.image) && (
          <img 
            src={previews.hero || getImageUrl(data.hero.image)} 
            alt="Hero Preview" 
            style={styles.imagePreview} 
          />
        )}
        <input
          type="file"
          accept="image/*"
          style={styles.fileInput}
          onChange={(e) => handleHeroImage(e.target.files[0])}
        />
      </div>

      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Heading Content</h2>
        <input
          style={styles.input}
          value={data.heading.title || ""}
          onChange={(e) => handleHeadingChange("title", e.target.value)}
          placeholder="Main Title (e.g. Leadership)"
        />
        <div style={styles.quillWrapper}>
          <ReactQuill
            value={data.heading.desc || ""}
            onChange={(value) => handleHeadingChange("desc", value)}
            placeholder="Description..."
          />
        </div>
      </div>

      <div style={styles.card}>

              {/* 🔍 SEARCH */}
<input
  type="text"
  placeholder="Search by leader name..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  style={{
    padding: "10px",
    marginBottom: "15px",
    width: "100%",
    border: "1px solid #ccc",
    borderRadius: "6px"
  }}
/>

{/* 🔥 TABS */}
<div className="leader-tabs">
  <button
    className={activeTab === "ALL" ? "active" : ""}
    onClick={() => setActiveTab("ALL")}
  >
    All
  </button>

  {CATEGORY_OPTIONS.map((cat) => (
    <button
      key={cat.value}
      className={activeTab === cat.value ? "active" : ""}
      onClick={() => setActiveTab(cat.value)}
    >
      {cat.label}
    </button>
  ))}
</div>

        <h2 style={styles.sectionTitle}>Leaders Roster</h2>

        
        
        {filteredLeaders.map((leader, i) => (
          <div key={i} style={styles.subCard}>
            <button style={styles.btnDanger} onClick={() => removeLeader(i)}>Remove</button>
            
            <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#666" }}>Leader #{i + 1}</h3>

            {(previews[`leaders_${i}`] || leader.image) && (
              <img 
                src={previews[`leaders_${i}`] || getImageUrl(leader.image)} 
                alt="Leader" 
                style={styles.imagePreview} 
              />
            )}
            <input
              type="file"
              accept="image/*"
              style={styles.fileInput}
              onChange={(e) => handleLeaderImage(i, e.target.files[0])}
            />

            <div style={styles.flexGrid}>
              <input
                style={styles.input}
                value={leader.name || ""}
                onChange={(e) => handleLeaderChange(i, "name", e.target.value)}
                placeholder="Full Name"
              />
              <input
                style={styles.input}
                value={leader.designation || ""}
                onChange={(e) => handleLeaderChange(i, "designation", e.target.value)}
                placeholder="Designation"
              />
            </div>

            <select
              style={styles.select}
              value={leader.category || "MEMBER"}
              onChange={(e) => handleLeaderChange(i, "category", e.target.value)}
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div style={styles.quillWrapper}>
              <ReactQuill
                value={leader.desc || ""}
                onChange={(value) => handleLeaderChange(i, "desc", value)}
                placeholder="Leader bio / description..."
              />
            </div>
          </div>
        ))}

        <button style={styles.btnSecondary} onClick={addLeader}>
          ➕ Add New Leader
        </button>
      </div>


      <div style={{ textAlign: "right" }}>
        <button style={styles.btnPrimary} onClick={handleSave} disabled={isLoading}>
          {isLoading ? "Saving..." : "Save All Changes"}
        </button>
      </div>
    </div>
  );
}