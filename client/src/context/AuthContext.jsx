//This file will store the authentication state for the entire application of PermitFlow.

// It will allow  access user and role for any of the different pages 

import React, { createContext, useContext, useEffect, useState } from "react";

//Context object created
const AuthContext = createContext(null);

//read the saved user from Local storage
function readStoredUser() {
    try {
        const raw = localStorage.getItem("user"); //will  get saved user in JSON
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null; // if the parsing does fail, it treats as a log out
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser()); //in state, track the user object

    const [token, setToken] = useState(localStorage.getItem("token")); //token track

    useEffect(() => {
        if (token) localStorage.setItem("token", token); //Token will be saved
        else localStorage.removeItem("token"); //remove token

        if (user) localStorage.setItem("user", JSON.stringify(user)); //user will be saved
        else localStorage.removeItem("user"); //remove user
    }, [user, token]);

    //this function stores teh token and user
    function login({ token, user}) {
        setToken(token); //save the token
        setUser(user); //save the user
    }

    function logout() { //this function will remove and clear everything
        setToken(null); //will clear the token
        setUser(null); //will clear the user here
    }

    const value = {
        user, token, isLoggedIn: !!token, role: user?.role || "VIEWER", login, logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
    
}

export function useAuth() {
    return useContext(AuthContext);
}