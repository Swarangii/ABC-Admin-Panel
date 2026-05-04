import { useState } from "react";
import "./GalleryAdd.css";
import api from "../../services/api";
import { toast } from "react-toastify";

const CATEGORY_OPTIONS = ["Dance", "Theatre", "Music", "Studio Room", "Other"];

export default function GalleryAdd() {
  const [gallery, setGallery] = useState({
    title: "",
    type: "image",
    category: "",
    customCategory: "",
    year: new Date().getFullYear().toString(),
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setGallery(prev => ({ ...prev, [field]: value }));
  };

  const finalCategory =
    gallery.category === "Other"
      ? gallery.customCategory
      : gallery.category;

  const validate = () => {
    if (!gallery.title.trim()) return "Title required";
    if (!finalCategory.trim()) return "Category required";
    if (!gallery.year.trim()) return "Year required";
    return "";
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title: gallery.title,
        type: gallery.type,
        category: finalCategory,
        year: gallery.year,
      };

      await api.post("/api/admin/cms/gallery", payload);

      toast.success("Gallery Created Successfully ✅");

      setGallery({
        title: "",
        type: "image",
        category: "",
        customCategory: "",
        year: new Date().getFullYear().toString(),
      });

    } catch (err) {
      console.error(err);
      toast.error("Failed to create gallery ❌");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="add-gallery-container">
      <div className="add-gallery-form">

        {/* HEADER */}
        <div className="add-gallery-header">
          <h1>Create Gallery</h1>
          <p>Only basic structure — images/videos later add karenge.</p>
        </div>

        {/* FORM */}
        <div className="add-gallery-section">

          {/* TITLE */}
          <div className="add-gallery-input-group">
            <label>Gallery Title</label>
            <input
              className="add-gallery-input"
              value={gallery.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />
          </div>

          {/* CATEGORY */}
          <div className="add-gallery-input-group">
            <label>Category</label>
            <select
              className="add-gallery-select"
              value={gallery.category}
              onChange={(e) => handleChange("category", e.target.value)}
            >
              <option value="">Select Category</option>
              {CATEGORY_OPTIONS.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* OTHER CATEGORY INPUT */}
          {gallery.category === "Other" && (
            <div className="add-gallery-input-group">
              <label>New Category</label>
              <input
                className="add-gallery-input"
                placeholder="Enter category"
                value={gallery.customCategory}
                onChange={(e) => handleChange("customCategory", e.target.value)}
              />
            </div>
          )}

          {/* TYPE */}
          <div className="add-gallery-input-group">
            <label>Gallery Type</label>
            <select
              className="add-gallery-select"
              value={gallery.type}
              onChange={(e) => handleChange("type", e.target.value)}
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
          </div>

          {/* YEAR */}
          <div className="add-gallery-input-group">
            <label>Year</label>
            <input
              className="add-gallery-input"
              value={gallery.year}
              onChange={(e) => handleChange("year", e.target.value)}
            />
          </div>

        </div>

        {/* SUBMIT */}
        <div className="add-gallery-submit-zone">
          <button
            className="add-gallery-primary-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Creating..." : "Create Gallery"}
          </button>
        </div>

      </div>
    </div>
  );
}