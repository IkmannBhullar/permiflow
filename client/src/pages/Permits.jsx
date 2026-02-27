// Permits.jsx
// This page provides a user-friendly UI for CRUD on permits.
// Rubric: database add/modify/delete + validation + role-based access + multi-row display.

import React, { useEffect, useState } from "react";
import Nav from "../components/Nav.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getProjects,
  getPermits,
  createPermit,
  updatePermit,
  deletePermit,
} from "../api/api.js";

export default function Permits() {
  const { role } = useAuth(); // used to hide actions for VIEWER
  const canModify = role === "ADMIN" || role === "PM"; // only ADMIN/PM can create/edit/delete

  // Data lists
  const [projects, setProjects] = useState([]); // used to populate project dropdown
  const [permits, setPermits] = useState([]); // permits list shown as a multi-row table

  // Form fields (create)
  const [projectId, setProjectId] = useState(""); // selected project
  const [type, setType] = useState("BUILDING"); // enum: BUILDING/ELECTRICAL/PLUMBING
  const [permitNumber, setPermitNumber] = useState("");
  const [status, setStatus] = useState("ACTIVE"); // enum: ACTIVE/CLOSED/EXPIRED
  const [issuedDate, setIssuedDate] = useState(""); // datetime-local string
  const [expirationDate, setExpirationDate] = useState(""); // datetime-local string
  const [notes, setNotes] = useState("");

  // Edit state
  const [editingId, setEditingId] = useState(null); // which permit row is being edited
  const [editing, setEditing] = useState({
    projectId: "",
    type: "BUILDING",
    permitNumber: "",
    status: "ACTIVE",
    issuedDate: "",
    expirationDate: "",
    notes: "",
  });

  // UI feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Helper: convert an ISO date or Date to datetime-local input value
  function toDateTimeLocalValue(dateInput) {
    if (!dateInput) return "";
    const d = new Date(dateInput);
    // Convert to "YYYY-MM-DDTHH:mm" (datetime-local format)
    const pad = (n) => String(n).padStart(2, "0");
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const min = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  }

  // Load initial data (projects + permits)
  useEffect(() => {
    async function run() {
      setError("");
      try {
        const proj = await getProjects(); // load projects for dropdown
        const perm = await getPermits(); // load permits table

        // If API returns {permits: []}, normalize it to []
        const permitsArray = Array.isArray(perm) ? perm : perm.permits || [];
        const projectsArray = Array.isArray(proj) ? proj : proj.projects || [];

        setProjects(projectsArray);
        setPermits(permitsArray);

        // Default project selection (first project) so creating is easier
        if (!projectId && projectsArray.length > 0) {
          setProjectId(projectsArray[0].id);
        }
      } catch (err) {
        setError(err.message || "Failed to load permits/projects");
      }
    }

    run();
    // We intentionally do NOT include projectId as a dependency,
    // because we only want to load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload permits list after create/update/delete
  async function refreshPermits() {
    const perm = await getPermits();
    const permitsArray = Array.isArray(perm) ? perm : perm.permits || [];
    setPermits(permitsArray);
  }

  // Create permit
  async function handleCreate(e) {
    e.preventDefault(); // prevent full-page refresh
    setError("");
    setMessage("");

    try {
      // Frontend validation (rubric requirement)
      if (!projectId) {
        setError("Project is required.");
        return;
      }
      if (!permitNumber.trim()) {
        setError("Permit number is required.");
        return;
      }
      if (!issuedDate || !expirationDate) {
        setError("Issued date and expiration date are required.");
        return;
      }

      // Backend expects DateTime. Sending ISO string is safe.
      const payload = {
        projectId,
        type,
        permitNumber: permitNumber.trim(),
        status,
        issuedDate: new Date(issuedDate).toISOString(),
        expirationDate: new Date(expirationDate).toISOString(),
        notes: notes.trim() ? notes.trim() : null,
      };

      await createPermit(payload); // call backend
      setMessage("Permit created successfully.");

      // Clear form fields
      setPermitNumber("");
      setStatus("ACTIVE");
      setIssuedDate("");
      setExpirationDate("");
      setNotes("");

      await refreshPermits(); // reload list
    } catch (err) {
      setError(err.message || "Create permit failed");
    }
  }

  // Enter edit mode
  function startEdit(p) {
    setEditingId(p.id);

    setEditing({
      projectId: p.projectId,
      type: p.type,
      permitNumber: p.permitNumber,
      status: p.status,
      issuedDate: toDateTimeLocalValue(p.issuedDate),
      expirationDate: toDateTimeLocalValue(p.expirationDate),
      notes: p.notes || "",
    });

    setError("");
    setMessage("");
  }

  // Cancel edit mode
  function cancelEdit() {
    setEditingId(null);
    setEditing({
      projectId: "",
      type: "BUILDING",
      permitNumber: "",
      status: "ACTIVE",
      issuedDate: "",
      expirationDate: "",
      notes: "",
    });
  }

  // Save edit
  async function saveEdit(id) {
    setError("");
    setMessage("");

    try {
      // Validation for edits
      if (!editing.projectId) {
        setError("Project is required.");
        return;
      }
      if (!editing.permitNumber.trim()) {
        setError("Permit number is required.");
        return;
      }
      if (!editing.issuedDate || !editing.expirationDate) {
        setError("Issued date and expiration date are required.");
        return;
      }

      const payload = {
        projectId: editing.projectId,
        type: editing.type,
        permitNumber: editing.permitNumber.trim(),
        status: editing.status,
        issuedDate: new Date(editing.issuedDate).toISOString(),
        expirationDate: new Date(editing.expirationDate).toISOString(),
        notes: editing.notes.trim() ? editing.notes.trim() : null,
      };

      await updatePermit(id, payload);
      setMessage("Permit updated successfully.");

      cancelEdit();
      await refreshPermits();
    } catch (err) {
      setError(err.message || "Update permit failed");
    }
  }

  // Delete permit
  async function handleDelete(id) {
    setError("");
    setMessage("");

    const ok = window.confirm("Are you sure you want to delete this permit?");
    if (!ok) return;

    try {
      await deletePermit(id);
      setMessage("Permit deleted successfully.");
      await refreshPermits();
    } catch (err) {
      setError(err.message || "Delete permit failed");
    }
  }

return (
  <div className="container">
    <Nav /> {/* Navigation Bar */}
    <h2 className="pageTitle">Permits</h2> {/* Title */}
    <p className="subTitle">Create, edit, and track permits across projects.</p> {/*Subtitle*/}

    {error && <div className="alert alertError">{error}</div>}
    {message && <div className="alert alertSuccess">{message}</div>}

    {canModify ? (
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">Create Permit</h3>
          <div className="cardHint">Admin / PM only</div>
        </div>

        <form onSubmit={handleCreate} className="formGrid">
          <div className="field">
            <label>Project</label> {/* The project name and location*/}
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.city}, {p.state})
                </option>
              ))}
            </select>
          </div>
          
          {/*Permit type: can be building, electrical, plumbing*/}
          <div className="field">
            <label>Permit Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="BUILDING">BUILDING</option>
              <option value="ELECTRICAL">ELECTRICAL</option>
              <option value="PLUMBING">PLUMBING</option>
            </select>
          </div>

          {/* The permit Number */}
          <div className="field">
            <label>Permit Number</label>
            <input
              className="input"
              value={permitNumber}
              onChange={(e) => setPermitNumber(e.target.value)}
              placeholder="e.g. 12345"
            />
          </div>
              {/* Status of the permit */}
          <div className="field">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="CLOSED">CLOSED</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>
            {/*The date of issued date*/}
          <div className="field">
            <label>Issued Date</label>
            <input
              className="input"
              type="datetime-local"
              value={issuedDate}
              onChange={(e) => setIssuedDate(e.target.value)}
            />
          </div>
              {/*The permits expiration date*/}
          <div className="field">
            <label>Expiration Date</label>
            <input
              className="input"
              type="datetime-local"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
            />
          </div>
              {/*The notes of the permit*/}
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Notes (optional)</label>
            <input
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
            />
          </div>
              {/*The create permit button*/}
          <div className="actionsRow" style={{ gridColumn: "1 / -1" }}>
            <button className="btn btnPrimary" type="submit">
              Create Permit
            </button>
          </div>
        </form>
      </div>
    ) : (
      <div className="alert alertInfo">
        You are in <b>VIEWER</b> mode. You can view permits, but you cannot create, edit, or delete them.
      </div>
    )}
    
    <div className="card" style={{ marginTop: 16 }}>
      <div className="cardHeader">
        <h3 className="cardTitle">Permit List</h3>
        <div className="cardHint">Multi-row results</div>
      </div>

      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Type</th>
              <th>Permit #</th>
              <th>Status</th>
              <th>Issued</th>
              <th>Expires</th>
              <th>Notes</th>
              {canModify && <th>Actions</th>}
            </tr>
          </thead>
  {/*The table of the permits*/}
          <tbody>
            {permits.map((p) => (
              <tr key={p.id}>
                {editingId === p.id ? (
                  <>
                    <td>
                      <select
                        value={editing.projectId}
                        onChange={(e) => setEditing({ ...editing, projectId: e.target.value })}
                      >
                        {projects.map((proj) => (
                          <option key={proj.id} value={proj.id}>
                            {proj.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <select
                        value={editing.type}
                        onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                      >
                        <option value="BUILDING">BUILDING</option>
                        <option value="ELECTRICAL">ELECTRICAL</option>
                        <option value="PLUMBING">PLUMBING</option>
                      </select>
                    </td>
                        {/* The permit Number */}
                    <td>
                      <input
                        className="input"
                        value={editing.permitNumber}
                        onChange={(e) => setEditing({ ...editing, permitNumber: e.target.value })}
                      />
                    </td>
                        {/* Status of the permit */}
                    <td>
                      <select
                        value={editing.status}
                        onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="CLOSED">CLOSED</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </td>

                    <td>
                      <input
                        className="input"
                        type="datetime-local"
                        value={editing.issuedDate}
                        onChange={(e) => setEditing({ ...editing, issuedDate: e.target.value })}
                      />
                    </td>
                          {/*The permits expiration date*/}
                    <td>
                      <input
                        className="input"
                        type="datetime-local"
                        value={editing.expirationDate}
                        onChange={(e) => setEditing({ ...editing, expirationDate: e.target.value })}
                      />
                    </td>

                    <td>
                      <input
                        className="input"
                        value={editing.notes}
                        onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                      />
                    </td>
                        {/*The save and cancel buttons*/}
                    <td>
                      <button className="btn btnSmall btnPrimary" onClick={() => saveEdit(p.id)}>
                        Save
                      </button>{" "}
                      <button className="btn btnSmall" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{p.project?.name || p.projectId}</td>
                    <td>{p.type}</td>
                    <td>{p.permitNumber}</td>
                    <td>
                      <span className="badge">{p.status}</span>
                    </td>
                    <td>{new Date(p.issuedDate).toLocaleString()}</td>
                    <td>{new Date(p.expirationDate).toLocaleString()}</td>
                    <td className="muted">{p.notes || ""}</td>

                    {canModify && (
                      <td>
                        <button className="btn btnSmall" onClick={() => startEdit(p)}>
                          Edit
                        </button>{" "}
                        <button className="btn btnSmall btnDanger" onClick={() => handleDelete(p.id)}>
                          Delete
                        </button>
                      </td>
                    )}
                  </>
                )}
              </tr>
            ))}

            {permits.length === 0 && (
              <tr>
                <td colSpan={canModify ? 8 : 7} className="emptyState">
                  No permits found.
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