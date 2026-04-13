import { useState } from "react";
import "./BlogDetailCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";



export default function BlogDetailCms(){
  useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/blogDetails");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    merged.content = backendData.content?.length
      ? backendData.content
      : defaultData.content;

    merged.similarPosts = backendData.similarPosts?.length
      ? backendData.similarPosts
      : defaultData.similarPosts;

    merged = fixImageUrls(merged);

    setData(merged);

    let sendable = deepMerge(defaultData, backendData);
    sendable.content = backendData.content?.length
      ? backendData.content
      : defaultData.content;
    sendable.similarPosts = backendData.similarPosts?.length
      ? backendData.similarPosts
      : defaultData.similarPosts;
    setChangedData(sendable);

  } catch (err) {
    console.error(err);
  }
};

  const defaultData = {
  heroImage:"/assets/blog-detail-hero.png",

  meta:{
    date:"Jan 12, 2025",
    categories:["National","Music"]
  },

  title:"Alternative Vinyas : An Essential Book...",
  desc:"The proliferation of Gharanas gave rise...",

  content:[
    "1. The Music of India today...",
    "2. The classification of Gharanas..."
  ],

  mainImage:"/assets/blog-detail-main.png",

  similarPosts:[
    {
      title:"Color Institute...",
      image:"/assets/blog-1.png",
      date:"Jun 08, 2025"
    }
  ]
};

const [data,setData]=useState(defaultData);
const [changedData,setChangedData]=useState(defaultData);
const [files,setFiles]=useState({});

  // ===== HANDLERS =====

 const handleChange=(field,value)=>{
  setData(prev=>({...prev,[field]:value}));

  setChangedData(prev=>({
    ...prev,
    [field]: value
  }));
};

  const handleMeta=(field,value)=>{
  setData(prev=>({
    ...prev,
    meta:{
      ...prev.meta,
      [field]:value
    }
  }));

  setChangedData(prev=>({
    ...prev,
    meta:{
      ...prev.meta,
      [field]:value
    }
  }));
};

  const handleImage=(field,file)=>{
  setFiles(prev=>({
    ...prev,
    [field]: file
  }));

  if (data[field] && typeof data[field] === 'string' && data[field].startsWith("blob:")) {
    URL.revokeObjectURL(data[field]);
  }

  const url = URL.createObjectURL(file);

  setData(prev=>({...prev,[field]:url}));

  setChangedData(prev=>({
    ...prev,
    [field]: field
  }));
};

 const handleContent=(i,value)=>{
  const updated=[...data.content];
  updated[i]=value;

  setData(prev=>({...prev,content:updated}));

  const updatedChanged=[...(changedData.content || data.content)];
  updatedChanged[i]=value;

  setChangedData(prev=>({
    ...prev,
    content: updatedChanged
  }));
};

  const handleSimilar=(i,field,value)=>{
  const updated=[...data.similarPosts];
  updated[i][field]=value;

  setData(prev=>({...prev,similarPosts:updated}));

  const updatedChanged=[...(changedData.similarPosts || data.similarPosts)];
  updatedChanged[i][field]=value;

  setChangedData(prev=>({
    ...prev,
    similarPosts: updatedChanged
  }));
};

  const handleSimilarImage=(i,file)=>{
  setFiles(prev=>({
    ...prev,
    [`similarPosts_${i}`]: file
  }));

  const url = URL.createObjectURL(file);

  const updated=[...data.similarPosts];
  updated[i].image=url;

  setData(prev=>({...prev,similarPosts:updated}));

  const updatedChanged=[...(changedData.similarPosts || data.similarPosts)];
  updatedChanged[i].image=url;

  setChangedData(prev=>({
    ...prev,
    similarPosts: updatedChanged
  }));
};

  const addParagraph=()=>{
    setData(prev=>({
      ...prev,
      content:[...prev.content,"New paragraph"]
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

    await api.post("/api/admin/cms/blogDetails", formData);

    alert("Updated  ");

    setFiles({});

  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="cms-container">

      <h1>Blog Detail CMS</h1>

      {/* HERO IMAGE */}
      <div className="cms-card">
        <h2>Hero Image</h2>

        <img src={data.heroImage} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("heroImage",e.target.files[0])}
        />
      </div>

      {/* META */}
      <div className="cms-card">
        <h2>Meta Info</h2>

        <input
          value={data.meta.date}
          onChange={(e)=>handleMeta("date",e.target.value)}
          placeholder="Date"
        />

        <input
          value={data.meta.categories.join(",")}
          onChange={(e)=>handleMeta("categories",e.target.value.split(","))}
          placeholder="Categories (comma separated)"
        />
      </div>

      {/* TITLE + DESC */}
      <div className="cms-card">
        <h2>Main Content</h2>

        <input
          value={data.title}
          onChange={(e)=>handleChange("title",e.target.value)}
          placeholder="Title"
        />

        <textarea
          value={data.desc}
          onChange={(e)=>handleChange("desc",e.target.value)}
          placeholder="Short Description"
        />
      </div>

      {/* MAIN IMAGE */}
      <div className="cms-card">
        <h2>Main Image</h2>

        <img src={data.mainImage} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("mainImage",e.target.files[0])}
        />
      </div>

      {/* PARAGRAPHS */}
      <div className="cms-card">
        <h2>Article Content</h2>

        {data.content.map((p,i)=>(
          <textarea
            key={i}
            value={p}
            onChange={(e)=>handleContent(i,e.target.value)}
          />
        ))}

        <button className="add-btn" onClick={addParagraph}>
          + Add Paragraph
        </button>
      </div>

      {/* SIMILAR POSTS */}
      <div className="cms-card">
        <h2>Similar Posts</h2>

        {data.similarPosts.map((s,i)=>(
          <div key={i} className="cms-subcard">

            <img src={s.image} className="preview-img"/>

            <input
              type="file"
              onChange={(e)=>handleSimilarImage(i,e.target.files[0])}
            />

            <input
              value={s.title}
              onChange={(e)=>handleSimilar(i,"title",e.target.value)}
            />

            <input
              value={s.date}
              onChange={(e)=>handleSimilar(i,"date",e.target.value)}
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