// This page will come after logging in
//Displays the users role and give nvigation options

import React from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Nav from "../components/Nav.jsx";

export default function Dashboard() {
    const { user, role, logout } = useAuth(); //get the user, role and logout
    
    return (
        
        <div style={{ padding: 24 }}>
        <Nav />
            <h2>Dashboard</h2>
            
            <p> Logged in as <b>{user?.name}</b> ({user?.email}) - Role is: <b>{role}</b> </p> {/*show the user logged in */}

            {/* Message on role base */}
            {role === "VIEWER" ? (
                <p style={{ color: "gray" }}>
                    Viewer role. This is a read-only dashboard. Buttons to create/edit/delete will be hidden.
                </p>
            ) : (
                <p style={{ color: "gray" }}>
                    PM role. Go ahead and create and manage your projects, permits, and inspections.
                </p>
            )}

            {/* Button for logging out */}
            <button onClick={logout} style={{ padding: 10, marginTop: 12 }}>Logout</button>

            <div style={{ marginTop: 24 }}>
                <p>Next page: Projects, Permits, Inspections, Search, and Reports page.</p>
            </div>
        </div>
    );
}