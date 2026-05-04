import { useState, useEffect } from "react";
import "./FlashbackCms.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function FlashbackCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});
  
  // NEW: Accordion state, default to 0 (first item open)
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const defaultData = {
    title: "<p>Flashback</p>",
    year: "<p>2024</p>",
    items: [
      {
        title: "<p>Mere Desh Ke Gaon</p>",
        date: "04-11-2022",
        description: "<p>Description here...</p>",
        type: ["rural", "india"],
        image: "/assets/flashback-1.png",
      },
      {
        title: "<p>Baki Itihas</p>",
        date: "04-11-2022",
        description: "<p>Description here...</p>",
        type: ["history"],
        image: "/assets/flashback-2.png",
      },
    ],
  };

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/flashback");
      const backendData = res.data?.data || res.data || {};
      let merged = deepMerge(defaultData, backendData);

      merged.items = backendData.items?.length
        ? backendData.items
        : defaultData.items;

      merged = fixImageUrls(merged);
      setData(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setChangedData((prev) => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...data.items];
    updated[index][field] = value;
    setData((prev) => ({ ...prev, items: updated }));

    const updatedChanged = [...(changedData.items || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index][field] = value;

    setChangedData((prev) => ({
      ...prev,
      items: updatedChanged,
    }));
  };

  const handleImage = (index, file) => {
    setFiles((prev) => ({ ...prev, [index]: file }));
    const url = URL.createObjectURL(file);
    const updated = [...data.items];
    updated[index].image = url;
    setData((prev) => ({ ...prev, items: updated }));

    const updatedChanged = [...(changedData.items || [])];
    if (!updatedChanged[index]) updatedChanged[index] = {};
    updatedChanged[index].image = index.toString();

    setChangedData((prev) => ({
      ...prev,
      items: updatedChanged,
    }));
  };

  const addItem = () => {
    const newItem = {
      title: "<p>New Item</p>",
      date: "<p></p>",
      description: "<p></p>",
      type: [],
      image: "",
    };

    setData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));

    setChangedData((prev) => ({
      ...prev,
      items: [...(prev.items || []), newItem],
    }));
    
    // Automatically open the newly added accordion item
    if (data && data.items) {
      setActiveIndex(data.items.length); 
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));
      
      Object.keys(files).forEach((key) => {
        formData.append("images", files[key]);
        formData.append("imageIndexes", key);
      });

      await api.post("/api/admin/cms/flashback", formData);
      toast.success("Flashback changes saved successfully!");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  if (loading) return <div className="fb-loading-state">Loading Flashback Data...</div>;
  if (!data) return null;

  return (
    <div className="fb-cms-container">
      <div className="fb-cms-header-bar">
        <h1>Flashback Content </h1>
      </div>

      {/* ITEMS GRID */}
      <div className="fb-cms-card">
        <div className="fb-card-heading">
          <h2>Flashback Timeline Items</h2>
          <div className="fb-info-wrapper">
            <i className="fb-info-icon">i</i>
            <span className="fb-tooltip-text">Manage individual memory cards, including their dates, descriptions, and categories.</span>
          </div>
        </div>

        {data.items.map((item, i) => (
          <div key={i} className={`fb-cms-subcard fb-accordion-wrapper ${activeIndex === i ? "active" : ""}`}>
            
            {/* ACCORDION HEADER (Clickable) */}
            <div 
              className="fb-accordion-header" 
              onClick={() => setActiveIndex(activeIndex === i ? -1 : i)}
            >
              <h4 className="fb-subcard-title">
                <i className="fa-solid fa-chevron-right fb-accordion-icon"></i>
                Timeline Item #{i + 1}
              </h4>
            </div>

            {/* ACCORDION CONTENT (Visible only when active) */}
            <div className={`fb-accordion-content ${activeIndex === i ? "open" : ""}`}>
              {/* IMAGE UPLOAD */}
              <div className="fb-input-group">
                <label className="fb-field-label">Cover Image</label>
                <div className="fb-media-upload-wrapper">
                  <img src={item.image} alt="Flashback Preview" className="fb-preview-img" />
                  <input
                    type="file"
                    className="fb-file-input"
                    onChange={(e) => handleImage(i, e.target.files[0])}
                  />
                </div>
              </div>

              {/* TITLE & DATE ROW */}
              <div className="fb-grid-row">
                <div className="fb-input-group">
                  <label className="fb-field-label">Item Title</label>
                  <ReactQuill
                    value={item.title}
                    onChange={(value) => handleItemChange(i, "title", value)}
                  />
                </div>

                <div className="fb-input-group">
                  <label className="fb-field-label">Event Date</label>
                  <DatePicker
                    selected={item.date && !isNaN(new Date(item.date)) ? new Date(item.date) : null}
                    onChange={(date) => {
                      if (!date) return;
                      handleItemChange(i, "date", date.toISOString());
                    }}
                    dateFormat="MMM dd yyyy"
                    placeholderText="Select date"
                    showYearDropdown
                    showMonthDropdown
                    dropdownMode="select"
                    yearDropdownItemNumber={100}
                    scrollableYearDropdown
                    className="fb-text-input" 
                  />
                </div>
              </div>

              {/* CATEGORY / TYPE */}
              <div className="fb-input-group">
                <label className="fb-field-label">Categories / Tags (Comma Separated)</label>
                <input
                  type="text"
                  className="fb-text-input"
                  placeholder="e.g. rural, india, history"
                  value={(item.type || []).join(", ")}
                  onChange={(e) =>
                    handleItemChange(
                      i,
                      "type",
                      e.target.value.split(",").map((t) => t.trim())
                    )
                  }
                />
              </div>

              {/* DESCRIPTION */}
              <div className="fb-input-group">
                <label className="fb-field-label">Detailed Description</label>
                <ReactQuill
                  value={item.description || ""}
                  onChange={(value) => handleItemChange(i, "description", value)}
                />
              </div>
            </div>
          </div>
        ))}

        <button className="fb-add-btn" onClick={addItem}>
          <span><i className="fa-solid fa-plus"></i></span> Add New Timeline Item
        </button>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="fb-cms-footer-bar">
        <button className="fb-save-btn fb-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
    </div>
  );
}