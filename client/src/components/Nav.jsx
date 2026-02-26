//A simple nav bar for now (will change later)
import { Link, useNavigate } from "react-router-dom";
import React from "react";

export default function Nav() {

    const navigate = useNavigate();

    function handleLogout() { //this will logout the user - function
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        navigate("/login");
    }

    return (
        <div style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #ddd" }}>
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link> {/* goes to project page */}
            <Link to="/permits">Permits</Link> {/* Linkss to project page */}
            <Link to="/inspections">Inspections</Link> {/* goes to project page */}
    
            <Link to="/search">Search</Link>
            <Link to="/reports">Reports</Link>

            <div style={{ flex: 1 }}>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </div>
    );
}