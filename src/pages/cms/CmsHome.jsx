import { useState } from "react";
import "./CmsHome.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";

export default function CmsHome(){
const [files, setFiles] = useState({});
const [changedData, setChangedData] = useState({});

useEffect(() => {
  fetchHomeData();
}, []);
const defaultData = {
    hero:{
      title:"A Stage for Every Story.",
      subtitle:"Where India’s performing arts meet contemporary creation.",
      image:"/assets/slide-1.png"
    },
profile:{
  name:"<p>Smt. Rajashree Birla</p>",
  designation:"<p>Founder & Chairperson</p>", //   ADD THIS
  description:"<p>At the heart of the Centre’s journey...</p>", //   CHANGE text → description
  image:"/assets/rajashree-1.png"
},
    saga:{
      title:"INTABCPA SAGA",
      desc:"INTABCPA builds on more than eight decades..."
    },
    showtime:[
      {title:"Romeo & Juliet",desc:"Love story...",image:"/assets/show-1.png"},
      {title:"Zen Katha",desc:"Story...",image:"/assets/show-2.png"}
    ],


performance:{
  title:"Performance Spaces",

  stage:[
    {
      title:"Aditya Birla Theatre",
      desc:"desc...",
      image:""
    },
    {
      title:"Mini Theatre",
      desc:"desc...",
      image:""
    }
  ],
studio:[
  {
    title:"Rehearsal Studio",
    desc:"desc...",
    image:""
  },
  {
    title:"Studios",
    desc:"desc...",
    image:""
  },
  {
    title:"Audio Recording Studios",
    desc:"desc...",
    image:""
  }
]
},

  legacy:{
    title:"Legacy Library",
    subtitle:"Where the past performs for the future.",
    desc1:"Since 1944...",
    
    image:"/assets/legacy-1.png"
  },

  culinary:[
    {title:"All-Day Café",desc:"desc...", image:"/assets/culinary-1.png"},
    {title:"Fine Dining Resturant",desc:"desc...", image:"/assets/culinary-2.png"}
  ],

  amenities:[
  {title:"AUDITORIUM"},
  {title:"THEATRE"}
],

pulse:[
  {
    title:"Rewa City...",
    date:"Jun 08",
    image:"/assets/pulse-1.png"
  },
  {
    title:"Rangkarma...",
    date:"Jun 08",
    image:"/assets/pulse-2.png"
  },
  {
    title:"New Event...",
    date:"Jun 10",
    image:"/assets/pulse-3.png"
  }
],

  insider:{
    title:"INTABCPA INSIDER",
    subtitle:"Sign up to know..."
  }

  }
  const [data,setData]=useState({});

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
      [field]: imageUrl
    }
  }));

 setChangedData(prev => ({
  ...prev,
  [section]: {
    ...prev[section],
    [field]: `${section}_${field}`  //   correct
  }
}));
};

 const handleChange = (section, field, value) => {
  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value
    }
  }));

  setChangedData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value
    }
  }));
};

const fetchHomeData = async () => {
  try {
    const res = await api.get("/api/admin/cms/home");

    const backendData = res.data?.data || res.data || {};

    let mergedData = deepMerge(defaultData, backendData);

    // arrays fallback
    mergedData.showtime = backendData.showtime?.length
      ? backendData.showtime
      : defaultData.showtime;

    mergedData.culinary = backendData.culinary?.length
      ? backendData.culinary
      : defaultData.culinary;

    mergedData.amenities = backendData.amenities?.length
      ? backendData.amenities
      : defaultData.amenities;

    mergedData.pulse = backendData.pulse?.length
      ? backendData.pulse
      : defaultData.pulse;

      mergedData.performance.stage = backendData.performance?.stage?.length
  ? backendData.performance.stage
  : defaultData.performance.stage;

mergedData.performance.studio = backendData.performance?.studio
  ? backendData.performance.studio
  : defaultData.performance.studio;



    mergedData = fixImageUrls(mergedData);

    setData(mergedData);

  } catch (err) {
    console.error(err);
  }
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

updatedChanged[index].image = `${section}_${index}`;

setChangedData(prev => ({
  ...prev,
  [section]: updatedChanged
}));
};
const handleArrayChange = (section, index, field, value) => {
  // 1. Update main data for UI
  const updated = [...data[section]];
  updated[index][field] = value;
  setData(prev => ({ ...prev, [section]: updated }));

  // 2. Update changedData (Backend payload)
  const updatedChanged = [...(changedData[section] || [])];
  
  //   YAHAN FIX HAI: Agar is index pe object nahi hai, toh pehle empty object banao
  if (!updatedChanged[index]) {
    updatedChanged[index] = {};
  }
  
  updatedChanged[index][field] = value;

  setChangedData(prev => ({
    ...prev,
    [section]: updatedChanged
  }));
};



