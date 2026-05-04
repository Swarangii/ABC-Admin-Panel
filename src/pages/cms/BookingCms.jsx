// import { useState } from "react";
// import "./BookingCms.css";
// import ReactQuill from "react-quill";
// import "react-quill/dist/quill.snow.css";
// import { useEffect } from "react";
// import api from "../../services/api";
// import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
// export default function BookingCms(){
//   const [changedData,setChangedData]=useState({});
// const [files,setFiles]=useState({});


// useEffect(()=>{
//   fetchData();
// },[]);

// const fetchData = async () => {
//   try {
//     const res = await api.get("/api/admin/cms/booking");

//     const backendData = res.data?.data || res.data || {};

//     let merged = deepMerge(data, backendData);

//     merged.sections = backendData.sections?.length
//       ? backendData.sections
//       : data.sections;

//     merged = fixImageUrls(merged);

//     setData(merged);

//   } catch (err) {
//     console.error(err);
//   }
// };

//   const [data,setData]=useState({

//     title:"Booking Facilities",

//     sections:[
//       {
//         name:"Theatre",
//         image:"https://images.unsplash.com/photo-1506157786151-b8491531f063",
//         desc:"An intimate space designed as an institution...",
//         button:"BOOK NOW"
//       },
//       {
//         name:"Classroom",
//         image:"https://images.unsplash.com/photo-1521334884684-d80222895322",
//         desc:"State-of-the-art classrooms...",
//         button:"BOOK NOW"
//       },
//       {
//         name:"Studio room",
//         image:"https://images.unsplash.com/photo-1515169067868-5387ec356754",
//         desc:"Specialized facility for sound recording...",
//         button:"BOOK NOW"
//       },
//       {
//         name:"Auditorium",
//         image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
//         desc:"Step into an immersive space...",
//         button:"BOOK NOW"
//       }
//     ]

//   });

//   // ===== HANDLERS =====

//  const handleChange=(field,value)=>{
//   setData(prev=>({...prev,[field]:value}));

//   setChangedData(prev=>({
//     ...prev,
//     [field]: value
//   }));
// };

//  const handleSection=(i,field,value)=>{
//   const updated=[...data.sections];
//   updated[i][field]=value;

//   setData(prev=>({...prev,sections:updated}));

//   const updatedChanged=[...(changedData.sections || [])];

//   if(!updatedChanged[i]) updatedChanged[i]={};

//   updatedChanged[i][field]=value;

//   setChangedData(prev=>({
//     ...prev,
//     sections: updatedChanged
//   }));
// };

//   const handleImage=(i,file)=>{
//   setFiles(prev=>({
//     ...prev,
//     [`sections_${i}`]: file
//   }));

//   const url=URL.createObjectURL(file);

//   const updated=[...data.sections];
//   updated[i].image=url;

//   setData(prev=>({...prev,sections:updated}));

//   const updatedChanged=[...(changedData.sections || [])];

//   if(!updatedChanged[i]) updatedChanged[i]={};

//   updatedChanged[i].image=`sections_${i}`; // 👈 KEY

//   setChangedData(prev=>({
//     ...prev,
//     sections: updatedChanged
//   }));
// };

//   const addSection=()=>{
//   const newItem={
//     name:"New Section",
//     image:"",
//     desc:"",
//     button:"BOOK NOW"
//   };

//   setData(prev=>({
//     ...prev,
//     sections:[...prev.sections,newItem]
//   }));

//   setChangedData(prev=>({
//     ...prev,
//     sections:[...(prev.sections || []), newItem]
//   }));
// };

//  const handleSave = async () => {
//   try {
//     const formData = new FormData();

//     formData.append("data", JSON.stringify(changedData));

//     Object.keys(files).forEach((key)=>{
//       formData.append(key, files[key]);
//     });
// console.log(files)
//     await api.post("/api/admin/cms/booking", formData);

//     alert("Updated  ");

//     setChangedData({});
//     setFiles({});

//   } catch (err) {
//     console.error(err);
//   }
// };

//   return (
//     <div className="cms-container">

//       <h1>Booking CMS</h1>

//       {/* PAGE TITLE */}
//       <div className="cms-card">
//         <h2>Page Title</h2>

