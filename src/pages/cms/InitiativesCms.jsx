import { useState, useEffect } from "react";
import "./InitiativesCms.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";

export default function InitiativesCms() {
  const defaultData = {
    hero: "/assets/init-hero.png",
    title: "",
    cards: [
      {
        title: "",
        subTitle: "",
        desc1: "",
        desc2: "",
        topImage: "",
        bottomImage: "",
        glimpseTitle: "",
      },
      {
        title: "",
        subTitle: "",
        desc1: "",
        desc2: "",
        topImage: "",
        bottomImage: "",
        glimpseTitle: "",
      },
      {
        title: "",
        subTitle: "",
        desc1: "",
        desc2: "",
        topImage: "",
        bottomImage: "",
        glimpseTitle: "",
      },
      {
        title: "",
        subTitle: "",
        desc1: "",
        desc2: "",
        topImage: "",
        bottomImage: "",
        glimpseTitle: "",
      },
    ],
  };

  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // Accordion States: First card active by default
  const [activeCard, setActiveCard] = useState("hero");
  const [activeSubCard, setActiveSubCard] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/initiatives");
      const backendData = res.data?.data || res.data || {};

      let merged = deepMerge(defaultData, backendData);
      merged = fixImageUrls(merged);

      setData(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLERS =====

  const handleCard = (i, field, value) => {
    const updated = [...data.cards];
    updated[i][field] = value;

    setData((prev) => ({ ...prev, cards: updated }));

    const updatedChanged = [...(changedData.cards || data.cards)];
    updatedChanged[i][field] = value;

    setChangedData((prev) => ({
      ...prev,
      cards: updatedChanged,
    }));
  };

  const handleSectionArray = (section, index, field, value) => {
    const updated = { ...data };
    updated[section].sections[index][field] = value;

    setData(updated);

    setChangedData((prev) => ({
      ...prev,
      [section]: updated[section],
    }));
  };

  const handleSectionArrayImage = (section, index, file) => {
    const key = `${section}_${index}`;

    setFiles((prev) => ({
      ...prev,
      [key]: file,
    }));

    const url = URL.createObjectURL(file);

    const updated = { ...data };
    updated[section].sections[index].image = url;

    setData(updated);
  };

  const handleHeroImage = (file) => {
    setFiles((prev) => ({
      ...prev,
      hero: file,
    }));

    const url = URL.createObjectURL(file);

    setData((prev) => ({
      ...prev,
      hero: url,
    }));

    setChangedData((prev) => ({
      ...prev,
      hero: url,
    }));
  };

  const handleCardImage = (i, type, file) => {
    setFiles((prev) => ({
      ...prev,
      [`cards_${i}_${type}`]: file,
    }));

    const url = URL.createObjectURL(file);

    const updated = [...data.cards];
    updated[i][type] = url;

    setData((prev) => ({ ...prev, cards: updated }));

    const updatedChanged = [...(changedData.cards || data.cards)];
    updatedChanged[i][type] = url;

    setChangedData((prev) => ({
      ...prev,
      cards: updatedChanged,
    }));
  };

  const handleSection = (section, field, value) => {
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
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSectionImage = (section, field, file) => {
    setFiles((prev) => ({
      ...prev,
      [`${section}_${field}`]: file,
    }));

    const url = URL.createObjectURL(file);

    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: url,
      },
    }));

    setChangedData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: url,
      },
    }));
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/initiatives", formData);
      toast.success("Initiatives CMS updated successfully!");

      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  const toggleCard = (card) => {
    setActiveCard((prev) => (prev === card ? "" : card));
  };

  const toggleSubCard = (index) => {
    setActiveSubCard((prev) => (prev === index ? null : index));
  };

  if (loading) return <div className="initiative-loading-state">Loading Initiatives Data...</div>;
  if (!data) return null;

  return (
    <div className="initiative-cms-container">
      <div className="initiative-cms-header-bar">
        <h1>Initiatives Content</h1>
      </div>

      {/* HERO SECTION */}
      <div className="initiative-cms-card">
        <div className={`initiative-card-heading ${activeCard === "hero" ? "active" : ""}`} onClick={() => toggleCard("hero")}>
          <h2>
            <svg className={`initiative-accordion-icon ${activeCard === "hero" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Main Page Hero
          </h2>
          <div className="initiative-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="initiative-info-icon">i</i>
            <span className="initiative-tooltip-text">Main banner image and heading spanning the top of the page.</span>
          </div>
        </div>

        <div className={`initiative-accordion-content-wrapper ${activeCard === "hero" ? "active" : ""}`}>
          <div className="initiative-accordion-content">
            <div className="initiative-input-group">
              <label className="initiative-field-label">Hero Cover Image</label>
              <div className="initiative-media-upload-wrapper">
                <img src={data.hero} alt="Hero Preview" className="initiative-preview-img" />
                <input
                  type="file"
                  className="initiative-file-input"
                  onChange={(e) => handleHeroImage(e.target.files[0])}
                />
              </div>
            </div>

            <div className="initiative-input-group">
              <label className="initiative-field-label">Hero Heading Title</label>
              <input
                className="initiative-text-input"
                value={data.title}
                onChange={(e) => {
                  setData((prev) => ({ ...prev, title: e.target.value }));
                  setChangedData((prev) => ({ ...prev, title: e.target.value }));
                }}
                placeholder="Enter the main hero heading..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* CARDS SECTION */}
      <div className="initiative-cms-card">
        <div className={`initiative-card-heading ${activeCard === "cards" ? "active" : ""}`} onClick={() => toggleCard("cards")}>
          <h2>
            <svg className={`initiative-accordion-icon ${activeCard === "cards" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Initiative Cards Grid
          </h2>
          <div className="initiative-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="initiative-info-icon">i</i>
            <span className="initiative-tooltip-text">Manage the content and imagery for the recurring initiative cards.</span>
          </div>
        </div>

        <div className={`initiative-accordion-content-wrapper ${activeCard === "cards" ? "active" : ""}`}>
          <div className="initiative-accordion-content">
            {data.cards.map((c, i) => (
              <div key={i} className={`initiative-cms-subcard ${activeSubCard === i ? "active" : ""}`}>
                <h4 className="initiative-subcard-title" onClick={() => toggleSubCard(i)}>
                  <span className="initiative-subcard-title-text">Initiative Card #{i + 1}</span>
                  <svg className={`initiative-nested-accordion-icon ${activeSubCard === i ? "rotated" : ""}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </h4>

                <div className={`initiative-nested-accordion-content-wrapper ${activeSubCard === i ? "active" : ""}`}>
                  <div className="initiative-nested-accordion-content">
                    {/* IMAGES ROW */}
                    <div className="initiative-grid-row">
                      <div className="initiative-input-group">
                        <label className="initiative-field-label">Top Cover Image</label>
                        <div className="initiative-media-upload-wrapper">
                          <img src={c.topImage} alt={`Top ${i}`} className="initiative-preview-img" />
                          <input
                            type="file"
                            className="initiative-file-input"
                            onChange={(e) => handleCardImage(i, "topImage", e.target.files[0])}
                          />
                        </div>
                      </div>

                      <div className="initiative-input-group">
                        <label className="initiative-field-label">Bottom Support Image</label>
                        <div className="initiative-media-upload-wrapper">
                          <img src={c.bottomImage} alt={`Bottom ${i}`} className="initiative-preview-img" />
                          <input
                            type="file"
                            className="initiative-file-input"
                            onChange={(e) => handleCardImage(i, "bottomImage", e.target.files[0])}
                          />
                        </div>
                      </div>
                    </div>

                    {/* TEXT ROW */}
                    <div className="initiative-grid-row">
                      <div className="initiative-input-group">
                        <label className="initiative-field-label">Card Title</label>
                        <ReactQuill
                          value={c.title}
                          onChange={(value) => handleCard(i, "title", value)}
                          placeholder="Primary Title"
                        />
                      </div>

                      <div className="initiative-input-group">
                        <label className="initiative-field-label">Card Subtitle</label>
                        <ReactQuill
                          value={c.subTitle}
                          onChange={(value) => handleCard(i, "subTitle", value)}
                          placeholder="Secondary Subtitle"
                        />
                      </div>
                    </div>

                    {/* DESCRIPTION ROW */}
                    <div className="initiative-input-group">
                      <label className="initiative-field-label">Primary Description (Desc 1)</label>
                      <ReactQuill
                        value={c.desc1}
                        onChange={(value) => handleCard(i, "desc1", value)}
                        placeholder="Main description block..."
                      />
                    </div>

                    <div className="initiative-input-group">
                      <label className="initiative-field-label">Secondary Description (Desc 2)</label>
                      <ReactQuill
                        value={c.desc2}
                        onChange={(value) => handleCard(i, "desc2", value)}
                        placeholder="Supporting description block..."
                      />
                    </div>

                    <div className="initiative-input-group">
                      <label className="initiative-field-label">Glimpse Title</label>
                      <ReactQuill
                        value={c.glimpseTitle}
                        onChange={(value) => handleCard(i, "glimpseTitle", value)}
                        placeholder="Title for the glimpse section..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="initiative-cms-footer-bar">
        <button className="initiative-save-btn initiative-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}