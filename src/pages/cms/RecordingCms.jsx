import { useState, useEffect } from "react";
import "./RecordingCms.css";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";

export default function RecordingCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // Accordion States
  const [activeCard, setActiveCard] = useState(0); 
  const [activeStructure, setActiveStructure] = useState(-1);
  const [activeGallery, setActiveGallery] = useState(-1);

  const defaultData = {
    hero: {
      image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
      title: "Audio Recording Studios",
    },
    intro: {
      image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
      title: "The Aditya Birla Audio Recording Studios",
      desc: "The Recording Studios at INT ABCPA...",
    },
    highlights: "",
    highlightImage: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    structure: [],
    gallery: [],
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/recording");
      const backendData = res.data?.data || res.data || {};

      let merged = deepMerge(defaultData, backendData);

      if (Array.isArray(backendData.highlights)) {
        merged.highlights = backendData.highlights.join("\n");
      } else {
        merged.highlights = Array.isArray(backendData.highlights)
          ? backendData.highlights.join("\n")
          : backendData.highlights ?? defaultData.highlights;
      }

      merged.structure = Array.isArray(backendData.structure)
        ? backendData.structure
        : defaultData.structure;

      merged.gallery = Array.isArray(backendData.gallery)
        ? backendData.gallery
        : defaultData.gallery;

      merged = fixImageUrls(merged);
      setData(merged);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));

    setChangedData((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value },
    }));
  };

  const handleImage = (section, field, file) => {
    const key = field ? `${section}_${field}` : section;
    setFiles((prev) => ({ ...prev, [key]: file }));
    const url = URL.createObjectURL(file);

    if (field) {
      setData((prev) => ({
        ...prev,
        [section]: { ...prev[section], [field]: url },
      }));
      setChangedData((prev) => ({
        ...prev,
        [section]: { ...(prev[section] || {}), [field]: key },
      }));
    } else {
      setData((prev) => ({ ...prev, [section]: url }));
      setChangedData((prev) => ({ ...prev, [section]: key }));
    }
  };

  const handleArrayChange = (section, index, field, value) => {
    setData((prev) => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [section]: updated };
    });

    setChangedData((prev) => {
      const sectionData = prev[section] ? [...prev[section]] : [];
      for (let i = 0; i <= index; i++) {
        if (!sectionData[i]) sectionData[i] = {};
      }
      sectionData[index][field] = value;
      return { ...prev, [section]: sectionData };
    });
  };

  const handleArrayImage = (section, index, file) => {
    const key = `${section}_${index}`;
    setFiles((prev) => ({ ...prev, [key]: file }));
    const url = URL.createObjectURL(file);

    setData((prev) => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], image: url };
      return { ...prev, [section]: updated };
    });

    setChangedData((prev) => {
      const sectionData = prev[section] ? [...prev[section]] : [];
      for (let i = 0; i <= index; i++) {
        if (!sectionData[i]) sectionData[i] = {};
      }
      sectionData[index].image = key;
      return { ...prev, [section]: sectionData };
    });
  };

  const handleHighlightsChange = (value) => {
    setData((prev) => ({ ...prev, highlights: value }));

    let cleanText = value
      .replace(/<\/p>|<\/li>|<div>/g, "\n")
      .replace(/<[^>]*>/g, "")
      .trim();

    const highlightsArray = cleanText
      .split("\n")
      .map((item) => item.trim())
      .filter((item) => item !== "");

    setChangedData((prev) => ({
      ...prev,
      highlights: highlightsArray,
    }));
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key], files[key].name);
      });

      await api.post("/api/admin/cms/recording", formData);
      toast.success("Recording Studio CMS updated successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error("Save Error:", err);
      toast.error("Error updating data.");
    }
  };

  if (loading) return <div className="spaces-loading-state">Loading Recording Studio Data...</div>;
  if (!data) return null;

  return (
    <div className="spaces-cms-container">
      <div className="spaces-cms-header-bar">
        <h1>Recording Studio Content</h1>
      </div>

      {/* HERO SECTION */}
      <div className={`spaces-cms-card ${activeCard === 0 ? "active" : ""}`}>
        <div 
          className="spaces-card-heading spaces-accordion-header"
          onClick={() => setActiveCard(activeCard === 0 ? -1 : 0)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
            Hero Section
          </h2>
          <div className="spaces-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="spaces-info-icon">i</i>
            <span className="spaces-tooltip-text">Main banner image and title for the Recording Studio page.</span>
          </div>
        </div>

        <div className={`spaces-accordion-content ${activeCard === 0 ? "open" : ""}`}>
          <div className="spaces-input-group">
            <label className="spaces-field-label">Hero Cover Image</label>
            <div className="spaces-media-upload-wrapper">
              <img src={data.hero.image} alt="Hero Preview" className="spaces-preview-img" />
              <input
                type="file"
                className="spaces-file-input"
                onChange={(e) => handleImage("hero", "image", e.target.files[0])}
              />
            </div>
          </div>

          <div className="spaces-input-group">
            <label className="spaces-field-label">Main Title</label>
            <ReactQuill
              value={data.hero.title}
              onChange={(value) => handleChange("hero", "title", value)}
            />
          </div>
        </div>
      </div>

      {/* INTRO SECTION */}
      <div className={`spaces-cms-card ${activeCard === 1 ? "active" : ""}`}>
        <div 
          className="spaces-card-heading spaces-accordion-header"
          onClick={() => setActiveCard(activeCard === 1 ? -1 : 1)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
            Introduction Section
          </h2>
          <div className="spaces-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="spaces-info-icon">i</i>
            <span className="spaces-tooltip-text">Primary description and introductory image.</span>
          </div>
        </div>

        <div className={`spaces-accordion-content ${activeCard === 1 ? "open" : ""}`}>
          <div className="spaces-input-group">
            <label className="spaces-field-label">Intro Image</label>
            <div className="spaces-media-upload-wrapper">
              <img src={data.intro.image} alt="Intro Preview" className="spaces-preview-img" />
              <input
                type="file"
                className="spaces-file-input"
                onChange={(e) => handleImage("intro", "image", e.target.files[0])}
              />
            </div>
          </div>

          <div className="spaces-input-group">
            <label className="spaces-field-label">Intro Title</label>
            <ReactQuill
              value={data.intro.title}
              onChange={(value) => handleChange("intro", "title", value)}
            />
          </div>

          <div className="spaces-input-group">
            <label className="spaces-field-label">Intro Description</label>
            <ReactQuill
              value={data.intro.desc}
              onChange={(value) => handleChange("intro", "desc", value)}
            />
          </div>
        </div>
      </div>

      {/* HIGHLIGHTS SECTION */}
      <div className={`spaces-cms-card ${activeCard === 2 ? "active" : ""}`}>
        <div 
          className="spaces-card-heading spaces-accordion-header"
          onClick={() => setActiveCard(activeCard === 2 ? -1 : 2)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
            Highlights & Features
          </h2>
          <div className="spaces-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="spaces-info-icon">i</i>
            <span className="spaces-tooltip-text">Key amenities or highlights. Use bullet points or new lines.</span>
          </div>
        </div>

        <div className={`spaces-accordion-content ${activeCard === 2 ? "open" : ""}`}>
          <div className="spaces-input-group">
            <label className="spaces-field-label">Highlights Content</label>
            <ReactQuill
              theme="snow"
              value={typeof data.highlights === "string" ? data.highlights : ""}
              onChange={handleHighlightsChange}
              placeholder="Enter all highlights here..."
            />
          </div>

          <div className="spaces-input-group">
            <label className="spaces-field-label">Highlights Accompanying Image</label>
            <div className="spaces-media-upload-wrapper">
              <img src={data.highlightImage} alt="Highlights Preview" className="spaces-preview-img" />
              <input
                type="file"
                className="spaces-file-input"
                onChange={(e) => handleImage("highlightImage", null, e.target.files[0])}
              />
            </div>
          </div>
        </div>
      </div>

      {/* STRUCTURE SECTION */}
      <div className={`spaces-cms-card ${activeCard === 3 ? "active" : ""}`}>
        <div 
          className="spaces-card-heading spaces-accordion-header"
          onClick={() => setActiveCard(activeCard === 3 ? -1 : 3)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
            Structural Setup
          </h2>
          <div className="spaces-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="spaces-info-icon">i</i>
            <span className="spaces-tooltip-text">Manage structural details, equipment, or configurations.</span>
          </div>
        </div>

        <div className={`spaces-accordion-content ${activeCard === 3 ? "open" : ""}`}>
          {data.structure.map((s, i) => (
            <div key={i} className={`spaces-cms-subcard ${activeStructure === i ? "active" : ""}`}>
              <div 
                className="spaces-accordion-header"
                onClick={() => setActiveStructure(activeStructure === i ? -1 : i)}
              >
                <h4 className="spaces-subcard-title">
                  <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
                  Structure Detail #{i + 1}
                </h4>
              </div>

              <div className={`spaces-accordion-content ${activeStructure === i ? "open" : ""}`}>
                <div className="spaces-input-group">
                  <label className="spaces-field-label">Structural Image</label>
                  <div className="spaces-media-upload-wrapper">
                    <img src={s.image} alt={`Structure ${i}`} className="spaces-preview-img" />
                    <input
                      type="file"
                      className="spaces-file-input"
                      onChange={(e) => handleArrayImage("structure", i, e.target.files[0])}
                    />
                  </div>
                </div>

                <div className="spaces-input-group">
                  <label className="spaces-field-label">Structure Title / Detail</label>
                  <ReactQuill
                    value={s.title || ""}
                    onChange={(value) => handleArrayChange("structure", i, "title", value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* GALLERY SECTION */}
      <div className={`spaces-cms-card ${activeCard === 4 ? "active" : ""}`}>
        <div 
          className="spaces-card-heading spaces-accordion-header"
          onClick={() => setActiveCard(activeCard === 4 ? -1 : 4)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
            Image Gallery
          </h2>
          <div className="spaces-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="spaces-info-icon">i</i>
            <span className="spaces-tooltip-text">Manage the photo gallery showcasing the studio.</span>
          </div>
        </div>

        <div className={`spaces-accordion-content ${activeCard === 4 ? "open" : ""}`}>
          {data?.gallery?.map((g, i) => (
            <div key={i} className={`spaces-cms-subcard ${activeGallery === i ? "active" : ""}`}>
              <div 
                className="spaces-accordion-header"
                onClick={() => setActiveGallery(activeGallery === i ? -1 : i)}
              >
                <h4 className="spaces-subcard-title">
                  <i className="fa-solid fa-chevron-right spaces-accordion-icon"></i>
                  Gallery Image #{i + 1}
                </h4>
              </div>

              <div className={`spaces-accordion-content ${activeGallery === i ? "open" : ""}`}>
                <div className="spaces-input-group">
                  <label className="spaces-field-label">Upload Photo</label>
                  <div className="spaces-media-upload-wrapper">
                    <img src={g?.image} alt={`Gallery ${i}`} className="spaces-preview-img" />
                    <input
                      type="file"
                      className="spaces-file-input"
                      onChange={(e) => handleArrayImage("gallery", i, e.target.files[0])}
                    />
                  </div>
                </div>

                <div className="spaces-input-group">
                  <label className="spaces-field-label">Image Caption / Title</label>
                  <ReactQuill
                    value={g?.title || ""}
                    onChange={(value) => handleArrayChange("gallery", i, "title", value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="spaces-cms-footer-bar">
        <button className="spaces-save-btn spaces-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}