//         <ReactQuill
//           value={data.title}
//           onChange={(value)=>handleChange("title",value)}
//         />
//       </div>

//       {/* SECTIONS */}
//       <div className="cms-card">
//         <h2>Booking Sections</h2>

//         {data.sections.map((s,i)=>(
//           <div key={i} className="cms-subcard">

//             <h3>{s.name}</h3>

//             <img src={s.image} className="preview-img"/>

//             <input
//               type="file"
//               onChange={(e)=>handleImage(i,e.target.files[0])}
//             />

//             <ReactQuill
//               value={s.name}
//               onChange={(value)=>handleSection(i,"name",value)}
//               placeholder="Section Name"
//             />

//             <ReactQuill
//               value={s.desc}
//               onChange={(value)=>handleSection(i,"desc",value)}
//               placeholder="Description"
//             />

//             <ReactQuill
//               value={s.button}
//               onChange={(value)=>handleSection(i,"button",value)}
//               placeholder="Button Text"
//             />

//           </div>
//         ))}

//         <button className="add-btn" onClick={addSection}>
//           + Add Section
//         </button>
//       </div>

//       <button className="save-btn" onClick={handleSave}>
//         Save Changes
//       </button>

//     </div>
//   );
// }
import { useState, useEffect } from "react";
import "./BookingCms.css";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";

