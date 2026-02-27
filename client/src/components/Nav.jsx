//A simple nav bar for now (will change later)
import { Link, useNavigate } from "react-router-dom";
import React from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Nav() {

    const navigate = useNavigate();
    const { role } = useAuth();

    function handleLogout() { //this will logout the user - function
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        navigate("/login");
    }

    return (
        <div className="nav">
            <div className = "navInner">
                <div className="navBrand">PermitFlow</div>
                    {/* Navigation Bar */}
                    <div className="navLinks"> {/* this will link to other pages */}
                        <Link className="navLink" to="/">Home</Link>
                        <Link className="navLink" to="/projects">Projects</Link>
                        <Link className="navLink" to="/permits">Permits</Link>
                        <Link className="navLink" to="/inspections">Inspections</Link>
                        <Link className="navLink" to="/search">Search</Link>
                        <Link className="navLink" to="/reports">Reports</Link>
                    </div>

                <div className="navRight">
                    {role && <span className="badge">{role}</span>} {/* Show the users current role */}
                    <button className="btn btnSmall" onClick={handleLogout}>Logout</button> {/* The logout button goes to login page */}
                </div>
            </div>
        </div>
    );
}