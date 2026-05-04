import { useState, useEffect } from "react";
import "./NewsCms.css";
import api from "../../services/api";
import "react-quill/dist/quill.snow.css";
import ReactQuill from "react-quill";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function NewsCms() {
  const defaultData = {
    title: "",
    year: "",
    news: [],
  };

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // NEW: Accordion States
  const [activeCard, setActiveCard] = useState(0); // 0 = first main card open
  const [activeArticle, setActiveArticle] = useState(-1); // -1 = all subcards closed initially

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/news");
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

  const handleChange = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setChangedData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNewsChange = (i, field, value) => {
    const updated = [...data.news];
    updated[i][field] = value;

    setData((prev) => ({ ...prev, news: updated }));

    const updatedChanged = [...(changedData.news || [])];
    if (!updatedChanged[i]) updatedChanged[i] = {};
    updatedChanged[i][field] = value;

    setChangedData((prev) => ({
      ...prev,
      news: updatedChanged,
    }));
  };

  const handleImage = (i, file) => {
    setFiles((prev) => ({
      ...prev,
      [`news_${i}`]: file,
    }));

    if (
      data.news[i].image &&
      typeof data.news[i].image === "string" &&
      data.news[i].image.startsWith("blob:")
    ) {
      URL.revokeObjectURL(data.news[i].image);
    }

    const url = URL.createObjectURL(file);

    const updated = [...data.news];
    updated[i].image = url;

    setData((prev) => ({ ...prev, news: updated }));

    const updatedChanged = [...(changedData.news || [])];
    if (!updatedChanged[i]) updatedChanged[i] = {};

    // KEY SEND (NOT blob)
    updatedChanged[i].image = `news_${i}`;

    setChangedData((prev) => ({
      ...prev,
      news: updatedChanged,
    }));
  };

  const toggleFeatured = (i) => {
    const updated = [...data.news];
    updated[i].featured = !updated[i].featured;

    setData((prev) => ({ ...prev, news: updated }));

    const updatedChanged = [...(changedData.news || [])];
    if (!updatedChanged[i]) updatedChanged[i] = {};
    updatedChanged[i].featured = updated[i].featured;

    setChangedData((prev) => ({
      ...prev,
      news: updatedChanged,
    }));
  };

  const addNews = () => {
    const newItem = {
      title: "New News",
      date: "",
      image: "",
      featured: false,
    };

    setData((prev) => ({
      ...prev,
      news: [...prev.news, newItem],
    }));

    setChangedData((prev) => ({
      ...prev,
      news: [...(prev.news || []), newItem],
    }));
    
    // Automatically open the newly created news subcard
    if (data && data.news) {
      setActiveArticle(data.news.length);
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/news", formData);
      toast.success("News CMS updated successfully!");

      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  if (loading) return <div className="news-loading-state">Loading News Data...</div>;
  if (!data) return null;

  return (
    <div className="news-cms-container">
      <div className="news-cms-header-bar">
        <h1>News Content </h1>
      </div>

      {/* HEADER SECTION */}
      <div className={`news-cms-card ${activeCard === 0 ? "active" : ""}`}>
        <div 
          className="news-card-heading news-accordion-header"
          onClick={() => setActiveCard(activeCard === 0 ? -1 : 0)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right news-accordion-icon"></i>
            Page Header
          </h2>
          <div className="news-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="news-info-icon">i</i>
            <span className="news-tooltip-text">Main title and featured year for the News section.</span>
          </div>
        </div>

        <div className={`news-accordion-content ${activeCard === 0 ? "open" : ""}`}>
          <div className="news-grid-row">
            <div className="news-input-group">
              <label className="news-field-label">News Section Title</label>
              <ReactQuill
                value={data.title}
                onChange={(value) => handleChange("title", value)}
                placeholder="e.g. In The News"
              />
            </div>

            <div className="news-input-group">
              <label className="news-field-label">Featured Year</label>
              <ReactQuill
                value={data.year}
                onChange={(value) => handleChange("year", value)}
                placeholder="e.g. 2024"
              />
            </div>
          </div>
        </div>
      </div>

      {/* NEWS ITEMS GRID */}
      <div className={`news-cms-card ${activeCard === 1 ? "active" : ""}`}>
        <div 
          className="news-card-heading news-accordion-header"
          onClick={() => setActiveCard(activeCard === 1 ? -1 : 1)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right news-accordion-icon"></i>
            News Articles
          </h2>
          <div className="news-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="news-info-icon">i</i>
            <span className="news-tooltip-text">Manage individual news articles. Select 'Featured' to tag as latest news.</span>
          </div>
        </div>

        <div className={`news-accordion-content ${activeCard === 1 ? "open" : ""}`}>
          {/* 2-Column Grid Layout for News Cards */}
          <div className="news-grid-container">
            {data.news.map((n, i) => (
              <div key={i} className={`news-cms-subcard ${activeArticle === i ? "active" : ""}`}>
                
                {/* SUBCARD ACCORDION HEADER */}
                <div 
                  className="news-accordion-header"
                  onClick={() => setActiveArticle(activeArticle === i ? -1 : i)}
                >
                  <h4 className="news-subcard-title">
                    <i className="fa-solid fa-chevron-right news-accordion-icon"></i>
                    Article #{i + 1}
                  </h4>
                </div>

                {/* SUBCARD ACCORDION CONTENT */}
                <div className={`news-accordion-content ${activeArticle === i ? "open" : ""}`}>
                  {/* IMAGE UPLOAD */}
                  <div className="news-input-group">
                    <label className="news-field-label">Cover Image</label>
                    <div className="news-media-upload-wrapper">
                      <img src={n.image || "/placeholder.png"} alt="News Preview" className="news-preview-img" />
                      <input
                        type="file"
                        className="news-file-input"
                        onChange={(e) => handleImage(i, e.target.files[0])}
                      />
                    </div>
                  </div>

                  {/* TITLE */}
                  <div className="news-input-group">
                    <label className="news-field-label">Article Title</label>
                    <ReactQuill
                      value={n.title}
                      onChange={(value) => handleNewsChange(i, "title", value)}
                      placeholder="Enter article title..."
                    />
                  </div>

                  {/* DATE & FEATURED ROW */}
                  <div className="news-grid-row">
                    <div className="news-input-group">
                      <label className="news-field-label">Published Date</label>
                      <DatePicker
                        selected={n.date && !isNaN(new Date(n.date)) ? new Date(n.date) : null}
                        onChange={(date) => {
                          if (!date) return;
                          handleNewsChange(i, "date", date.toISOString());
                        }}
                        dateFormat="MMM dd yyyy"
                        placeholderText="Select date"
                        showYearDropdown
                        showMonthDropdown
                        dropdownMode="select"
                        yearDropdownItemNumber={100}
                        scrollableYearDropdown
                        className="news-text-input"
                      />
                    </div>

                    <div className="news-input-group news-checkbox-group">
                      <label className="news-field-label">Highlight Status</label>
                      <label className="news-checkbox-label">
                        <input
                          type="checkbox"
                          className="news-checkbox"
                          checked={n.featured}
                          onChange={() => toggleFeatured(i)}
                        />
                        <span className="news-checkbox-text">Mark as Featured (Latest News)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="news-add-btn" onClick={addNews}>
            <span><i className="fa-solid fa-plus"></i></span> Add New Article
          </button>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="news-cms-footer-bar">
        <button className="news-save-btn" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}