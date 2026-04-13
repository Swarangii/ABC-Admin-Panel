import { useState } from "react";
import api from "../../services/api";
import "./login.css";
import { useEffect } from "react";
import { toast } from "react-toastify";


export default function AdminLogin(){

    useEffect(() => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    window.location.href = "/admin/dashboard";
  }
}, []);

  const [form,setForm]=useState({
    email:"",
    password:""
  });

  const handleChange=(field,value)=>{
    setForm(prev=>({...prev,[field]:value}));
  };

  const handleLogin = async () => {
    try {
      const res = await api.post("/api/user/admin/login", form);
      console.log("res",res);
      console.log("data",res.data);


      const token = res.data?.accessToken;

      localStorage.setItem("adminToken", token);

      toast.success("Login Success");

      window.location.href = "/admin/dashboard";

    } catch (err) {
      console.error(err);
      toast.error("Login Failed");
    }
  };

 return (
  <div className="login-page">

    <div className="login-box">
      <h2>Admin Login</h2>

      <input
        placeholder="Email"
        value={form.email}
        onChange={(e)=>handleChange("email",e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e)=>handleChange("password",e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
    </div>

  </div>
);
}