// // import { useState } from "react";
// // import "./GalleryAdd.css";
// // import api from "../../services/api";

// // export default function GalleryAdd() {

// //   const [gallery, setGallery] = useState({
// //     title: "",
// //     type: "image",
// //   items: [
// //   {
// //     type: "image",
// //     title: "",
// //     embaddedUrl: "",
// //     images: [],
// //     preview: [],
// //     thumbnailIndex: null,   // 👈 ADD
// //     thumbnailFile: null,    // 👈 ADD (for custom upload)
// //     thumbnailPreview: ""    // 👈 ADD
// //   }
// // ]
// //   });

// //   // ===== HANDLE ROOT =====
// //   const handleRootChange = (field, value) => {
// //     setGallery(prev => ({ ...prev, [field]: value }));
// //   };

// //   // ===== HANDLE ITEM =====
// //   const handleItemChange = (index, field, value) => {
// //     const updated = [...gallery.items];
// //     updated[index][field] = value;
// //     setGallery(prev => ({ ...prev, items: updated }));
// //   };

// //   const selectThumbnail = (itemIndex, imgIndex) => {
// //   const updated = [...gallery.items];

// //   updated[itemIndex].thumbnailIndex = imgIndex;
// //   updated[itemIndex].thumbnailFile = null; // reset custom

// //   setGallery(prev => ({ ...prev, items: updated }));
// // };

// // const handleThumbnailUpload = (index, file) => {
// //   const updated = [...gallery.items];

// //   updated[index].thumbnailFile = file;
// //   updated[index].thumbnailPreview = URL.createObjectURL(file);
// //   updated[index].thumbnailIndex = null; // reset selection

// //   setGallery(prev => ({ ...prev, items: updated }));
// // };

// //   // ===== ADD NEW ITEM =====
// //   const addItem = () => {
// //     setGallery(prev => ({
// //       ...prev,
// //       items: [
// //         ...prev.items,
// //         {
// //   type: prev.type,
// //   title: "",
// //   embaddedUrl: "",
// //   images: [],
// //   preview: [],
// //   thumbnailIndex: null,
// //   thumbnailFile: null,
// //   thumbnailPreview: ""
// // }
// //       ]
// //     }));
// //   };

// //   // ===== HANDLE MULTIPLE FILES =====
// //   const handleFiles = (index, files) => {
// //     const updated = [...gallery.items];

// //     const fileArr = Array.from(files);
// //     const previews = fileArr.map(file => URL.createObjectURL(file));

// //     updated[index].images = fileArr;
// //     updated[index].preview = previews;

// //     setGallery(prev => ({ ...prev, items: updated }));
// //   };

// //   // ===== SUBMIT =====
// //   const handleSubmit = async () => {
// //     try {
// //       const formData = new FormData();

// //       const data = {
// //         title: gallery.title,
// //         type: gallery.type,
// //         items: gallery.items.map(item => ({
// //           type: item.type,
// //           title: item.title,
// //           embaddedUrl: item.embaddedUrl,
// //           images: item.images.map(() => ({
// //             caption: "",
// //             altText: ""
// //           }))
// //         }))
// //       };

// //       formData.append("data", JSON.stringify(data));

// //       // ===== FILE APPEND =====
// //       gallery.items.forEach((item, i) => {
// //         item.images.forEach((file, j) => {
// //           formData.append(`items_${i}_images_${j}`, file);
// //         });
// //       });

// //       await api.post("/api/admin/cms/gallery/upload-images", formData);

// //       alert("Uploaded  ");

// //     } catch (err) {
// //       console.error(err);
// //     }
// //   };

// //   return (
// //     <div className="gallery-container">

      

// //       <h1>Create Gallery</h1>

// //       {/* TITLE */}
// //       <input
// //         placeholder="Gallery Title"
// //         value={gallery.title}
// //         onChange={(e) => handleRootChange("title", e.target.value)}
// //       />

// //       {/* TYPE */}
// //       <select
// //         value={gallery.type}
// //         onChange={(e) => handleRootChange("type", e.target.value)}
// //       >
// //         <option value="image">Image Gallery</option>
// //         <option value="video">Video Gallery</option>
// //       </select>

// //       {/* ITEMS */}
// //       {gallery.items.map((item, index) => (
// //         <div key={index} className="gallery-item">

// //           <h3>Item {index + 1}</h3>

// //           <input
// //             placeholder="Item Title"
// //             value={item.title}
// //             onChange={(e) =>
// //               handleItemChange(index, "title", e.target.value)
// //             }
// //           />

// //           {/* VIDEO EMBED */}
// //           {gallery.type === "video" && (
// //             <input
// //               placeholder="YouTube Embed URL"
// //               value={item.embaddedUrl}
// //               onChange={(e) =>
// //                 handleItemChange(index, "embaddedUrl", e.target.value)
// //               }
// //             />
// //           )}

