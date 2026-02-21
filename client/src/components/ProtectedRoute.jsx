//Component: this will block access to pages if the user is not logged in with right authority

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
    const { isLoggedIn } = useAuth(); //will check if user is logged on

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }
    return children; //if logged on, access is to be given
}