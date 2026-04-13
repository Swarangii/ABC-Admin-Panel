import { useState } from "react";
import "./AboutCms.css";
import { useEffect } from "react";
// import axios from "axios";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
export default function AboutCms(){
const [files, setFiles] = useState({});
const [changedData, setChangedData] = useState({});
useEffect(() => {
  fetchAboutData();
}, []);



const defaultData = {
  hero:{
    image:"https://images.unsplash.com/photo-1521334884684-d80222895322"
  },

  legacy:{
    image:"https://images.unsplash.com/photo-1503095396549-807759245b35",
    title:"Honouring Legacy, Shaping What's Next",
    desc1:"INT Aditya Birla Centre carries forward...",
    desc2:"Indian National Theatre emerged..."
  },
stats1: [   //   ADD THIS
    { label: "<p>Founding yearrrrr</p>", value: "<p>1944</p>" },
    { label: "<p>Artisdddts</p>", value: "<p>10000+</p>" },
    { label: "<p>Beneficiaries</p>", value: "<p>243</p>" },
    { label: "<p>Performances</p>", value: "<p>4500+</p>" }
  ],

  stats:[
    {label:"Founding year",value:"1944"},
    {label:"Artists",value:"10000+"},
    {label:"Beneficiaries",value:"243"},
    {label:"Performances",value:"4500+"}
  ],

  history:[
    {
      image:"https://images.unsplash.com/photo-1515169067868-5387ec356754",
      text:"By the 1950s..."
    },
    {
      image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
      text:"Across decades..."
    },
    {
      image:"https://images.unsplash.com/photo-1497032628192-86f99bcd76bc",
      text:"With the establishment..."
    }
  ],

  intabcpa:{
    image:"https://images.unsplash.com/photo-1515168833906-d2a3b82b302a",
    title:"The INTABCPA Era",
    desc1:"In 2016, a new chapter began...",
    desc2:"INT Aditya Birla Centre..."
  },

  future:{
    title:"Looking Ahead",
    desc:"Today, this rich legacy continues..."
  },

  vision:{
    image:"https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
    title:"Our Vision",
    text:"To be a global Centre..."
  },

  mission:{
    image:"https://cdn-icons-png.flaticon.com/512/3135/3135768.png",
    title:"Our Mission",
    text:"To foster diverse..."
  },

  values:[
    {
      title:"Integrity",
      image:"https://cdn-icons-png.flaticon.com/512/190/190411.png"
    },
    {
      title:"Commitment",
      image:"https://cdn-icons-png.flaticon.com/512/1828/1828884.png"
    },
    {
      title:"Passion",
      image:"https://cdn-icons-png.flaticon.com/512/1828/1828970.png"
    }
  ]
};

const getImageUrl = (path) => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  const base = import.meta.env.VITE_API_BASE_URL;

  // windows path fix
  let cleanPath = path

  // ❗ agar uploads nahi hai → add karo
  if (!cleanPath.startsWith("uploads")) {
    cleanPath = `uploads/images/${cleanPath}`;
  }

  return `${base}/${cleanPath}`;
};


const fixImageUrls = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(item => fixImageUrls(item));
  }

  if (obj && typeof obj === "object") {
    const newObj = {};

    for (let key in obj) {
      if (key === "image" && typeof obj[key] === "string") {
        newObj[key] = getImageUrl(obj[key]); // 👈 yahi magic
      } else {
        newObj[key] = fixImageUrls(obj[key]);
      }
    }

    return newObj;
  }

  return obj;
};

const deepMerge = (defaultObj, backendObj) => {
  if (!backendObj) return defaultObj;

  const result = { ...defaultObj };

  Object.keys(backendObj).forEach(key => {
    if (Array.isArray(backendObj[key])) {
      result[key] = backendObj[key]; //   arrays replace
    } else if (
      typeof backendObj[key] === "object" &&
      backendObj[key] !== null
    ) {
      result[key] = deepMerge(defaultObj[key] || {}, backendObj[key]);
    } else {
      result[key] = backendObj[key];
    }
  });

  return result;
};

const fetchAboutData = async () => {
  try {
    const res = await api.get("/api/admin/cms/about");

    const backendData = res.data?.data || res.data || {};

    let mergedData = deepMerge(defaultData, backendData);

    mergedData.history = backendData.history?.length
      ? backendData.history
      : defaultData.history;

    mergedData.stats = backendData.stats?.length
      ? backendData.stats
      : defaultData.stats;

    mergedData.values = backendData.values?.length
      ? backendData.values
      : defaultData.values;

    mergedData.stats1 = backendData.stats1?.length
      ? backendData.stats1
      : defaultData.stats1;

    mergedData = fixImageUrls(mergedData);

    setData(mergedData);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false); //   ADD THIS
  }
};

 const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
 
  const handleChange = (section, field, value) => {
  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value
    }
  }));

  //   track only changed
setChangedData(prev => {
  const updated = { ...prev };

  if (!updated[section]) updated[section] = {};

  updated[section][field] = value;

  return updated;
});
};

