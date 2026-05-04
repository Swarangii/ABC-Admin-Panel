import { useEffect, useState } from "react";
import "./ShowtimeCms.css";
import api from "../../services/api";
import { getImageUrl } from "../../utils/cmsHelpers";
import { toast } from "react-toastify";
import { decryptData } from "../../utils/crypto";

export default function Showtime() {
  const [allSessions, setAllSessions] = useState([]);
  const [groupedMovies, setGroupedMovies] = useState({});
  const [images, setImages] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [loading, setLoading] = useState(true);

  // Accordion States
  const [activeCard, setActiveCard] = useState(null);
  const [activeDates, setActiveDates] = useState({}); // Tracks which date is open per film: { [filmId]: dateString }

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    groupData();
  }, [allSessions]);

  // Set the first card as active once data loads
  useEffect(() => {
    const filmIds = Object.keys(groupedMovies);
    if (filmIds.length > 0 && !activeCard) {
      setActiveCard(filmIds[0]);
    }
  }, [groupedMovies]);

  // FETCH DATA
  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/vista/all-data");
      const data = res.data.data;

      setAllSessions(data.sessions || []);
      if (res) {
        setLoading(false);
      }

      // FETCH IMAGES FROM BACKEND
      const filmImages = {};

      data.films.forEach((film) => {
        const filmId = film.vistaFilmData.ID;
        const banner = film.additionalInfo?.bannerImageUrl?.[0]?.imageUrl;

        if (banner) {
          filmImages[filmId] = banner;
        }
      });

      setImages(filmImages);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // GROUP BY FILM → DATE → SHOWS
  const groupData = () => {
    const grouped = {};

    allSessions.forEach((item) => {
      const session = item.vistaSessionData;
      const film = item.filmData?.vistaFilmData || {};
      const filmId = session.ScheduledFilmId;
      const date = new Date(session.Showtime).toDateString();

      if (!grouped[filmId]) {
        grouped[filmId] = {
          filmTitle: film.Title,
          duration: film.RunTime,
          rating: film.Rating,
          dates: {}
        };
      }

      if (!grouped[filmId].dates[date]) {
        grouped[filmId].dates[date] = [];
      }

      grouped[filmId].dates[date].push(session);
    });

    setGroupedMovies(grouped);
  };

  // FILE SELECT
  const handleFileSelect = (filmId, file) => {
    setSelectedFiles((prev) => ({
      ...prev,
      [filmId]: file
    }));
  };

  // UPLOAD IMAGE
  const handleUpload = async (filmId) => {
    try {
      const file = selectedFiles[filmId];

      if (!file) {
        toast.error("Please select an image file first.");
        return;
      }

      const formData = new FormData();
      formData.append("bannerImage", file);

      const res = await api.post(
        `/api/admin/vista/films/${filmId}/banner-image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      console.log("Image upload response:", res);
      toast.success("Banner uploaded successfully!");
      
      // Clear the selected file for this movie so the UI resets cleanly
      setSelectedFiles((prev) => ({ ...prev, [filmId]: null }));
      
      await fetchData();
      setTimeout(() => {
        fetchData(); // double call (force refresh)
      }, 300);

    } catch (err) {
      console.error(err.response?.data || err);
      toast.error("Failed to upload image.");
    }
  };

  const toggleCard = (filmId) => {
    setActiveCard((prev) => (prev === filmId ? null : filmId));
  };

  const toggleDate = (filmId, date) => {
    setActiveDates((prev) => ({
      ...prev,
      [filmId]: prev[filmId] === date ? null : date
    }));
  };

  if (loading) return <div className="showtime-loading-state">Loading Showtime Data...</div>;

  return (
    <div className="showtime-cms-container">
      
      {/* PAGE HEADER & SUBHEADING */}
      <div className="showtime-cms-header-bar">
        <div className="showtime-header-content">
          <h1>Showtime</h1>
        </div>
      </div>

      {Object.keys(groupedMovies).map((filmId) => {
        const movie = groupedMovies[filmId];
        const hasSelectedFile = !!selectedFiles[filmId];
        const isCardActive = activeCard === filmId;

        return (
          <div key={filmId} className="showtime-cms-card">
            
            {/* MOVIE HEADER (Accordion Trigger) */}
            <div className={`showtime-card-heading ${isCardActive ? "active" : ""}`} onClick={() => toggleCard(filmId)}>
              <div className="showtime-heading-left">
                <h2>
                  <svg className={`showtime-accordion-icon ${isCardActive ? "rotated" : ""}`} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  {movie.filmTitle}
                </h2>
                <div className="showtime-movie-meta" onClick={(e) => e.stopPropagation()}>
                  <span className="showtime-badge showtime-badge-rating">⭐ {movie.rating || "N/A"}</span>
                  <span className="showtime-badge showtime-badge-duration">⏱ {movie.duration || "0"} mins</span>
                </div>
              </div>
              <div className="showtime-info-wrapper" onClick={(e) => e.stopPropagation()}>
                <i className="showtime-info-icon">i</i>
                <span className="showtime-tooltip-text">Manage the banner image and view daily schedules for this film.</span>
              </div>
            </div>

            {/* CARD CONTENT WRAPPER (Level 1 Accordion) */}
            <div className={`showtime-accordion-content-wrapper ${isCardActive ? "active" : ""}`}>
              <div className="showtime-accordion-content">
                
                {/* IMAGE UPLOAD SECTION */}
                <div className="showtime-editor-section">
                  <h3 className="showtime-section-title">Media Management</h3>
                  <p className="showtime-section-desc">Upload a high-quality banner image for the application storefront.</p>
                  
                  <div className="showtime-input-group">
                    <div className="showtime-media-upload-wrapper">
                      <img
                        src={
                          selectedFiles[filmId] 
                            ? URL.createObjectURL(selectedFiles[filmId]) // Show local preview if selected
                            : images[filmId]
                              ? getImageUrl(images[filmId])
                              : "/placeholder.png"
                        }
                        alt={movie.filmTitle}
                        className="showtime-preview-img"
                      />
                      
                      <div className="showtime-upload-controls">
                        <input
                          type="file"
                          className="showtime-file-input"
                          accept="image/*"
                          onChange={(e) => handleFileSelect(filmId, e.target.files[0])}
                        />
                        <button 
                          className={`showtime-upload-btn ${hasSelectedFile ? "active" : "inactive"}`} 
                          onClick={() => handleUpload(filmId)}
                          disabled={!hasSelectedFile}
                        >
                          <span className="showtime-btn-icon"><i className="fa-solid fa-upload"></i></span> 
                          {hasSelectedFile ? "Upload Banner" : "Select File to Upload"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DATE WISE SCHEDULES (Nested Accordion) */}
                <div className="showtime-editor-section">
                   <h3 className="showtime-section-title">Daily Schedules</h3>
                   <p className="showtime-section-desc">Monitor show timings, screen allocations, and seat availability.</p>

                  <div className="showtime-schedules-container">
                    {Object.keys(movie.dates).map((date) => {
                      const isDateActive = activeDates[filmId] === date;

                      return (
                        <div key={date} className={`showtime-cms-subcard ${isDateActive ? "active" : ""}`}>
                          
                          <h4 className="showtime-subcard-title" onClick={() => toggleDate(filmId, date)}>
                            <span className="showtime-subcard-title-text"><i className="fa-solid fa-calendar"></i> {date}</span>
                            <svg className={`showtime-nested-accordion-icon ${isDateActive ? "rotated" : ""}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                          </h4>

                          <div className={`showtime-nested-accordion-content-wrapper ${isDateActive ? "active" : ""}`}>
                            <div className="showtime-nested-accordion-content">
                              <div className="showtime-show-grid">
                                {movie.dates[date].map((show) => {
                                  const isHousefull = show.SeatsAvailable === 0;
                                  
                                  return (
                                    <div key={show.SessionId} className={`showtime-show-card ${isHousefull ? "housefull" : "available"}`}>
                                      <div className="showtime-show-time">
                                        {new Date(show.Showtime).toLocaleTimeString([], {
                                          hour: "2-digit",
                                          minute: "2-digit"
                                        })}
                                      </div>
                                      <div className="showtime-show-screen">
                                        {show.ScreenName}
                                      </div>
                                      <div className="showtime-show-seats">
                                        {isHousefull ? "Housefull" : `${show.SeatsAvailable} Seats`}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })}
                    
                    {Object.keys(movie.dates).length === 0 && (
                      <div className="showtime-empty-state">No active schedules found for this film.</div>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        );
      })}

    </div>
  );
}