const handleNestedArrayChange = (section, key, index, field, value) => {
  // update UI
  const updated = [...data[section][key]];
  updated[index][field] = value;

  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [key]: updated
    }
  }));

  //   ONLY changed field
  const updatedChanged = [...(changedData[section]?.[key] || [])];

  if (!updatedChanged[index]) updatedChanged[index] = {};

  updatedChanged[index][field] = value;

  setChangedData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [key]: updatedChanged
    }
  }));
};

  const handleSave = async () => {
  try {
    const formData = new FormData();

    formData.append("data", JSON.stringify(changedData));
    console.log(files)

    Object.keys(files).forEach((key) => {
      formData.append(key, files[key]);
    });

    await api.post("/api/admin/cms/home", formData);

    toast.success("Updated  ");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};


console.log("dtaperform",data?.performance?.blocks)
console.log("culinary",data?.culinary)
// console.log("datshotime",data?.show)


  return (
    <div className="cms-container">

      <h1>Home CMS</h1>

      {/* HERO SECTION */}
      <div className="cms-card">
        <h2>Hero Section</h2>

        <ReactQuill
          value={data?.hero?.title}
          onChange={(val)=>handleChange("hero","title",val)}
          placeholder="Title"
        />

        <ReactQuill
          value={data?.hero?.subtitle}
          onChange={(val)=>handleChange("hero","subtitle", val)}
          placeholder="Subtitle"
        />
        <img
  src={data?.hero?.image}
  className="preview-img"
/>

        <input
  type="file"
  onChange={(e)=>handleImageChange("hero","image",e.target.files[0])}
/>
      </div>

      {/* PROFILE */}
      <div className="cms-card">
  <h2>Profile Section</h2>

  {/* IMAGE PREVIEW */}
  <img
    src={data?.profile?.image}
    alt="profile"
    className="preview-img"
  />

  {/* IMAGE UPLOAD */}
  <input
    type="file"
  onChange={(e)=>handleImageChange("profile","image",e.target.files[0])}
  />

  {/* NAME */}
  {/* NAME */}
<ReactQuill
  value={data?.profile?.name || ""}
  onChange={(val)=>handleChange("profile","name",val)}
/>

{/* DESIGNATION */}
<ReactQuill
  value={data?.profile?.designation || ""}
  onChange={(val)=>handleChange("profile","designation",val)}
/>

{/* DESCRIPTION */}
<ReactQuill
  value={data?.profile?.description || ""}
  onChange={(val)=>handleChange("profile","description",val)}
/>
</div>

      {/* SAGA */}
      <div className="cms-card">
        <h2>Saga Section</h2>

        <ReactQuill
          value={data?.saga?.title}
          onChange={ (val)=>handleChange("saga","title", val)}
        />

        <ReactQuill
          value={data?.saga?.desc}
          onChange={ (val)=>handleChange("saga","desc", val)}
        />
      </div>

      {/* SHOWTIME */}
      <div className="cms-card">
        <h2>Showtime Section</h2>

        {data?.showtime?.map((item,index)=>(
          <div key={index} className="cms-subcard">

            <ReactQuill
              value={item?.title}
              onChange={ (val)=>handleArrayChange("showtime",index,"title", val)}
            />

            <ReactQuill
              value={item.desc}
              onChange={ (val)=>handleArrayChange("showtime",index,"desc", val)}
            />
<img
  src={item?.image}
  className="preview-img"
/>
            <input
  type="file"
  onChange={(e)=>handleArrayImage("showtime",index,e.target.files[0])}
/>

          </div>
        ))}
      </div>


<h3>Stage</h3>

{data?.performance?.stage?.map((s,i)=>(
  <div key={i} className="cms-subcard">

    <img src={s?.image} className="preview-img"/>

    <input
      type="file"
      onChange={(e)=>{
        const file = e.target.files[0];

        setFiles(prev=>({
          ...prev,
          [`stage_${i}`]: file
        }));

        const url = URL.createObjectURL(file);

        const updated=[...data.performance.stage];
        updated[i].image=url;

        setData(prev=>({
          ...prev,
          performance:{
            ...prev.performance,
            stage:updated
          }
        }));

       const updatedChanged=[...(changedData.performance?.stage || [])];
        updatedChanged[i].image=`stage_${i}`;

        setChangedData(prev=>({
          ...prev,
          performance:{
            ...prev.performance,
            stage:updatedChanged
          }
        }));
      }}
    />

    <ReactQuill
      value={s?.title || ""}
      onChange={(val)=>handleNestedArrayChange("performance","stage",i,"title",val)}
    />

    <ReactQuill
      value={s?.desc || ""}
      onChange={(val)=>handleNestedArrayChange("performance","stage",i,"desc",val)}
    />

  </div>
))}

<h3>Studio</h3>

{/* COMMON IMAGE */}



  


{/* ITEMS */}
{data?.performance?.studio?.map((item,i)=>(
  <div key={i} className="cms-subcard">

    {/*   IMAGE PREVIEW */}
    <img src={item?.image} className="preview-img"/>

    {/*   IMAGE UPLOAD */}
    <input
  type="file"
  onChange={(e)=>{
    const file = e.target.files[0];

    setFiles(prev=>({
      ...prev,
      [`studio_${i}`]: file
    }));

    const url = URL.createObjectURL(file);

    const updated=[...data.performance.studio];
    updated[i].image=url;

    setData(prev=>({
      ...prev,
      performance:{
        ...prev.performance,
        studio:updated
      }
    }));

    const updatedChanged=[...(changedData.performance?.studio || [])];

    if (!updatedChanged[i]) updatedChanged[i] = {};

    updatedChanged[i].image=`studio_${i}`;

    setChangedData(prev=>({
      ...prev,
      performance:{
        ...prev.performance,
        studio:updatedChanged
      }
    }));
  }}
/>
<ReactQuill
  value={item?.title || ""}
  onChange={(val)=>handleNestedArrayChange("performance","studio",i,"title",val)}
/>

<ReactQuill
  value={item?.desc || ""}
  onChange={(val)=>handleNestedArrayChange("performance","studio",i,"desc",val)}
/>
   

  </div>
))}

<div className="cms-card">
  <h2>Legacy Section</h2>

  <ReactQuill
    value={data?.legacy?.title}
    onChange={ (val)=>handleChange("legacy","title", val)}
  />

  <ReactQuill
    value={data?.legacy?.subtitle}
    onChange={ (val)=>handleChange("legacy","subtitle", val)}
  />

  <ReactQuill
    value={data?.legacy?.desc1}
    onChange={ (val)=>handleChange("legacy","desc1", val)}
  />



  <img
  src={data?.legacy?.image}
  className="preview-img"
/>

<input
  type="file"
  onChange={(e)=>handleImageChange("legacy","image",e.target.files[0])}
/>
</div>


<div className="cms-card">
  <h2>Culinary Section</h2>

  {data?.culinary?.map((c,i)=>(
    <div key={i} className="cms-subcard">

      <ReactQuill
        value={c.title}
        onChange={ (val)=>handleArrayChange("culinary",i,"title", val)}
      />

      <ReactQuill
        value={c.desc}
        onChange={ (val)=>handleArrayChange("culinary",i,"desc", val)}
      />

      <input
  type="file"
  onChange={(e)=>handleArrayImage("culinary",i,e.target.files[0])}
/>

<img
  src={c?.image}
  className="preview-img"
/>

    </div>
  ))}
</div>

<div className="cms-card">
  <h2>Amenities</h2>

  {data?.amenities?.map((a,i)=>(
    <div key={i} className="cms-subcard">

      <ReactQuill
        value={a.title}
        onChange={ (val)=>handleArrayChange("amenities",i,"title", val)}
      />

    </div>
  ))}
</div>

<div className="cms-card">
  <h2>Pulse Section</h2>

  {data?.pulse?.map((p,i)=>(
    <div key={i} className="cms-subcard">

      <ReactQuill
        value={p.title}
        onChange={ (val)=>handleArrayChange("pulse",i,"title", val)}
      />

      <ReactQuill
        value={p.date}
        onChange={ (val)=>handleArrayChange("pulse",i,"date", val)}
      />
<img
  src={p?.image}
  className="preview-img"
/>
      <input
  type="file"
  onChange={(e)=>handleArrayImage("pulse",i,e.target.files[0])}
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