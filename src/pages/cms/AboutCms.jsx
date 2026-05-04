import { useState, useEffect } from "react";
import "./AboutCms.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";

export default function AboutCms() {
  const [files, setFiles] = useState({});
  const [changedData, setChangedData] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Accordion State: Default active is the first card ('hero')
  const [activeCard, setActiveCard] = useState("hero");

  useEffect(() => {
    fetchAboutData();
  }, []);

  const defaultData = {
    hero: {
      image: "https://images.unsplash.com/photo-1521334884684-d80222895322",
    },
    legacy: {
      image: "https://images.unsplash.com/photo-1503095396549-807759245b35",
      title: "Honouring Legacy, Shaping What's Next",
      desc1: "INT Aditya Birla Centre carries forward...",
      desc2: "Indian National Theatre emerged...",
    },
    stats1: [
      { label: "<p>Founding yearrrrr</p>", value: "<p>1944</p>" },
      { label: "<p>Artisdddts</p>", value: "<p>10000+</p>" },
      { label: "<p>Beneficiaries</p>", value: "<p>243</p>" },
      { label: "<p>Performances</p>", value: "<p>4500+</p>" },
    ],
    stats: [
      { label: "Founding year", value: "1944" },
      { label: "Artists", value: "10000+" },
      { label: "Beneficiaries", value: "243" },
      { label: "Performances", value: "4500+" },
    ],
    history: [
      {
        image: "https://images.unsplash.com/photo-1515169067868-5387ec356754",
        text: "By the 1950s...",
      },
      {
        image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        text: "Across decades...",
      },
      {
        image: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc",
        text: "With the establishment...",
      },
    ],
    intabcpa: {
      image: "https://images.unsplash.com/photo-1515168833906-d2a3b82b302a",
      title: "The INTABCPA Era",
      desc1: "In 2016, a new chapter began...",
      desc2: "INT Aditya Birla Centre...",
    },
    future: {
      title: "Looking Ahead",
      desc: "Today, this rich legacy continues...",
    },
    vision: {
      image: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
      title: "Our Vision",
      text: "To be a global Centre...",
    },
    mission: {
      image: "https://cdn-icons-png.flaticon.com/512/3135/3135768.png",
      title: "Our Mission",
      text: "To foster diverse...",
    },
    values: [
      { title: "Integrity", image: "https://cdn-icons-png.flaticon.com/512/190/190411.png" },
      { title: "Commitment", image: "https://cdn-icons-png.flaticon.com/512/1828/1828884.png" },
      { title: "Passion", image: "https://cdn-icons-png.flaticon.com/512/1828/1828970.png" },
    ],
  };

  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const base = import.meta.env.VITE_API_BASE_URL;
    let cleanPath = path;
    if (!cleanPath.startsWith("uploads")) {
      cleanPath = `uploads/images/${cleanPath}`;
    }
    return `${base}/${cleanPath}`;
  };

  const fixImageUrls = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map((item) => fixImageUrls(item));
    }
    if (obj && typeof obj === "object") {
      const newObj = {};
      for (let key in obj) {
        if (key === "image" && typeof obj[key] === "string") {
          newObj[key] = getImageUrl(obj[key]);
        } else {
          newObj[key] = fixImageUrls(obj[key]);
        }
      }
      return newObj;
    }
    return obj;
  };

  const deepMerge = (defaultObj, backendObj) => {
    if (!backendObj) return defaultObj;
    const result = { ...defaultObj };
    Object.keys(backendObj).forEach((key) => {
      if (Array.isArray(backendObj[key])) {
        result[key] = backendObj[key];
      } else if (typeof backendObj[key] === "object" && backendObj[key] !== null) {
        result[key] = deepMerge(defaultObj[key] || {}, backendObj[key]);
      } else {
        result[key] = backendObj[key];
      }
    });
    return result;
  };

  const fetchAboutData = async () => {
    try {
      const res = await api.get("/api/admin/cms/about");
      const backendData = res.data?.data || res.data || {};
      let mergedData = deepMerge(defaultData, backendData);

      mergedData.history = backendData.history?.length ? backendData.history : defaultData.history;
      mergedData.stats = backendData.stats?.length ? backendData.stats : defaultData.stats;
      mergedData.values = backendData.values?.length ? backendData.values : defaultData.values;
      mergedData.stats1 = backendData.stats1?.length ? backendData.stats1 : defaultData.stats1;

      mergedData = fixImageUrls(mergedData);
      setData(mergedData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));

    setChangedData((prev) => {
      const updated = { ...prev };
      if (!updated[section]) updated[section] = {};
      updated[section][field] = value;
      return updated;
    });
  };

  const handleStatsChange = (index, field, value) => {
    const updated = [...data.stats1];
    updated[index][field] = value;
    setData((prev) => ({ ...prev, stats1: updated }));

    const updatedChanged = [...(changedData.stats1 || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index][field] = value;
    setChangedData((prev) => ({
      ...prev,
      stats1: updatedChanged,
    }));
  };

  const handleImageChange = (section, field, file) => {
    setFiles((prev) => ({
      ...prev,
      [`${section}_${field}`]: file,
    }));

    const imageUrl = URL.createObjectURL(file);
    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: imageUrl,
      },
    }));

    setChangedData((prev) => {
      const updated = { ...prev };
      if (!updated[section]) updated[section] = {};
      updated[section][field] = `${section}_${field}`;
      return updated;
    });
  };

  const handleArrayChange = (section, index, field, value) => {
    const updated = [...data[section]];
    updated[index][field] = value;
    setData((prev) => ({ ...prev, [section]: updated }));

    const updatedChanged = [...(changedData[section] || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index][field] = value;
    setChangedData((prev) => ({
      ...prev,
      [section]: updatedChanged,
    }));
  };

  const handleArrayImage = (section, index, file) => {
    setFiles((prev) => ({
      ...prev,
      [`${section}_${index}`]: file,
    }));

    const imageUrl = URL.createObjectURL(file);
    const updated = [...data[section]];
    updated[index].image = imageUrl;
    setData((prev) => ({ ...prev, [section]: updated }));

    const updatedChanged = [...(changedData[section] || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index].image = `${section}_${index}`;
    setChangedData((prev) => ({
      ...prev,
      [section]: updatedChanged,
    }));
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));
      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/about", formData);
      toast.success("Updated only changed fields successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  const toggleAccordion = (card) => {
    setActiveCard((prev) => (prev === card ? "" : card));
  };

  if (loading) return <div className="about-loading-state">Loading About Data...</div>;
  if (!data) return null;

  return (
    <div className="about-cms-container">
      <div className="about-cms-header-bar">
        <h1>About Page Content</h1>
      </div>

      {/* HERO SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "hero" ? "active" : ""}`} onClick={() => toggleAccordion("hero")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "hero" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Hero Section
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Main banner displayed at the top of the About page.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "hero" ? "active" : ""}`}>
          <div className="about-accordion-content">
            <div className="about-input-group">
              <label className="about-field-label">Hero Cover Image</label>
              <div className="about-media-upload-wrapper">
                <img src={data?.hero?.image} alt="Hero Preview" className="about-preview-img" />
                <input
                  type="file"
                  className="about-file-input"
                  onChange={(e) => handleImageChange("hero", "image", e.target.files[0])}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "stats" ? "active" : ""}`} onClick={() => toggleAccordion("stats")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "stats" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Stats Section
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Key performance metrics and numerical milestones.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "stats" ? "active" : ""}`}>
          <div className="about-accordion-content">
            {data?.stats1?.map((stat, i) => (
              <div key={i} className="about-cms-subcard">
                <h4 className="about-subcard-title">Statistic #{i + 1}</h4>
                <div className="about-input-group">
                  <label className="about-field-label">Statistic Label</label>
                  <ReactQuill
                    value={stat.label}
                    onChange={(value) => handleStatsChange(i, "label", value)}
                    placeholder="E.g., Founding Year"
                  />
                </div>
                <div className="about-input-group">
                  <label className="about-field-label">Statistic Value</label>
                  <ReactQuill
                    value={stat.value}
                    onChange={(value) => handleStatsChange(i, "value", value)}
                    placeholder="E.g., 1944"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LEGACY SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "legacy" ? "active" : ""}`} onClick={() => toggleAccordion("legacy")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "legacy" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Legacy Section
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Information regarding the foundational history and legacy.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "legacy" ? "active" : ""}`}>
          <div className="about-accordion-content">
            <div className="about-input-group">
              <label className="about-field-label">Legacy Image</label>
              <div className="about-media-upload-wrapper">
                <img src={data?.legacy?.image} alt="Legacy Preview" className="about-preview-img" />
                <input
                  type="file"
                  className="about-file-input"
                  onChange={(e) => handleImageChange("legacy", "image", e.target.files[0])}
                />
              </div>
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Section Title</label>
              <ReactQuill value={data?.legacy?.title || ""} onChange={(value) => handleChange("legacy", "title", value)} />
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Primary Description Block</label>
              <ReactQuill value={data?.legacy?.desc1 || ""} onChange={(value) => handleChange("legacy", "desc1", value)} />
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Secondary Description Block</label>
              <ReactQuill value={data?.legacy?.desc2 || ""} onChange={(value) => handleChange("legacy", "desc2", value)} />
            </div>
          </div>
        </div>
      </div>

      {/* HISTORY SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "history" ? "active" : ""}`} onClick={() => toggleAccordion("history")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "history" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            History Timeline
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Chronological events mapping the organization's past.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "history" ? "active" : ""}`}>
          <div className="about-accordion-content">
            {data?.history?.map((h, i) => (
              <div key={i} className="about-cms-subcard">
                <h4 className="about-subcard-title">Timeline Event #{i + 1}</h4>
                <div className="about-input-group">
                  <label className="about-field-label">Event Image</label>
                  <div className="about-media-upload-wrapper">
                    <img src={h.image} alt={`History ${i}`} className="about-preview-img" />
                    <input
                      type="file"
                      className="about-file-input"
                      onChange={(e) => handleArrayImage("history", i, e.target.files[0])}
                    />
                  </div>
                </div>

                <div className="about-input-group">
                  <label className="about-field-label">Event Text</label>
                  <ReactQuill value={h.text || ""} onChange={(value) => handleArrayChange("history", i, "text", value)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* INTABCPA ERA SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "intabcpa" ? "active" : ""}`} onClick={() => toggleAccordion("intabcpa")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "intabcpa" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            INTABCPA Era Section
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Details covering the modern restructuring and current era.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "intabcpa" ? "active" : ""}`}>
          <div className="about-accordion-content">
            <div className="about-input-group">
              <label className="about-field-label">Era Cover Image</label>
              <div className="about-media-upload-wrapper">
                <img src={data?.intabcpa?.image} alt="INTABCPA Era Preview" className="about-preview-img" />
                <input
                  type="file"
                  className="about-file-input"
                  onChange={(e) => handleImageChange("intabcpa", "image", e.target.files[0])}
                />
              </div>
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Era Title</label>
              <ReactQuill value={data?.intabcpa?.title || ""} onChange={(value) => handleChange("intabcpa", "title", value)} />
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Era Primary Description</label>
              <ReactQuill value={data?.intabcpa?.desc1 || ""} onChange={(value) => handleChange("intabcpa", "desc1", value)} />
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Era Secondary Description</label>
              <ReactQuill value={data?.intabcpa?.desc2 || ""} onChange={(value) => handleChange("intabcpa", "desc2", value)} />
            </div>
          </div>
        </div>
      </div>

      {/* FUTURE SECTION */}
      <div className="about-cms-card">
        <div className={`about-card-heading ${activeCard === "future" ? "active" : ""}`} onClick={() => toggleAccordion("future")}>
          <h2>
            <svg className={`about-accordion-icon ${activeCard === "future" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Future Outlook Section
          </h2>
          <div className="about-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="about-info-icon">i</i>
            <span className="about-tooltip-text">Visions and objectives mapped for the upcoming years.</span>
          </div>
        </div>

        <div className={`about-accordion-content-wrapper ${activeCard === "future" ? "active" : ""}`}>
          <div className="about-accordion-content">
            <div className="about-input-group">
              <label className="about-field-label">Future Title</label>
              <ReactQuill value={data?.future?.title || ""} onChange={(value) => handleChange("future", "title", value)} />
            </div>

            <div className="about-input-group">
              <label className="about-field-label">Future Description</label>
              <ReactQuill value={data?.future?.desc || ""} onChange={(value) => handleChange("future", "desc", value)} />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="about-cms-footer-bar">
        <button className="about-save-btn about-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}