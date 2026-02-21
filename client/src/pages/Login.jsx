// This page allows user to log in with the help of backend JWT

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { post } from "../api/api.js";


export default function Login() {
    const navigate = useNavigate(); // will navigate to another page after login
    const { login } = useAuth(); //login function : auth context

    //The form fields
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    //UI messages and errors
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSumbit(e) { 
        //prevent the page reload, any older errors cleared and show the loading
        e.preventDefault();
        setError("");
        setLoading(true); 

        try {
        const data = await post("/api/auth/login", { email, password }); //call the backend 

        login({ token: data.token, user: data.user }); //call the login function
        navigate("/", { replace: true }); //navigate to the home page
        } catch (error) {
        setError(error.message || "Failed to login"); //this will show the error message if login fails
        } finally {
        setLoading(false); // stop the loading
        }
    }

    return (
        <div style={{ padding: 24, maxWidth: 420, margin: "0 auto" }}>
            <h1>PermitFlow</h1>
            <p>Welcome to PermitFlow, Log in to manage you projects, permits, and inspections.</p>

            {/* Show Error message */}
            {error && <div style={{ color: "red", marginBottom: 12 }}>{error}</div>}

            {/* This will be the Login form */}
            <form onSubmit={handleSumbit}>
                <div style={{ marginBottom: 12 }}>
                    <label>Email</label>
                    <input 
                    style={{ width: "100%", padding: 10 }}
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}  //updates the email to a user type
                    placeholder="Email" 
                    type="email"
                    required />
                </div>

                <div style={{ marginBottom: 12 }}>
                    <label>Password</label>
                    <input 
                        type="password"
                        style={{ width:"100%", padding: 10 }}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)} //update the password 
                        placeholder="Password123"
                        required                      
                    />
                </div>

                <button type="submit" disabled={loading} style={{ padding: 10, width: "100%" }}>
                    {loading ? "Loggin in..." : "Login"}
                </button>
            </form>
        </div>
    )
}