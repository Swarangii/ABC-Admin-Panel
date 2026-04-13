// import { useState } from "react";
// import "./GalleryCms.css";

// import api from "../../services/api";
// import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
// import { useEffect } from "react";
// export default function GalleryCms(){
  

// useEffect(()=>{
//   fetchData();
// },[]);

// const fetchData = async () => {
//   try {
//     const res = await api.get("/api/admin/cms/gallery");

//     const backendData = res.data?.data || res.data || {};

//     let merged = deepMerge(defaultData, backendData);

//     merged.items = backendData.items?.length
//       ? backendData.items
//       : defaultData.items;

//     merged = fixImageUrls(merged);

//     setData(merged);

//   } catch (err) {
//     console.error(err);
//   }
// };

// const defaultData = {
//   title:"INTABCPA In the Gallery",
//   type:"video",
//   category:"Dance",
//   year:"2026",

//   items:[
//     {
//       type:"video",
//       title:"Show Video #1",
//       date:"05 March 2026",
//       thumbnail:"/assets/gallery-1.png"
//     },
//     {
//       type:"image",
//       title:"Show Album",
//       date:"05 March 2026",
//       thumbnail:"/assets/gallery-2.png"
//     }
//   ]
// };

// const [data,setData]=useState(defaultData);
// const [changedData,setChangedData]=useState({});
// const [files,setFiles]=useState({});
//   // ===== HANDLERS =====

//   const handleChange=(field,value)=>{
//   setData(prev=>({...prev,[field]:value}));

//   setChangedData(prev=>({
//     ...prev,
//     [field]: value
//   }));
// };
//   const handleItemChange=(index,field,value)=>{
//   const updated=[...data.items];
//   updated[index][field]=value;

//   setData(prev=>({...prev,items:updated}));

//   const updatedChanged=[...(changedData.items || data.items)];
//   updatedChanged[index][field]=value;

//   setChangedData(prev=>({
//     ...prev,
//     items: updatedChanged
//   }));
// };

//   const handleImage=(index,file)=>{
//   setFiles(prev=>({
//     ...prev,
//     [`items_${index}`]: file
//   }));

//   const url=URL.createObjectURL(file);

//   const updated=[...data.items];
//   updated[index].thumbnail=url;

//   setData(prev=>({...prev,items:updated}));

//   const updatedChanged=[...(changedData.items || data.items)];
//   updatedChanged[index].thumbnail=url;

//   setChangedData(prev=>({
//     ...prev,
//     items: updatedChanged
//   }));
// };

//   const handleSave = async () => {
//   try {
//     const formData = new FormData();

//     formData.append("data", JSON.stringify(changedData));
// console.log(files)
//     Object.keys(files).forEach((key)=>{
//       formData.append(key, files[key]);
//     });

//     await api.post("/api/admin/cms/gallery", formData);

//     alert("Updated  ");

//     setChangedData({});
//     setFiles({});

//   } catch (err) {
//     console.error(err);
//   }
// };
//   return (
//     <div className="cms-container">

//       <h1>Gallery CMS</h1>

//       {/* HEADER */}
//       <div className="cms-card">
//         <h2>Header Section</h2>

//         <input
//           value={data.title}
//           onChange={(e)=>handleChange("title",e.target.value)}
//         />

//         <select
//           value={data.type}
//           onChange={(e)=>handleChange("type",e.target.value)}
//         >
//           <option value="video">Video</option>
//           <option value="image">Image</option>
//         </select>

//         <input
//           value={data.category}
//           onChange={(e)=>handleChange("category",e.target.value)}
//         />

//         <input
//           value={data.year}
//           onChange={(e)=>handleChange("year",e.target.value)}
//         />
//       </div>

//       {/* ITEMS */}
//       <div className="cms-card">
//         <h2>Gallery Items</h2>

//         {data.items.map((item,i)=>(
//           <div key={i} className="cms-subcard">

//             <h3>Item {i+1}</h3>

//             <img src={item.thumbnail} className="preview-img"/>

//             <input
//               type="file"
//               onChange={(e)=>handleImage(i,e.target.files[0])}
//             />

