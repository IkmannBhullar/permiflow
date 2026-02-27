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
  <div className="container">
    <Nav />
    <h2 className="pageTitle">Inspections</h2>
    <p className="subTitle">Schedule, track, and resolve inspections across projects.</p>

    {error && <div className="alert alertError">{error}</div>}
    {message && <div className="alert alertSuccess">{message}</div>}

    {canModify ? (
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">Create Inspection</h3>
          <div className="cardHint">Admin / PM only</div>
        </div>

        <form onSubmit={handleCreate} className="formGrid">
          <div className="field">
            <label>Project</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.city}, {p.state})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Inspection Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="BUILDING">BUILDING</option>
              <option value="ELECTRICAL">ELECTRICAL</option>
              <option value="PLUMBING">PLUMBING</option>
            </select>
          </div>

          <div className="field">
            <label>Scheduled Date/Time</label>
            <input
              className="input"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="OVERDUE">OVERDUE</option>
            </select>
          </div>

          <div className="field">
            <label>Inspector Name (optional)</label>
            <input
              className="input"
              value={inspectorName}
              onChange={(e) => setInspectorName(e.target.value)}
              placeholder="e.g. John Smith"
            />
          </div>

          <div className="field">
            <label>Notes (optional)</label>
            <input
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
            />
          </div>

          <div className="actionsRow" style={{ gridColumn: "1 / -1" }}>
            <button className="btn btnPrimary" type="submit">
              Create Inspection
            </button>
          </div>
        </form>
      </div>
    ) : (
      <div className="alert alertInfo">
        You are in <b>VIEWER</b> mode. You can view inspections, but you cannot create, edit, or delete them.
      </div>
    )}

    <div className="card" style={{ marginTop: 16 }}>
      <div className="cardHeader">
        <h3 className="cardTitle">Inspection List</h3>
        <div className="cardHint">Multi-row results</div>
      </div>

      <div className="tableWrap">
        <table>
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
                        className="input"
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
                        className="input"
                        value={editing.inspectorName}
                        onChange={(e) => setEditing({ ...editing, inspectorName: e.target.value })}
                      />
                    </td>

                    <td>
                      <input
                        className="input"
                        value={editing.notes}
                        onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                      />
                    </td>

                    <td>
                      <button className="btn btnSmall btnPrimary" onClick={() => saveEdit(i.id)}>
                        Save
                      </button>{" "}
                      <button className="btn btnSmall" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{i.project?.name || i.projectId}</td>
                    <td>{i.type}</td>
                    <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                    <td>
                      <span className="badge">{i.status}</span>
                    </td>
                    <td>{i.inspectorName || ""}</td>
                    <td className="muted">{i.notes || ""}</td>

                    {canModify && (
                      <td>
                        <button className="btn btnSmall" onClick={() => startEdit(i)}>
                          Edit
                        </button>{" "}
                        <button className="btn btnSmall btnDanger" onClick={() => handleDelete(i.id)}>
                          Delete
                        </button>
                      </td>
                    )}
                  </>
                )}
              </tr>
            ))}

            {inspections.length === 0 && (
              <tr>
                <td colSpan={canModify ? 7 : 6} className="emptyState">
                  No inspections found.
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