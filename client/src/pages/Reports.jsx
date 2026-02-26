import React, { useEffect, useState } from "react";
import Nav from "../components/Nav.jsx";
import { getComplianceReports } from "../api/api.js";

export default function Reports() {
    const [error, setError] = useState("");
    const [report, setReport] = useState(null);

    useEffect(() => {
    async function run() {
        setError("");
        try {
            const res = await getComplianceReports();
            setReport(res);
        } catch (err) {
            setError(err.message || "Failed to load report");
        }
    }
        run();
    }, []);

    return (
        <div style={{ padding: 24 }}>
            <Nav />
            <h2>Reports</h2> {/*reports title */}

            {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}
            {!report && !error && <div>Loading...</div>}

        {report && (
        <>
            <div style={{ marginBottom: 16 }}>
                <div><b>{report.title}</b></div>
                <div>Generated: {new Date(report.generatedAt).toLocaleString()}</div>
            </div>

            <h3>Permits expiring in 30 days</h3>
            <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr>
                    <th>Project</th>
                    <th>Address</th>
                    <th>Type</th>
                    <th>Permit #</th>
                    <th>Status</th>
                    <th>Expires</th>
                    <th>Days Remaining</th>
                    <th>Checklist</th>
                </tr>
            </thead>
            <tbody>
                {(report.expiringPermits || []).map((p, idx) => (
                    <tr key={idx}>
                        <td>{p.projectName}</td>
                        <td>{p.projectAddress}</td>
                        <td>{p.permitType}</td>
                        <td>{p.permitNumber}</td>
                        <td>{p.status}</td>
                        <td>{new Date(p.expirationDate).toLocaleDateString()}</td>
                        <td>{p.daysRemaining}</td>
                        <td>{p.checklistPreview}</td>
                    </tr>
                ))}
                {(report.expiringPermits || []).length === 0 && (
                <tr>
                    <td colSpan="8" style={{ textAlign: "center", color: "gray" }}>
                        No expiring permits found.
                    </td>
                </tr>
                )}
            </tbody>
        </table>

        <h3 style={{ marginTop: 24 }}>Overdue inspections</h3>
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr>
                    <th>Project</th>
                    <th>Address</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Scheduled</th>
                    <th>Inspector</th>
                </tr>
            </thead>
            <tbody>
                {(report.overdueInspections || []).map((i, idx) => (
                <tr key={idx}>
                    <td>{i.projectName}</td>
                    <td>{i.projectAddress}</td>
                    <td>{i.inspectionType}</td>
                    <td>{i.status}</td>
                    <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                    <td>{i.inspectorName}</td>
                </tr>
                ))}
                {(report.overdueInspections || []).length === 0 && (
                <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "gray" }}>
                        No overdue inspections found.
                    </td>
                </tr>
                )}
            </tbody>
            </table>
            </>
        )}
    </div>
    );
}