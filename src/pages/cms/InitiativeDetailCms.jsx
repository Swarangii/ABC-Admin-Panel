import { useState } from "react";
import "./InitiativeDetailCms.css";

import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";
export default function InitiativeDetailCms(){



useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/initiativesDetails");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  }
};

  const defaultData = {
  top:{
    image:"/assets/initiative-top.png",
    title:"Inter-Collegiate Drama Competition (ICDC)",
    subtitle:"Five Decades of Talent...",
    desc:"For five remarkable years..."
  },

  content:"ICDC has been the first home...",

  glimpse:{
    title:"Glimpse of ICDC",
    image:"/assets/initiative-glimpse.png"
  }
};

const [data,setData]=useState(defaultData);
const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});

  // ===== HANDLERS =====

  const handleChange=(section,field,value)=>{
  setData(prev=>({
    ...prev,
    [section]:{
      ...prev[section],
      [field]:value
    }
  }));

  setChangedData(prev=>({
    ...prev,
    [section]:{
      ...prev[section],
      [field]:value
    }
  }));
};

  const handleImage=(section,field,file)=>{
  setFiles(prev=>({
    ...prev,
    [`${section}_${field}`]: file
  }));

  if (data[section] && data[section][field] && typeof data[section][field] === 'string' && data[section][field].startsWith("blob:")) {
    URL.revokeObjectURL(data[section][field]);
  }

  const url=URL.createObjectURL(file);

  setData(prev=>({
    ...prev,
    [section]:{
      ...prev[section],
      [field]:url
    }
  }));

  setChangedData(prev=>({
    ...prev,
    [section]:{
      ...prev[section],
      [field]:`${section}_${field}`
    }
  }));
};

  const handleSimple=(field,value)=>{
  setData(prev=>({...prev,[field]:value}));

  setChangedData(prev=>({
    ...prev,
    [field]: value
  }));
};

 const handleSave = async () => {
  try {
    const formData = new FormData();

    formData.append("data", JSON.stringify(changedData));
console.log(files)
    Object.keys(files).forEach((key)=>{
      formData.append(key, files[key]);
    });

    await api.post("/api/admin/cms/initiativesDetails", formData);

    toast.success("Updated");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="cms-container">

      <h1>Initiative Detail CMS</h1>

      {/* TOP SECTION */}
      <div className="cms-card">
        <h2>Top Section</h2>

        <img src={data.top.image} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("top","image",e.target.files[0])}
        />

        <input
          value={data.top.title}
          onChange={(e)=>handleChange("top","title",e.target.value)}
          placeholder="Title"
        />

        <input
          value={data.top.subtitle}
          onChange={(e)=>handleChange("top","subtitle",e.target.value)}
          placeholder="Subtitle"
        />

        <textarea
          value={data.top.desc}
          onChange={(e)=>handleChange("top","desc",e.target.value)}
          placeholder="Short Description"
        />
      </div>

      {/* LONG CONTENT */}
      <div className="cms-card">
        <h2>Full Content</h2>

        <textarea
          rows={6}
          value={data.content}
          onChange={(e)=>handleSimple("content",e.target.value)}
        />
      </div>

      {/* GLIMPSE */}
      <div className="cms-card">
        <h2>Glimpse Section</h2>

        <input
          value={data.glimpse.title}
          onChange={(e)=>handleChange("glimpse","title",e.target.value)}
        />

        <img src={data.glimpse.image} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("glimpse","image",e.target.files[0])}
        />
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}