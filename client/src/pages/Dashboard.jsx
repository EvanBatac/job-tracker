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
  const stats = {
    total: applications.length,
    active: applications.filter((app) =>
      ["wishlist", "applied"].includes(app.status),
    ).length,
    interviews: applications.filter((app) => app.status === "interview").length,
    offers: applications.filter((app) => app.status === "offer").length,
  };

  function formatDate(value) {
    if (!value) return "Not set";
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(value));
  }

  function formatSalary(value) {
    if (value === null || value === undefined || value === "") return null;
    return new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(
      value,
    );
  }

  function workSetupLabel(value) {
    return { wfh: "Remote / WFH", onsite: "On-site", hybrid: "Hybrid" }[
      value
    ] || value || "Not set";
  }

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
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <span>J</span>
          <strong>
            job<span>tracker</span>
          </strong>
        </div>
        <div className="dashboard-header-actions">
          <span className="dashboard-user">Your job search workspace</span>
          <button className="logout-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Your career, in motion</p>
          <h1>Keep the momentum going.</h1>
          <p>One clear view of every opportunity you’re pursuing.</p>
        </div>
        <div className="hero-accent" aria-hidden="true">
          ✦
        </div>
      </section>

      <section className="dashboard-stats" aria-label="Application summary">
        <div className="stat-card stat-card-main">
          <span>Total applications</span>
          <strong>{stats.total}</strong>
          <small>Every opportunity in one place</small>
        </div>
        <div className="stat-card">
          <span>Active search</span>
          <strong>{stats.active}</strong>
          <small>Wishlist + applied</small>
        </div>
        <div className="stat-card">
          <span>Interviews</span>
          <strong>{stats.interviews}</strong>
          <small>Conversations underway</small>
        </div>
        <div className="stat-card">
          <span>Offers</span>
          <strong>{stats.offers}</strong>
          <small>Great work</small>
        </div>
      </section>

      <div className="dashboard-layout">
        <section className="applications-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your pipeline</p>
              <h2>
                Applications <span>{applications.length}</span>
              </h2>
            </div>
            <button
              className="new-application-button"
              onClick={() => setEditingApplication(null)}
            >
              + New application
            </button>
          </div>

          {isLoading && (
            <div className="empty-state">
              <strong>Loading your applications...</strong>
            </div>
          )}

          {!isLoading && error && (
            <p className="dashboard-error" role="alert">
              {error}
            </p>
          )}

          {!isLoading && !error && applications.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">✦</span>
              <strong>No applications yet</strong>
              <p>Add your first opportunity to start building momentum.</p>
            </div>
          )}

          <ul className="application-list">
            {applications.map((app) => {
              const salaryMin = formatSalary(app.salary_min);
              const salaryMax = formatSalary(app.salary_max);
              return (
                <li className="application-card" key={app.id}>
                  <div className="application-card-top">
                    <div className="company-mark">
                      {app.company?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="application-title">
                      <h3>{app.position}</h3>
                      <p>{app.company}</p>
                    </div>
                    <select
                      className={`status-select status-${app.status}`}
                      value={app.status}
                      aria-label={`Status for ${app.position}`}
                      onChange={(e) =>
                        handleStatusChange(app.id, e.target.value)
                      }
                    >
                      <option value="wishlist">Wishlist</option>
                      <option value="applied">Applied</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                  <div className="application-details">
                    <span>
                      <b>Applied</b>
                      {formatDate(app.date_applied)}
                    </span>
                    <span>
                      <b>Work setup</b>
                      {workSetupLabel(app.work_setup)}
                    </span>
                    {(salaryMin || salaryMax) && (
                      <span>
                        <b>Salary</b>
                        {salaryMin && salaryMax
                          ? `${salaryMin} – ${salaryMax}`
                          : salaryMin || salaryMax}
                      </span>
                    )}
                    {app.source && (
                      <span>
                        <b>Source</b>
                        {app.source}
                      </span>
                    )}
                  </div>
                  {app.notes && (
                    <p className="application-notes">“{app.notes}”</p>
                  )}
                  <div className="application-card-footer">
                    {app.job_url ? (
                      <a href={app.job_url} target="_blank" rel="noreferrer">
                        View job posting ↗
                      </a>
                    ) : (
                      <span />
                    )}
                    <div>
                      <small>
                        Updated {formatDate(app.updated_at || app.created_at)}
                      </small>
                      <button onClick={() => setEditingApplication(app)}>
                        Edit
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => handleDelete(app.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="form-panel">
          <div className="section-heading form-panel-heading">
            <div>
              <p className="eyebrow">
                {editingApplication ? "Update details" : "Add to your pipeline"}
              </p>
              <h2>
                {editingApplication ? "Edit application" : "New application"}
              </h2>
            </div>
          </div>
          <ApplicationForm
            key={editingApplication?.id ?? "new"}
            editingApplication={editingApplication}
            onCreated={handleCreated}
            onUpdated={handleUpdated}
            onCancel={() => setEditingApplication(null)}
          />
        </aside>
      </div>
    </main>
  );
}
