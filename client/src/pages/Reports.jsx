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
  <div className="container">
    <Nav />
    <h2 className="pageTitle">Reports</h2>
    <p className="subTitle">Compliance overview: expiring permits + overdue inspections.</p>

    {error && <div className="alert alertError">{error}</div>}
    {!report && !error && <div className="alert alertInfo">Loading report...</div>}

    {report && (
      <>
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">{report.title}</h3>
            <div className="cardHint">
              Generated: {new Date(report.generatedAt).toLocaleString()}
            </div>
          </div>

          <div className="statsRow">
            <div className="stat">
              <div className="statLabel">Expiring permits (30 days)</div>
              <div className="statValue">{(report.expiringPermits || []).length}</div>
            </div>
            <div className="stat">
              <div className="statLabel">Overdue inspections</div>
              <div className="statValue">{(report.overdueInspections || []).length}</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="cardHeader">
            <h3 className="cardTitle">Permits expiring in 30 days</h3>
            <div className="cardHint">Action needed soon</div>
          </div>

          <div className="tableWrap">
            <table>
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
                    <td>
                      <span className="badge">{p.status}</span>
                    </td>
                    <td>{new Date(p.expirationDate).toLocaleDateString()}</td>
                    <td>{p.daysRemaining}</td>
                    <td className="muted">{p.checklistPreview}</td>
                  </tr>
                ))}

                {(report.expiringPermits || []).length === 0 && (
                  <tr>
                    <td colSpan="8" className="emptyState">
                      No expiring permits found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="cardHeader">
            <h3 className="cardTitle">Overdue inspections</h3>
            <div className="cardHint">Resolve these ASAP</div>
          </div>

          <div className="tableWrap">
            <table>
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
                    <td>
                      <span className="badge">{i.status}</span>
                    </td>
                    <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                    <td>{i.inspectorName}</td>
                  </tr>
                ))}

                {(report.overdueInspections || []).length === 0 && (
                  <tr>
                    <td colSpan="6" className="emptyState">
                      No overdue inspections found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    )}
  </div>
);
}