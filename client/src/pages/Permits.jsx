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
    <div style={{ padding: 24 }}>
      <Nav />
      <h2>Permits</h2>

      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}
      {message && <div style={{ color: "green", marginBottom: 12 }}>{message}</div>}

      {/* Create form (ADMIN/PM only) */}
      {canModify ? (
        <>
          <h3>Create Permit</h3>
          <form onSubmit={handleCreate} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
            <label>
              Project
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city}, {p.state})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Permit Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="BUILDING">BUILDING</option>
                <option value="ELECTRICAL">ELECTRICAL</option>
                <option value="PLUMBING">PLUMBING</option>
              </select>
            </label>

            <label>
              Permit Number
              <input value={permitNumber} onChange={(e) => setPermitNumber(e.target.value)} />
            </label>

            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="CLOSED">CLOSED</option>
                <option value="EXPIRED">EXPIRED</option>
              </select>
            </label>

            <label>
              Issued Date
              <input
                type="datetime-local"
                value={issuedDate}
                onChange={(e) => setIssuedDate(e.target.value)}
              />
            </label>

            <label>
              Expiration Date
              <input
                type="datetime-local"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
              />
            </label>

            <label>
              Notes (optional)
              <input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>

            <button type="submit">Create Permit</button>
          </form>
        </>
      ) : (
        <p style={{ color: "gray" }}>
          You are in VIEWER mode. You can view permits, but you cannot create, edit, or delete them.
        </p>
      )}

      {/* Multi-row permits table */}
      <h3 style={{ marginTop: 24 }}>Permit List</h3>
      <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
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
                  <td>
                    <input
                      value={editing.permitNumber}
                      onChange={(e) => setEditing({ ...editing, permitNumber: e.target.value })}
                    />
                  </td>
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
                      type="datetime-local"
                      value={editing.issuedDate}
                      onChange={(e) => setEditing({ ...editing, issuedDate: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      type="datetime-local"
                      value={editing.expirationDate}
                      onChange={(e) =>
                        setEditing({ ...editing, expirationDate: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      value={editing.notes}
                      onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                    />
                  </td>
                  <td>
                    <button onClick={() => saveEdit(p.id)}>Save</button>{" "}
                    <button onClick={cancelEdit}>Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{p.project?.name || p.projectId}</td>
                  <td>{p.type}</td>
                  <td>{p.permitNumber}</td>
                  <td>{p.status}</td>
                  <td>{new Date(p.issuedDate).toLocaleString()}</td>
                  <td>{new Date(p.expirationDate).toLocaleString()}</td>
                  <td>{p.notes || ""}</td>
                  {canModify && (
                    <td>
                      <button onClick={() => startEdit(p)}>Edit</button>{" "}
                      <button onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
                  )}
                </>
              )}
            </tr>
          ))}

          {permits.length === 0 && (
            <tr>
              <td colSpan={canModify ? 8 : 7} style={{ textAlign: "center", color: "gray" }}>
                No permits found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}