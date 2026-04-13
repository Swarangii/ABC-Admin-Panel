

import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../../services/api";
import { toast } from "react-toastify";

const TAG_OPTIONS = ["National", "Music", "Sports", "Culture", "Lifestyle", "Dance"];

export default function BlogCms() {
  const [isLoading, setIsLoading] = useState(false);

  // --- State: Page-Level CMS Meta ---
  const [cmsMeta, setCmsMeta] = useState({
    _id: null,
    title: "",
    description: "",
    heroImage: "",
    file: null,
    preview: ""
  });

  // --- State: Blogs List ---
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    await Promise.all([fetchCmsMeta(), fetchBlogsList()]);
    setIsLoading(false);
  };

  // ==========================================
  // API FETCHERS
  // ==========================================
  const fetchCmsMeta = async () => {
    try {
      const res = await api.get("/api/admin/blogs/cms");
      const data = res.data?.data;
      if (data && data.length > 0) {
        setCmsMeta({
          _id: data[0]._id,
          title: data[0].title || "",
          description: data[0].description || "",
          heroImage: data[0].heroImage || data[0].image || "",
          file: null,
          preview: ""
        });
      }
    } catch (err) {
      console.error("Error fetching CMS Meta:", err);
    }
  };

  const fetchBlogsList = async () => {
    try {
      const res = await api.get("/api/admin/blogs/getAllBlogs?limit=100");
      const data = res.data?.data?.blogs || res.data?.data || [];
      
      const mappedBlogs = data.map((b) => ({
        ...b,
        bannerImage:b.bannerImage || "",
        bannerFile: null,
        bannerPreview: "",
        tags: b.tags || [],
        file: null,
        preview: "",
        showDropdown: false
      }));
      
      setBlogs(mappedBlogs);
    } catch (err) {
      console.error("Error fetching Blogs:", err);
    }
  };

  // ==========================================
  // HELPERS
  // ==========================================
  const getImageUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("blob")) return path;

    const base = import.meta.env.VITE_IMAGE_BASE_URL || "";
    let cleanPath = path.replace(/\\/g, "/").replace(/\/+/g, "/");

    if (!cleanPath.includes("uploads")) {
      cleanPath = `uploads/images/${cleanPath}`;
    }
    return `${base}/${cleanPath}`;
  };

  // ==========================================
  // HANDLERS: CMS META (HEADER)
  // ==========================================
  const handleMetaChange = (field, value) => {
    setCmsMeta((prev) => ({ ...prev, [field]: value }));
  };

  const handleMetaImage = (file) => {
    if (!file) return;
    setCmsMeta((prev) => ({
      ...prev,
      file: file,
      preview: URL.createObjectURL(file)
    }));
  };

  const saveCmsMeta = async () => {
    try {
      setIsLoading(true);
      const formData = new FormData();
      if (cmsMeta.title) formData.append("title", cmsMeta.title);
      if (cmsMeta.description) formData.append("description", cmsMeta.description);
      if (cmsMeta.file) formData.append("image", cmsMeta.file);

      await api.post("/api/admin/blogs/cms", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("Page CMS Updated");
      fetchCmsMeta(); // Refresh
    } catch (err) {
      console.error("Meta Update Error:", err);
      toast.error("Failed to update Page CMS");
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // HANDLERS: BLOG ITEMS
  // ==========================================
  const handleBlogChange = (index, field, value) => {
    const updated = [...blogs];
    updated[index][field] = value;
    setBlogs(updated);
  };

  const handleBlogImage = (index, file) => {
    if (!file) return;
    const updated = [...blogs];
    updated[index].file = file;
    updated[index].preview = URL.createObjectURL(file);
    setBlogs(updated);
  };

  const addLocalBlog = () => {
    setBlogs((prev) => [
      {
        title: "",
        author: "",
        date: "",
        year: "",
        description: "",
        content: "",
        tags: [],
        image: "",
        bannerImage: "",
        bannerFile: null,
        bannerPreview: "",
        file: null,
        preview: "",
        showDropdown: false
      },
      ...prev,
    ]);
  };

  const removeLocalBlog = (index) => {
    const updated = [...blogs];
    updated.splice(index, 1);
    setBlogs(updated);
  };
  const handleBannerImage = (index, file) => {
  if (!file) return;
  const updated = [...blogs];
  updated[index].bannerFile = file;
  updated[index].bannerPreview = URL.createObjectURL(file);
  setBlogs(updated);
};

  const buildBlogFormData = (blog) => {
    const formData = new FormData();
    formData.append("title", blog.title || "");
    if (blog.author) formData.append("author", blog.author);
    if (blog.date) formData.append("date", blog.date);
    if (blog.year) formData.append("year", blog.year);
    if (blog.description) formData.append("description", blog.description);
    if (blog.content) formData.append("content", blog.content);
    if (blog.tags?.length) {
      formData.append("tags", JSON.stringify(blog.tags));
    }
    if (blog.file) formData.append("image", blog.file);
if (blog.bannerFile) formData.append("bannerImage", blog.bannerFile); //   NEW
    return formData;
  };

  const createBlog = async (index) => {
    const blog = blogs[index];
    if (!blog.title) return toast.error("Title is required!");
    
    try {
      setIsLoading(true);
      const formData = buildBlogFormData(blog);
      await api.post("/api/admin/blogs/createBlog", formData);
      toast.success("Blog Created");
      fetchBlogsList();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Create failed  ");
    } finally {
      setIsLoading(false);
    }
  };

  const updateBlog = async (index) => {
    const blog = blogs[index];
    if (!blog._id) return toast.error("Please create the blog first!");

    try {
      setIsLoading(true);
      const formData = buildBlogFormData(blog);
      await api.put(`/api/admin/blogs/${blog._id}`, formData);
      toast.success("Blog Updated");
      fetchBlogsList();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteBlog = async (index) => {
    const blog = blogs[index];
    if (!blog._id) return removeLocalBlog(index);

    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      setIsLoading(true);
      await api.delete(`/api/admin/blogs/${blog._id}`);
      toast.success("Blog Deleted");
      removeLocalBlog(index);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Delete failed  ");
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // STYLES
  // ==========================================
  const styles = {
    container: { maxWidth: "1000px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif", color: "#333" },
    title: { borderBottom: "2px solid #eee", paddingBottom: "10px", marginBottom: "20px" },
    card: { backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", padding: "20px", marginBottom: "30px", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" },
    subCard: { backgroundColor: "#fafafa", border: "1px solid #eee", borderRadius: "6px", padding: "20px", marginBottom: "20px", position: "relative" },
    sectionTitle: { marginTop: 0, color: "#222", fontSize: "1.4rem", marginBottom: "20px" },
    inputGroup: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "15px" },
    input: { width: "100%", padding: "10px", border: "1px solid #ccc", borderRadius: "4px", boxSizing: "border-box", fontSize: "1rem" },
    quillWrapper: { backgroundColor: "#fff", marginBottom: "15px" },
    imagePreview: { width: "200px", height: "120px", objectFit: "cover", borderRadius: "4px", marginBottom: "10px", display: "block", border: "1px solid #ddd", backgroundColor: "#eaeaea" },
    fileInput: { marginBottom: "15px", display: "block" },
    btnPrimary: { backgroundColor: "#007BFF", color: "#fff", border: "none", padding: "10px 20px", fontSize: "1rem", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" },
    btnSuccess: { backgroundColor: "#28A745", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", marginRight: "10px" },
    btnWarning: { backgroundColor: "#FFC107", color: "#000", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", marginRight: "10px" },
    btnDanger: { backgroundColor: "#DC3545", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer" },
    multiSelect: { position: "relative", marginBottom: "15px", zIndex: 10 },
    selectBox: { padding: "10px", border: "1px solid #ccc", borderRadius: "4px", backgroundColor: "#fff", cursor: "pointer" },
    dropdown: { position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#fff", border: "1px solid #ccc", borderRadius: "4px", maxHeight: "150px", overflowY: "auto", boxShadow: "0 4px 6px rgba(0,0,0,0.1)", padding: "10px" },
    checkboxItem: { display: "block", marginBottom: "5px", cursor: "pointer" }
  };

  if (isLoading && blogs.length === 0) return <div style={styles.container}>Loading CMS Data...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Blog CMS Manager</h1>

      {/* ================= HEADER CMS META ================= */}
      <div style={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={styles.sectionTitle}>Page Header Meta (CMS)</h2>
          <button style={styles.btnPrimary} onClick={saveCmsMeta} disabled={isLoading}>
            Save Page Header
          </button>
        </div>

        <input
          style={styles.input}
          value={cmsMeta.title || ""}
          onChange={(e) => handleMetaChange("title", e.target.value)}
          placeholder="Main Page Title (e.g., Insights from the Community)"
        />
        <br/><br/>
        
        <div style={styles.quillWrapper}>
          <ReactQuill
            value={cmsMeta.description || ""}
            onChange={(val) => handleMetaChange("description", val)}
            placeholder="Header Description..."
          />
        </div>

        <h4 style={{ marginTop: "15px", marginBottom: "10px" }}>Hero Image</h4>
        {(cmsMeta.preview || cmsMeta.heroImage) && (
          <img src={cmsMeta.preview || getImageUrl(cmsMeta.heroImage)} style={styles.imagePreview} alt="Hero Preview" />
        )}
        <input type="file" accept="image/*" style={styles.fileInput} onChange={(e) => handleMetaImage(e.target.files[0])} />
      </div>
   


      {/* ================= BLOGS LIST ================= */}
      <div style={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={styles.sectionTitle}>Blog Articles</h2>
          <button style={{...styles.btnPrimary, backgroundColor: "#17a2b8"}} onClick={addLocalBlog}>
            ➕ Add New Blog
          </button>
        </div>

        {blogs.map((b, i) => (
          <div key={b._id || i} style={styles.subCard}>
            
            <h3 style={{ marginTop: 0, color: "#555" }}>
              {b._id ? `Edit Blog: ${b.title}` : "New Draft Blog"}
            </h3>

            <div style={{ display: "flex", gap: "20px", marginBottom: "15px" }}>
              <div>
                {(b.preview || b.image || b.imageUrl) ? (
                  <img src={b.preview || getImageUrl(b.imageUrl || b.image)} style={styles.imagePreview} alt="Blog Cover" />
                ) : (
                  <div style={{...styles.imagePreview, display: "flex", alignItems: "center", justifyContent: "center", color: "#888"}}>No Image</div>
                )}
                <input type="file" accept="image/*" style={{ fontSize: "0.85rem" }} onChange={(e) => handleBlogImage(i, e.target.files[0])} />
              </div>
            </div>
            <div>
  <h5>Banner Image</h5>

  {(b?.bannerPreview || b?.bannerImage) ? (
    <img
      src={b.bannerPreview || getImageUrl(b.bannerImage)}
      style={styles.imagePreview}
      alt="Banner"
    />
  ) : (
    <div style={{...styles.imagePreview, display: "flex", alignItems: "center", justifyContent: "center"}}>
      No Banner
    </div>
  )}

  <input
    type="file"
    accept="image/*"
    onChange={(e) => handleBannerImage(i, e.target.files[0])}
  />
</div>

            <div style={styles.inputGroup}>
              <input style={styles.input} value={b.title || ""} onChange={(e) => handleBlogChange(i, "title", e.target.value)} placeholder="Blog Title *" />
              <input style={styles.input} value={b.author || ""} onChange={(e) => handleBlogChange(i, "author", e.target.value)} placeholder="Author" />
              <input type="date" style={styles.input} value={b.date ? b.date.substring(0, 10) : ""} onChange={(e) => handleBlogChange(i, "date", e.target.value)} />
              <input style={styles.input} value={b.year || ""} onChange={(e) => handleBlogChange(i, "year", e.target.value)} placeholder="Year (e.g. 2026)" />
            </div>

            {/* Tags Dropdown */}
            <div style={styles.multiSelect}>
              <div style={styles.selectBox} onClick={() => handleBlogChange(i, "showDropdown", !b.showDropdown)}>
                {b.tags?.length > 0 ? `Tags: ${b.tags.join(", ")}` : "Select Tags ▾"}
              </div>
              {b.showDropdown && (
                <div style={styles.dropdown}>
                  {TAG_OPTIONS.map((tag) => (
                    <label key={tag} style={styles.checkboxItem}>
                      <input
                        type="checkbox"
                        style={{ marginRight: "8px" }}
                        checked={b.tags?.includes(tag)}
                        onChange={(e) => {
                          let updatedTags = b.tags || [];
                          if (e.target.checked) updatedTags = [...updatedTags, tag];
                          else updatedTags = updatedTags.filter((t) => t !== tag);
                          handleBlogChange(i, "tags", updatedTags);
                        }}
                      />
                      {tag}
                    </label>
                  ))}
                  <button style={{...styles.btnPrimary, width: "100%", marginTop: "10px", padding: "5px"}} onClick={() => handleBlogChange(i, "showDropdown", false)}>Done</button>
                </div>
              )}
            </div>

            <p style={{ margin: "10px 0 5px 0", fontWeight: "bold", fontSize: "0.9rem" }}>Short Description</p>
            <div style={styles.quillWrapper}>
              <ReactQuill value={b.description || ""} onChange={(val) => handleBlogChange(i, "description", val)} placeholder="Brief summary of the blog..." />
            </div>

            <p style={{ margin: "10px 0 5px 0", fontWeight: "bold", fontSize: "0.9rem" }}>Full Content</p>
            <div style={styles.quillWrapper}>
              <ReactQuill value={b.content || ""} onChange={(val) => handleBlogChange(i, "content", val)} placeholder="Full blog content..." />
            </div>

            <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #ddd", display: "flex", gap: "10px" }}>
              {!b._id ? (
                <button style={styles.btnSuccess} onClick={() => createBlog(i)} disabled={isLoading}>Create Blog</button>
              ) : (
                <button style={styles.btnWarning} onClick={() => updateBlog(i)} disabled={isLoading}>Update Blog</button>
              )}
              <button style={styles.btnDanger} onClick={() => deleteBlog(i)} disabled={isLoading}>Delete</button>
            </div>
          </div>
        
        ))}
      </div>
    </div>
  );
}

// import React, { useState, useEffect } from "react";
// import ReactQuill from "react-quill";
// import "react-quill/dist/quill.snow.css";
// import api from "../../services/api";
// import { toast } from "react-toastify";

// const TAG_OPTIONS = ["National", "Music", "Sports", "Culture", "Lifestyle", "Dance"];

// export default function BlogCms() {
//   const [isLoading, setIsLoading] = useState(false);

//   // --- State: Page-Level CMS Meta ---
//   const [cmsMeta, setCmsMeta] = useState({
//     _id: null,
//     title: "",
//     description: "",
//     heroImage: "",
//     file: null,
//     preview: ""
//   });

//   // --- State: Blogs List ---
//   const [blogs, setBlogs] = useState([]);

//   useEffect(() => {
//     fetchAllData();
//   }, []);

//   const fetchAllData = async () => {
//     setIsLoading(true);
//     await Promise.all([fetchCmsMeta(), fetchBlogsList()]);
//     setIsLoading(false);
//   };

//   // ==========================================
//   // API FETCHERS
//   // ==========================================
//   const fetchCmsMeta = async () => {
//     try {
//       const res = await api.get("/api/admin/blogs/cms");
//       const data = res.data?.data;
//       if (data && data.length > 0) {
//         setCmsMeta({
//           _id: data[0]._id,
//           title: data[0].title || "",
//           description: data[0].description || "",
//           heroImage: data[0].heroImage || data[0].image || "",
//           file: null,
//           preview: ""
//         });
//       }
//     } catch (err) {
//       console.error("Error fetching CMS Meta:", err);
//     }
//   };

//   const fetchBlogsList = async () => {
//     try {
//       const res = await api.get("/api/admin/blogs/getAllBlogs?limit=100");
//       const data = res.data?.data?.blogs || res.data?.data || [];
      
//       const mappedBlogs = data.map((b) => ({
//         ...b,
//         tags: b.tags || [],
//         file: null,
//         preview: "",
//         showDropdown: false
//       }));
      
//       setBlogs(mappedBlogs);
//     } catch (err) {
//       console.error("Error fetching Blogs:", err);
//     }
//   };

//   // ==========================================
//   // HELPERS
//   // ==========================================
//   const getImageUrl = (path) => {
//     if (!path) return "";
//     if (path.startsWith("http") || path.startsWith("blob")) return path;

//     const base = import.meta.env.VITE_IMAGE_BASE_URL || "";
//     let cleanPath = path.replace(/\\/g, "/").replace(/\/+/g, "/");

//     if (!cleanPath.includes("uploads")) {
//       cleanPath = `uploads/images/${cleanPath}`;
//     }
//     return `${base}/${cleanPath}`;
//   };

//   // ==========================================
//   // HANDLERS: CMS META (HEADER)
//   // ==========================================
//   const handleMetaChange = (field, value) => {
//     setCmsMeta((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleMetaImage = (file) => {
//     if (!file) return;
//     setCmsMeta((prev) => ({
//       ...prev,
//       file: file,
//       preview: URL.createObjectURL(file)
//     }));
//   };

//   const saveCmsMeta = async () => {
//     try {
//       setIsLoading(true);
//       const formData = new FormData();
//       if (cmsMeta.title) formData.append("title", cmsMeta.title);
//       if (cmsMeta.description) formData.append("description", cmsMeta.description);
//       if (cmsMeta.file) formData.append("image", cmsMeta.file);

//       await api.post("/api/admin/blogs/cms", formData, {
//         headers: { "Content-Type": "multipart/form-data" }
//       });
//       // alert("Page CMS Updated  ");
//       toast.success("Page CMS Updated  ");
//       fetchCmsMeta(); // Refresh
//     } catch (err) {
//       console.error("Meta Update Error:", err);
//       toast.error("Failed to update Page CMS  ");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ==========================================
//   // HANDLERS: BLOG ITEMS
//   // ==========================================
//   const handleBlogChange = (index, field, value) => {
//     const updated = [...blogs];
//     updated[index][field] = value;
//     setBlogs(updated);
//   };

//   const handleBlogImage = (index, file) => {
//     if (!file) return;
//     const updated = [...blogs];
//     updated[index].file = file;
//     updated[index].preview = URL.createObjectURL(file);
//     setBlogs(updated);
//   };

//   const addLocalBlog = () => {
//     setBlogs((prev) => [
//       {
//         title: "",
//         author: "",
//         date: "",
//         year: "",
//         description: "",
//         content: "",
//         tags: [],
//         image: "",
//         file: null,
//         preview: "",
//         showDropdown: false
//       },
//       ...prev,
//     ]);
//   };

//   const removeLocalBlog = (index) => {
//     const updated = [...blogs];
//     updated.splice(index, 1);
//     setBlogs(updated);
//   };

//   const buildBlogFormData = (blog) => {
//     const formData = new FormData();
//     formData.append("title", blog.title || "");
//     if (blog.author) formData.append("author", blog.author);
//     if (blog.date) formData.append("date", blog.date);
//     if (blog.year) formData.append("year", blog.year);
//     if (blog.description) formData.append("description", blog.description);
//     if (blog.content) formData.append("content", blog.content);
//     if (blog.tags?.length) {
//       formData.append("tags", JSON.stringify(blog.tags));
//     }
//     if (blog.file) formData.append("image", blog.file);
//     return formData;
//   };

//   const createBlog = async (index) => {
//     const blog = blogs[index];
//     if (!blog.title) return toast.error("Title is required!");
    
//     try {
//       setIsLoading(true);
//       const formData = buildBlogFormData(blog);
//       await api.post("/api/admin/blogs/createBlog", formData);
//       toast.success("Blog Created  ");
//       fetchBlogsList();
//     } catch (err) {
//       console.error(err);
//       toast.error(err.response?.data?.message || "Create failed  ");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const updateBlog = async (index) => {
//     const blog = blogs[index];
//     if (!blog._id) return toast.error("Please create the blog first!");

//     try {
//       setIsLoading(true);
//       const formData = buildBlogFormData(blog);
//       await api.put(`/api/admin/blogs/${blog._id}`, formData);
//       toast.success("Blog Updated  ");
//       fetchBlogsList();
//     } catch (err) {
//       console.error(err);
//       // alert(err.response?.data?.message || "Update failed  ");
//       toast.error(err.response?.data?.message || "Update failed  ");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const deleteBlog = async (index) => {
//     const blog = blogs[index];
//     if (!blog._id) return removeLocalBlog(index);

//     if (!window.confirm("Are you sure you want to delete this blog?")) return;

//     try {
//       setIsLoading(true);
//       await api.delete(`/api/admin/blogs/${blog._id}`);
//       toast.success("Blog Deleted ");
//       removeLocalBlog(index);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.response?.data?.message || "Delete failed  ");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ==========================================
//   // STYLES
//   // ==========================================
//   const styles = {
//     container: { maxWidth: "1000px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif", color: "#333" },
//     title: { borderBottom: "2px solid #eee", paddingBottom: "10px", marginBottom: "20px" },
//     card: { backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", padding: "20px", marginBottom: "30px", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" },
//     subCard: { backgroundColor: "#fafafa", border: "1px solid #eee", borderRadius: "6px", padding: "20px", marginBottom: "20px", position: "relative" },
//     sectionTitle: { marginTop: 0, color: "#222", fontSize: "1.4rem", marginBottom: "20px" },
//     inputGroup: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "15px" },
//     input: { width: "100%", padding: "10px", border: "1px solid #ccc", borderRadius: "4px", boxSizing: "border-box", fontSize: "1rem" },
//     quillWrapper: { backgroundColor: "#fff", marginBottom: "15px" },
//     imagePreview: { width: "200px", height: "120px", objectFit: "cover", borderRadius: "4px", marginBottom: "10px", display: "block", border: "1px solid #ddd", backgroundColor: "#eaeaea" },
//     fileInput: { marginBottom: "15px", display: "block" },
//     btnPrimary: { backgroundColor: "#007BFF", color: "#fff", border: "none", padding: "10px 20px", fontSize: "1rem", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" },
//     btnSuccess: { backgroundColor: "#28A745", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", marginRight: "10px" },
//     btnWarning: { backgroundColor: "#FFC107", color: "#000", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer", marginRight: "10px" },
//     btnDanger: { backgroundColor: "#DC3545", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer" },
//     multiSelect: { position: "relative", marginBottom: "15px", zIndex: 10 },
//     selectBox: { padding: "10px", border: "1px solid #ccc", borderRadius: "4px", backgroundColor: "#fff", cursor: "pointer" },
//     dropdown: { position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#fff", border: "1px solid #ccc", borderRadius: "4px", maxHeight: "150px", overflowY: "auto", boxShadow: "0 4px 6px rgba(0,0,0,0.1)", padding: "10px" },
//     checkboxItem: { display: "block", marginBottom: "5px", cursor: "pointer" }
//   };

//   if (isLoading && blogs.length === 0) return <div style={styles.container}>Loading CMS Data...</div>;

//   return (
//     <div style={styles.container}>
//       <h1 style={styles.title}>Blog CMS Manager</h1>

//       {/* ================= HEADER CMS META ================= */}
//       <div style={styles.card}>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//           <h2 style={styles.sectionTitle}>Page Header Meta (CMS)</h2>
//           <button style={styles.btnPrimary} onClick={saveCmsMeta} disabled={isLoading}>
//             Save Page Header
//           </button>
//         </div>

//         <input
//           style={styles.input}
//           value={cmsMeta.title || ""}
//           onChange={(e) => handleMetaChange("title", e.target.value)}
//           placeholder="Main Page Title (e.g., Insights from the Community)"
//         />
//         <br/><br/>
        
//         <div style={styles.quillWrapper}>
//           <ReactQuill
//             value={cmsMeta.description || ""}
//             onChange={(val) => handleMetaChange("description", val)}
//             placeholder="Header Description..."
//           />
//         </div>

//         <h4 style={{ marginTop: "15px", marginBottom: "10px" }}>Hero Image</h4>
//         {(cmsMeta.preview || cmsMeta.heroImage) && (
//           <img src={cmsMeta.preview || getImageUrl(cmsMeta.heroImage)} style={styles.imagePreview} alt="Hero Preview" />
//         )}
//         <input type="file" accept="image/*" style={styles.fileInput} onChange={(e) => handleMetaImage(e.target.files[0])} />
//       </div>

//       {/* ================= BLOGS LIST ================= */}
//       <div style={styles.card}>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
//           <h2 style={styles.sectionTitle}>Blog Articles</h2>
//           <button style={{...styles.btnPrimary, backgroundColor: "#17a2b8"}} onClick={addLocalBlog}>
//             ➕ Add New Blog
//           </button>
//         </div>

//         {blogs.map((b, i) => (
//           <div key={b._id || i} style={styles.subCard}>
            
//             <h3 style={{ marginTop: 0, color: "#555" }}>
//               {b._id ? `Edit Blog: ${b.title}` : "New Draft Blog"}
//             </h3>

//             <div style={{ display: "flex", gap: "20px", marginBottom: "15px" }}>
//               <div>
//                 {(b.preview || b.image || b.imageUrl) ? (
//                   <img src={b.preview || getImageUrl(b.imageUrl || b.image)} style={styles.imagePreview} alt="Blog Cover" />
//                 ) : (
//                   <div style={{...styles.imagePreview, display: "flex", alignItems: "center", justifyContent: "center", color: "#888"}}>No Image</div>
//                 )}
//                 <input type="file" accept="image/*" style={{ fontSize: "0.85rem" }} onChange={(e) => handleBlogImage(i, e.target.files[0])} />
//               </div>
//             </div>

//             <div style={styles.inputGroup}>
//               <input style={styles.input} value={b.title || ""} onChange={(e) => handleBlogChange(i, "title", e.target.value)} placeholder="Blog Title *" />
//               <input style={styles.input} value={b.author || ""} onChange={(e) => handleBlogChange(i, "author", e.target.value)} placeholder="Author" />
//               <input type="date" style={styles.input} value={b.date ? b.date.substring(0, 10) : ""} onChange={(e) => handleBlogChange(i, "date", e.target.value)} />
//               <input style={styles.input} value={b.year || ""} onChange={(e) => handleBlogChange(i, "year", e.target.value)} placeholder="Year (e.g. 2026)" />
//             </div>

//             {/* Tags Dropdown */}
//             <div style={styles.multiSelect}>
//               <div style={styles.selectBox} onClick={() => handleBlogChange(i, "showDropdown", !b.showDropdown)}>
//                 {b.tags?.length > 0 ? `Tags: ${b.tags.join(", ")}` : "Select Tags ▾"}
//               </div>
//               {b.showDropdown && (
//                 <div style={styles.dropdown}>
//                   {TAG_OPTIONS.map((tag) => (
//                     <label key={tag} style={styles.checkboxItem}>
//                       <input
//                         type="checkbox"
//                         style={{ marginRight: "8px" }}
//                         checked={b.tags?.includes(tag)}
//                         onChange={(e) => {
//                           let updatedTags = b.tags || [];
//                           if (e.target.checked) updatedTags = [...updatedTags, tag];
//                           else updatedTags = updatedTags.filter((t) => t !== tag);
//                           handleBlogChange(i, "tags", updatedTags);
//                         }}
//                       />
//                       {tag}
//                     </label>
//                   ))}
//                   <button style={{...styles.btnPrimary, width: "100%", marginTop: "10px", padding: "5px"}} onClick={() => handleBlogChange(i, "showDropdown", false)}>Done</button>
//                 </div>
//               )}
//             </div>

//             <p style={{ margin: "10px 0 5px 0", fontWeight: "bold", fontSize: "0.9rem" }}>Short Description</p>
//             <div style={styles.quillWrapper}>
//               <ReactQuill value={b.description || ""} onChange={(val) => handleBlogChange(i, "description", val)} placeholder="Brief summary of the blog..." />
//             </div>

//             <p style={{ margin: "10px 0 5px 0", fontWeight: "bold", fontSize: "0.9rem" }}>Full Content</p>
//             <div style={styles.quillWrapper}>
//               <ReactQuill value={b.content || ""} onChange={(val) => handleBlogChange(i, "content", val)} placeholder="Full blog content..." />
//             </div>

//             <div style={{ marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #ddd", display: "flex", gap: "10px" }}>
//               {!b._id ? (
//                 <button style={styles.btnSuccess} onClick={() => createBlog(i)} disabled={isLoading}>Create Blog</button>
//               ) : (
//                 <button style={styles.btnWarning} onClick={() => updateBlog(i)} disabled={isLoading}>Update Blog</button>
//               )}
//               <button style={styles.btnDanger} onClick={() => deleteBlog(i)} disabled={isLoading}>Delete</button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }