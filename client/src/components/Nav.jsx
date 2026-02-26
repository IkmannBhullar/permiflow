//A simple nav bar for now (will change later)
import { Link } from "react-router-dom";
import React from "react";

export default function Nav() {
    return (
        <div style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #ddd" }}>
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link> {/* goes to project page */}
            <Link to="/permits">Permits</Link> {/* Linkss to project page */}
            <Link to="/inspections">Inspections</Link> {/* goes to project page */}
        </div>
    );
}