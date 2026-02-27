import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Nav from "../components/Nav.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getProjects,
  getPermits,
  getInspections,
  getComplianceReports,
} from "../api/api.js";
import "../styles/app.css";

export default function Dashboard() {
  const { role, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [projectsCount, setProjectsCount] = useState(0);
  const [permitsCount, setPermitsCount] = useState(0);
  const [inspectionsCount, setInspectionsCount] = useState(0);

  const [expiringPermits, setExpiringPermits] = useState([]);
  const [overdueInspections, setOverdueInspections] = useState([]);

  const expiringTop3 = useMemo(() => expiringPermits.slice(0, 3), [expiringPermits]);
  const overdueTop3 = useMemo(() => overdueInspections.slice(0, 3), [overdueInspections]);

  const permissionLine =
    role === "ADMIN"
      ? "You have full access to all projects, permits, inspections, search, and reports."
      : role === "PM"
      ? "You can create and manage your own projects, permits, and inspections."
      : "You have read-only access. You can view data, run search, and view reports.";

  useEffect(() => {
    async function run() {
      setError("");
      setLoading(true);

      try {
        const [projects, permits, inspections, report] = await Promise.all([
          getProjects(),
          getPermits(),
          getInspections(),
          getComplianceReports(),
        ]);

        const projectsArray = Array.isArray(projects) ? projects : projects?.projects || [];
        const permitsArray = Array.isArray(permits) ? permits : permits?.permits || [];
        const inspectionsArray = Array.isArray(inspections)
          ? inspections
          : inspections?.inspections || [];

        setProjectsCount(projectsArray.length);
        setPermitsCount(permitsArray.length);
        setInspectionsCount(inspectionsArray.length);

        setExpiringPermits(report?.expiringPermits || []);
        setOverdueInspections(report?.overdueInspections || []);
      } catch (err) {
        setError(err.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }

    run();
  }, []);

  return (
    <div className="appShell">
      <Nav />
      <div className="container">
        <div className="pageHeader">
          <h1 className="pageTitle">Dashboard</h1>
          <p className="subTitle">PermitFlow is a contractors best friend. It is a contractor compliance management system. 
            It is a tool designed to help small construction teams manage and track their permits, inspections, and regulatory deadlines in one central platform.
          </p>
        </div>

        {error && <div className="alert alertError">{error}</div>}
        {loading && !error && <div className="muted">Loading dashboard…</div>}

        {!loading && !error && (
          <>
            {/* 3 Cards */}
            <div className="grid3">
              {/* Card 1 */}
              <div className="card">
                <div className="cardTitle">Welcome</div>
                <div className="cardBody">
                  <div className="muted">
                    Logged in as{" "}
                    <b>{user?.name || user?.email || "User"}</b>
                    {user?.email ? ` (${user.email})` : ""}
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <span className="pill">{role || "VIEWER"}</span>
                  </div>

                  <div className="muted" style={{ marginTop: 10 }}>
                    {permissionLine}
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="card">
                <div className="cardTitle">Quick Stats</div>
                <div className="cardBody">
                  <div className="statsGrid">
                    <div className="stat">
                      <div className="statLabel">Projects</div>
                      <div className="statValue">{projectsCount}</div>
                    </div>
                    <div className="stat">
                      <div className="statLabel">Permits</div>
                      <div className="statValue">{permitsCount}</div>
                    </div>
                    <div className="stat">
                      <div className="statLabel">Inspections</div>
                      <div className="statValue">{inspectionsCount}</div>
                    </div>
                    <div className="stat">
                      <div className="statLabel">Expiring (30d)</div>
                      <div className="statValue">{expiringPermits.length}</div>
                    </div>
                    <div className="stat">
                      <div className="statLabel">Overdue</div>
                      <div className="statValue">{overdueInspections.length}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="card">
                <div className="cardTitle">Action Center</div>
                <div className="cardBody">
                  <div className="actionsGrid">
                    <Link className="btn btnPrimary" to="/projects">Create Project</Link>
                    <Link className="btn btnPrimary" to="/permits">Create Permit</Link>
                    <Link className="btn btnPrimary" to="/inspections">Schedule Inspection</Link>
                    <Link className="btn btnGhost" to="/reports">Run Compliance Report</Link>
                    <Link className="btn btnGhost" to="/search">Search</Link>
                  </div>

                  <div className="muted" style={{ marginTop: 10 }}>
                    Tip: Use Reports for expiring permits + overdue inspections.
                  </div>
                </div>
              </div>
            </div>

            {/* Bonus: Preview tables */}
            <div className="grid2" style={{ marginTop: 18 }}>
              <div className="card">
                <div className="cardTitle">Expiring Permits (Top 3)</div>
                <div className="cardBody">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Project</th>
                        <th>Type</th>
                        <th>Permit #</th>
                        <th>Expires</th>
                        <th>Days</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expiringTop3.map((p, idx) => (
                        <tr key={idx}>
                          <td>{p.projectName}</td>
                          <td>{p.permitType}</td>
                          <td>{p.permitNumber}</td>
                          <td>{new Date(p.expirationDate).toLocaleDateString()}</td>
                          <td>{p.daysRemaining}</td>
                        </tr>
                      ))}

                      {expiringTop3.length === 0 && (
                        <tr>
                          <td colSpan="5" className="muted" style={{ textAlign: "center" }}>
                            No expiring permits found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <div style={{ marginTop: 10 }}>
                    <Link className="link" to="/reports">View full report →</Link>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="cardTitle">Overdue Inspections (Top 3)</div>
                <div className="cardBody">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Project</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Scheduled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overdueTop3.map((i, idx) => (
                        <tr key={idx}>
                          <td>{i.projectName}</td>
                          <td>{i.inspectionType}</td>
                          <td>{i.status}</td>
                          <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                        </tr>
                      ))}

                      {overdueTop3.length === 0 && (
                        <tr>
                          <td colSpan="4" className="muted" style={{ textAlign: "center" }}>
                            No overdue inspections found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <div style={{ marginTop: 10 }}>
                    <Link className="link" to="/reports">View full report →</Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}