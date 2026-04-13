import { useState } from "react";
import "./SpacesCms.css";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
  import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";

export default function SpacesCms(){

const defaultData = {
  hero:{
    image:"https://images.unsplash.com/photo-1506157786151-b8491531f063",
    title:"Aditya Birla Theatre"
  },

  intro:{
    image:"https://images.unsplash.com/photo-1503095396549-807759245b35",
    title:"The Aditya Birla Theatre",
    desc:"The Aditya Birla Theatre at the NCPA..."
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
    const res = await api.get("/api/admin/cms/spaces");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);
    // FIX: Agar backend se array aa raha hai toh use string bana do
    if (Array.isArray(backendData.highlights)) {
      merged.highlights = backendData.highlights.join("<br>");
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
const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});
 const [data,setData]=useState(null);
const [loading,setLoading]=useState(true);

  // ===== HANDLERS =====

// Generic Text Change
const handleChange = (section, field, value) => {
  setData(prev => ({
    ...prev,
    [section]: { ...prev[section], [field]: value }
  }));

  setChangedData(prev => ({
    ...prev,
    [section]: { ...(prev[section] || {}), [field]: value }
  }));
};

// Single Image Change (Hero, Intro, HighlightImage)
const handleImage = (section, field, file) => {
  const key = field ? `${section}_${field}` : section;
  setFiles(prev => ({ ...prev, [key]: file }));

  let oldUrl = null;
  if (field) {
    if (data[section] && data[section][field] && typeof data[section][field] === 'string' && data[section][field].startsWith("blob:")) {
      oldUrl = data[section][field];
    }
  } else {
    if (data[section] && typeof data[section] === 'string' && data[section].startsWith("blob:")) {
      oldUrl = data[section];
    }
  }
  if (oldUrl) URL.revokeObjectURL(oldUrl);

  const url = URL.createObjectURL(file);

  if (field) {
    // Nested object like hero: { image: ... }
    setData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: url }
    }));
    setChangedData(prev => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: key }
    }));
  } else {
    // Top level field like highlightImage: "..."
    setData(prev => ({ ...prev, [section]: url }));
    setChangedData(prev => ({ ...prev, [section]: key }));
  }
};

// Array Text Change (Structure, Gallery)
const handleArrayChange = (section, index, field, value) => {
  setData(prev => {
    const updated = [...prev[section]];
    updated[index] = { ...updated[index], [field]: value };
    return { ...prev, [section]: updated };
  });

  setChangedData(prev => {
    const existing = prev[section] ? [...prev[section]] : [];
    if (!existing[index]) existing[index] = {};
    existing[index][field] = value;
    return { ...prev, [section]: existing };
  });
};

// Array Image Change (Structure, Gallery)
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
    const existing = prev[section] ? [...prev[section]] : [];
    if (!existing[index]) existing[index] = {};
    existing[index].image = key;
    return { ...prev, [section]: existing };
  });
};
const handleHighlightsChange = (value) => {
  // 1. UI ke liye string state update (ReactQuill needs string)
  setData(prev => ({
    ...prev,
    highlights: value
  }));

  // 2. Backend ke liye Array banana
  // Pehle <p>, <li>, <br> wagera ko newline (\n) mein badlo
  let cleanText = value
    .replace(/<\/p>|<\/li>|<div>/g, "\n") 
    .replace(/<[^>]*>/g, "") // Baaki saare HTML tags hata do
    .trim();

  // Newline se split karke array banao aur khali items filter karo
  const highlightsArray = cleanText
    .split("\n")
    .map(item => item.trim())
    .filter(item => item !== "");

  // 3. Backend (changedData) mein Array bhejo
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

    await api.post("/api/admin/cms/spaces", formData);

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

      <h1>Spaces CMS</h1>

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
     {/* HIGHLIGHTS SECTION */}
<div className="cms-card">
  <h2>Highlights</h2>
  <p style={{fontSize: '12px', color: '#666'}}>Write points line by line or use bullets</p>
  
  <ReactQuill
    theme="snow"
    value={data.highlights || ""} // String backup
    onChange={handleHighlightsChange}
    placeholder="Enter all highlights here..."
  />

  <div style={{marginTop: "20px"}}>
    <h3>Highlights Image</h3>
    <img src={data.highlightImage} className="preview-img" alt="highlights"/>
    <input 
      type="file" 
      onChange={(e) => handleImage("highlightImage", null, e.target.files[0])} 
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