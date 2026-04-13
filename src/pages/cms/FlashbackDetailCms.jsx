import { useState } from "react";
import "./FlashbackCms.css";
import { useEffect } from "react";
import api from "../../services/api";
import { deepMerge, fixImageUrls } from "../../utils/cmsHelpers";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
export default function FlashbackDetailCms(){


useEffect(()=>{
  fetchData();
},[]);

const fetchData = async () => {
  try {
    const res = await api.get("/api/admin/cms/flashbackDetails");

    const backendData = res.data?.data || res.data || {};

    let merged = deepMerge(defaultData, backendData);

    merged.books = backendData.books?.length
      ? backendData.books
      : defaultData.books;

    merged.related = backendData.related?.length
      ? backendData.related
      : defaultData.related;

    merged = fixImageUrls(merged);

    setData(merged);

  } catch (err) {
    console.error(err);
  }
};

 const defaultData = {
  books:[
    {
      title:"Baaki Itihas",
      image:"/assets/book-1.png",
      paragraphs:["Paragraph 1","Paragraph 2"]
    }
  ],
  related:[
    {
      title:"Batuki Nonyara",
      image:"/assets/related-1.png"
    }
  ]
};

const [data,setData]=useState(defaultData);
const [changedData,setChangedData]=useState({});
const [files,setFiles]=useState({});

  // ===== HANDLERS =====

 const handleBook=(i,field,value)=>{
  const updated=[...data.books];
  updated[i][field]=value;

  setData(prev=>({...prev,books:updated}));

  const updatedChanged=[...(changedData.books || data.books)];
  updatedChanged[i][field]=value;

  setChangedData(prev=>({
    ...prev,
    books: updatedChanged
  }));
};

  const handleBookImage=(i,file)=>{
  setFiles(prev=>({
    ...prev,
    [`books_${i}`]: file
  }));

  if (data.books[i].image && typeof data.books[i].image === 'string' && data.books[i].image.startsWith("blob:")) {
    URL.revokeObjectURL(data.books[i].image);
  }

  const url=URL.createObjectURL(file);

  const updated=[...data.books];
  updated[i].image=url;

  setData(prev=>({...prev,books:updated}));

  const updatedChanged=[...(changedData.books || data.books)];
  updatedChanged[i].image=`books_${i}`;

  setChangedData(prev=>({
    ...prev,
    books: updatedChanged
  }));
};

  const handleParagraph=(bookIndex,pIndex,value)=>{
  const updated=[...data.books];
  updated[bookIndex].paragraphs[pIndex]=value;

  setData(prev=>({...prev,books:updated}));

  const updatedChanged=[...(changedData.books || data.books)];
  updatedChanged[bookIndex].paragraphs[pIndex]=value;

  setChangedData(prev=>({
    ...prev,
    books: updatedChanged
  }));
};

  const addParagraph=(i)=>{
  const updated=[...data.books];
  updated[i].paragraphs.push("New paragraph");

  setData(prev=>({...prev,books:updated}));

  setChangedData(prev=>({
    ...prev,
    books: updated
  }));
};

 const handleRelated=(i,field,value)=>{
  const updated=[...data.related];
  updated[i][field]=value;

  setData(prev=>({...prev,related:updated}));

  const updatedChanged=[...(changedData.related || data.related)];
  updatedChanged[i][field]=value;

  setChangedData(prev=>({
    ...prev,
    related: updatedChanged
  }));
};

  const handleRelatedImage=(i,file)=>{
  setFiles(prev=>({
    ...prev,
    [`related_${i}`]: file
  }));

  const url=URL.createObjectURL(file);

  const updated=[...data.related];
  updated[i].image=url;

  setData(prev=>({...prev,related:updated}));

  const updatedChanged=[...(changedData.related || data.related)];
  updatedChanged[i].image=url;

  setChangedData(prev=>({
    ...prev,
    related: updatedChanged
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

    await api.post("/api/admin/cms/flashbackDetails", formData);

    alert("Updated  ");

    setChangedData({});
    setFiles({});

  } catch (err) {
    console.error(err);
  }
};

  return (
    <div className="cms-container">

      <h1>Flashback CMS</h1>

      {/* ===== BOOKS ===== */}
      {data.books.map((b,i)=>(
        <div key={i} className="cms-card">

          <h2>Book {i+1}</h2>

          <img src={b.image} className="preview-img"/>

          <input
            type="file"
            onChange={(e)=>handleBookImage(i,e.target.files[0])}
          />

          <ReactQuill
            value={b.title}
            onChange={(value)=>handleBook(i,"title",value)}
            placeholder="Book Title"
          />

          <h4>Paragraphs</h4>

          {b.paragraphs.map((p,j)=>(
            <ReactQuill
              key={j}
              value={p}
              onChange={(value)=>handleParagraph(i,j,value)}
            />
          ))}

          <button className="add-btn" onClick={()=>addParagraph(i)}>
            + Add Paragraph
          </button>

        </div>
      ))}

      {/* ===== RELATED BOOKS ===== */}
      <div className="cms-card">
        <h2>Related Books (Bottom Section)</h2>

        {data.related.map((r,i)=>(
          <div key={i} className="cms-subcard">

            <img src={r.image} className="preview-img"/>

            <input
              type="file"
              onChange={(e)=>handleRelatedImage(i,e.target.files[0])}
            />

            <ReactQuill
              value={r.title}
              onChange={(value)=>handleRelated(i,"title",value)}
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