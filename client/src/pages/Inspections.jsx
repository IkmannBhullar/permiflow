// Inspections.jsx
// This page provides a user-friendly UI for CRUD on inspections.
// Rubric: database add/modify/delete + validation + role-based access + multi-row display.

import React, { useEffect, useState } from "react";
import Nav from "../components/Nav.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getProjects,
  getInspections,
  createInspection,
  updateInspection,
  deleteInspection,
} from "../api/api.js";

export default function Inspections() {
  const { role } = useAuth();
  const canModify = role === "ADMIN" || role === "PM";

  const [projects, setProjects] = useState([]);
  const [inspections, setInspections] = useState([]);

  // Create fields
  const [projectId, setProjectId] = useState("");
  const [type, setType] = useState("BUILDING");
  const [scheduledAt, setScheduledAt] = useState(""); // datetime-local
  const [status, setStatus] = useState("SCHEDULED");
  const [inspectorName, setInspectorName] = useState("");
  const [notes, setNotes] = useState("");

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editing, setEditing] = useState({
    projectId: "",
    type: "BUILDING",
    scheduledAt: "",
    status: "SCHEDULED",
    inspectorName: "",
    notes: "",
  });

  // UI feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function toDateTimeLocalValue(dateInput) {
    if (!dateInput) return "";
    const d = new Date(dateInput);
    const pad = (n) => String(n).padStart(2, "0");
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const min = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  }

  useEffect(() => {
    async function run() {
      setError("");
      try {
        const proj = await getProjects();
        const insp = await getInspections();

        const inspectionsArray = Array.isArray(insp) ? insp : insp.inspections || [];
        const projectsArray = Array.isArray(proj) ? proj : proj.projects || [];

        setProjects(projectsArray);
        setInspections(inspectionsArray);

        if (!projectId && projectsArray.length > 0) {
          setProjectId(projectsArray[0].id);
        }
      } catch (err) {
        setError(err.message || "Failed to load inspections/projects");
      }
    }

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refreshInspections() {
    const insp = await getInspections();
    const inspectionsArray = Array.isArray(insp) ? insp : insp.inspections || [];
    setInspections(inspectionsArray);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      // Validation
      if (!projectId) {
        setError("Project is required.");
        return;
      }
      if (!scheduledAt) {
        setError("Scheduled date/time is required.");
        return;
      }

      const payload = {
        projectId,
        type,
        scheduledAt: new Date(scheduledAt).toISOString(), // matches schema field name scheduledAt
        status,
        inspectorName: inspectorName.trim() ? inspectorName.trim() : null,
        notes: notes.trim() ? notes.trim() : null,
      };

      await createInspection(payload);
      setMessage("Inspection created successfully.");

      setScheduledAt("");
      setStatus("SCHEDULED");
      setInspectorName("");
      setNotes("");

      await refreshInspections();
    } catch (err) {
      setError(err.message || "Create inspection failed");
    }
  }

  function startEdit(i) {
    setEditingId(i.id);

    setEditing({
      projectId: i.projectId,
      type: i.type,
      scheduledAt: toDateTimeLocalValue(i.scheduledAt),
      status: i.status,
      inspectorName: i.inspectorName || "",
      notes: i.notes || "",
    });

    setError("");
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditing({
      projectId: "",
      type: "BUILDING",
      scheduledAt: "",
      status: "SCHEDULED",
      inspectorName: "",
      notes: "",
    });
  }

  async function saveEdit(id) {
    setError("");
    setMessage("");

    try {
      if (!editing.projectId) {
        setError("Project is required.");
        return;
      }
      if (!editing.scheduledAt) {
        setError("Scheduled date/time is required.");
        return;
      }

      const payload = {
        projectId: editing.projectId,
        type: editing.type,
        scheduledAt: new Date(editing.scheduledAt).toISOString(),
        status: editing.status,
        inspectorName: editing.inspectorName.trim() ? editing.inspectorName.trim() : null,
        notes: editing.notes.trim() ? editing.notes.trim() : null,
      };

      await updateInspection(id, payload);
      setMessage("Inspection updated successfully.");

      cancelEdit();
      await refreshInspections();
    } catch (err) {
      setError(err.message || "Update inspection failed");
    }
  }

  async function handleDelete(id) {
    setError("");
    setMessage("");

    const ok = window.confirm("Are you sure you want to delete this inspection?");
    if (!ok) return;

    try {
      await deleteInspection(id);
      setMessage("Inspection deleted successfully.");
      await refreshInspections();
    } catch (err) {
      setError(err.message || "Delete inspection failed");
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Nav />
      <h2>Inspections</h2>

      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}
      {message && <div style={{ color: "green", marginBottom: 12 }}>{message}</div>}

      {canModify ? (
        <>
          <h3>Create Inspection</h3>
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
              Inspection Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="BUILDING">BUILDING</option>
                <option value="ELECTRICAL">ELECTRICAL</option>
                <option value="PLUMBING">PLUMBING</option>
              </select>
            </label>

            <label>
              Scheduled Date/Time
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            </label>

            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="SCHEDULED">SCHEDULED</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="OVERDUE">OVERDUE</option>
              </select>
            </label>

            <label>
              Inspector Name (optional)
              <input value={inspectorName} onChange={(e) => setInspectorName(e.target.value)} />
            </label>

            <label>
              Notes (optional)
              <input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>

            <button type="submit">Create Inspection</button>
          </form>
        </>
      ) : (
        <p style={{ color: "gray" }}>
          You are in VIEWER mode. You can view inspections, but you cannot create, edit, or delete them.
        </p>
      )}

      <h3 style={{ marginTop: 24 }}>Inspection List</h3>
      <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Project</th>
            <th>Type</th>
            <th>Scheduled</th>
            <th>Status</th>
            <th>Inspector</th>
            <th>Notes</th>
            {canModify && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {inspections.map((i) => (
            <tr key={i.id}>
              {editingId === i.id ? (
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
                      type="datetime-local"
                      value={editing.scheduledAt}
                      onChange={(e) => setEditing({ ...editing, scheduledAt: e.target.value })}
                    />
                  </td>
                  <td>
                    <select
                      value={editing.status}
                      onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    >
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="OVERDUE">OVERDUE</option>
                    </select>
                  </td>
                  <td>
                    <input
                      value={editing.inspectorName}
                      onChange={(e) => setEditing({ ...editing, inspectorName: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      value={editing.notes}
                      onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                    />
                  </td>
                  <td>
                    <button onClick={() => saveEdit(i.id)}>Save</button>{" "}
                    <button onClick={cancelEdit}>Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{i.project?.name || i.projectId}</td>
                  <td>{i.type}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                  <td>{i.status}</td>
                  <td>{i.inspectorName || ""}</td>
                  <td>{i.notes || ""}</td>
                  {canModify && (
                    <td>
                      <button onClick={() => startEdit(i)}>Edit</button>{" "}
                      <button onClick={() => handleDelete(i.id)}>Delete</button>
                    </td>
                  )}
                </>
              )}
            </tr>
          ))}

          {inspections.length === 0 && (
            <tr>
              <td colSpan={canModify ? 7 : 6} style={{ textAlign: "center", color: "gray" }}>
                No inspections found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}