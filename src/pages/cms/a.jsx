import { useState } from "react";
import "./AboutCms.css";
import { useEffect } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
export default function AboutCms(){



  
  const [data,setData]=useState({

    hero:{
      image:"https://images.unsplash.com/photo-1521334884684-d80222895322"
    },

    legacy:{
      image:"https://images.unsplash.com/photo-1503095396549-807759245b35",
      title:"Honouring Legacy, Shaping What's Next",
      desc1:"INT Aditya Birla Centre carries forward...",
      desc2:"Indian National Theatre emerged..."
    },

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

  });

  const handleChange=(section,field,value)=>{
    setData(prev=>({
      ...prev,
      [section]:{
        ...prev[section],
        [field]:value
      }
    }));
  };

  const handleImageChange=(section,field,file)=>{
    const imageUrl = URL.createObjectURL(file);

    setData(prev=>({
      ...prev,
      [section]:{
        ...prev[section],
        [field]:imageUrl
      }
    }));
  };

  const handleArrayChange=(section,index,field,value)=>{
    const updated=[...data[section]];
    updated[index][field]=value;
    setData(prev=>({...prev,[section]:updated}));
  };

  const handleArrayImage=(section,index,file)=>{
    const imageUrl = URL.createObjectURL(file);
    const updated=[...data[section]];
    updated[index].image=imageUrl;
    setData(prev=>({...prev,[section]:updated}));
  };

  const handleSave=()=>{
    console.log("SEND API",data);
  };

  return (
    <div className="cms-container">

      <h1>About CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>
        <img src={data.hero.image} className="preview-img" />
        <input type="file" onChange={(e)=>handleImageChange("hero","image",e.target.files[0])}/>
      </div>

      {/* LEGACY */}
      <div className="cms-card">
        <h2>Legacy Section</h2>

        <img src={data.legacy.image} className="preview-img" />
        <input type="file" onChange={(e)=>handleImageChange("legacy","image",e.target.files[0])}/>

        <input value={data.legacy.title}
          onChange={(e)=>handleChange("legacy","title",e.target.value)}
        />

        <textarea value={data.legacy.desc1}
          onChange={(e)=>handleChange("legacy","desc1",e.target.value)}
        />

        <textarea value={data.legacy.desc2}
          onChange={(e)=>handleChange("legacy","desc2",e.target.value)}
        />
      </div>

      {/* HISTORY */}
      <div className="cms-card">
        <h2>History Section</h2>

        {data.history.map((h,i)=>(
          <div key={i} className="cms-subcard">

            <img src={h.image} className="preview-img" />

            <input type="file"
              onChange={(e)=>handleArrayImage("history",i,e.target.files[0])}
            />

            <textarea
              value={h.text}
              onChange={(e)=>handleArrayChange("history",i,"text",e.target.value)}
            />

          </div>
        ))}
      </div>

      {/* INTABCPA ERA */}
<div className="cms-card">
  <h2>INTABCPA Era Section</h2>

  <img src={data.intabcpa.image} className="preview-img" />

  <input
    type="file"
    onChange={(e)=>handleImageChange("intabcpa","image",e.target.files[0])}
  />

  <input
    value={data.intabcpa.title}
    onChange={(e)=>handleChange("intabcpa","title",e.target.value)}
  />

  <textarea
    value={data.intabcpa.desc1}
    onChange={(e)=>handleChange("intabcpa","desc1",e.target.value)}
  />

  <textarea
    value={data.intabcpa.desc2}
    onChange={(e)=>handleChange("intabcpa","desc2",e.target.value)}
  />
</div>

      {/* FUTURE */}
      <div className="cms-card">
        <h2>Future Section</h2>

        <input value={data.future.title}
          onChange={(e)=>handleChange("future","title",e.target.value)}
        />

        <textarea value={data.future.desc}
          onChange={(e)=>handleChange("future","desc",e.target.value)}
        />
      </div>

      

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}