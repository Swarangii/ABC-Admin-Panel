import { useState } from "react";
import "./InitiativesCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
export default function InitiativesCms(){

const [loading, setLoading] = useState(true);
  

useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/initiatives");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);
    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

 const defaultData = {
  hero:"/assets/init-hero.png",
  title:"",

 cards:[
  {
    title:"",
    subTitle:"",
    desc1:"",
    desc2:"",
    topImage:"",
    bottomImage:"",
    glimpseTitle:""
  },
  {
    title:"",
    subTitle:"",
    desc1:"",
    desc2:"",
    topImage:"",
    bottomImage:"",
    glimpseTitle:""
  },
  {
    title:"",
    subTitle:"",
    desc1:"",
    desc2:"",
    topImage:"",
    bottomImage:"",
    glimpseTitle:""
  },
  {
    title:"",
    subTitle:"",
    desc1:"",
    desc2:"",
    topImage:"",
    bottomImage:"",
    glimpseTitle:""
  }
],

 
};

const [data,setData]=useState(defaultData);
const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});
  // ===== HANDLERS =====

  const handleCard=(i,field,value)=>{
  const updated=[...data.cards];
  updated[i][field]=value;

  setData(prev=>({...prev,cards:updated}));

  const updatedChanged=[...(changedData.cards || data.cards)];
  updatedChanged[i][field]=value;

  setChangedData(prev=>({
    ...prev,
    cards: updatedChanged
  }));
};

const handleSectionArray=(section,index,field,value)=>{
  const updated = {...data};
  updated[section].sections[index][field] = value;

  setData(updated);

  setChangedData(prev=>({
    ...prev,
    [section]: updated[section]
  }));
};

const handleSectionArrayImage=(section,index,file)=>{
  const key = `${section}_${index}`;

  setFiles(prev=>({
    ...prev,
    [key]: file
  }));

  const url = URL.createObjectURL(file);

  const updated = {...data};
  updated[section].sections[index].image = url;

  setData(updated);
};

const handleHeroImage = (file)=>{
  setFiles(prev=>({
    ...prev,
    hero: file
  }));

  const url = URL.createObjectURL(file);

  setData(prev=>({
    ...prev,
    hero: url
  }));

  setChangedData(prev=>({
    ...prev,
    hero: url
  }));
};
 const handleCardImage=(i,type,file)=>{
  setFiles(prev=>({
    ...prev,
    [`cards_${i}_${type}`]: file
  }));

  const url=URL.createObjectURL(file);

  const updated=[...data.cards];
  updated[i][type]=url;

  setData(prev=>({...prev,cards:updated}));

  const updatedChanged=[...(changedData.cards || data.cards)];
  updatedChanged[i][type]=url;

  setChangedData(prev=>({
    ...prev,
    cards: updatedChanged
  }));
};

  const handleSection=(section,field,value)=>{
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

  const handleSectionImage=(section,field,file)=>{
  setFiles(prev=>({
    ...prev,
    [`${section}_${field}`]: file
  }));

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
      [field]:url
    }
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

    await api.post("/api/admin/cms/initiatives", formData);

    toast.success("Updated  ");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="cms-container">

      <h1>Initiatives CMS</h1>

      {/* HERO */}
      <div className="cms-card">
  <h2>Main Page Hero</h2>

  <img src={data.hero} className="preview-img"/>

  <input
    type="file"
    onChange={(e)=>handleHeroImage(e.target.files[0])}
  />

  {/* HERO TITLE */}
  <input
    value={data.title}
    onChange={(e)=>{
      setData(prev=>({...prev,title:e.target.value}));
      setChangedData(prev=>({...prev,title:e.target.value}));
    }}
    placeholder="Hero Heading"
  />
</div>

      {/* CARDS */}
      <div className="cms-card">
        <h2>Main Page Cards</h2>

     {data.cards.map((c,i)=>(
  <div key={i} className="cms-subcard">

    {/* TOP IMAGE */}
    <img src={c.topImage} className="preview-img"/>
    <input type="file"
      onChange={(e)=>handleCardImage(i,"topImage",e.target.files[0])}
    />

    {/* BOTTOM IMAGE */}
    <img src={c.bottomImage} className="preview-img"/>
    <input type="file"
      onChange={(e)=>handleCardImage(i,"bottomImage",e.target.files[0])}
    />

    {/* TITLE */}
    <ReactQuill
      value={c.title}
      onChange={(value)=>handleCard(i,"title",value)}
      placeholder="Title"

    />

    {/* SUB TITLE */}
    <ReactQuill
      value={c.subTitle}
      onChange={(value)=>handleCard(i,"subTitle",value)}
      placeholder="Subtitle"

    />

    {/* DESC 1 */}
    <ReactQuill
      value={c.desc1}
      onChange={(value)=>handleCard(i,"desc1",value)}
      placeholder="Description 1"

    />

    {/* DESC 2 */}
    <ReactQuill
      value={c.desc2}
      onChange={(value)=>handleCard(i,"desc2",value)}
      placeholder="Description 2"
    />

    {/* GLIMPSE TITLE */}
    <ReactQuill
      value={c.glimpseTitle}
      onChange={(value)=>handleCard(i,"glimpseTitle",value)}
      placeholder="Glimpse Title"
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