//             <select
//               value={item.type}
//               onChange={(e)=>handleItemChange(i,"type",e.target.value)}
//             >
//               <option value="video">Video</option>
//               <option value="image">Image</option>
//             </select>

//             <input
//               value={item.title}
//               onChange={(e)=>handleItemChange(i,"title",e.target.value)}
//               placeholder="Title"
//             />

//             <input
//               value={item.date}
//               onChange={(e)=>handleItemChange(i,"date",e.target.value)}
//               placeholder="Date"
//             />

//           </div>
//         ))}

//       </div>

//       <button className="save-btn" onClick={handleSave}>
//         Save Changes
//       </button>

//     </div>
//   );
// }

import { useState, useEffect } from "react";
import api from "../../services/api";
import "./GalleryCms.css";

export default function GalleryCms() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get("/api/admin/cms/gallery");
      setData(res.data.data);
    } catch (err) {
      console.error("Fetch failed", err);
      setError("Unable to load gallery. Please refresh.");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (index) => {
    const confirmDelete = window.confirm("Delete this gallery item? This action cannot be undone.");
    if (!confirmDelete) return;

    try {
      await api.delete(`/api/admin/cms/gallery/delete-image/${index}`);
      fetchGallery();
    } catch (err) {
      console.error("Delete failed", err);
      setError("Unable to remove item. Please try again.");
    }
  };

  if (loading) return <p>Loading Gallery...</p>;
  if (error) return <p>{error}</p>;
  if (!data) return <p>No Gallery Data Found.</p>;

  const baseUrl = import.meta.env.VITE_API_BASE_URL || "";

  return (
    <div className="cms-container">
      <div className="cms-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Manage Gallery</h1>
            <p><b>{data.title}</b></p>
          </div>
          <button type="button" onClick={fetchGallery}>Refresh</button>
        </div>

        <p><b>Category:</b> {data.category || "—"} | <b>Year:</b> {data.year || "—"}</p>
        <p><b>Gallery Type:</b> {data.type === 'image' ? '📷 Image Collection' : data.type === 'video' ? '🎬 Video Collection' : 'Mixed'}</p>
        <p><b>Total Items:</b> {data.items?.length || 0}</p>
      </div>

      <div className="items-grid">
        {data.items?.map((item, idx) => (
          <div key={item._id || idx} className="cms-card">
            <div className="item-actions">
              <h3>{item.title || `Item ${idx + 1}`}</h3>
              <button type="button" className="remove-button" onClick={() => removeItem(idx)}>
                Remove Item
              </button>
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <img
                src={item.thumbnail ? `${baseUrl}/uploads/images/${item.thumbnail}` : "https://via.placeholder.com/180x120?text=No+Thumbnail"}
                className="preview-img"
                alt={item.title || "thumbnail"}
              />
              <div>
                <p><b>Type:</b> {item.type}</p>
                <p><b>Date:</b> {item.date || "—"}</p>
                {item.type === 'video' ? (
                  <p><b>Embed URL:</b> <a href={item.embaddedUrl} target="_blank" rel="noreferrer">Open</a></p>
                ) : (
                  <p><b>Images:</b> {item.images?.length || 0}</p>
                )}
              </div>
            </div>

            {item.type === 'video' && item.embaddedUrl && (
              <div className="cms-subcard">
                <iframe
                  title={`video-${idx}`}
                  src={item.embaddedUrl}
                  width="100%"
                  height="250"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {item.type === 'image' && item.images?.length > 0 && (
              <div className="cms-subcard">
                <h4>Collection Images</h4>
                <div style={{ display: 'flex', overflowX: 'auto', gap: '10px', paddingTop: 10 }}>
                  {item.images.map((img) => (
                    <div key={img._id || img.url}>
                      <img
                        src={img.url ? `${baseUrl}/uploads/images/${img.url}` : "https://via.placeholder.com/100"}
                        style={{ width: '100px', borderRadius: '4px' }}
                        alt={img.altText || "gallery image"}
                      />
                      <p style={{ fontSize: '10px' }}>{img.caption || "No caption"}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}