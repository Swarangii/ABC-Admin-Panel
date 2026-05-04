import { useState, useEffect } from "react";
import "./PioneersCms.css";
import api from "../../services/api";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";

export default function PioneersCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});
  const [selected, setSelected] = useState(0);

  // NEW: Accordion states
  const [activeCard, setActiveCard] = useState(0); // Default to first main card open
  const [activeArtist, setActiveArtist] = useState(0); // Default to first subcard open

  useEffect(() => {
    fetchData();
  }, []);

  const defaultData = {
    hero: {
      image: "https://images.unsplash.com/photo-1506157786151-b8491531f063",
      title: "The Pioneers",
    },
    category: "Veteran Artists",
    artists: [
      {
        name: "Acharya Parvati Kumar",
        role: "Nritya Maharshi",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
        desc: "Full description...",
      },
    ],
  };

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/pioneers");
      const backendData = res.data?.data || res.data || {};
      let merged = deepMerge(defaultData, backendData);

      // Automatically merge legacy bottomArtists into the main artists array
      let combinedArtists = backendData.artists?.length ? backendData.artists : defaultData.artists;
      
      if (backendData.bottomArtists && backendData.bottomArtists.length > 0) {
        combinedArtists = [...combinedArtists, ...backendData.bottomArtists];
      }
      
      merged.artists = combinedArtists;
      delete merged.bottomArtists; // Clean up state

      merged = fixImageUrls(merged);
      setData(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== GENERIC HANDLERS =====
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

  const handleHeroImage = (file) => {
    setFiles((prev) => ({ ...prev, hero: file }));
    const url = URL.createObjectURL(file);

    setData((prev) => ({
      ...prev,
      hero: { ...prev.hero, image: url },
    }));

    setChangedData((prev) => ({
      ...prev,
      hero: { ...(prev.hero || {}), image: "hero" },
    }));
  };

  const handleSimple = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setChangedData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ===== ARTISTS HANDLERS =====
  const handleArtistChange = (index, field, value) => {
    setData((prev) => {
      const updated = [...prev.artists];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, artists: updated };
    });

    setChangedData((prev) => {
      const existingChanges = prev.artists ? [...prev.artists] : [];
      if (!existingChanges[index]) existingChanges[index] = {};
      existingChanges[index][field] = value;
      return { ...prev, artists: existingChanges };
    });
  };

  const handleArtistImage = (index, file) => {
    setFiles((prev) => ({ ...prev, [`artists_${index}`]: file }));
    const url = URL.createObjectURL(file);

    setData((prev) => {
      const updated = [...prev.artists];
      updated[index] = { ...updated[index], image: url };
      return { ...prev, artists: updated };
    });

    setChangedData((prev) => {
      const existingChanges = prev.artists ? [...prev.artists] : [];
      if (!existingChanges[index]) existingChanges[index] = {};
      existingChanges[index].image = `artists_${index}`;
      return { ...prev, artists: existingChanges };
    });
  };

  const addNewArtist = () => {
    const newArtist = {
      name: "",
      role: "",
      image: "",
      desc: "",
    };

    setData((prev) => ({
      ...prev,
      artists: [...prev.artists, newArtist],
    }));

    // Automatically open the newly added nested accordion
    if (data && data.artists) {
      setActiveArtist(data.artists.length);
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/pioneers", formData);
      toast.success("Pioneers CMS saved successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  if (loading) return <div className="pioneers-loading-state">Loading Pioneers Data...</div>;
  if (!data) return null;

  return (
    <div className="pioneers-cms-container">
      <div className="pioneers-cms-header-bar">
        <h1>Pioneers Content</h1>
      </div>

      {/* HERO SECTION - MAIN CARD 0 */}
      <div className={`pioneers-cms-card ${activeCard === 0 ? "active" : ""}`}>
        <div 
          className="pioneers-card-heading pioneers-accordion-header"
          onClick={() => setActiveCard(activeCard === 0 ? -1 : 0)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right pioneers-accordion-icon"></i>
            Hero Section
          </h2>
          <div className="pioneers-info-wrapper">
            <i className="pioneers-info-icon" onClick={(e) => e.stopPropagation()}>i</i>
            <span className="pioneers-tooltip-text">Main banner image and title for the Pioneers page.</span>
          </div>
        </div>

        <div className={`pioneers-accordion-content ${activeCard === 0 ? "open" : ""}`}>
          <div className="pioneers-input-group">
            <label className="pioneers-field-label">Hero Image</label>
            <div className="pioneers-media-upload-wrapper">
              <img src={data.hero.image} alt="Hero Preview" className="pioneers-preview-img" />
              <input
                type="file"
                className="pioneers-file-input"
                onChange={(e) => handleHeroImage(e.target.files[0])}
              />
            </div>
          </div>

          <div className="pioneers-input-group">
            <label className="pioneers-field-label">Main Title</label>
            <ReactQuill
              value={data.hero.title}
              onChange={(value) => handleChange("hero", "title", value)}
            />
          </div>
        </div>
      </div>

      {/* CATEGORY SECTION - MAIN CARD 1 */}
      <div className={`pioneers-cms-card ${activeCard === 1 ? "active" : ""}`}>
        <div 
          className="pioneers-card-heading pioneers-accordion-header"
          onClick={() => setActiveCard(activeCard === 1 ? -1 : 1)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right pioneers-accordion-icon"></i>
            Category Label
          </h2>
          <div className="pioneers-info-wrapper">
            <i className="pioneers-info-icon" onClick={(e) => e.stopPropagation()}>i</i>
            <span className="pioneers-tooltip-text">The primary category heading displayed above the artists.</span>
          </div>
        </div>

        <div className={`pioneers-accordion-content ${activeCard === 1 ? "open" : ""}`}>
          <div className="pioneers-input-group">
            <label className="pioneers-field-label">Category Name</label>
            <ReactQuill
              value={data.category}
              onChange={(value) => handleSimple("category", value)}
            />
          </div>
        </div>
      </div>

      {/* UNIFIED ARTISTS SECTION - MAIN CARD 2 */}
      <div className={`pioneers-cms-card ${activeCard === 2 ? "active" : ""}`}>
        <div 
          className="pioneers-card-heading pioneers-accordion-header"
          onClick={() => setActiveCard(activeCard === 2 ? -1 : 2)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right pioneers-accordion-icon"></i>
            Pioneers Roster
          </h2>
          <div className="pioneers-info-wrapper">
            <i className="pioneers-info-icon" onClick={(e) => e.stopPropagation()}>i</i>
            <span className="pioneers-tooltip-text">Manage all featured pioneers and foundational members here.</span>
          </div>
        </div>

        <div className={`pioneers-accordion-content ${activeCard === 2 ? "open" : ""}`}>
          {data.artists.map((a, i) => (
            <div key={i} className={`pioneers-cms-subcard ${activeArtist === i ? "active" : ""}`}>
              
              {/* NESTED ACCORDION HEADER */}
              <div 
                className="pioneers-accordion-header" 
                onClick={() => setActiveArtist(activeArtist === i ? -1 : i)}
              >
                <h4 className="pioneers-subcard-title">
                  <i className="fa-solid fa-chevron-right pioneers-accordion-icon"></i>
                  Pioneer Profile #{i + 1}
                </h4>
              </div>

              {/* NESTED ACCORDION CONTENT */}
              <div className={`pioneers-accordion-content ${activeArtist === i ? "open" : ""}`}>
                <div className="pioneers-input-group">
                  <label className="pioneers-field-label">Portrait Image</label>
                  <div className="pioneers-media-upload-wrapper">
                    <img src={a.image} alt="Artist Preview" className="pioneers-preview-img pioneers-profile-preview" />
                    <input
                      type="file"
                      className="pioneers-file-input"
                      onChange={(e) => handleArtistImage(i, e.target.files[0])}
                    />
                  </div>
                </div>

                <div className="pioneers-grid-row">
                  <div className="pioneers-input-group">
                    <label className="pioneers-field-label">Full Name</label>
                    <ReactQuill
                      value={a.name}
                      onChange={(value) => handleArtistChange(i, "name", value)}
                      placeholder="Enter name..."
                    />
                  </div>

                  <div className="pioneers-input-group">
                    <label className="pioneers-field-label">Role / Title</label>
                    <ReactQuill
                      value={a.role}
                      onChange={(value) => handleArtistChange(i, "role", value)}
                      placeholder="Enter role..."
                    />
                  </div>
                </div>

                <div className="pioneers-input-group">
                  <label className="pioneers-field-label">Detailed Biography</label>
                  <ReactQuill
                    value={a.desc}
                    onChange={(value) => handleArtistChange(i, "desc", value)}
                    placeholder="Enter full description..."
                  />
                </div>

                <div className="pioneers-action-row">
                  <button className={`pioneers-select-btn ${selected === i ? "active" : ""}`} onClick={() => setSelected(i)}>
                    {selected === i ? "✓ Currently Featured" : "Feature This Artist"}
                  </button>
                </div>
              </div>

            </div>
          ))}

          <button className="pioneers-add-btn" onClick={addNewArtist}>
            <span><i className="fa-solid fa-plus"></i></span> Add New Pioneer
          </button>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="pioneers-cms-footer-bar">
        <button className="pioneers-save-btn pioneers-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}