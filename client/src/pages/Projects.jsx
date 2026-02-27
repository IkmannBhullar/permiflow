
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
  <div className="container">
    <Nav />
    <h2 className="pageTitle">Projects</h2>
    <p className="subTitle">Create, edit, and delete projects.</p>

    {error && <div className="alert alertError">{error}</div>}
    {message && <div className="alert alertSuccess">{message}</div>}

    {canModify ? (
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">Create Project</h3>
          <div className="cardHint">Admin / PM only</div>
        </div>

        <form onSubmit={handleCreate} className="formGrid">
          <div className="field">
            <label>Project name</label>
            <input
              className="input"
              placeholder="Project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Address</label>
            <input
              className="input"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="field">
            <label>City</label>
            <input
              className="input"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="field">
            <label>State</label>
            <input
              className="input"
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
          </div>

          <div className="actionsRow" style={{ gridColumn: "1 / -1" }}>
            <button className="btn btnPrimary" type="submit">
              Create
            </button>
          </div>
        </form>
      </div>
    ) : (
      <div className="alert alertInfo">
        You are in <b>VIEWER</b> mode. You can view projects, but you cannot create, edit, or delete them.
      </div>
    )}

    <div className="card" style={{ marginTop: 16 }}>
      <div className="cardHeader">
        <h3 className="cardTitle">Project List</h3>
        <div className="cardHint">Multi-row results</div>
      </div>

      <div className="tableWrap">
        <table>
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
                {editingId === p.id ? (
                  <>
                    <td>
                      <input
                        className="input"
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        value={editing.address}
                        onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        value={editing.city}
                        onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        value={editing.state}
                        onChange={(e) => setEditing({ ...editing, state: e.target.value })}
                      />
                    </td>
                    {canModify && (
                      <td>
                        <button className="btn btnSmall btnPrimary" onClick={() => saveEdit(p.id)}>
                          Save
                        </button>{" "}
                        <button className="btn btnSmall" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </td>
                    )}
                  </>
                ) : (
                  <>
                    <td>{p.name}</td>
                    <td>{p.address}</td>
                    <td>{p.city}</td>
                    <td>{p.state}</td>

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

            {projects.length === 0 && (
              <tr>
                <td colSpan={canModify ? 5 : 4} className="emptyState">
                  No projects found.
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