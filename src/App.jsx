import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import CmsHome from "./pages/cms/CmsHome";
import '../index.css'
import ProtectedRoute from "./components/ProtectedRoute";
import { useLocation } from "react-router-dom";
import AboutCms from "./pages/cms/AboutCms";
import JourneyCms from "./pages/cms/JourneyCms";
import { Navigate } from "react-router-dom";
import LeadersCms from "./pages/cms/LeadersCms";
import ShowtimeCms from "./pages/cms/ShowtimeCms";
import Bookings from "./pages/admin/bookings";      
import Inquiries from "./pages/admin/Inquiries";
import FlashbackCms from "./pages/cms/FlashbackCms";
import PioneersCms from "./pages/cms/PioneersCms";
import GalleryCms from "./pages/cms/GalleryCms";
import SpacesCms from "./pages/cms/SpacesCms";
import MiniTheatreCms from "./pages/cms/MiniTheatreCms";

import RehearsalCms from "./pages/cms/RehearsalCms";

import RecordingCms from "./pages/cms/RecordingCms";
import ContactCms from "./pages/cms/ContactCms";
import InitiativesCms from "./pages/cms/InitiativesCms";
import InitiativeDetailCms from "./pages/cms/InitiativeDetailCms";


import NewsCms from "./pages/cms/NewsCms";
import BlogCms from "./pages/cms/BlogCms";
import BlogDetailCms from "./pages/cms/BlogDetailCms";
import BookingCms from "./pages/cms/BookingCms";
import Transactions from "./pages/admin/transactions";

import FlashbackDetailCms from "./pages/cms/FlashbackDetailCms";

import Shows from "./pages/admin/Shows"; 
import GalleryAdd from "./pages/admin/GalleryAdd";
import Dashboard from "./pages/admin/Dashboard";
import AdminLogin from "./pages/admin/login";
import MediaEnquiries from "./pages/admin/MediaEnquiries";
import { useState } from "react";
import { ToastContainer } from "react-toastify";



const Page = ({title}) => <h2 style={{"padding":"20px"}}>{title}</h2>;

export default function App(){
  return (
    <BrowserRouter>
      <MainApp />
      <ToastContainer position="top-right" />
    </BrowserRouter>
  );
}


function MainApp() {

  const [open, setOpen] = useState(true);

  const location = useLocation();
  const token = localStorage.getItem("adminToken");

  const isLoginPage = location.pathname === "/admin/login";

  return (
    <div style={{display:"flex"}}>

      {/*   Sidebar only when logged in */}
      {token && !isLoginPage && (
        <Sidebar open={open} setOpen={setOpen} />
      )}

      <div style={{
        width:"100%",
        marginLeft: token && !isLoginPage ? (!open ? 80 : 260) : 0,
        transition: "0.3s ease"
      }}>

        <Routes>
<Route path="/" element={<Navigate to="/admin/login" />} />
          {/*   PUBLIC */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* 🔒 PROTECTED */}
          <Route element={<ProtectedRoute />}>

            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/gallery-add" element={<GalleryAdd />} />
            <Route path="/admin/shows" element={<Shows />} />
            <Route path="/admin/bookings" element={<Bookings />} />
            
            <Route path="/admin/transactions" element={<Transactions />} />
            <Route path="/admin/inquiries" element={<Inquiries />} />
<Route path="/admin/MediaEnquiries" element={<MediaEnquiries />} />
            <Route path="/cms/home" element={<CmsHome />} />
            <Route path="/cms/about" element={<AboutCms />} />
            <Route path="/cms/journey" element={<JourneyCms />} />
            <Route path="/cms/leaders" element={<LeadersCms />} />
            <Route path="/cms/showtime" element={<ShowtimeCms />} />
            <Route path="/cms/flashback" element={<FlashbackCms />} />
            <Route path="/cms/pioneers" element={<PioneersCms />} />
            <Route path="/cms/gallery" element={<GalleryCms />} />
            <Route path="/cms/spaces" element={<SpacesCms />} />

            <Route path="/cms/mini-theatre" element={<MiniTheatreCms />} />
            <Route path="/cms/rehearsal" element={<RehearsalCms />} />
            <Route path="/cms/recording" element={<RecordingCms />} />
            <Route path="/cms/contact" element={<ContactCms />} />
            <Route path="/cms/initiatives" element={<InitiativesCms />} />
            <Route path="/cms/initiative-detail" element={<InitiativeDetailCms />} />
            <Route path="/cms/news" element={<NewsCms />} />
            <Route path="/cms/blog" element={<BlogCms />} />
            <Route path="/cms/blog-detail" element={<BlogDetailCms />} />
            <Route path="/cms/booking" element={<BookingCms />} />
            <Route path="/cms/flashbackdetail" element={<FlashbackDetailCms />} />

          </Route>

        </Routes>
      </div>
    </div>
  );
}
