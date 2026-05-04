import React, { useState, useEffect, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "../../services/api";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./BlogCms.css";

const TAG_OPTIONS = ["National", "Music", "Sports", "Culture", "Lifestyle", "Dance"];

export default function BlogCms() {
  const [isLoading, setIsLoading] = useState(false);

  // --- Accordion States ---
  const [activeCard, setActiveCard] = useState("meta"); // 'meta' is active by default
  const [activeBlog, setActiveBlog] = useState(null); // tracks the currently open blog subcard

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
        bannerImage: b.bannerImage || "",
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
  // HANDLERS: ACCORDIONS
  // ==========================================
  const toggleCard = (card) => {
    setActiveCard((prev) => (prev === card ? "" : card));
  };

  const toggleBlog = (index, e) => {
    if (activeBlog === index) {
      setActiveBlog(null);
    } else {
      setActiveBlog(index);
      const target = e.currentTarget.parentElement;
      // Wait for the CSS grid transition to expand before scrolling
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
    }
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
      toast.success("Page CMS Updated successfully!");
      fetchCmsMeta(); 
    } catch (err) {
      console.error("Meta Update Error:", err);
      toast.error("Failed to update Page CMS.");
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

  const handleBannerImage = (index, file) => {
    if (!file) return;
    const updated = [...blogs];
    updated[index].bannerFile = file;
    updated[index].bannerPreview = URL.createObjectURL(file);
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
    // Automatically open the newly added blog (which goes to index 0)
    setActiveBlog(0);
  };

  const removeLocalBlog = (index) => {
    const updated = [...blogs];
    updated.splice(index, 1);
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
    if (blog.bannerFile) formData.append("bannerImage", blog.bannerFile);
    return formData;
  };

  const createBlog = async (index) => {
    const blog = blogs[index];
    if (!blog.title) return toast.error("Title is required!");
    
    try {
      setIsLoading(true);
      const formData = buildBlogFormData(blog);
      await api.post("/api/admin/blogs/createBlog", formData);
      toast.success("Blog Created successfully!");
      fetchBlogsList();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Create failed.");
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
      toast.success("Blog Updated successfully!");
      fetchBlogsList();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteBlog = async (index) => {
    const blog = blogs[index];

    if (!blog._id) return removeLocalBlog(index);

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to delete this blog?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      setIsLoading(true);
      await api.delete(`/api/admin/blogs/${blog._id}`);
      Swal.fire("Deleted!", "Blog has been removed.", "success");
      toast.success("Blog Deleted");
      removeLocalBlog(index);
    } catch (err) {
      console.error(err);
      Swal.fire("Error!", err.response?.data?.message || "Delete failed", "error");
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && blogs.length === 0) return <div className="blog-loading-state">Loading CMS Data...</div>;

  return (
    <div className="blog-cms-container">
      
      <div className="blog-cms-header-bar">
        <h1>Blog Content</h1>
      </div>

      {/* ================= HEADER CMS META ================= */}
      <div className="blog-cms-card">
        <div className={`blog-card-heading ${activeCard === "meta" ? "active" : ""}`} onClick={() => toggleCard("meta")}>
          <h2>
            <svg className={`blog-accordion-icon ${activeCard === "meta" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Page Header Meta
          </h2>
          <div className="blog-header-actions" onClick={(e) => e.stopPropagation()}>
            <div className="blog-info-wrapper" style={{ marginRight: '15px' }}>
              <i className="blog-info-icon">i</i>
              <span className="blog-tooltip-text">Main banner covering the Blog landing page.</span>
            </div>
            <button className="blog-save-btn" onClick={saveCmsMeta} disabled={isLoading}>
               <span className="blog-btn-icon"></span> Save Page Header
            </button>
          </div>
        </div>

        <div className={`blog-accordion-content-wrapper ${activeCard === "meta" ? "active" : ""}`}>
          <div className="blog-accordion-content">
            <div className="blog-input-group">
              <label className="blog-field-label">Main Page Title</label>
              <input
                className="blog-text-input"
                value={cmsMeta.title || ""}
                onChange={(e) => handleMetaChange("title", e.target.value)}
                placeholder="e.g., Insights from the Community"
              />
            </div>
            
            <div className="blog-input-group">
              <label className="blog-field-label">Header Description</label>
              <ReactQuill
                value={cmsMeta.description || ""}
                onChange={(val) => handleMetaChange("description", val)}
                placeholder="Brief introduction for the blogs page..."
              />
            </div>

            <div className="blog-input-group">
              <label className="blog-field-label">Header Hero Image</label>
              <div className="blog-media-upload-wrapper">
                {(cmsMeta.preview || cmsMeta.heroImage) ? (
                  <img src={cmsMeta.preview || getImageUrl(cmsMeta.heroImage)} className="blog-preview-img" alt="Hero Preview" />
                ) : (
                  <div className="blog-placeholder-img">No Image</div>
                )}
                <input type="file" accept="image/*" className="blog-file-input" onChange={(e) => handleMetaImage(e.target.files[0])} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= BLOGS LIST ================= */}
      <div className="blog-cms-card">
        <div className={`blog-card-heading ${activeCard === "blogs" ? "active" : ""}`} onClick={() => toggleCard("blogs")}>
          <h2>
            <svg className={`blog-accordion-icon ${activeCard === "blogs" ? "rotated" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            Blog Articles
          </h2>
          <div className="blog-info-wrapper" onClick={(e) => e.stopPropagation()}>
            <i className="blog-info-icon">i</i>
            <span className="blog-tooltip-text">Manage, create, or update individual blog posts here.</span>
          </div>
        </div>

        <div className={`blog-accordion-content-wrapper ${activeCard === "blogs" ? "active" : ""}`}>
          <div className="blog-accordion-content">
            
            <button className="blog-add-btn" onClick={addLocalBlog} style={{ marginBottom: '24px' }}>
              <span><i className="fa-solid fa-plus"></i></span> Add New Blog Draft
            </button>

            {/* NESTED ACCORDION SUBCARDS CONTAINER (Flex row for 3-cards) */}
            <div className="blog-subcards-container">
              {blogs.map((b, i) => (
                <div key={b._id || i} className={`blog-cms-subcard ${activeBlog === i ? "active" : ""}`}>
                  
                  <h3 className="blog-subcard-title" onClick={(e) => toggleBlog(i, e)}>
                    <span className="blog-subcard-title-text">
                      {b._id ? `Edit Blog: ${b.title || "Untitled"}` : "New Draft Blog"}
                    </span>
                    <svg className={`blog-nested-accordion-icon ${activeBlog === i ? "rotated" : ""}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </h3>

                  <div className={`blog-nested-accordion-content-wrapper ${activeBlog === i ? "active" : ""}`}>
                    <div className="blog-nested-accordion-content">
                      
                      {/* IMAGES ROW */}
                      <div className="blog-grid-row">
                        <div className="blog-input-group">
                          <label className="blog-field-label">Cover Image</label>
                          <div className="blog-media-upload-wrapper">
                            {(b.preview || b.image || b.imageUrl) ? (
                              <img src={b.preview || getImageUrl(b.imageUrl || b.image)} className="blog-preview-img" alt="Blog Cover" />
                            ) : (
                              <div className="blog-placeholder-img">No Cover</div>
                            )}
                            <input type="file" accept="image/*" className="blog-file-input" onChange={(e) => handleBlogImage(i, e.target.files[0])} />
                          </div>
                        </div>

                        <div className="blog-input-group">
                          <label className="blog-field-label">Inside Banner Image</label>
                          <div className="blog-media-upload-wrapper">
                            {(b.bannerPreview || b.bannerImage) ? (
                              <img src={b.bannerPreview || getImageUrl(b.bannerImage)} className="blog-preview-img" alt="Banner" />
                            ) : (
                              <div className="blog-placeholder-img">No Banner</div>
                            )}
                            <input type="file" accept="image/*" className="blog-file-input" onChange={(e) => handleBannerImage(i, e.target.files[0])} />
                          </div>
                        </div>
                      </div>

                      {/* DETAILS ROW */}
                      <div className="blog-grid-row">
                        <div className="blog-input-group">
                          <label className="blog-field-label">Blog Title</label>
                          <input className="blog-text-input" value={b.title || ""} onChange={(e) => handleBlogChange(i, "title", e.target.value)} placeholder="Enter blog title..." />
                        </div>

                        <div className="blog-input-group">
                          <label className="blog-field-label">Author Name</label>
                          <input className="blog-text-input" value={b.author || ""} onChange={(e) => handleBlogChange(i, "author", e.target.value)} placeholder="e.g. Jane Doe" />
                        </div>
                      </div>

                      {/* DATE & TAGS ROW */}
                      <div className="blog-grid-row">
                        <div className="blog-input-group">
                          <label className="blog-field-label">Publish Date</label>
                          <div style={{ width: "100%", position: "relative" }}>
                            <DatePicker
                              selected={b.date && !isNaN(new Date(b.date)) ? new Date(b.date) : null}
                              onChange={(date) => {
                                if (!date) return;
                                handleBlogChange(i, "date", date.toISOString());
                              }}
                              dateFormat="MMM dd yyyy"
                              placeholderText="Select publish date"
                              showYearDropdown
                              showMonthDropdown
                              dropdownMode="select"
                              yearDropdownItemNumber={100}
                              scrollableYearDropdown
                              className="blog-text-input blog-datepicker"
                              popperPlacement="bottom-start"
                            />
                          </div>
                        </div>

                        <div className="blog-input-group">
                          <label className="blog-field-label">Categories & Tags</label>
                          <div className="blog-multi-select">
                            <div className={`blog-select-box ${b.showDropdown ? 'active' : ''}`} onClick={() => handleBlogChange(i, "showDropdown", !b.showDropdown)}>
                              {b.tags?.length > 0 ? `Tags: ${b.tags.join(", ")}` : "Select Tags ▾"}
                            </div>
                            {b.showDropdown && (
                              <div className="blog-dropdown-menu">
                                {TAG_OPTIONS.map((tag) => (
                                  <label key={tag} className="blog-checkbox-item">
                                    <input
                                      type="checkbox"
                                      className="blog-checkbox"
                                      checked={b.tags?.includes(tag)}
                                      onChange={(e) => {
                                        let updatedTags = b.tags || [];
                                        if (e.target.checked) updatedTags = [...updatedTags, tag];
                                        else updatedTags = updatedTags.filter((t) => t !== tag);
                                        handleBlogChange(i, "tags", updatedTags);
                                      }}
                                    />
                                    <span>{tag}</span>
                                  </label>
                                ))}
                                <button className="blog-done-btn" onClick={() => handleBlogChange(i, "showDropdown", false)}>Done</button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* RICH TEXT */}
                      <div className="blog-input-group">
                        <label className="blog-field-label">Short Description (Excerpt)</label>
                        <ReactQuill value={b.description || ""} onChange={(val) => handleBlogChange(i, "description", val)} placeholder="Brief summary of the blog..." />
                      </div>

                      <div className="blog-input-group">
                        <label className="blog-field-label">Full Blog Content</label>
                        <ReactQuill value={b.content || ""} onChange={(val) => handleBlogChange(i, "content", val)} placeholder="Write the full blog article here..." />
                      </div>

                      {/* ACTIONS */}
                      <div className="blog-action-row">
                        <div className="blog-action-left">
                          {!b._id ? (
                            <button className="blog-action-btn blog-btn-success" onClick={() => createBlog(i)} disabled={isLoading}>
                              ✓ Create Blog
                            </button>
                          ) : (
                            <button className="blog-action-btn blog-btn-warning" onClick={() => updateBlog(i)} disabled={isLoading}>
                              ↻ Update Blog
                            </button>
                          )}
                        </div>
                        <button className="blog-action-btn blog-btn-danger" onClick={() => deleteBlog(i)} disabled={isLoading}>
                          ✖ Delete
                        </button>
                      </div>

                    </div>
                  </div>
                </div>
              ))}
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}