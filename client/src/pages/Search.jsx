import React, { useState } from "react";
import Nav from "../components/Nav.jsx";
import { searchAll } from "../api/api.js";

export default function Search() {
    const [q, setQ] = useState("");
    const [error, setError] = useState("");
    const [data, setData] = useState({ query: "", results: [] });

    async function handleSearch(e) {
        e.preventDefault();
        setError("");

        const term = q.trim();
            if (!term) {
            setData({ query: "", results: [] });
        return;
    }

    try {
        const res = await searchAll(term);
    
        setData(res || { query: term, results: [] });
    } catch (err) {
        setError(err.message || "The search did not work.");
        }
    }

    return (
        <div style={{ padding: 24 }}>
        <Nav />
            <h2>Search</h2> {/*search title */}

            {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}

        <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, maxWidth: 600 }}>
            <input
                style={{ flex: 1 }}
                placeholder="Search projects, address, city, permit number, type..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
            />
        <button type="submit">Search</button>
        </form>

        <h3 style={{ marginTop: 20 }}>
            Results {data.query ? `for "${data.query}"` : ""}
        </h3>

        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
            <tr>
                <th>Project</th>
                <th>Address</th>
                <th>City</th>
                <th>State</th>
                <th>Permits</th>
                <th>Inspections</th>
            </tr>
            </thead>
        <tbody>
            {(data.results || []).map((p) => (
            <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.address}</td>
                <td>{p.city}</td>
                <td>{p.state}</td>
                <td>
                {(p.permits || []).map((perm) => (
                    <div key={perm.id}>
                        {perm.type} • #{perm.permitNumber} • {perm.status}
                    </div>
                ))}
                {(p.permits || []).length === 0 && <span style={{ color: "gray" }}>None</span>}
                </td>
                <td>
                    {(p.inspections || []).map((i) => (
                    <div key={i.id}>
                        {i.type} • {new Date(i.scheduledAt).toLocaleString()} • {i.status}
                    </div>
            ))}
                {(p.inspections || []).length === 0 && <span style={{ color: "gray" }}>None</span>}
            </td>
            </tr>
        ))}

            {(data.results || []).length === 0 && (
            <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "gray" }}>
                    No results.
                </td>
            </tr>
            )}
        </tbody>
        </table>
    </div>
    );
}