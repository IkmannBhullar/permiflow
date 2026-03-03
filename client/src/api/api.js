// This file is where we can store the API helper functions

//URL for local development - the backend base
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000"; 


function handleUnauthorized() { //will clear the authentication
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    window.location.href = "/login"; //redirects to login page
}

//gets the auth token from the local storage
export function getToken() {
    return localStorage.getItem("token"); //will return the token string/null

}

export function authHeaders() {
    const token  = getToken(); //this helps read the token 

    const headers = { "Content-Type": "application/json" };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

//POST (used for login/register)
export async function post(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(body)
    });

  // Try parse JSON, but fall back if server returns HTML
    const text = await res.text(); // read raw response
    let data = null;

    try {
        data = JSON.parse(text); // try JSON parse
    } catch {
        data = { error: text }; // fallback
    }
    // Handle 401 Unauthorized globally
    if (res.status === 401) {
        if (path === "/api/auth/login") {
            throw new Error(data?.error || "Invalid email or password.");
        }

        handleUnauthorized();
        throw new Error("Session has expired. Please log in again.");
    }

    if (!res.ok) {
        // Throw backend error message if present
        throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
    }
    return data;
}


//Get function, using it for the dashboard
export async function get(path) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: "GET",
        headers: authHeaders(),
    });

    const text = await res.text(); // reads the raw response
    let data = null;

    try{
        data = JSON.parse(text); // try JSON parse
    } catch {
        data = { error: text };
    }

    if (res.status === 401) { //this will auto handle expired tokens
        handleUnauthorized();
        throw new Error("Session has expired. Please log in again.");
    }


    if (!res.ok) {
        throw new Error(data?.error || data?.message || "Something went wrong");
    }
    return data;
}

//This will get the projects
// roles - admin will see all, Pm sees only their own, and Viewer can only read
export function getProjects() {
    return get("/api/projects");
}

export function createProject(payload) { // will make a new project
    return post("/api/projects", payload);
}

export async function updateProject(id, payload) { //allow for update on existing project
    const res = await fetch(`${API_BASE}/api/projects/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
    });

        if (res.status === 401) {
            handleUnauthorized();
            throw new Error("Session expired. Please log in again.");
        }

    const data = await res.json().catch(() => null);

    if (!res.ok){
        throw new Error(data?.error || "Update failed");
    }
        return data;
}   


// this function will delete the project

export async function deleteProject(id) {
    const res = await fetch(`${API_BASE}/api/projects/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
    });

    if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired. Please log in again.");
    }

    const data = await res.json().catch(() => null);

    if (!res.ok){
        throw new Error(data?.error || "Delete failed");
}   
        return data;
    }

// ------Permits------

export function getPermits() {
    return get("/api/permits");
}

export function createPermit(payload) {
    return post("/api/permits", payload);
}

export async function updatePermit(id, payload) {
    const res = await fetch(`${API_BASE}/api/permits/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
    }); 

    if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session has expired. Please log in again.");
    }

    const data = await res.json().catch(() => null);

    if (!res.ok){
        throw new Error(data?.error || "Update failed for permit");
    } 
    return data;
}

export async function deletePermit(id) {
    const res = await fetch(`${API_BASE}/api/permits/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
    });

    if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired. Please log in again.");
    }
    const data = await res.json().catch(() => null);
    if (!res.ok){
        throw new Error(data?.error || "Delete failed for permit");
    }
        return data;
}


// -----Insepctions-----
export function getInspections() {
    return get("/api/inspections");
}

export function createInspection(payload) {
    return post("/api/inspections", payload);
}

export async function updateInspection(id, payload) {
    const res = await fetch(`${API_BASE}/api/inspections/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
    });

    if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired. Please log in again.");
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(data?.error || "Update failed for inspection");
    }
        return data;
}

export async function deleteInspection(id) {
    const res = await fetch(`${API_BASE}/api/inspections/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
    });

    if (res.status === 401) {
        handleUnauthorized();
        throw new Error("Session expired. Please log in again.");
    }

    const data = await res.json().catch(() => null);
    if (!res.ok){
        throw new Error(data?.error || "Delete failed for inspection");
    }
        return data;
}

// ---Searching---
export function searchAll(q) {
    const qs = new URLSearchParams({ q });
    return get(`/api/search?${qs}`);
}

// ---Reporting---
export function getComplianceReports() {
    return get("/api/reports/compliance");
}