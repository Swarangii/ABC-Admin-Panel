import { useState, useEffect } from "react";
import "./JourneyCms.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";

export default function JourneyCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // Accordion State: Default active is the first card ('hero')
  const [activeCard, setActiveCard] = useState("hero");

  useEffect(() => {
    fetchData();
  }, []);

  const defaultData = {
    hero: {
      image: "https://images.unsplash.com/photo-1507924538820-ede94a04019d",
    },
    title: {
      main: "Preserving a Living Tradition",
      sub: "Each era in Indian National Theatre has carried a defining moment.",
    },
    timeline: [
      {
        year: "1944",
        image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac",
        text: "Laid the foundation of Indian National Theatre.",
      },
      {
        year: "1947",
        image: "https://images.unsplash.com/photo-1519452575417-564c1401ecc0",
        text: "Discovery of India staged...",
      },
      {
        year: "1951",
        image: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6",
        text: "Jesal Toral production...",
      },
      {
        year: "1978",
        image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        text: "Research Centre established...",
      },
    ],
  };

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/journey");
      const backendData = res.data?.data || res.data || {};
      let merged = deepMerge(defaultData, backendData);

      merged.timeline = backendData.timeline?.length
        ? backendData.timeline
        : defaultData.timeline;

      merged = fixImageUrls(merged);
      setData(merged);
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

    setChangedData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }));
  };

  const handleArrayChange = (index, field, value) => {
    const updated = [...data.timeline];
    updated[index] = { ...updated[index], [field]: value };
    setData((prev) => ({ ...prev, timeline: updated }));

    setChangedData((prev) => {
      const existingChanges = prev.timeline ? [...prev.timeline] : [];
      if (!existingChanges[index]) {
        existingChanges[index] = {};
      }
      existingChanges[index][field] = value;
      return {
        ...prev,
        timeline: existingChanges,
      };
    });
  };

  const handleImage = (section, index, file) => {
    if (section === "hero") {
      setFiles((prev) => ({ ...prev, hero: file }));
      const url = URL.createObjectURL(file);
      setData((prev) => ({ ...prev, hero: { ...prev.hero, image: url } }));
      setChangedData((prev) => ({
        ...prev,
        hero: { ...(prev.hero || {}), image: "hero" },
      }));
    } else {
      setFiles((prev) => ({ ...prev, [`timeline_${index}`]: file }));
      const url = URL.createObjectURL(file);
      const updated = [...data.timeline];
      updated[index] = { ...updated[index], image: url };
      setData((prev) => ({ ...prev, timeline: updated }));

      setChangedData((prev) => {
        const existingChanges = prev.timeline ? [...prev.timeline] : [];
        if (!existingChanges[index]) {
          existingChanges[index] = {};
        }
        existingChanges[index].image = `timeline_${index}`;
        return {
          ...prev,
          timeline: existingChanges,
        };
      });
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/journey", formData);
      toast.success("Journey CMS updated successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to update changes.");
    }
  };

  const toggleAccordion = (card) => {
    setActiveCard((prev) => (prev === card ? "" : card));
  };

  if (loading) return <div className="journey-loading-state">Loading Journey Data...</div>;
  if (!data) return null;

  return (
    <div className="journey-cms-container">
      
      <div className="journey-cms-header-bar">
        <h1>Journey Page Content</h1>
      </div>

      {/* HERO */}
      <div className="journey-cms-card">
        <div className={`journey-card-heading ${activeCard === "hero" ? "active" : ""}`} onClick={() => toggleAccordion("hero")}>
          <h2>
            <svg className={`journey-accordion-icon ${activeCard === "hero" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Hero Section
          </h2>
          <div className="journey-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="journey-info-icon">i</i>
            <span className="journey-tooltip-text">Main hero image at the top of the Journey page.</span>
          </div>
        </div>

        <div className={`journey-accordion-content-wrapper ${activeCard === "hero" ? "active" : ""}`}>
          <div className="journey-accordion-content">
            <div className="journey-input-group">
              <label className="journey-field-label">Hero Cover Image</label>
              <div className="journey-media-upload-wrapper">
                <img src={data.hero.image} alt="Hero Preview" className="journey-preview-img" />
                <input
                  type="file"
                  className="journey-file-input"
                  onChange={(e) => handleImage("hero", null, e.target.files[0])}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TITLE */}
      <div className="journey-cms-card">
        <div className={`journey-card-heading ${activeCard === "title" ? "active" : ""}`} onClick={() => toggleAccordion("title")}>
          <h2>
            <svg className={`journey-accordion-icon ${activeCard === "title" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Heading Section
          </h2>
          <div className="journey-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="journey-info-icon">i</i>
            <span className="journey-tooltip-text">Primary and secondary introductory text.</span>
          </div>
        </div>

        <div className={`journey-accordion-content-wrapper ${activeCard === "title" ? "active" : ""}`}>
          <div className="journey-accordion-content">
            <div className="journey-input-group">
              <label className="journey-field-label">Main Title</label>
              <ReactQuill
                value={data.title.main}
                onChange={(value) => handleChange("title", "main", value)}
                placeholder="Enter the main title..."
              />
            </div>

            <div className="journey-input-group">
              <label className="journey-field-label">Subtitle</label>
              <ReactQuill
                value={data.title.sub}
                onChange={(value) => handleChange("title", "sub", value)}
                placeholder="Enter the subtitle..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* TIMELINE */}
      <div className="journey-cms-card">
        <div className={`journey-card-heading ${activeCard === "timeline" ? "active" : ""}`} onClick={() => toggleAccordion("timeline")}>
          <h2>
            <svg className={`journey-accordion-icon ${activeCard === "timeline" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Timeline Section
          </h2>
          <div className="journey-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="journey-info-icon">i</i>
            <span className="journey-tooltip-text">Chronological events displayed in the journey.</span>
          </div>
        </div>

        <div className={`journey-accordion-content-wrapper ${activeCard === "timeline" ? "active" : ""}`}>
          <div className="journey-accordion-content">
            {data.timeline.map((item, i) => (
              <div key={i} className="journey-cms-subcard">
                <h4 className="journey-subcard-title">Timeline Block #{i + 1}</h4>

                <div className="journey-input-group">
                  <label className="journey-field-label">Timeline Year</label>
                  <input
                    type="text"
                    className="journey-text-input"
                    value={item.year}
                    onChange={(e) => handleArrayChange(i, "year", e.target.value)}
                    placeholder="E.g., 1944"
                  />
                </div>

                <div className="journey-input-group">
                  <label className="journey-field-label">Event Description</label>
                  <ReactQuill
                    value={item.text}
                    onChange={(value) => handleArrayChange(i, "text", value)}
                    placeholder="Describe the timeline event..."
                  />
                </div>

                <div className="journey-input-group">
                  <label className="journey-field-label">Event Image</label>
                  <div className="journey-media-upload-wrapper">
                    <img src={item.image} alt={`Timeline ${i}`} className="journey-preview-img" />
                    <input
                      type="file"
                      className="journey-file-input"
                      onChange={(e) => handleImage("timeline", i, e.target.files[0])}
                    />
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="journey-cms-footer-bar">
        <button className="journey-save-btn journey-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>

    </div>
  );
}