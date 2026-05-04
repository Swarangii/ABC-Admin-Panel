import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const handleLogout = () => {
  localStorage.removeItem("adminToken");
  window.location.href = "/admin/login";
};



const menuData = [
  // { title: "Dashboard", path: "/dashboard", icon: "fa-chart-pie" },
  { title: "Dashboard", path: "/admin/dashboard", icon: "fa-chart-line" },
  { title: "CMS Content", path: "/cms", icon: "fa-file",
    children: [
      { title: "Home", path: "/cms/home" },
      {title:"About",path:"/cms/about"},
      {title:"Journey",path:"/cms/journey"},
      {title:"Leaders",path:"/cms/leaders"},
      { title: "Showtime", path: "/cms/showtime" },
      { title: "Flashback", path: "/cms/flashback" },
      { title: "Pioneers", path: "/cms/pioneers" },
      { title: "Gallery CMS", path: "/cms/gallery" },
      { title: "Spaces", path: "/cms/spaces" },
      { title: "Mini Theatre", path: "/cms/mini-theatre" },

{ title: "Rehearsal Studio", path: "/cms/rehearsal" },
{ title: "Recording Studio", path: "/cms/recording" },
{ title: "Contact", path: "/cms/contact" },
{ title: "Initiatives", path: "/cms/initiatives" },
// { title: "Initiative Detail", path: "/cms/initiative-detail" },
{ title: "News", path: "/cms/news" },
{ title: "Blog / Insights", path: "/cms/blog" },
// { title: "Blog Detail", path: "/cms/blog-detail" },
{ title: "Booking", path: "/cms/booking" },
// { title: "Flashback Books", path: "/cms/flashbackdetail" },

    ]
    
  },
  { title: "Add Gallery", path: "/admin/gallery-add", icon: "fa-plus" },
  // { title: "Gallery", path: "/gallery", icon: "fa-image",
  //   children: [
  //     { title: "Photos", path: "/gallery/photos" },
  //     { title: "Videos", path: "/gallery/videos" }
  //   ]
  // },
  { title: "Bookings", path: "/admin/bookings", icon: "fa-calendar",
    children: [
      { title: "All Bookings", path: "/admin/bookings" },
      { title: "Transactions", path: "/admin/transactions" },
      // { title: "Calendar", path: "/bookings/calendar" }
    ]
  },
  // { title: "Shows", path: "/admin/shows", icon: "fa-ticket" },
  { title: "Inquiries", path: "/admin/inquiries", icon: "fa-comments" },
  { title: "MediaEnquiries", path: "/admin/MediaEnquiries", icon: "fa-film" }


];

// export default function Sidebar(){
//   const [open,setOpen]=useState(true);
//   const [expanded,setExpanded]=useState({});
//   const navigate=useNavigate();
//   const location=useLocation();

//   const toggle=(t)=> setExpanded(p=>({...p,[t]:!p[t]}));

//   return (
//     <div className={`sidebar ${open?"open":"closed"}`}>
      
//       <div className="top">
//         <h2>{open?"CMS Panel":"CP"}</h2>
//         <button onClick={()=>setOpen(!open)}>
//           <i className={`fa-solid ${open?"fa-chevron-left":"fa-chevron-right"}`}></i>
//         </button>
//       </div>

//       <ul>
//         {menuData.map((m,i)=>{
//           const has=m.children;
//           const isExp=expanded[m.title];

//           const isActive = location.pathname === m.path;
//           const isChildActive = m.children?.some(c => location.pathname === c.path);

//           return (
//             <li key={i}>
//               <div
//                 className={`menu-item ${(isActive || isChildActive)?"active":""}`}
//                 onClick={()=> has?toggle(m.title):navigate(m.path)}
//               >
//                 <i className={`fa-solid ${m.icon}`}></i>

//                 {open && <span>{m.title}</span>}

//                 {has && open && (
//                   <i className={`fa-solid arrow ${isExp?"fa-chevron-down":"fa-chevron-right"}`}></i>
//                 )}
//               </div>

//               {has && isExp && open && (
//                 <ul className="submenu">
//                   {m.children.map((c,j)=>(
//                     <li
//                       key={j}
//                       className={location.pathname===c.path?"sub-active":""}
//                       onClick={()=>navigate(c.path)}
//                     >
//                       {c.title}
//                     </li>
//                   ))}
//                 </ul>
//               )}
//             </li>
//           )
//         })}
//       </ul>
//     </div>
//   )
// }

export default function Sidebar({ open, setOpen }) {

  const [expanded, setExpanded] = useState({});
  const [token, setToken] = useState(localStorage.getItem("adminToken")); //   yaha

  const navigate = useNavigate();
  const location = useLocation();

  const toggle = (t) =>
    setExpanded((p) => ({ ...p, [t]: !p[t] }));
  

  return (
    <div className={`sidebar ${open ? "open" : "closed"}`}>
      
      <div className="top">
        <h2>{open ? "CMS Panel" : "CP"}</h2>

        <button className="sidebar-btn"  onClick={() => setOpen(!open)}>
          <i
            className={`sidebar-button  fa-solid  ${
              open ? "fa-chevron-left" : "fa-chevron-right"
            }`}
          ></i>
        </button>


      </div>

      <ul>
        {menuData.map((m, i) => {
          const has = m.children;
          const isExp = expanded[m.title];

          const isActive = location.pathname === m.path;
          const isChildActive = m.children?.some(
            (c) => location.pathname === c.path
          );

          return (
            <li key={i}>
              <div
                className={`menu-item ${
                  isActive || isChildActive ? "active" : ""
                }`}
                onClick={() =>
                  has ? toggle(m.title) : navigate(m.path)
                }
              >
                <i className={`fa-solid ${m.icon}`}></i>

                {open && <span>{m.title}</span>}

                {has && open && (
                  <i
                    className={`fa-solid arrow ${
                      isExp
                        ? "fa-chevron-down"
                        : "fa-chevron-right"
                    }`}
                  ></i>
                )}
              </div>

              {has && isExp && open && (
                <ul className="submenu">
                  {m.children.map((c, j) => (
                    <li
                      key={j}
                      className={
                        location.pathname === c.path
                          ? "sub-active"
                          : ""
                      }
                      onClick={() => navigate(c.path)}
                    >
                      {c.title}
                    </li>
                  ))}
                </ul>
              )}
            </li>
            
          );
        })}
      </ul>

      <div className="sidebar-footer">
  {token ? (
    <div className="menu-item" onClick={handleLogout}>
      <i className="fa-solid fa-right-from-bracket"></i>
      {open && <span>Logout</span>}
    </div>
  ) : (
    <div
      className="menu-item"
      onClick={() => navigate("/admin/login")}
    >
      <i className="fa-solid fa-user"></i>
      {open && <span>Login</span>}
    </div>
  )}
</div>

   

    </div>
  );
}