// //           {/* IMAGE UPLOAD */}
// //           {gallery.type === "image" && (
// //             <>
// //               <input
// //                 type="file"
// //                 multiple
// //                 accept="image/*"
// //                 onChange={(e) => handleFiles(index, e.target.files)}
// //               />

// //               {/* PREVIEW */}
// //               <div className="preview-grid">
// //                 {item.preview.map((src, i) => (
// //                   <img key={i} src={src} alt="" />
// //                 ))}
// //               </div>
// //             </>
// //           )}

// //         </div>

        
// //       ))}
      

// //       <button onClick={addItem}>+ Add Item</button>

// //       <button onClick={handleSubmit}>
// //         Upload Gallery
// //       </button>

    
    
// //     </div>
// //   );
// // }

// // __________________new bk______________________


// import { useState } from "react";
// import "./GalleryAdd.css";
// import api from "../../services/api";

// export default function GalleryAdd() {

//   const [gallery, setGallery] = useState({
//     title: "",
//     type: "image",
//     thumbnail: null,          //   NEW
//     thumbnailPreview: "",     //   NEW
//     items: [
//       {
//         type: "image",
//         title: "",
//         embaddedUrl: "",
//         images: [],
//         preview: []
//       }
//     ]
//   });

//   // ===== HANDLE ROOT =====
//   const handleRootChange = (field, value) => {
//     setGallery(prev => ({ ...prev, [field]: value }));
//   };

//   // ===== THUMBNAIL UPLOAD =====
//   const handleGalleryThumbnail = (file) => {
//     setGallery(prev => ({
//       ...prev,
//       thumbnail: file,
//       thumbnailPreview: URL.createObjectURL(file)
//     }));
//   };

//   // ===== HANDLE ITEM =====
//   const handleItemChange = (index, field, value) => {
//     const updated = [...gallery.items];
//     updated[index][field] = value;
//     setGallery(prev => ({ ...prev, items: updated }));
//   };

//   // ===== ADD NEW ITEM =====
//   const addItem = () => {
//     setGallery(prev => ({
//       ...prev,
//       items: [
//         ...prev.items,
//         {
//           type: prev.type,
//           title: "",
//           embaddedUrl: "",
//           images: [],
//           preview: []
//         }
//       ]
//     }));
//   };

//   // ===== HANDLE MULTIPLE FILES =====
//   const handleFiles = (index, files) => {
//     const updated = [...gallery.items];

//     const fileArr = Array.from(files);
//     const previews = fileArr.map(file => URL.createObjectURL(file));

//     updated[index].images = fileArr;
//     updated[index].preview = previews;

//     setGallery(prev => ({ ...prev, items: updated }));
//   };

//   // ===== SUBMIT =====
//   const handleSubmit = async () => {
//     try {
//       const formData = new FormData();

//       const data = {
//         title: gallery.title,
//         type: gallery.type,
//         hasThumbnail: !!gallery.thumbnail, //   NEW
//         items: gallery.items.map(item => ({
//           type: item.type,
//           title: item.title,
//           embaddedUrl: item.embaddedUrl,
//           images: item.images.map(() => ({
//             caption: "",
//             altText: ""
//           }))
//         }))
//       };

//       formData.append("data", JSON.stringify(data));

//       // ===== FILE APPEND =====
//       gallery.items.forEach((item, i) => {
//         item.images.forEach((file, j) => {
//           formData.append(`items_${i}_images_${j}`, file);
//         });
//       });

//       //   THUMBNAIL APPEND
//       if (gallery.thumbnail) {
//         formData.append("gallery_thumbnail", gallery.thumbnail);
//       }

//       await api.post("/api/admin/cms/gallery/upload-images", formData);

//       alert("Uploaded  ");

//     } catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <div className="gallery-container">

//       <h1>Create Gallery</h1>

//       {/* TITLE */}
//       <input
//         placeholder="Gallery Title"
//         value={gallery.title}
//         onChange={(e) => handleRootChange("title", e.target.value)}
//       />

//       {/* TYPE */}
//       <select
//         value={gallery.type}
//         onChange={(e) => handleRootChange("type", e.target.value)}
//       >
//         <option value="image">Image Gallery</option>
//         <option value="video">Video Gallery</option>
//       </select>

//       {/*   GALLERY THUMBNAIL (ONLY ONE) */}
//       <div style={{ margin: "15px 0" }}>
//         <p><b>Upload Gallery Thumbnail</b></p>
//         <input
//           type="file"
//           accept="image/*"
//           onChange={(e) => handleGalleryThumbnail(e.target.files[0])}
//         />

