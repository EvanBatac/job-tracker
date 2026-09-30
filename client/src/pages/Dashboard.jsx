import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import ApplicationForm from "../components/ApplicationForm.jsx";

export default function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [editingApplication, setEditingApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() {
    logout();
    navigate("/login");
  }
  function handleCreated(newApplication) {
    setApplications((prev) => [newApplication, ...prev]);
  }
  function handleUpdated(updatedApplication) {
    setApplications((prev) =>
      prev.map((application) =>
        application.id === updatedApplication.id
          ? updatedApplication
          : application,
      ),
    );
    setEditingApplication(null);
  }
  async function handleDelete(id) {
    if (!window.confirm("Delete this application?")) return;
    try {
      setError(null);
      await api(`/api/applications/${id}`, {
        method: "DELETE",
      });

      setApplications((prevApplications) =>
        prevApplications.filter((application) => application.id !== id),
      );
    } catch (err) {
      setError(err.message);
    }
  }
  async function handleStatusChange(id, newStatus) {
    try {
      setError(null);
      await api(`/api/applications/${id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });
      setApplications((prev) =>
        prev.map((application) =>
          application.id === id
            ? { ...application, status: newStatus }
            : application,
        ),
      );
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => {
    async function fetchApplications() {
      try {
        const res = await api("/api/applications");

        setApplications(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchApplications();
  }, []);
  return (
    <div>
      {isLoading && <p>Loading...</p>}

      {!isLoading && error && <p>{error}</p>}

      {!isLoading && !error && applications.length === 0 && (
        <p>No applications yet</p>
      )}
      <ApplicationForm
        key={editingApplication?.id ?? "new"}
        editingApplication={editingApplication}
        onCreated={handleCreated}
        onUpdated={handleUpdated}
        onCancel={() => setEditingApplication(null)}
      />

      <ul>
        {applications.map((app) => (
          <li key={app.id}>
            {app.company} - {app.position} -{" "}
            <select
              value={app.status}
              onChange={(e) => handleStatusChange(app.id, e.target.value)}
            >
              <option value="wishlist">Wishlist</option>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
            <button onClick={() => setEditingApplication(app)}>Edit</button>
            <button onClick={() => handleDelete(app.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <button onClick={handleLogout}>logout</button>
    </div>
  );
}