const handleStatsChange = (index, field, value) => {
  const updated = [...data.stats1];
  updated[index][field] = value;

  setData(prev => ({ ...prev, stats1: updated }));

  //   data fallback hata diya
  const updatedChanged = [...(changedData.stats1 || [])];

  if (!updatedChanged[index]) updatedChanged[index] = {};

  updatedChanged[index][field] = value;

  setChangedData(prev => ({
    ...prev,
    stats1: updatedChanged
  }));
};



const handleImageChange = (section, field, file) => {
  setFiles(prev => ({
    ...prev,
    [`${section}_${field}`]: file
  }));

  const imageUrl = URL.createObjectURL(file);

  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: imageUrl   //   preview fix
    }
  }));

  setChangedData(prev => {
    const updated = { ...prev };

    if (!updated[section]) updated[section] = {};

    updated[section][field] = `${section}_${field}`;

    return updated;
  });
};

  const handleArrayChange = (section, index, field, value) => {
  const updated = [...data[section]];
  updated[index][field] = value;

  setData(prev => ({ ...prev, [section]: updated }));

  // track change
const updatedChanged = [...(changedData[section] || [])];

if (!updatedChanged[index]) updatedChanged[index] = {};

updatedChanged[index][field] = value;

  setChangedData(prev => ({
    ...prev,
    [section]: updatedChanged
  }));
};

const handleArrayImage = (section, index, file) => {
  setFiles(prev => ({
    ...prev,
    [`${section}_${index}`]: file
  }));

  const imageUrl = URL.createObjectURL(file);

  const updated = [...data[section]];
  updated[index].image = imageUrl;

  setData(prev => ({ ...prev, [section]: updated }));

  const updatedChanged = [...(changedData[section] || [])];

  if (!updatedChanged[index]) updatedChanged[index] = {};

  //   FIX HERE
  updatedChanged[index].image = `${section}_${index}`;

  setChangedData(prev => ({
    ...prev,
    [section]: updatedChanged
  }));
};
const handleSave = async () => {
  try {
    const formData = new FormData();

    // ❗ only changed data
    formData.append("data", JSON.stringify(changedData));
    console.log(files);
    
  Object.keys(files).forEach((key) => {
  formData.append(key, files[key]);   // file      // 👈 mapping
});

    await api.post("/api/admin/cms/about", formData);

    toast.success("Updated only changed fields");

    // reset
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
  

      <h1>About CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>
        <img src={data?.hero?.image} className="preview-img" />
        <input type="file" onChange={(e)=>handleImageChange("hero","image",e.target.files[0])}/>
      </div>

      <div className="cms-card">
  <h2>Stats Section</h2>

  {data?.stats1?.map((stat, i) => (
    <div key={i} className="cms-subcard">

      {/* LABEL */}
      <ReactQuill
        value={stat.label}
        onChange={(value) => handleStatsChange(i, "label", value)}
      />

      {/* VALUE */}
      <ReactQuill
        value={stat.value}
        onChange={(value) => handleStatsChange(i, "value", value)}
      />

    </div>
  ))}
</div>

      {/* LEGACY */}
      <div className="cms-card">
        <h2>Legacy Section</h2>

        <img src={data?.legacy?.image} className="preview-img" />
        <input type="file" onChange={(e)=>handleImageChange("legacy","image",e.target.files[0])}/>

       <ReactQuill
  value={data?.legacy?.title}
  onChange={(value)=>handleChange("legacy","title",value)}
/>

<ReactQuill
  value={data?.legacy?.desc1}
  onChange={(value)=>handleChange("legacy","desc1",value)}
/>

<ReactQuill
  value={data?.legacy?.desc2}
  onChange={(value)=>handleChange("legacy","desc2",value)}
/>
      </div>




      {/* HISTORY */}
     <div className="cms-card">
        <h2>History Section</h2>

        {data?.history?.map((h,i)=>(
          <div key={i} className="cms-subcard">

            <img src={h.image} className="preview-img" />

            <input type="file"
              onChange={(e)=>handleArrayImage("history",i,e.target.files[0])}
            />

            <ReactQuill
  value={h.text}
  onChange={(value)=>handleArrayChange("history", i, "text", value)}
/>

          </div>
        ))}
      </div>
      {/* INTABCPA ERA */}
<div className="cms-card">
  <h2>INTABCPA Era Section</h2>

  <img src={data?.intabcpa?.image} className="preview-img" />

  <input
    type="file"
    onChange={(e)=>handleImageChange("intabcpa","image",e.target.files[0])}
  />
<ReactQuill
  value={data?.intabcpa?.title}
  onChange={(value)=>handleChange("intabcpa","title",value)}
/>

<ReactQuill
  value={data?.intabcpa?.desc1}
  onChange={(value)=>handleChange("intabcpa","desc1",value)}
/>

<ReactQuill
  value={data?.intabcpa?.desc2}
  onChange={(value)=>handleChange("intabcpa","desc2",value)}
/>
</div>

      {/* FUTURE */}
      <div className="cms-card">
        <h2>Future Section</h2>

        <ReactQuill
  value={data?.future?.title}
  onChange={(value)=>handleChange("future","title",value)}
/>

<ReactQuill
  value={data?.future?.desc}
  onChange={(value)=>handleChange("future","desc",value)}
/>
      </div>

      

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}