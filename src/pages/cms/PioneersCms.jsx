import { useState } from "react";
import "./PioneersCms.css";
  import { useEffect } from "react";
import api from "../../services/api";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";
export default function PioneersCms(){



useEffect(()=>{
  fetchData();
},[]);


const defaultData = {
  hero:{
    image:"https://images.unsplash.com/photo-1506157786151-b8491531f063",
    title:"The Pioneers"
  },

  category:"Veteran Artists",

  artists:[
    {
      name:"Acharya Parvati Kumar",
      role:"Nritya Maharshi",
      image:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
      desc:"Full description..."
    }
  ],

  bottomArtists:[
    {
      name:"Atmaram Bhende",
      role:"Secretary",
      image:"https://images.unsplash.com/photo-1544005313-94ddf0286df2"
    }
  ]
};

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/pioneers");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    merged.artists = backendData.artists?.length
      ? backendData.artists
      : data.artists;

    merged.bottomArtists = backendData.bottomArtists?.length
      ? backendData.bottomArtists
      : data.bottomArtists;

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
  const [selected,setSelected]=useState(0);

 const [data,setData]=useState(null);
const [loading,setLoading]=useState(true);

  // ===== GENERIC HANDLERS =====

// ===== GENERIC HANDLERS =====

const handleChange = (section, field, value) => {
  // 1. Update UI state
  setData(prev => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value
    }
  }));

  // 2. Track ONLY changed field accurately
  setChangedData(prev => ({
    ...prev,
    [section]: {
      ...(prev[section] || {}), // Purana change retain karo
      [field]: value
    }
  }));
};

const handleHeroImage = (file) => {
  setFiles(prev => ({ ...prev, hero: file }));
  const url = URL.createObjectURL(file);

  // UI state for preview
  setData(prev => ({
    ...prev,
    hero: { ...prev.hero, image: url }
  }));

  // Changed data track only the image mapping key
  setChangedData(prev => ({
    ...prev,
    hero: { ...(prev.hero || {}), image: "hero" }
  }));
};

const handleSimple = (field, value) => {
  setData(prev => ({ ...prev, [field]: value }));

  setChangedData(prev => ({
    ...prev,
    [field]: value
  }));
};

// ===== TOP ARTISTS HANDLERS =====

const handleArtistChange = (index, field, value) => {
  // UI update
  setData(prev => {
    const updated = [...prev.artists];
    updated[index] = { ...updated[index], [field]: value };
    return { ...prev, artists: updated };
  });

  // Track ONLY changed field safely
  setChangedData(prev => {
    const existingChanges = prev.artists ? [...prev.artists] : [];
    if (!existingChanges[index]) existingChanges[index] = {};
    
    existingChanges[index][field] = value;
    
    return { ...prev, artists: existingChanges };
  });
};

const handleArtistImage = (index, file) => {
  setFiles(prev => ({ ...prev, [`artists_${index}`]: file }));
  const url = URL.createObjectURL(file);

  // UI update
  setData(prev => {
    const updated = [...prev.artists];
    updated[index] = { ...updated[index], image: url };
    return { ...prev, artists: updated };
  });

  // Track changed field
  setChangedData(prev => {
    const existingChanges = prev.artists ? [...prev.artists] : [];
    if (!existingChanges[index]) existingChanges[index] = {};
    
    existingChanges[index].image = `artists_${index}`;
    
    return { ...prev, artists: existingChanges };
  });
};

// ===== BOTTOM ARTISTS HANDLERS =====

const handleBottomChange = (index, field, value) => {
  // UI update
  setData(prev => {
    const updated = [...prev.bottomArtists];
    updated[index] = { ...updated[index], [field]: value };
    return { ...prev, bottomArtists: updated };
  });

  // Track ONLY changed field safely
  setChangedData(prev => {
    const existingChanges = prev.bottomArtists ? [...prev.bottomArtists] : [];
    if (!existingChanges[index]) existingChanges[index] = {};
    
    existingChanges[index][field] = value;
    
    return { ...prev, bottomArtists: existingChanges };
  });
};

const handleBottomImage = (index, file) => {
  setFiles(prev => ({ ...prev, [`bottomArtists_${index}`]: file }));
  const url = URL.createObjectURL(file);

  // UI update
  setData(prev => {
    const updated = [...prev.bottomArtists];
    updated[index] = { ...updated[index], image: url };
    return { ...prev, bottomArtists: updated };
  });

  // Track changed field
  setChangedData(prev => {
    const existingChanges = prev.bottomArtists ? [...prev.bottomArtists] : [];
    if (!existingChanges[index]) existingChanges[index] = {};
    
    existingChanges[index].image = `bottomArtists_${index}`;
    
    return { ...prev, bottomArtists: existingChanges };
  });
};

const addNewArtist = () => {
  const newArtist = {
    name: "",
    role: "",
    image: "",
    desc: ""
  };

  setData(prev => ({
    ...prev,
    artists: [...prev.artists, newArtist]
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

    await api.post("/api/admin/cms/pioneers", formData);

    toast.success("Updated  ");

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

      <h1>Pioneers CMS</h1>

      {/* HERO */}
      <div className="cms-card">
        <h2>Hero Section</h2>

        <img src={data.hero.image} className="preview-img"/>

        <input
          type="file"
          onChange={(e)=>handleHeroImage(e.target.files[0])}
        />

        <ReactQuill
          value={data.hero.title}
          onChange={(value)=>handleChange("hero","title",value)}
        />
      </div>

      {/* CATEGORY */}
      <div className="cms-card">
        <h2>Category</h2>

        <ReactQuill
          value={data.category}
          onChange={(value)=>handleSimple("category",value)}
        />
      </div>

      {/* TOP ARTISTS */}
      <div className="cms-card">
        <h2>Top Artists</h2>

        {data.artists.map((a,i)=>(
          <div key={i} className="cms-subcard">

            <h3>Artist {i+1}</h3>

            <img src={a.image} className="preview-img"/>

            <input type="file"
              onChange={(e)=>handleArtistImage(i,e.target.files[0])}
            />

            <ReactQuill
              value={a.name}
              onChange={(value)=>handleArtistChange(i,"name",value)}
              placeholder="Name"
            />

            <ReactQuill
              value={a.role}
              onChange={(value)=>handleArtistChange(i,"role",value)}
              placeholder="Role"
            />

            <ReactQuill
              value={a.desc}
              onChange={(value)=>handleArtistChange(i,"desc",value)}
              placeholder="Full Description"
            />

            <button onClick={()=>setSelected(i)}>
              Select This Artist
            </button>

          </div>
        ))}
      </div>

      {/* SELECTED PREVIEW */}
     

      {/* BOTTOM ARTISTS */}
      <div className="cms-card">
        <h2>Bottom Artists</h2>

        {data.bottomArtists.map((b,i)=>(
          <div key={i} className="cms-subcard">

            <img src={b.image} className="preview-img"/>

            <input
              type="file"
              onChange={(e)=>handleBottomImage(i,e.target.files[0])}
            />

            <ReactQuill
              value={b.name}
              onChange={(value)=>handleBottomChange(i,"name",value)}
            />

            <ReactQuill
              value={b.role}
              onChange={(value)=>handleBottomChange(i,"role",value)}
            />
            <ReactQuill
              value={b.desc}
              onChange={(value)=>handleBottomChange(i,"desc",value)}
            />

          </div>
        ))}
      </div>

   <button className="add-pioneer-btn" onClick={addNewArtist}>
  + Add New Pioneer
</button>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}