export default function BookingCms() {
  // 1. Declare State First
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  // NEW: Accordion States
  const [activeCard, setActiveCard] = useState(0); // 0 = first main card open
  const [activeSection, setActiveSection] = useState(-1); // -1 = all subcards closed initially

  const stripHtml = (html) => {
    if (!html) return "";
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.innerText;
  };

  // 2. Load Data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/booking");
      const backendData = res.data?.data || res.data || {};

      let merged = {
        title: backendData.title || "",
        sections: backendData.sections || [],
      };

      merged = fixImageUrls(merged);
      setData(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ===== HANDLERS =====

  const handleChange = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setChangedData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSection = (i, field, value) => {
    setData((prev) => {
      const updated = [...prev.sections];
      updated[i] = { ...updated[i], [field]: value };
      return { ...prev, sections: updated };
    });

    setChangedData((prev) => {
      const updatedChanged = [...(prev.sections || [])];
      if (!updatedChanged[i]) updatedChanged[i] = {};

      updatedChanged[i][field] = value;
      return { ...prev, sections: updatedChanged };
    });
  };

  const handleImage = (i, file) => {
    setFiles((prev) => ({
      ...prev,
      [`sections_${i}`]: file,
    }));

    const url = URL.createObjectURL(file);

    setData((prev) => {
      const updated = [...prev.sections];
      updated[i] = { ...updated[i], image: url };
      return { ...prev, sections: updated };
    });

    setChangedData((prev) => {
      const updatedChanged = [...(prev.sections || [])];
      if (!updatedChanged[i]) updatedChanged[i] = {};

      updatedChanged[i].image = `sections_${i}`;
      return { ...prev, sections: updatedChanged };
    });
  };

  const addSection = () => {
    const newItem = {
      name: "New Section",
      image: "",
      desc: "",
      button: "BOOK NOW",
    };

    setData((prev) => ({ ...prev, sections: [...prev.sections, newItem] }));
    setChangedData((prev) => ({
      ...prev,
      sections: [...(prev.sections || []), {}],
    }));
    
    // Automatically open the newly created section subcard
    if (data && data.sections) {
      setActiveSection(data.sections.length);
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(changedData));

      Object.keys(files).forEach((key) => {
        formData.append(key, files[key]);
      });

      await api.post("/api/admin/cms/booking", formData);

      await fetchData(); 

      toast.success("Booking CMS updated successfully!");

      setChangedData({});
      setFiles({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    }
  };

  if (loading) return <div className="booking-loading-state">Loading Booking Data...</div>;
  if (!data) return null;

  return (
    <div className="booking-cms-container">
      
      <div className="booking-cms-header-bar">
        <h1>Booking Content</h1>
      </div>

      {/* PAGE TITLE SECTION */}
      <div className={`booking-cms-card ${activeCard === 0 ? "active" : ""}`}>
        <div 
          className="booking-card-heading booking-accordion-header"
          onClick={() => setActiveCard(activeCard === 0 ? -1 : 0)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right booking-accordion-icon"></i>
            Page Header
          </h2>
          <div className="booking-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="booking-info-icon">i</i>
            <span className="booking-tooltip-text">Main title displayed at the top of the Booking page.</span>
          </div>
        </div>

        <div className={`booking-accordion-content ${activeCard === 0 ? "open" : ""}`}>
          <div className="booking-input-group">
            <label className="booking-field-label">Main Page Title</label>
            <ReactQuill
              value={data.title || ""}
              onChange={(value) => handleChange("title", value)}
              placeholder="e.g. Booking Facilities"
            />
          </div>
        </div>
      </div>

      {/* BOOKING SECTIONS */}
      <div className={`booking-cms-card ${activeCard === 1 ? "active" : ""}`}>
        <div 
          className="booking-card-heading booking-accordion-header"
          onClick={() => setActiveCard(activeCard === 1 ? -1 : 1)}
        >
          <h2>
            <i className="fa-solid fa-chevron-right booking-accordion-icon"></i>
            Booking Sections / Facilities
          </h2>
          <div className="booking-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="booking-info-icon">i</i>
            <span className="booking-tooltip-text">Manage the individual facilities available for booking.</span>
          </div>
        </div>

        <div className={`booking-accordion-content ${activeCard === 1 ? "open" : ""}`}>
          {data.sections.map((s, i) => (
            <div key={i} className={`booking-cms-subcard ${activeSection === i ? "active" : ""}`}>
              
              {/* SUBCARD ACCORDION HEADER */}
              <div 
                className="booking-accordion-header"
                onClick={() => setActiveSection(activeSection === i ? -1 : i)}
              >
                <h4 className="booking-subcard-title">
                  <i className="fa-solid fa-chevron-right booking-accordion-icon"></i>
                  {stripHtml(s.name) || `Facility #${i + 1}`}
                </h4>
              </div>

              {/* SUBCARD ACCORDION CONTENT */}
              <div className={`booking-accordion-content ${activeSection === i ? "open" : ""}`}>
                {/* IMAGE UPLOAD */}
                <div className="booking-input-group">
                  <label className="booking-field-label">Facility Cover Image</label>
                  <div className="booking-media-upload-wrapper">
                    {s.image ? (
                      <img src={s.image} className="booking-preview-img" alt="section preview" />
                    ) : (
                      <div className="booking-placeholder-img">No Image</div>
                    )}
                    <input
                      type="file"
                      className="booking-file-input"
                      accept="image/*"
                      onChange={(e) => handleImage(i, e.target.files[0])}
                    />
                  </div>
                </div>

                {/* TEXT FIELDS */}
                <div className="booking-grid-row">
                  <div className="booking-input-group">
                    <label className="booking-field-label">Facility Name</label>
                    <ReactQuill
                      value={s.name || ""}
                      onChange={(value) => handleSection(i, "name", value)}
                      placeholder="e.g. Theatre, Classroom..."
                    />
                  </div>

                  <div className="booking-input-group">
                    <label className="booking-field-label">Button Text</label>
                    <ReactQuill
                      value={s.button || ""}
                      onChange={(value) => handleSection(i, "button", value)}
                      placeholder="e.g. BOOK NOW"
                    />
                  </div>
                </div>

                <div className="booking-input-group">
                  <label className="booking-field-label">Facility Description</label>
                  <ReactQuill
                    value={s.desc || ""}
                    onChange={(value) => handleSection(i, "desc", value)}
                    placeholder="Describe the facility..."
                  />
                </div>
              </div>
            </div>
          ))}

          <button className="booking-add-btn" onClick={addSection}>
            <span><i className="fa-solid fa-plus"></i></span> Add New Booking Section
          </button>
        </div>
      </div>

      {/* BOTTOM SAVE BAR */}
      <div className="booking-cms-footer-bar">
        <button className="booking-save-btn booking-large" onClick={handleSave}>
          Save All Changes
        </button>
      </div>
      
    </div>
  );
}