import { useState, useEffect } from "react";
import "./CmsHome.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function CmsHome() {
  const [files, setFiles] = useState({});
  const [changedData, setChangedData] = useState({});
  const [data, setData] = useState({});
  
  // Accordion State: Default active is the first card ('hero')
  const [activeCard, setActiveCard] = useState("hero");

  useEffect(() => {
    fetchHomeData();
  }, []);

  const defaultData = {
    hero: {
      title: "A Stage for Every Story.",
      subtitle: "Where India’s performing arts meet contemporary creation.",
      image: "/assets/slide-1.png",
    },
    profile: {
      name: "<p>Smt. Rajashree Birla</p>",
      designation: "<p>Founder & Chairperson</p>",
      description: "<p>At the heart of the Centre’s journey...</p>",
      image: "/assets/rajashree-1.png",
    },
    saga: {
      title: "INTABCPA SAGA",
      desc: "INTABCPA builds on more than eight decades...",
    },
    showtime: [
      { title: "Romeo & Juliet", desc: "Love story...", image: "/assets/show-1.png" },
      { title: "Zen Katha", desc: "Story...", image: "/assets/show-2.png" },
    ],
    performance: {
      title: "Performance Spaces",
      stage: [
        { title: "Aditya Birla Theatre", desc: "desc...", image: "" },
        { title: "Mini Theatre", desc: "desc...", image: "" },
      ],
      studio: [
        { title: "Rehearsal Studio", desc: "desc...", image: "" },
        { title: "Studios", desc: "desc...", image: "" },
        { title: "Audio Recording Studios", desc: "desc...", image: "" },
      ],
    },
    legacy: {
      title: "Legacy Library",
      subtitle: "Where the past performs for the future.",
      desc1: "Since 1944...",
      image: "/assets/legacy-1.png",
    },
    culinary: [
      { title: "All-Day Café", desc: "desc...", image: "/assets/culinary-1.png" },
      { title: "Fine Dining Resturant", desc: "desc...", image: "/assets/culinary-2.png" },
    ],
    amenities: [{ title: "AUDITORIUM" }, { title: "THEATRE" }],
    pulse: [
      { title: "Rewa City...", date: "2026-06-08", image: "/assets/pulse-1.png" },
      { title: "Rangkarma...", date: "2026-06-08", image: "/assets/pulse-2.png" },
      { title: "New Event...", date: "2026-06-10", image: "/assets/pulse-3.png" },
    ],
    insider: {
      title: "INTABCPA INSIDER",
      subtitle: "Sign up to know...",
    },
  };

  const handleImageChange = (section, field, file) => {
    setFiles((prev) => ({ ...prev, [`${section}_${field}`]: file }));
    const imageUrl = URL.createObjectURL(file);
    setData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: imageUrl } }));
    setChangedData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: `${section}_${field}` } }));
  };

  const handleChange = (section, field, value) => {
    setData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    setChangedData((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const fetchHomeData = async () => {
    try {
      const res = await api.get("/api/admin/cms/home");
      const backendData = res.data?.data || res.data || {};
      let mergedData = deepMerge(defaultData, backendData);

      mergedData.showtime = backendData.showtime?.length ? backendData.showtime : defaultData.showtime;
      mergedData.culinary = backendData.culinary?.length ? backendData.culinary : defaultData.culinary;
      mergedData.amenities = backendData.amenities?.length ? backendData.amenities : defaultData.amenities;
      mergedData.pulse = backendData.pulse?.length ? backendData.pulse : defaultData.pulse;
      mergedData.performance.stage = backendData.performance?.stage?.length ? backendData.performance.stage : defaultData.performance.stage;
      mergedData.performance.studio = backendData.performance?.studio ? backendData.performance.studio : defaultData.performance.studio;

      mergedData = fixImageUrls(mergedData);
      setData(mergedData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleArrayImage = (section, index, file) => {
    setFiles((prev) => ({ ...prev, [`${section}_${index}`]: file }));
    const imageUrl = URL.createObjectURL(file);
    const updated = [...data[section]];
    updated[index].image = imageUrl;
    setData((prev) => ({ ...prev, [section]: updated }));

    const updatedChanged = [...(changedData[section] || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index].image = `${section}_${index}`;
    setChangedData((prev) => ({ ...prev, [section]: updatedChanged }));
  };

  const handleArrayChange = (section, index, field, value) => {
    const updated = [...data[section]];
    updated[index][field] = value;
    setData((prev) => ({ ...prev, [section]: updated }));

    const updatedChanged = [...(changedData[section] || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index][field] = value;
    setChangedData((prev) => ({ ...prev, [section]: updatedChanged }));
  };

  const handleNestedArrayChange = (section, key, index, field, value) => {
    const updated = [...data[section][key]];
    updated[index][field] = value;
    setData((prev) => ({ ...prev, [section]: { ...prev[section], [key]: updated } }));

    const updatedChanged = [...(changedData[section]?.[key] || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index][field] = value;
    setChangedData((prev) => ({ ...prev, [section]: { ...prev[section], [key]: updatedChanged } }));
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));
      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/home", formData);
      toast.success("Changes saved successfully!");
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

  return (
    <div className="cms-container">
      <div className="cms-header-bar">
        <h1>Homepage Content</h1>
      </div>

      {/* HERO SECTION */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "hero" ? "active" : ""}`} onClick={() => toggleAccordion("hero")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "hero" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Hero Section
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Main banner displayed at the top of the homepage.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "hero" ? "active" : ""}`}>
          <div className="accordion-content">
            <div className="input-group">
              <label className="field-label">Main Title</label>
              <ReactQuill value={data?.hero?.title || ""} onChange={(val) => handleChange("hero", "title", val)} placeholder="Enter main heading..." />
            </div>
            <div className="input-group">
              <label className="field-label">Subtitle</label>
              <ReactQuill value={data?.hero?.subtitle || ""} onChange={(val) => handleChange("hero", "subtitle", val)} placeholder="Enter supporting text..." />
            </div>
            <div className="input-group">
              <label className="field-label">Hero Background Image</label>
              <div className="media-upload-wrapper">
                <img src={data?.hero?.image} alt="Hero Preview" className="preview-img" />
                <input type="file" className="file-input" onChange={(e) => handleImageChange("hero", "image", e.target.files[0])} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PROFILE SECTION */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "profile" ? "active" : ""}`} onClick={() => toggleAccordion("profile")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "profile" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Profile Section
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Highlight the founder or key personnel.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "profile" ? "active" : ""}`}>
          <div className="accordion-content">
            <div className="input-group">
              <label className="field-label">Profile Image</label>
              <div className="media-upload-wrapper">
                <img src={data?.profile?.image} alt="Profile Preview" className="preview-img profile-preview" />
                <input type="file" className="file-input" onChange={(e) => handleImageChange("profile", "image", e.target.files[0])} />
              </div>
            </div>
            <div className="input-group">
              <label className="field-label">Full Name</label>
              <ReactQuill value={data?.profile?.name || ""} onChange={(val) => handleChange("profile", "name", val)} placeholder="Enter name..." />
            </div>
            <div className="input-group">
              <label className="field-label">Designation / Role</label>
              <ReactQuill value={data?.profile?.designation || ""} onChange={(val) => handleChange("profile", "designation", val)} placeholder="Enter designation..." />
            </div>
            <div className="input-group">
              <label className="field-label">Detailed Description</label>
              <ReactQuill value={data?.profile?.description || ""} onChange={(val) => handleChange("profile", "description", val)} placeholder="Enter biographical description..." />
            </div>
          </div>
        </div>
      </div>

      {/* SAGA SECTION */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "saga" ? "active" : ""}`} onClick={() => toggleAccordion("saga")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "saga" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Saga Section
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">The overarching story or about section.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "saga" ? "active" : ""}`}>
          <div className="accordion-content">
            <div className="input-group">
              <label className="field-label">Section Title</label>
              <ReactQuill value={data?.saga?.title || ""} onChange={(val) => handleChange("saga", "title", val)} />
            </div>
            <div className="input-group">
              <label className="field-label">Saga Description</label>
              <ReactQuill value={data?.saga?.desc || ""} onChange={(val) => handleChange("saga", "desc", val)} />
            </div>
          </div>
        </div>
      </div>

      {/* SHOWTIME SECTION */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "showtime" ? "active" : ""}`} onClick={() => toggleAccordion("showtime")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "showtime" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Showtime Carousel
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Manage the featured shows and events.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "showtime" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.showtime?.map((item, index) => (
              <div key={index} className="cms-subcard">
                <h4 className="subcard-title">Show #{index + 1}</h4>
                <div className="input-group">
                  <label className="field-label">Show Title</label>
                  <ReactQuill value={item?.title || ""} onChange={(val) => handleArrayChange("showtime", index, "title", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Show Synopsis</label>
                  <ReactQuill value={item.desc || ""} onChange={(val) => handleArrayChange("showtime", index, "desc", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Show Cover Image</label>
                  <div className="media-upload-wrapper">
                    <img src={item?.image} alt="Show" className="preview-img" />
                    <input type="file" className="file-input" onChange={(e) => handleArrayImage("showtime", index, e.target.files[0])} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PERFORMANCE STAGE */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "performance_stage" ? "active" : ""}`} onClick={() => toggleAccordion("performance_stage")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "performance_stage" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Performance Stages
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Details about the primary theatres and stages.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "performance_stage" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.performance?.stage?.map((s, i) => (
              <div key={i} className="cms-subcard">
                <h4 className="subcard-title">Stage #{i + 1}</h4>
                <div className="input-group">
                  <label className="field-label">Stage Image</label>
                  <div className="media-upload-wrapper">
                    <img src={s?.image} alt="Stage" className="preview-img" />
                    <input
                      type="file"
                      className="file-input"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        setFiles((prev) => ({ ...prev, [`stage_${i}`]: file }));
                        const url = URL.createObjectURL(file);
                        const updated = [...data.performance.stage];
                        updated[i].image = url;
                        setData((prev) => ({ ...prev, performance: { ...prev.performance, stage: updated } }));
                        const updatedChanged = [...(changedData.performance?.stage || [])];
                        if (!updatedChanged[i]) updatedChanged[i] = {};
                        updatedChanged[i].image = `stage_${i}`;
                        setChangedData((prev) => ({ ...prev, performance: { ...prev.performance, stage: updatedChanged } }));
                      }}
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="field-label">Stage Name</label>
                  <ReactQuill value={s?.title || ""} onChange={(val) => handleNestedArrayChange("performance", "stage", i, "title", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Stage Description</label>
                  <ReactQuill value={s?.desc || ""} onChange={(val) => handleNestedArrayChange("performance", "stage", i, "desc", val)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PERFORMANCE STUDIO */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "performance_studio" ? "active" : ""}`} onClick={() => toggleAccordion("performance_studio")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "performance_studio" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Performance Studios
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Manage rehearsal and recording studio details.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "performance_studio" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.performance?.studio?.map((item, i) => (
              <div key={i} className="cms-subcard">
                <h4 className="subcard-title">Studio #{i + 1}</h4>
                <div className="input-group">
                  <label className="field-label">Studio Image</label>
                  <div className="media-upload-wrapper">
                    <img src={item?.image} alt="Studio" className="preview-img" />
                    <input
                      type="file"
                      className="file-input"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        setFiles((prev) => ({ ...prev, [`studio_${i}`]: file }));
                        const url = URL.createObjectURL(file);
                        const updated = [...data.performance.studio];
                        updated[i].image = url;
                        setData((prev) => ({ ...prev, performance: { ...prev.performance, studio: updated } }));
                        const updatedChanged = [...(changedData.performance?.studio || [])];
                        if (!updatedChanged[i]) updatedChanged[i] = {};
                        updatedChanged[i].image = `studio_${i}`;
                        setChangedData((prev) => ({ ...prev, performance: { ...prev.performance, studio: updatedChanged } }));
                      }}
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="field-label">Studio Name</label>
                  <ReactQuill value={item?.title || ""} onChange={(val) => handleNestedArrayChange("performance", "studio", i, "title", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Studio Description</label>
                  <ReactQuill value={item?.desc || ""} onChange={(val) => handleNestedArrayChange("performance", "studio", i, "desc", val)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LEGACY */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "legacy" ? "active" : ""}`} onClick={() => toggleAccordion("legacy")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "legacy" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Legacy Section
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">History and library information.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "legacy" ? "active" : ""}`}>
          <div className="accordion-content">
            <div className="input-group">
              <label className="field-label">Legacy Title</label>
              <ReactQuill value={data?.legacy?.title || ""} onChange={(val) => handleChange("legacy", "title", val)} />
            </div>
            <div className="input-group">
              <label className="field-label">Legacy Subtitle</label>
              <ReactQuill value={data?.legacy?.subtitle || ""} onChange={(val) => handleChange("legacy", "subtitle", val)} />
            </div>
            <div className="input-group">
              <label className="field-label">Legacy Content Block</label>
              <ReactQuill value={data?.legacy?.desc1 || ""} onChange={(val) => handleChange("legacy", "desc1", val)} />
            </div>
            <div className="input-group">
              <label className="field-label">Legacy Image</label>
              <div className="media-upload-wrapper">
                <img src={data?.legacy?.image} alt="Legacy" className="preview-img" />
                <input type="file" className="file-input" onChange={(e) => handleImageChange("legacy", "image", e.target.files[0])} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CULINARY */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "culinary" ? "active" : ""}`} onClick={() => toggleAccordion("culinary")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "culinary" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Culinary Section
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Dining and cafe options.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "culinary" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.culinary?.map((c, i) => (
              <div key={i} className="cms-subcard">
                <h4 className="subcard-title">Dining Option #{i + 1}</h4>
                <div className="input-group">
                  <label className="field-label">Venue Name</label>
                  <ReactQuill value={c.title || ""} onChange={(val) => handleArrayChange("culinary", i, "title", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Venue Description</label>
                  <ReactQuill value={c.desc || ""} onChange={(val) => handleArrayChange("culinary", i, "desc", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Venue Image</label>
                  <div className="media-upload-wrapper">
                    <img src={c?.image} alt="Culinary" className="preview-img" />
                    <input type="file" className="file-input" onChange={(e) => handleArrayImage("culinary", i, e.target.files[0])} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AMENITIES */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "amenities" ? "active" : ""}`} onClick={() => toggleAccordion("amenities")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "amenities" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Amenities
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">List of facilities provided.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "amenities" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.amenities?.map((a, i) => (
              <div key={i} className="cms-subcard">
                <div className="input-group">
                  <label className="field-label">Amenity Title</label>
                  <ReactQuill value={a.title || ""} onChange={(val) => handleArrayChange("amenities", i, "title", val)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PULSE SECTION */}
      <div className="cms-card">
        <div className={`card-heading ${activeCard === "pulse" ? "active" : ""}`} onClick={() => toggleAccordion("pulse")}>
          <h2>
            <svg className={`accordion-icon ${activeCard === "pulse" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Pulse Section (Events)
          </h2>
          <div className="info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="info-icon">i</i>
            <span className="tooltip-text">Upcoming dates and announcements.</span>
          </div>
        </div>

        <div className={`accordion-content-wrapper ${activeCard === "pulse" ? "active" : ""}`}>
          <div className="accordion-content">
            {data?.pulse?.map((p, i) => (
              <div key={i} className="cms-subcard">
                <h4 className="subcard-title">Event #{i + 1}</h4>
                <div className="input-group">
                  <label className="field-label">Event Title</label>
                  <ReactQuill value={p.title || ""} onChange={(val) => handleArrayChange("pulse", i, "title", val)} />
                </div>
                <div className="input-group">
                  <label className="field-label">Event Date</label>
                  <DatePicker
                    selected={p.date && !isNaN(new Date(p.date)) ? new Date(p.date) : null}
                    onChange={(date) => {
                      if (!date) return;
                      handleArrayChange("pulse", i, "date", date.toISOString());
                    }}
                    dateFormat="MMM dd yyyy"
                    placeholderText="Select a date"
                    showYearDropdown
                    showMonthDropdown
                    dropdownMode="select"
                    className="date-picker-input"
                  />
                </div>
                <div className="input-group">
                  <label className="field-label">Event Cover</label>
                  <div className="media-upload-wrapper">
                    <img src={p?.image} alt="Event" className="preview-img" />
                    <input type="file" className="file-input" onChange={(e) => handleArrayImage("pulse", i, e.target.files[0])} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="cms-footer-bar">
         <button className="save-btn large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}