//         {gallery.thumbnailPreview && (
//           <div>
//             <img src={gallery.thumbnailPreview} width="150" />
//           </div>
//         )}
//       </div>

//       {/* ITEMS */}
//       {gallery.items.map((item, index) => (
//         <div key={index} className="gallery-item">

//           <h3>Item {index + 1}</h3>

//           <input
//             placeholder="Item Title"
//             value={item.title}
//             onChange={(e) =>
//               handleItemChange(index, "title", e.target.value)
//             }
//           />

//           {/* VIDEO EMBED */}
//           {gallery.type === "video" && (
//             <input
//               placeholder="YouTube Embed URL"
//               value={item.embaddedUrl}
//               onChange={(e) =>
//                 handleItemChange(index, "embaddedUrl", e.target.value)
//               }
//             />
//           )}

//           {/* IMAGE UPLOAD */}
//           {gallery.type === "image" && (
//             <>
//               <input
//                 type="file"
//                 multiple
//                 accept="image/*"
//                 onChange={(e) => handleFiles(index, e.target.files)}
//               />

//               {/* PREVIEW */}
//               <div className="preview-grid">
//                 {item.preview.map((src, i) => (
//                   <img key={i} src={src} alt="" />
//                 ))}
//               </div>
//             </>
//           )}

//         </div>
//       ))}

//       <button onClick={addItem}>+ Add Item</button>

//       <button onClick={handleSubmit}>
//         Upload Gallery
//       </button>

//     </div>
//   );
// }



import { useState } from "react";
import "./GalleryAdd.css";
import api from "../../services/api";
import { toast } from "react-toastify";

const buildEmptyItem = (defaultType = "image") => ({
  type: defaultType,
  title: "",
  date: new Date().toISOString().split("T")[0],
  thumbnailFile: null,
  thumbnailPreview: "",
  embaddedUrl: "",
  images: []
});

