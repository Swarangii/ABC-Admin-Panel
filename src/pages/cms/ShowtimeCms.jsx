import { useEffect, useState } from "react";
import api from "../../services/api";

import { getImageUrl } from "../../utils/cmsHelpers"; // path adjust karo
import { toast } from "react-toastify";



export default function Showtime() {
  const [allSessions, setAllSessions] = useState([]);
  const [groupedMovies, setGroupedMovies] = useState({});
  const [images, setImages] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    groupData();
  }, [allSessions]);

  //   FETCH DATA
  const fetchData = async () => {
    try {
      const res = await api.get("/api/admin/vista/all-data");
      const data = res.data.data;

      setAllSessions(data.sessions || []);

      // 🔥 FETCH IMAGES FROM BACKEND
      const filmImages = {};

      data.films.forEach((film) => {
        const filmId = film.vistaFilmData.ID;
        const banner =
          film.additionalInfo?.bannerImageUrl?.[0]?.imageUrl;


if (banner) {
  filmImages[filmId] = banner;
}
      });

      setImages(filmImages);

    } catch (err) {
      console.error(err);
    }
  };

  //   GROUP BY FILM → DATE → SHOWS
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

  //   FILE SELECT
  const handleFileSelect = (filmId, file) => {
    setSelectedFiles((prev) => ({
      ...prev,
      [filmId]: file
    }));
  };

  //   UPLOAD IMAGE
const handleUpload = async (filmId) => {
  try {
    const file = selectedFiles[filmId];

    if (!file) {
      toast.error("Select file first  ");
      return;
    }

    const formData = new FormData();
    formData.append("bannerImage", file); // ⚠️ name important

    await api.post(
      `/api/admin/vista/films/${filmId}/banner-image`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    toast.success("Uploaded  ");
    await fetchData();
setTimeout(() => {
  fetchData(); // double call (force refresh)
}, 300); // refresh data to get new image
    

  } catch (err) {
    console.error(err.response?.data || err);
  }
};



  return (
    <div style={{ padding: "20px" }}>

      {Object.keys(groupedMovies).map((filmId) => {
        const movie = groupedMovies[filmId];

        return (
          <div key={filmId} style={{ marginBottom: "50px" }}>

            {/* 🎬 MOVIE HEADER */}
            <h2>{movie.filmTitle}</h2>
            <p>⭐ {movie.rating} | ⏱ {movie.duration} mins</p>

            {/* 🖼 IMAGE */}
            <img
  src={
    images[filmId]
      ? getImageUrl(images[filmId])
      : "/placeholder.png"
  }
/>

            <br /><br />

            {/* UPLOAD */}
            <input
              type="file"
              onChange={(e) =>
                handleFileSelect(filmId, e.target.files[0])
              }
            />

            <button onClick={() => handleUpload(filmId)}>
              Upload Image
            </button>

            {/* 📅 DATE WISE */}
            {Object.keys(movie.dates).map((date) => (
              <div key={date} style={{ marginTop: "25px" }}>

                <h3>{date}</h3>

                {/* 🎟 SHOWS */}
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap"
                  }}
                >
                  {movie.dates[date].map((show) => (
                    <div
                      key={show.SessionId}
                      style={{
                        padding: "10px",
                        border: "1px solid #ccc",
                        borderRadius: "10px",
                        minWidth: "120px",
                        textAlign: "center"
                      }}
                    >
                      {/* TIME */}
                      <div>
                        {new Date(show.Showtime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>

                      {/* SCREEN */}
                      <small>{show.ScreenName}</small>

                      {/* SEATS */}
                      <div
                        style={{
                          color:
                            show.SeatsAvailable === 0
                              ? "red"
                              : "green",
                          fontWeight: "bold"
                        }}
                      >
                        {show.SeatsAvailable === 0
                          ? "Housefull"
                          : `${show.SeatsAvailable} seats`}
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            ))}

          </div>
        );
      })}

    </div>
  );
}