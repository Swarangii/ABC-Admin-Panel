import { useState } from "react";
import "./MiniTheatreCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
export default function MiniTheatreCms(){
  const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});


const defaultData = {
  hero:{
    image:"https://images.unsplash.com/photo-1506157786151-b8491531f063",
    title:"Mini Theatre"
  },

  intro:{
    image:"https://images.unsplash.com/photo-1503095396549-807759245b35",
    title:"The Aditya Birla Mini Theatre",
    desc:"The Mini Theatre at INT ABCPA..."
  },

  highlights:"",

  highlightImage:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",

  structure:[],
  gallery:[]
};
useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/miniTheatre");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);
if (Array.isArray(backendData.highlights)) {
      merged.highlights = backendData.highlights.join("\n");
    } else {
      merged.highlights = backendData.highlights || "";
    }
   merged.structure = backendData.structure?.length
  ? backendData.structure
  : defaultData.structure;

    merged.gallery = backendData.gallery?.length
  ? backendData.gallery
  : defaultData.gallery;

    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  }
  finally {
  setLoading(false);
}
};

 const [data,setData]=useState(null);
const [loading,setLoading]=useState(true);

  // ===== HANDLERS =====

// Generic Text Change (Hero, Intro)
// 1. Generic Text (Hero, Intro) - Section logic fix
const handleChange = (section, field, value) => {
  setData(prev => ({
    ...prev,
    [section]: { ...prev[section], [field]: value }
  }));

  setChangedData(prev => ({
    ...prev,
    [section]: { 
      ...(prev[section] || {}), 
      [field]: value 
    }
  }));
};

// 2. Single Image (Hero, Intro, highlightImage)
const handleImage = (section, field, file) => {
  const key = field ? `${section}_${field}` : section;
  setFiles(prev => ({ ...prev, [key]: file }));
  const url = URL.createObjectURL(file);

  if (field) {
    setData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: url }
    }));
    setChangedData(prev => ({
      ...prev,
      [section]: { 
        ...(prev[section] || {}), 
        [field]: key 
      }
    }));
  } else {
    setData(prev => ({ ...prev, [section]: url }));
    setChangedData(prev => ({ ...prev, [section]: key }));
  }
};

// 3. Array Text (Structure, Gallery) - Precise Index Tracking
const handleArrayChange = (section, index, field, value) => {
  setData(prev => {
    const updated = [...prev[section]];
    updated[index] = { ...updated[index], [field]: value };
    return { ...prev, [section]: updated };
  });

  setChangedData(prev => {
    const sectionData = prev[section] ? [...prev[section]] : [];
    if (!sectionData[index]) sectionData[index] = {};
    sectionData[index][field] = value;
    return { ...prev, [section]: sectionData };
  });
};

// 4. Array Image (Structure, Gallery)
const handleArrayImage = (section, index, file) => {
  const key = `${section}_${index}`;
  setFiles(prev => ({ ...prev, [key]: file }));
  const url = URL.createObjectURL(file);

  setData(prev => {
    const updated = [...prev[section]];
    updated[index] = { ...updated[index], image: url };
    return { ...prev, [section]: updated };
  });

  setChangedData(prev => {
    const sectionData = prev[section] ? [...prev[section]] : [];
    if (!sectionData[index]) sectionData[index] = {};
    sectionData[index].image = key;
    return { ...prev, [section]: sectionData };
  });
};


const handleHighlightsChange = (value) => {
  // UI update
  setData(prev => ({ ...prev, highlights: value }));

  // Logic: HTML to Clean Array
  let cleanText = value
    .replace(/<\/p>|<\/li>|<div>/g, "\n") 
    .replace(/<[^>]*>/g, "") 
    .trim();

  const highlightsArray = cleanText
    .split("\n")
    .map(item => item.trim())
    .filter(item => item !== "");

  // changedData sync
  setChangedData(prev => ({
    ...prev,
    highlights: highlightsArray
  }));
};

  const handleSave = async () => {
  try {
    const formData = new FormData();

    formData.append("data", JSON.stringify(changedData));

    Object.keys(files).forEach((key)=>{
      formData.append(key, files[key]);
    });
    console.log(files)

    await api.post("/api/admin/cms/miniTheatre", formData);

    toast.success("Updated  ");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};

if (loading) return <p>Loading...</p>;
if (!data) return null;

  return (
    <div className="cms-container">

      <h1>Mini Theatre CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>

        <img src={data.hero.image} className="preview-img"/>

        <input type="file"
          onChange={(e)=>handleImage("hero","image",e.target.files[0])}
        />

        <ReactQuill
          value={data.hero.title}
          onChange={(value)=>handleChange("hero","title",value)}
        />
      </div>

      {/* INTRO */}
      <div className="cms-card">
        <h2>Intro Section</h2>

        <img src={data.intro.image} className="preview-img"/>

        <input type="file"
          onChange={(e)=>handleImage("intro","image",e.target.files[0])}
        />

        <ReactQuill
          value={data.intro.title}
          onChange={(value)=>handleChange("intro","title",value)}
        />

        <ReactQuill
          value={data.intro.desc}
          onChange={(value)=>handleChange("intro","desc",value)}
        />
      </div>

      {/* HIGHLIGHTS */}
      {/* HIGHLIGHTS */}
<div className="cms-card">
  <h2>Highlights</h2>
  <p style={{fontSize: '12px', color: '#888'}}>Enter each point in a new line</p>
  
  <ReactQuill
    theme="snow"
    value={typeof data.highlights === 'string' ? data.highlights : ""}
    onChange={handleHighlightsChange}
  />

  <div className="mt-4">
    <h3>Highlight Image</h3>
    <img src={data.highlightImage} className="preview-img" alt="highlight"/>
    <input type="file"
      onChange={(e)=>handleImage("highlightImage",null,e.target.files[0])}
    />
  </div>
</div>

      {/* STRUCTURE */}
      <div className="cms-card">
        <h2>Structural Setup</h2>

        {data.structure.map((s,i)=>(
          <div key={i} className="cms-subcard">

            <img src={s.image} className="preview-img"/>

            <input type="file"
              onChange={(e)=>handleArrayImage("structure",i,e.target.files[0])}
            />

            <ReactQuill
              value={s.title}
              onChange={(value)=>handleArrayChange("structure",i,"title",value)}
            />

          </div>
        ))}
      </div>

      {/* GALLERY */}
      <div className="cms-card">
        <h2>Gallery</h2>

        {data.gallery.map((g,i)=>(
          <div key={i} className="cms-subcard">

            <img src={g.image} className="preview-img"/>

            <input type="file"
              onChange={(e)=>handleArrayImage("gallery",i,e.target.files[0])}
            />

            <ReactQuill
              value={g.title}
              onChange={(value)=>handleArrayChange("gallery",i,"title",value)}
            />

          </div>
        ))}
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}