import { useState } from "react";
import "./FlashbackCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
export default function FlashbackCms() {




  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/cms/flashback");

      const backendData = res.data?.data || res.data || {};

      let merged = deepMerge(defaultData, backendData);

      merged.items = backendData.items?.length
        ? backendData.items
        : defaultData.items;

      merged = fixImageUrls(merged);

      setData(merged);

    } catch (err) {
      console.error(err);
    }
    finally {
  setLoading(false);
}
  };

 const defaultData = {
  title: "<p>Flashback</p>",
  year: "<p>2024</p>",

  items: [
    {
      title: "<p>Mere Desh Ke Gaon</p>",
      date: "<p>Nov 04, 2022</p>",
      description: "<p>Description here...</p>",
      type: ["rural", "india"], //   ADD THIS
      image: "/assets/flashback-1.png"
    },
    {
      title: "<p>Baki Itihas</p>",
      date: "<p>Nov 04, 2022</p>",
      description: "<p>Description here...</p>",
      type: ["history"], //   ADD THIS
      image: "/assets/flashback-2.png"
    }
  ]
};
  const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
  const [changedData, setChangedData] = useState({});
  const [files, setFiles] = useState({});

  const handleChange = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));

    setChangedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

const handleItemChange = (index, field, value) => {
  const updated = [...data.items];
  updated[index][field] = value;

  setData(prev => ({ ...prev, items: updated }));

  //   data fallback hata diya
  const updatedChanged = [...(changedData.items || [])];

  if (!updatedChanged[index]) updatedChanged[index] = {};

  updatedChanged[index][field] = value;

  setChangedData(prev => ({
    ...prev,
    items: updatedChanged
  }));
};

 const handleImage = (index, file) => {
  setFiles(prev => ({
    ...prev,
    [index]: file
  }));

  const url = URL.createObjectURL(file);

  const updated = [...data.items];
  updated[index].image = url;

  setData(prev => ({ ...prev, items: updated }));

  const updatedChanged = [...(changedData.items || [])];

  if (!updatedChanged[index]) updatedChanged[index] = {};

  //   backend ke liye key
  updatedChanged[index].image = index.toString();

  setChangedData(prev => ({
    ...prev,
    items: updatedChanged
  }));
};

const addItem = () => {
  const newItem = {
    title: "<p>New Item</p>",
    date: "<p></p>",
    description: "<p></p>",
    type: [], //   IMPORTANT
    image: ""
  };

  setData(prev => ({
    ...prev,
    items: [...prev.items, newItem]
  }));

  setChangedData(prev => ({
    ...prev,
    items: [...(prev.items || []), newItem]
  }));
};
  const handleSave = async () => {
    try {
      const formData = new FormData();

      formData.append("data", JSON.stringify(changedData));
      console.log(files)
     Object.keys(files).forEach((key) => {
  formData.append("images", files[key]);
  formData.append("imageIndexes", key); //   IMPORTANT
});

      await api.post("/api/admin/cms/flashback", formData);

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

      <h1>Flashback CMS</h1>

      {/* HEADER */}
     <div className="cms-card">
  <h2>Header Section</h2>

  <ReactQuill
    value={data.title}
    onChange={(value) => handleChange("title", value)}
  />

  <ReactQuill
    value={data.year}
    onChange={(value) => handleChange("year", value)}
  />
</div>

      {/* ITEMS GRID */}
      <div className="cms-card">
        <h2>Flashback Items</h2>

        {data.items.map((item, i) => (
  <div key={i} className="cms-subcard">

    <img src={item.image} className="preview-img" />

    <input
      type="file"
      onChange={(e) => handleImage(i, e.target.files[0])}
    />

    <input
  placeholder="Enter types (comma separated)"
  value={(item.type || []).join(",")}
  onChange={(e) =>
    handleItemChange(
      i,
      "type",
      e.target.value.split(",").map(t => t.trim())
    )
  }
/>

    {/* TITLE */}
    <ReactQuill
      value={item.title}
      onChange={(value) => handleItemChange(i, "title", value)}
    />

    {/* DATE */}
    <ReactQuill
      value={item.date}
      onChange={(value) => handleItemChange(i, "date", value)}
    />

    {/*   DESCRIPTION */}
    <ReactQuill
      value={item.description || ""}
      onChange={(value) => handleItemChange(i, "description", value)}
    />

 



{/*   TYPE INPUT */}
<input
  placeholder="Enter Category (comma separated)"
  value={(item.type || []).join(",")}
  onChange={(e) =>
    handleItemChange(
      i,
      "type",
      e.target.value.split(",").map(t => t.trim())
    )
  }
/>

  </div>
))}

        <button className="add-btn" onClick={addItem}>
          + Add New Item
        </button>

      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>

    </div>
  );
}