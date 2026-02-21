
//Displays the users role and give nvigation options, also is where rpojects are displayed
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getProjects, createProject, updateProject, deleteProject } from "../api/api.js";
import Nav from "../components/Nav.jsx";

export default function Projects() {
  const { role } = useAuth(); // will be hiding the user

  // Proejcts list
  const [projects, setProjects] = useState([]);

  // form fields for creating a project
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");

  //editing project
  const [editingId, setEditingId] = useState(null);
  const [editing, setEditing] = useState({ name: "", address: "", city: "", state: "" });

  //UI feedback
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load projects from backend
  async function loadProjects() {
    setError("");
    try {
      const data = await getProjects(); // Call backend
      console.log("projects api returned", data);
      setProjects(data); // Store in state for rendering
    } catch (err) {
      setError(err.message || "Failed to load projects");
    }
  }

  // Loads projects on page mount
useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  loadProjects();
}, []);

  // Creates the proejct handleer
  async function handleCreate(e) {
    console.log("Create clicked"); 
    e.preventDefault(); 
    setError("");
    setMessage("");

    try {
    
      if (!name.trim() || !address.trim() || !city.trim() || !state.trim()) {   //frontend validation 
        setError("All fields are required.");
        return;
      }

      // brings the backend create
      await createProject({ name, address, city, state });
      console.log("Create success"); // DEBUG: confirms backend succeeded

      // empty form fields after a successful create
      setName("");
      setAddress("");
      setCity("");
      setState("");

      setMessage("Project created successfully.");

      
      loadProjects();
    } catch (err) {
      setError(err.message || "Create failed");
    }
  }

  
  function startEdit(p) { // starts editing mode
    setEditingId(p.id); // Sees which project is being edited here
    setEditing({ name: p.name, address: p.address, city: p.city, state: p.state }); // fields are filled with this
    setMessage("");
    setError("");
  }


  function cancelEdit() {  // stops the editing mode
    setEditingId(null); 
    setEditing({ name: "", address: "", city: "", state: "" }); // Clears the form for edit
  }


  async function saveEdit(id) {   // Saves the edited project
    setError("");
    setMessage("");

    try {
 
      await updateProject(id, editing);     // Calls the backend update

      setMessage("Project updated successfully.");
      cancelEdit(); // Exits the project edit mode
      loadProjects(); 
    } catch (err) {
      setError(err.message || "Update failed");
    }
  }


  async function handleDelete(id) {   // Deletes the  project
    setError("");
    setMessage("");

    
    const ok = window.confirm("Are you sure you want to delete this project?");
    if (!ok) return;

    try {
      await deleteProject(id); // Calls the backend delete
      setMessage("Project deleted successfully.");
      loadProjects(); 
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  }

  // Only ADMIN and PM can modify
  const canModify = role === "ADMIN" || role === "PM";

  return (
    <div style={{ padding: 24 }}>
      <Nav />
      <h2>Projects</h2>

      {/* Shows the UI feedback */}
      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}
      {message && <div style={{ color: "green", marginBottom: 12 }}>{message}</div>}

      {/* Create project form , not for VIEWERS */}
      {canModify && (
        <>
          <h3>Create Project</h3>
          <form onSubmit={handleCreate} style={{ display: "grid", gap: 10, maxWidth: 500 }}>
            <input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} />
            <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
            <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
            <input placeholder="State" value={state} onChange={(e) => setState(e.target.value)} />
            <button type="submit">Create</button>
          </form>
        </>
      )}

      {!canModify && (
        <p style={{ color: "gray" }}>
          You are in VIEWER mode. You can view projects, but you cannot create, edit, or delete them.
        </p>
      )}

      {/* Projects table displayed */}
      <h3 style={{ marginTop: 24 }}>Project List</h3>

      <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Address</th>
            <th>City</th>
            <th>State</th>
            {canModify && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {projects.map((p) => (
            <tr key={p.id}>
              {/* if in edit mode, show edit controls */}
              {editingId === p.id ? (
                <>
                  <td>
                    <input
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      value={editing.address}
                      onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      value={editing.city}
                      onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      value={editing.state}
                      onChange={(e) => setEditing({ ...editing, state: e.target.value })}
                    />
                  </td>
                  <td>
                    <button onClick={() => saveEdit(p.id)}>Save</button>{" "}
                    <button onClick={cancelEdit}>Cancel</button>
                  </td>
                </>
              ) : (
                <>
                  {/* Show project details */}
                  <td>{p.name}</td>
                  <td>{p.address}</td>
                  <td>{p.city}</td>
                  <td>{p.state}</td>

                  {/* Only ADMIN/PM */}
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

          {/* If there are no projects, show this message */}
          {projects.length === 0 && (
            <tr>
              <td colSpan={canModify ? 5 : 4} style={{ textAlign: "center", color: "gray" }}>
                No projects found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}