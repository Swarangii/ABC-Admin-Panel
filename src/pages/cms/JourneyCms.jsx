import { useState } from "react";
import "./JourneyCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";


export default function JourneyCms(){




useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/journey");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    merged.timeline = backendData.timeline?.length
      ? backendData.timeline
      : defaultData.timeline;

    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  }
  finally {
  setLoading(false);
}
};

  const defaultData = {
  hero:{
      image:"https://images.unsplash.com/photo-1507924538820-ede94a04019d"
    },

    title:{
      main:"Preserving a Living Tradition",
      sub:"Each era in Indian National Theatre has carried a defining moment."
    },

    timeline:[
      {
        year:"1944",
        image:"https://images.unsplash.com/photo-1529156069898-49953e39b3ac",
        text:"Laid the foundation of Indian National Theatre."
      },
      {
        year:"1947",
        image:"https://images.unsplash.com/photo-1519452575417-564c1401ecc0",
        text:"Discovery of India staged..."
      },
      {
        year:"1951",
        image:"https://images.unsplash.com/photo-1465847899084-d164df4dedc6",
        text:"Jesal Toral production..."
      },
      {
        year:"1978",
        image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        text:"Research Centre established..."
      }
    ]
  
};

const [data,setData]=useState(null);
const [loading,setLoading]=useState(true);
const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});
  const handleChange = (section, field, value) => {
  // 1. Update UI state
  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value
    }
  }));

  // 2. Track ONLY changed field accurately
  setChangedData(prev => ({
    ...prev,
    [section]: {
      ...(prev[section] || {}), // Purana changed data retain karo
      [field]: value            // Naya change add karo
    }
  }));
};

const handleArrayChange = (index, field, value) => {
  // 1. Update UI state
  const updated = [...data.timeline];
  updated[index] = { ...updated[index], [field]: value };
  setData(prev => ({ ...prev, timeline: updated }));

  // 2. Track ONLY changed field (Bina default data uthaye)
  setChangedData(prev => {
    const existingChanges = prev.timeline ? [...prev.timeline] : [];
    
    if (!existingChanges[index]) {
      existingChanges[index] = {};
    }
    
    existingChanges[index][field] = value;

    return {
      ...prev,
      timeline: existingChanges
    };
  });
};

const handleImage = (section, index, file) => {
  if (section === "hero") {
    // HERO IMAGE FIX
    setFiles(prev => ({
      ...prev,
      hero: file
    }));

    const url = URL.createObjectURL(file);

    // UI state mein blob URL dikhane ke liye
    setData(prev => ({
      ...prev,
      hero: { ...prev.hero, image: url }
    }));

    // changedData mein string key jayegi backend ke liye (blob URL nahi)
    setChangedData(prev => ({
      ...prev,
      hero: { ...(prev.hero || {}), image: "hero" }
    }));

  } else {
    // TIMELINE IMAGE FIX
    setFiles(prev => ({
      ...prev,
      [`timeline_${index}`]: file
    }));

    const url = URL.createObjectURL(file);

    // UI state update
    const updated = [...data.timeline];
    updated[index] = { ...updated[index], image: url };
    setData(prev => ({ ...prev, timeline: updated }));

    // Changed Data update (Only specific index)
    setChangedData(prev => {
      const existingChanges = prev.timeline ? [...prev.timeline] : [];
      
      if (!existingChanges[index]) {
        existingChanges[index] = {};
      }
      
      // Backend ke map karne ke liye string
      existingChanges[index].image = `timeline_${index}`;

      return {
        ...prev,
        timeline: existingChanges
      };
    });
  }
};

const handleSave = async () => {
  try {
    const formData = new FormData();

    formData.append("data", JSON.stringify(changedData));

    Object.keys(files).forEach((key)=>{
      formData.append(key, files[key]);
    });
console.log(files)
    await api.post("/api/admin/cms/journey", formData);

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

      <h1>Journey CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>

        <img src={data.hero.image} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("hero",null,e.target.files[0])}
        />
      </div>

      {/* TITLE */}
      <div className="cms-card">
        <h2>Heading Section</h2>

        <ReactQuill
  value={data.title.main}
  onChange={(value)=>handleChange("title","main",value)}
/>

<ReactQuill
  value={data.title.sub}
  onChange={(value)=>handleChange("title","sub",value)}
/>
      </div>

      {/* TIMELINE */}
      <div className="cms-card">
        <h2>Timeline Section</h2>

        {data.timeline.map((item,i)=>(
          <div key={i} className="cms-subcard">

            <h3>Block {i+1}</h3>

            <img src={item.image} className="preview-img"/>

            <input
              type="file"
              onChange={(e)=>handleImage("timeline",i,e.target.files[0])}
            />

           {/* YEAR (normal input hi rakho) */}
<input
  value={item.year}
  onChange={(e)=>handleArrayChange(i,"year",e.target.value)}
  placeholder="Year"
/>

{/* TEXT (ReactQuill) */}
<ReactQuill
  value={item.text}
  onChange={(value)=>handleArrayChange(i,"text",value)}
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