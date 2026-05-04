import { useState, useEffect } from "react";
import "./ContactCms.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";

export default function ContactCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // NEW: Accordion State (0 = first card open by default)
  const [activeCard, setActiveCard] = useState(0);

  const defaultData = {
    heroImage: "/assets/contact-hero.png",
    contactImage: "/assets/contact-1.png",
    formImage: "/assets/contact-2.png",
    contact: {
      title: "Contact Us",
      org: "INT Aditya Birla Centre for Performing Arts",
      address: "Indian National Theatre...",
      phone: "022 - XXXX XXXX",
      boxOffice: "022 - XXXX XXXX",
      email: "corporate@intabcpa.com",
    },
    media: {
      title: "Media Enquiries",
      desc: "For press requests...",
      email: "corporate@intabcpa.com",
    },
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/contact");
      const backendData = res.data?.data || res.data || {};
      let merged = deepMerge(defaultData, backendData || {});
      merged = fixImageUrls(merged);
      setData(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLERS =====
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

  const handleSimple = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setChangedData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImage = (field, file) => {
    setFiles((prev) => ({
      ...prev,
      [field]: file,
    }));

    if (data[field] && typeof data[field] === "string" && data[field].startsWith("blob:")) {
      URL.revokeObjectURL(data[field]);
    }

    const url = URL.createObjectURL(file);
    setData((prev) => ({ ...prev, [field]: url }));
    setChangedData((prev) => ({
      ...prev,
      [field]: field,
    }));
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/contact", formData);
      toast.success("Contact CMS updated successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  if (loading) return <div className="contact-loading-state">Loading Contact Data...</div>;
  if (!data) return null;

  return (
    <div className="contact-cms-container">
      <div className="contact-cms-header-bar">
        <h1>Contact Page Content</h1>
      </div>

      {/* HERO IMAGE */}
      <div className={`contact-cms-card ${activeCard === 0 ? "active" : ""}`}>
        <div 
          className="contact-card-heading contact-accordion-header"
          onClick={() => setActiveCard(activeCard === 0 ? -1 : 0)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right contact-accordion-icon"></i>
            Hero Section Banner
          </h2>
          <div className="contact-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="contact-info-icon">i</i>
            <span className="contact-tooltip-text">Main banner image spanning the top of the Contact page.</span>
          </div>
        </div>

        <div className={`contact-accordion-content ${activeCard === 0 ? "open" : ""}`}>
          <div className="contact-input-group">
            <label className="contact-field-label">Top Banner Image</label>
            <div className="contact-media-upload-wrapper">
              <img src={data.heroImage} alt="Hero Preview" className="contact-preview-img" />
              <input
                type="file"
                className="contact-file-input"
                onChange={(e) => handleImage("heroImage", e.target.files[0])}
              />
            </div>
          </div>
        </div>
      </div>

      {/* CONTACT DETAILS & IMAGE */}
      <div className={`contact-cms-card ${activeCard === 1 ? "active" : ""}`}>
        <div 
          className="contact-card-heading contact-accordion-header"
          onClick={() => setActiveCard(activeCard === 1 ? -1 : 1)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right contact-accordion-icon"></i>
            Primary Contact Details
          </h2>
          <div className="contact-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="contact-info-icon">i</i>
            <span className="contact-tooltip-text">Core organizational contact info and its accompanying image.</span>
          </div>
        </div>

        <div className={`contact-accordion-content ${activeCard === 1 ? "open" : ""}`}>
          <div className="contact-input-group">
            <label className="contact-field-label">Contact Section Image</label>
            <div className="contact-media-upload-wrapper">
              <img src={data.contactImage} alt="Contact Section Preview" className="contact-preview-img" />
              <input
                type="file"
                className="contact-file-input"
                onChange={(e) => handleImage("contactImage", e.target.files[0])}
              />
            </div>
          </div>

          <div className="contact-grid-row">
            <div className="contact-input-group">
              <label className="contact-field-label">Section Title</label>
              <ReactQuill
                value={data.contact.title}
                onChange={(value) => handleChange("contact", "title", value)}
                placeholder="e.g. Contact Us"
              />
            </div>

            <div className="contact-input-group">
              <label className="contact-field-label">Organization Name</label>
              <ReactQuill
                value={data.contact.org}
                onChange={(value) => handleChange("contact", "org", value)}
                placeholder="Enter full organization name..."
              />
            </div>
          </div>

          <div className="contact-input-group">
            <label className="contact-field-label">Physical Address</label>
            <ReactQuill
              value={data.contact.address}
              onChange={(value) => handleChange("contact", "address", value)}
              placeholder="Enter full address..."
            />
          </div>

          <div className="contact-grid-row">
            <div className="contact-input-group">
              <label className="contact-field-label">General Phone</label>
              <ReactQuill
                value={data.contact.phone}
                onChange={(value) => handleChange("contact", "phone", value)}
                placeholder="General inquiry number..."
              />
            </div>

            <div className="contact-input-group">
              <label className="contact-field-label">Box Office Phone</label>
              <ReactQuill
                value={data.contact.boxOffice}
                onChange={(value) => handleChange("contact", "boxOffice", value)}
                placeholder="Box office specific number..."
              />
            </div>
          </div>

          <div className="contact-input-group">
            <label className="contact-field-label">General Email Address</label>
            <ReactQuill
              value={data.contact.email}
              onChange={(value) => handleChange("contact", "email", value)}
              placeholder="e.g. corporate@intabcpa.com"
            />
          </div>
        </div>
      </div>

      {/* FORM SIDE IMAGE */}
      <div className={`contact-cms-card ${activeCard === 2 ? "active" : ""}`}>
        <div 
          className="contact-card-heading contact-accordion-header"
          onClick={() => setActiveCard(activeCard === 2 ? -1 : 2)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right contact-accordion-icon"></i>
            Contact Form Visuals
          </h2>
          <div className="contact-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="contact-info-icon">i</i>
            <span className="contact-tooltip-text">The image displayed alongside the user submission form.</span>
          </div>
        </div>

        <div className={`contact-accordion-content ${activeCard === 2 ? "open" : ""}`}>
          <div className="contact-input-group">
            <label className="contact-field-label">Form Side Image</label>
            <div className="contact-media-upload-wrapper">
              <img src={data.formImage} alt="Form Side Preview" className="contact-preview-img" />
              <input
                type="file"
                className="contact-file-input"
                onChange={(e) => handleImage("formImage", e.target.files[0])}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MEDIA ENQUIRY */}
      <div className={`contact-cms-card ${activeCard === 3 ? "active" : ""}`}>
        <div 
          className="contact-card-heading contact-accordion-header"
          onClick={() => setActiveCard(activeCard === 3 ? -1 : 3)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right contact-accordion-icon"></i>
            Media & Press Enquiries
          </h2>
          <div className="contact-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="contact-info-icon">i</i>
            <span className="contact-tooltip-text">Specific contact details routed for media and press.</span>
          </div>
        </div>

        <div className={`contact-accordion-content ${activeCard === 3 ? "open" : ""}`}>
          <div className="contact-input-group">
            <label className="contact-field-label">Media Section Title</label>
            <ReactQuill
              value={data.media.title}
              onChange={(value) => handleChange("media", "title", value)}
              placeholder="e.g. Media Enquiries"
            />
          </div>

          <div className="contact-input-group">
            <label className="contact-field-label">Media Description</label>
            <ReactQuill
              value={data.media.desc}
              onChange={(value) => handleChange("media", "desc", value)}
              placeholder="Instructions for press..."
            />
          </div>

          <div className="contact-input-group">
            <label className="contact-field-label">Media Email Address</label>
            <ReactQuill
              value={data.media.email}
              onChange={(value) => handleChange("media", "email", value)}
              placeholder="e.g. press@intabcpa.com"
            />
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="contact-cms-footer-bar">
        <button className="contact-save-btn contact-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>

    </div>
  );
}