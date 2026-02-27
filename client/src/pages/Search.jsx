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
        <div className="container">
        <Nav />
        <h2 className="pageTitle">Search</h2>
        <p className="subTitle">Search projects, permits, and inspections in one place.</p>

        {error && <div className="alert alertError">{error}</div>}

        <div className="card">
            <div className="cardHeader">
            <h3 className="cardTitle">Search</h3>
            <div className="cardHint">Multi-row results</div>
            </div>

        <form onSubmit={handleSearch} className="searchRow">
        <input
            className="input"
            placeholder="Search projects, address, city, permit number, type..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn btnPrimary" type="submit">
            Search
        </button>
        </form>
    </div>

    <div className="card" style={{ marginTop: 16 }}>
        <div className="cardHeader">
        <h3 className="cardTitle">
            Results {data.query ? `for "${data.query}"` : ""}
        </h3>
        <div className="cardHint">{(data.results || []).length} project(s)</div>
        </div>

        <div className="tableWrap">
        <table>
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
                    <div key={perm.id} className="miniRow">
                        <span className="miniTitle">{perm.type}</span>
                        <span className="miniMeta">#{perm.permitNumber}</span>
                        <span className="badge">{perm.status}</span>
                    </div>
                    ))}
                    {(p.permits || []).length === 0 && <span className="muted">None</span>}
                </td>

                <td>
                    {(p.inspections || []).map((i) => (
                    <div key={i.id} className="miniRow">
                        <span className="miniTitle">{i.type}</span>
                        <span className="miniMeta">{new Date(i.scheduledAt).toLocaleString()}</span>
                        <span className="badge">{i.status}</span>
                    </div>
                    ))}
                    {(p.inspections || []).length === 0 && <span className="muted">None</span>}
                </td>
                </tr>
            ))}

            {(data.results || []).length === 0 && (
                <tr>
                <td colSpan="6" className="emptyState">
                    No results.
                </td>
                </tr>
            )}
            </tbody>
        </table>
        </div>
    </div>
    </div>
    );
    }