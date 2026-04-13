import { useEffect, useState } from "react";
import "./Shows.css";

export default function Shows(){

  const [shows,setShows]=useState([]);

  // ===== DUMMY API FETCH =====
  useEffect(()=>{
    // TODO: Replace with real API
    /*
    fetch("/api/shows")
      .then(res=>res.json())
      .then(data=>setShows(data));
    */

    // Dummy data
    setShows([
      {
        id:1,
        title:"Romeo & Juliet",
        date:"15 Jan, 2025 | 7 PM",
        desc:"A romantic tragedy...",
        image:"https://images.unsplash.com/photo-1506157786151-b8491531f063"
      },
      {
        id:2,
        title:"Zen Katha",
        date:"15 Jan, 2025 | 7 PM",
        desc:"A fascinating story...",
        image:"https://images.unsplash.com/photo-1521334884684-d80222895322"
      },
      {
        id:3,
        title:"Classical Music Concert",
        date:"15 Jan, 2025 | 7 PM",
        desc:"Elegant music performance...",
        image:"https://images.unsplash.com/photo-1515169067868-5387ec356754"
      }
    ]);
  },[]);

  // ===== IMAGE UPLOAD =====

  const handleImageUpload=(id,file)=>{
    const imageUrl=URL.createObjectURL(file);

    const updated=shows.map(s=>{
      if(s.id===id){
        return {...s,image:imageUrl};
      }
      return s;
    });

    setShows(updated);

    // ===== BACKEND API =====
    /*
    const formData = new FormData();
    formData.append("image",file);

    fetch(`/api/shows/${id}/upload-image`,{
      method:"POST",
      body:formData
    });
    */
  };

  return (
    <div className="shows-container">

      <h1>Shows Management</h1>

      <div className="shows-grid">

        {shows.map(show=>(
          <div key={show.id} className="show-card">

            <img src={show.image} alt="" />

            <input
              type="file"
              onChange={(e)=>handleImageUpload(show.id,e.target.files[0])}
            />

            <h3>{show.title}</h3>
            <p className="date">{show.date}</p>
            <p>{show.desc}</p>

            <div className="btns">
              <button>MORE INFO</button>
              <button className="primary">BOOK NOW</button>
            </div>

          </div>
        ))}

      </div>

    </div>
  );
}