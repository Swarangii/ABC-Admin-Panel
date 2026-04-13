import { useState } from "react";
import "./NewsCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import "react-quill/dist/quill.snow.css";
import ReactQuill from "react-quill";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";
export default function NewsCms(){

  

useEffect(()=>{
  fetchData();
},[]);


const defaultData = {
  title: "",
  year: "",
  news: []
};

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/news");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    // merged.news = backendData.news?.length
    //   ? backendData.news
    //   : data.news;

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

 const handleChange=(field,value)=>{
  setData(prev=>({...prev,[field]:value}));

  setChangedData(prev=>({
    ...prev,
    [field]: value
  }));
};

  const handleNewsChange=(i,field,value)=>{
  const updated=[...data.news];
  updated[i][field]=value;

  setData(prev=>({...prev,news:updated}));

  const updatedChanged=[...(changedData.news || [])];

  if(!updatedChanged[i]) updatedChanged[i]={};

  updatedChanged[i][field]=value;

  setChangedData(prev=>({
    ...prev,
    news: updatedChanged
  }));
};

  const handleImage=(i,file)=>{
  setFiles(prev=>({
    ...prev,
    [`news_${i}`]: file
  }));

  if (data.news[i].image && typeof data.news[i].image === 'string' && data.news[i].image.startsWith("blob:")) {
    URL.revokeObjectURL(data.news[i].image);
  }

  const url=URL.createObjectURL(file);

  const updated=[...data.news];
  updated[i].image=url;

  setData(prev=>({...prev,news:updated}));

  const updatedChanged=[...(changedData.news || [])];

  if(!updatedChanged[i]) updatedChanged[i]={};

  // 👇 KEY SEND (NOT blob)
  updatedChanged[i].image = `news_${i}`;

  setChangedData(prev=>({
    ...prev,
    news: updatedChanged
  }));
};

  const toggleFeatured=(i)=>{
  const updated=[...data.news];
  updated[i].featured=!updated[i].featured;

  setData(prev=>({...prev,news:updated}));

  const updatedChanged=[...(changedData.news || [])];

  if(!updatedChanged[i]) updatedChanged[i]={};

  updatedChanged[i].featured = updated[i].featured;

  setChangedData(prev=>({
    ...prev,
    news: updatedChanged
  }));
};

 const addNews=()=>{
  const newItem={
    title:"New News",
    date:"",
    image:"",
    featured:false
  };

  setData(prev=>({
    ...prev,
    news:[...prev.news,newItem]
  }));

  setChangedData(prev=>({
    ...prev,
    news:[...(prev.news || []), newItem]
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

    await api.post("/api/admin/cms/news", formData);

    toast.success("Updated  ");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};
if(loading) return <div>Loading...</div>;
if(!data) return null;

  return (
    <div className="cms-container">

      <h1>News CMS</h1>

      {/* HEADER */}
      <div className="cms-card">
        <h2>Header</h2>

        <ReactQuill
          value={data.title}
          onChange={(value)=>handleChange("title",value)}
        />

        <ReactQuill
          value={data.year}
          onChange={(value)=>handleChange("year",value)}
        />
      </div>

      {/* NEWS ITEMS */}
      <div className="cms-card">
        <h2>News Items</h2>

        {data.news.map((n,i)=>(
          <div key={i} className="cms-subcard">

            <h3>News {i+1}</h3>

            <img src={n.image} className="preview-img"/>

            <input
              type="file"
              onChange={(e)=>handleImage(i,e.target.files[0])}
            />

            <ReactQuill
              value={n.title}
              onChange={(value)=>handleNewsChange(i,"title",value)}
              placeholder="Title"
            />

            <ReactQuill
              value={n.date}
              onChange={(value)=>handleNewsChange(i,"date",value)}
              placeholder="Date"
            />

            <label>
              <input
                type="checkbox"
                checked={n.featured}
                onChange={()=>toggleFeatured(i)}
              />
              Featured (Latest News Tag)
            </label>

          </div>
        ))}

        <button className="add-btn" onClick={addNews}>
          + Add News
        </button>
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}