export default function GalleryAdd() {
  const [gallery, setGallery] = useState({
    title: "",
    type: "image",
    category: "",
    year: new Date().getFullYear().toString(),
    items: [buildEmptyItem("image")]
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleRootChange = (field, value) => {
    setGallery(prev => ({ ...prev, [field]: value }));
  };

  const addItem = () => {
    setGallery(prev => ({
      ...prev,
      items: [...prev.items, buildEmptyItem(prev.type)]
    }));
  };

  const removeItem = (index) => {
    setGallery(prev => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index)
    }));
  };

  const updateItem = (index, field, value) => {
    setGallery(prev => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const updateItemType = (index, value) => {
    setGallery(prev => {
      const items = [...prev.items];
      items[index] = {
        ...items[index],
        type: value,
        embaddedUrl: value === "video" ? items[index].embaddedUrl : "",
        images: value === "image" ? items[index].images : [],
        thumbnailFile: items[index].thumbnailFile,
        thumbnailPreview: items[index].thumbnailPreview
      };
      return { ...prev, items };
    });
  };

  const handleThumbnailFile = (index, file) => {
    updateItem(index, "thumbnailFile", file);
    updateItem(index, "thumbnailPreview", URL.createObjectURL(file));
  };

  const handleMultipleImages = (index, files) => {
    const imageFiles = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      caption: "",
      altText: ""
    }));

    setGallery(prev => {
      const items = [...prev.items];
      items[index] = {
        ...items[index],
        images: [...items[index].images, ...imageFiles]
      };
      return { ...prev, items };
    });
  };

  const updateImageMeta = (itemIndex, imageIndex, field, value) => {
    setGallery(prev => {
      const items = [...prev.items];
      const images = [...items[itemIndex].images];
      images[imageIndex] = { ...images[imageIndex], [field]: value };
      items[itemIndex] = { ...items[itemIndex], images };
      return { ...prev, items };
    });
  };

  const removeImage = (itemIndex, imageIndex) => {
    setGallery(prev => {
      const items = [...prev.items];
      items[itemIndex] = {
        ...items[itemIndex],
        images: items[itemIndex].images.filter((_, idx) => idx !== imageIndex)
      };
      return { ...prev, items };
    });
  };

  const validateGallery = () => {
    if (!gallery.title.trim()) return "Gallery title is required.";
    if (!gallery.category.trim()) return "Gallery category is required.";
    if (!gallery.year.trim()) return "Gallery year is required.";

    if (!gallery.items.length) return "Add at least one gallery item.";

    for (let index = 0; index < gallery.items.length; index += 1) {
      const item = gallery.items[index];
      if (!item.title.trim()) return `Item ${index + 1}: title is required.`;
      if (!item.date) return `Item ${index + 1}: date is required.`;
      if (!item.thumbnailFile) return `Item ${index + 1}: thumbnail file is required.`;
      if (item.type === "video" && !item.embaddedUrl.trim()) {
        return `Item ${index + 1}: embedded video URL is required for video items.`;
      }
      if (item.type === "image" && !item.images.length) {
        return `Item ${index + 1}: add at least one image for image items.`;
      }
    }

    return "";
  };

  const handleSubmit = async () => {
    setError("");
    const validationError = validateGallery();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      const submissionData = {
        title: gallery.title,
        type: gallery.type,
        category: gallery.category,
        year: gallery.year,
        items: gallery.items.map(item => ({
          type: item.type,
          title: item.title,
          date: item.date,
          thumbnail: "",
          embaddedUrl: item.type === "video" ? item.embaddedUrl : "",
          images: item.type === "image" ? item.images.map(img => ({
            url: "",
            caption: img.caption,
            altText: img.altText
          })) : []
        }))
      };

      formData.append("data", JSON.stringify(submissionData));

      gallery.items.forEach((item, itemIndex) => {
        if (item.thumbnailFile) {
          formData.append(`items_${itemIndex}_thumbnail`, item.thumbnailFile);
        }
        if (item.type === "image") {
          item.images.forEach((img, imageIndex) => {
            if (img.file) {
              formData.append(`items_${itemIndex}_images_${imageIndex}`, img.file);
            }
          });
        }
      });

      await api.post("/api/admin/cms/gallery", formData);
      toast.success("Gallery saved successfully  ");
      setGallery({
        title: "",
        type: "image",
        category: "",
        year: new Date().getFullYear().toString(),
        items: [buildEmptyItem("image")]
      });
    } catch (err) {
      console.error("Upload failed", err);
      setError("Failed to save gallery. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="gallery-container">
      <div className="gallery-form">
        <h1>Create Gallery</h1>

        {error && <div className="form-error">{error}</div>}

        <input
          placeholder="Gallery Title"
          value={gallery.title}
          onChange={e => handleRootChange("title", e.target.value)}
        />

        <input
          placeholder="Gallery Category"
          value={gallery.category}
          onChange={e => handleRootChange("category", e.target.value)}
        />

        <div className="button-row">
          <select value={gallery.type} onChange={e => handleRootChange("type", e.target.value)}>
            <option value="image">Image Gallery</option>
            <option value="video">Video Gallery</option>
          </select>
          <input
            placeholder="Year"
            value={gallery.year}
            onChange={e => handleRootChange("year", e.target.value)}
          />
        </div>

        {gallery.items.map((item, index) => (
          <div key={index} className="cms-subcard">
            <div className="item-actions">
              <h3>{item.type.toUpperCase()} Item #{index + 1}</h3>
              <button type="button" className="remove-button" onClick={() => removeItem(index)}>
                Remove Item
              </button>
            </div>

            <div className="button-row">
              <select value={item.type} onChange={e => updateItemType(index, e.target.value)}>
                <option value="image">Image Collection</option>
                <option value="video">Video Collection</option>
              </select>
              <input
                type="date"
                value={item.date}
                onChange={e => updateItem(index, "date", e.target.value)}
              />
            </div>

            <input
              placeholder="Item Title"
              value={item.title}
              onChange={e => updateItem(index, "title", e.target.value)}
            />

            <div>
              <p><b>Thumbnail</b></p>
              {item.thumbnailPreview && (
                <img src={item.thumbnailPreview} alt="Thumbnail preview" className="preview-img" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={e => handleThumbnailFile(index, e.target.files[0])}
              />
            </div>

            {item.type === "video" ? (
              <input
                placeholder="YouTube/Vimeo embed URL"
                value={item.embaddedUrl}
                onChange={e => updateItem(index, "embaddedUrl", e.target.value)}
              />
            ) : (
              <div className="image-collection-zone">
                <p><b>Collection Images</b></p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={e => handleMultipleImages(index, e.target.files)}
                />

                <div className="preview-grid">
                  {item.images.map((image, imageIndex) => (
                    <div key={imageIndex} className="img-mini-card">
                      <img src={image.preview} alt={`Upload ${imageIndex + 1}`} />
                      <input
                        placeholder="Caption"
                        value={image.caption}
                        onChange={e => updateImageMeta(index, imageIndex, "caption", e.target.value)}
                      />
                      <input
                        placeholder="Alt text"
                        value={image.altText}
                        onChange={e => updateImageMeta(index, imageIndex, "altText", e.target.value)}
                      />
                      <button type="button" className="remove-button" onClick={() => removeImage(index, imageIndex)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        <button type="button" onClick={addItem} className="secondary-button">
          + Add Item to Gallery
        </button>

        <button type="button" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Saving..." : "Save Gallery"}
        </button>
      </div>
    </div>
  );
}
