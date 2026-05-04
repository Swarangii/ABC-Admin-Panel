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
import Swal from "sweetalert2";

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
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Delete this gallery item? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/api/admin/cms/gallery/delete-image/${index}`);
      fetchGallery();
      Swal.fire("Deleted!", "Item has been removed.", "success");
    } catch (err) {
      console.error("Delete failed", err);
      setError("Unable to remove item. Please try again.");
      Swal.fire("Error!", "Failed to delete item.", "error");
    }
  };

  if (loading) return <div className="gallery-status-msg">Loading Gallery...</div>;
  if (error) return <div className="gallery-status-msg gallery-error">{error}</div>;
  if (!data) return <div className="gallery-status-msg">No Gallery Data Found.</div>;

  const baseUrl = import.meta.env.VITE_API_BASE_URL || "";

  return (
    <div className="gallery-wrapper">
      
      {/* --- HEADER SECTION --- */}
      <div className="gallery-header-section">
        <h1 className="gallery-page-title">Gallery</h1>
      </div>

      <div className="gallery-card gallery-glass gallery-main-header">
        <div className="gallery-header-flex">
          <div>
            <h2 className="gallery-section-title">Overview: {data.title}</h2>
          </div>
          <button type="button" className="gallery-btn-primary" onClick={fetchGallery}>
            <span className="gallery-icon"></span> Refresh Data
          </button>
        </div>

        <div className="gallery-badges-container">
          <span className="gallery-badge gallery-badge-blue">
             Category: {data.category || "—"}
          </span>
          <span className="gallery-badge gallery-badge-purple">
             Year: {data.year || "—"}
          </span>
          <span className="gallery-badge gallery-badge-orange">
            {data.type === "image" ? " Image Collection" : data.type === "video" ? " Video Collection" : " Mixed Collection"}
          </span>
          <span className="gallery-badge gallery-badge-green">
             Total Items: {data.items?.length || 0}
          </span>
        </div>
      </div>

      {/* --- GALLERY ITEMS SECTION --- */}
      <div className="gallery-header-section gallery-mt-40">
        <h2 className="gallery-section-title">Gallery Items</h2>
      </div>

      <div className="gallery-items-grid">
        {data.items?.map((item, idx) => (
          <div key={item._id || idx} className="gallery-card gallery-glass gallery-item-card">
            
            <div className="gallery-item-header">
              <h3 className="gallery-item-title">{item.title || `Untitled Item ${idx + 1}`}</h3>
              <button 
                type="button" 
                className="gallery-btn-danger" 
                onClick={() => removeItem(idx)}
              >
                 Remove
              </button>
            </div>

            <div className="gallery-item-body">
              <div className="gallery-image-wrapper">
                <img
                  src={item.thumbnail ? `${baseUrl}/uploads/images/${item.thumbnail}` : "https://via.placeholder.com/300x200?text=No+Thumbnail"}
                  className="gallery-preview-img"
                  alt={item.title || "thumbnail"}
                />
                <span className="gallery-floating-badge">
                  {item.type === 'video' ? ' Video' : ' Image'}
                </span>
              </div>
              
              <div className="gallery-item-details">
                <div className="gallery-detail-row">
                  <span className="gallery-detail-label">Date Added:</span>
                  <span className="gallery-detail-value">{item.date || "Unknown"}</span>
                </div>
                
                {item.type === 'video' ? (
                  <div className="gallery-detail-row">
                    <span className="gallery-detail-label">Media Link:</span>
                    <a href={item.embaddedUrl} target="_blank" rel="noreferrer" className="gallery-link">
                      Watch Video ↗
                    </a>
                  </div>
                ) : (
                  <div className="gallery-detail-row">
                    <span className="gallery-detail-label">Sub-images:</span>
                    <span className="gallery-detail-value">{item.images?.length || 0} files</span>
                  </div>
                )}
              </div>
            </div>

            {/* Sub-Images Collection Render */}
            {item.type === 'image' && item.images?.length > 0 && (
              <div className="gallery-subcard gallery-glass-inner">
                <h4 className="gallery-subcard-title"> Collection Images</h4>
                <div className="gallery-subimages-scroll">
                  {item.images.map((img) => (
                    <div key={img._id || img.url} className="gallery-subimage-item">
                      <img
                        src={img.url ? `${baseUrl}/uploads/images/${img.url}` : "https://via.placeholder.com/100"}
                        className="gallery-sub-img"
                        alt={img.altText || "gallery image"}
                      />
                      <p className="gallery-subimage-caption">{img.caption || "No caption"}</p>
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