import { useState, useEffect } from "react";
import "./RecordingCms.css";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";

export default function RecordingCms() {

const defaultData = {
  hero:{
    image:"https://images.unsplash.com/photo-1511379938547-c1f69419868d",
    title:"Audio Recording Studios",
  },
  intro:{
    image:"https://images.unsplash.com/photo-1511379938547-c1f69419868d",
    title:"The Aditya Birla Audio Recording Studios",
    desc:"The Recording Studios at INT ABCPA...",
  },
  highlights:"",
  highlightImage:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  structure:[],
  gallery:[]
};


  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});
 const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/recording");
      const backendData = res.data?.data || res.data || {};

      let merged = deepMerge(defaultData, backendData);

      // FIX: Backend Array ko UI String mein convert karein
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
    }
    finally {
  setLoading(false);
}
  };

  // ===== HANDLERS =====

  // 1. Generic Text Change (Hero, Intro)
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

  // 2. Single Image Change (Hero, Intro, highlightImage)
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

  // 3. Array Text Change (Structure, Gallery) - Sparse Array Fix
  const handleArrayChange = (section, index, field, value) => {
    setData((prev) => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [section]: updated };
    });

    setChangedData((prev) => {
      const sectionData = prev[section] ? [...prev[section]] : [];
      // Fill gaps with empty objects to prevent nulls
      for (let i = 0; i <= index; i++) {
        if (!sectionData[i]) sectionData[i] = {};
      }
      sectionData[index][field] = value;
      return { ...prev, [section]: sectionData };
    });
  };

  // 4. Array Image Change (Structure, Gallery)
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

  // 5. Highlights Logic: UI String -> Backend Array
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
      toast.success("Updated Successfully  ");
      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error("Save Error:", err);
      toast.error("Error updating data.");
    }
  };
  if (loading) return <p>Loading...</p>;
if (!data) return null;

  return (
    <div className="cms-container">
      <h1>Recording Studio CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>
        <img src={data.hero.image} className="preview-img" alt="hero" />
        <input type="file" onChange={(e) => handleImage("hero", "image", e.target.files[0])} />
        <ReactQuill value={data.hero.title} onChange={(val) => handleChange("hero", "title", val)} />
      </div>

      {/* INTRO */}
      <div className="cms-card">
        <h2>Intro Section</h2>
        <img src={data.intro.image} className="preview-img" alt="intro" />
        <input type="file" onChange={(e) => handleImage("intro", "image", e.target.files[0])} />
        <ReactQuill value={data.intro.title} onChange={(val) => handleChange("intro", "title", val)} />
        <ReactQuill value={data.intro.desc} onChange={(val) => handleChange("intro", "desc", val)} />
      </div>

      {/* HIGHLIGHTS */}
      <div className="cms-card">
        <h2>Highlights</h2>
        <p style={{ fontSize: "12px", color: "#888" }}>Enter each point in a new line</p>
        <ReactQuill
          theme="snow"
          value={typeof data.highlights === "string" ? data.highlights : ""}
          onChange={handleHighlightsChange}
        />
        <div className="mt-4">
          <h3>Highlight Image</h3>
          <img src={data.highlightImage} className="preview-img" alt="highlight" />
          <input type="file" onChange={(e) => handleImage("highlightImage", null, e.target.files[0])} />
        </div>
      </div>

      {/* STRUCTURE */}
      <div className="cms-card">
        <h2>Structural Setup</h2>
        {data.structure.map((s, i) => (
          <div key={i} className="cms-subcard">
            <img src={s.image} className="preview-img" alt="structure" />
            <input type="file" onChange={(e) => handleArrayImage("structure", i, e.target.files[0])} />
            <ReactQuill value={s.title || ""} onChange={(val) => handleArrayChange("structure", i, "title", val)} />
          </div>
        ))}
      </div>

      {/* GALLERY */}
      <div className="cms-card">
        <h2>Gallery</h2>
        {data.gallery.map((g, i) => (
          <div key={i} className="cms-subcard">
            <img src={g.image} className="preview-img" alt="gallery" />
            <input type="file" onChange={(e) => handleArrayImage("gallery", i, e.target.files[0])} />
            <ReactQuill value={g.title || ""} onChange={(val) => handleArrayChange("gallery", i, "title", val)} />
          </div>
        ))}
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
}