import { useState } from "react";
import "./ContactCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
export default function ContactCms(){


useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/contact");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData || {});

    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  }
  finally{
    setLoading(false);
  }
};

 const defaultData = {
  heroImage:"/assets/contact-hero.png",
  contactImage:"/assets/contact-1.png",
  formImage:"/assets/contact-2.png",

  contact:{
    title:"Contact Us",
    org:"INT Aditya Birla Centre for Performing Arts",
    address:"Indian National Theatre...",
    phone:"022 - XXXX XXXX",
    boxOffice:"022 - XXXX XXXX",
    email:"corporate@intabcpa.com"
  },

  media:{
    title:"Media Enquiries",
    desc:"For press requests...",
    email:"corporate@intabcpa.com"
  }
};

const [data,setData]=useState(null);
const [loading, setLoading] = useState(true);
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
      ...(prev[section] || {}),
      [field]:value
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

 const handleSave = async () => {
  try {
    const formData = new FormData();

    formData.append("data", JSON.stringify(changedData));
    console.log(files)

    Object.keys(files).forEach((key)=>{
      formData.append(key, files[key]);
    });

    await api.post("/api/admin/cms/contact", formData);

    toast.success("Updated");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};
if (loading) return <p>Loading...</p>;
if (!data) return null;   

  return (
    <div className="cms-container">

      <h1>Contact CMS</h1>

      {/* HERO IMAGE */}
      <div className="cms-card">
        <h2>Top Banner Image</h2>

        <img src={data.heroImage} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("heroImage",e.target.files[0])}
        />
      </div>

      {/* CONTACT IMAGE */}
      <div className="cms-card">
        <h2>Contact Section Image</h2>

        <img src={data.contactImage} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("contactImage",e.target.files[0])}
        />
      </div>

      {/* FORM SIDE IMAGE */}
      <div className="cms-card">
        <h2>Form Side Image</h2>

        <img src={data.formImage} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleImage("formImage",e.target.files[0])}
        />
      </div>

      {/* CONTACT DETAILS */}
      <div className="cms-card">
        <h2>Contact Details</h2>

        <ReactQuill
          value={data.contact.title}
          onChange={(value)=>handleChange("contact","title",value)}
          placeholder="Title"
        />

        <ReactQuill
          value={data.contact.org}
          onChange={(value)=>handleChange("contact","org",value)}
          placeholder="Organization"
        />

        <ReactQuill
          value={data.contact.address}
          onChange={(value)=>handleChange("contact","address",value)}
          placeholder="Address"
        />

        <ReactQuill
          value={data.contact.phone}
          onChange={(value)=>handleChange("contact","phone",value)}
          placeholder="Phone"
        />

        <ReactQuill
          value={data.contact.boxOffice}
          onChange={(value)=>handleChange("contact","boxOffice",value)}
          placeholder="Box Office"
        />

        <ReactQuill
          value={data.contact.email}
          onChange={(value)=>handleChange("contact","email",value)}
          placeholder="Email"
        />
      </div>

      {/* MEDIA ENQUIRY */}
      <div className="cms-card">
        <h2>Media Enquiries</h2>

        <ReactQuill
          value={data.media.title}
          onChange={(value)=>handleChange("media","title",value)}
        />

        <ReactQuill
          value={data.media.desc}
          onChange={(value)=>handleChange("media","desc",value)}
        />

        <ReactQuill
          value={data.media.email}
          onChange={(value)=>handleChange("media","email",value)}
        />
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}