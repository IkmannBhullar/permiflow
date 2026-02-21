// This file is where we can store the API helper functions

//URL for local development - the backend base
const API_BASE = "http://localhost:4000"; 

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
        body: JSON.stringify(body),
    });
    
    const data = await res.json().catch(() => null); //will parse JSON if needed or possible

    if (!res.ok) { // if the response is not alright, then throw an error message 
        throw new Error(data?.error || data?.message || "Something went wrong");
    }

    return data;
}


//Get function, using it for the dashboard
export async function get(path) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: "GET",
        headers: authHeaders(),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        throw new Error(data?.error || data?.message || "Something went wrong");
    }

    return data;
}