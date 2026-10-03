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
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [workSetupFilter, setWorkSetupFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list");
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem("jobtracker-theme") === "dark",
  );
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
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      currencyDisplay: "symbol",
      maximumFractionDigits: 0,
    }).format(value);
  }

  function workSetupLabel(value) {
    return { wfh: "Remote / WFH", onsite: "On-site", hybrid: "Hybrid" }[
      value
    ] || value || "Not set";
  }

  const filteredApplications = applications.filter((application) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = !query || [
      application.company,
      application.position,
      application.source,
      application.notes,
    ].some((value) => value?.toLowerCase().includes(query));
    const matchesStatus =
      statusFilter === "all" || application.status === statusFilter;
    const matchesWorkSetup =
      workSetupFilter === "all" || application.work_setup === workSetupFilter;
    return matchesSearch && matchesStatus && matchesWorkSetup;
  });

  const kanbanColumns = [
    { id: "wishlist", label: "Wishlist" },
    { id: "applied", label: "Applied" },
    { id: "interview", label: "Interview" },
    { id: "offer", label: "Offer" },
    { id: "rejected", label: "Rejected" },
  ];

  function handleLogout() {
    logout();
    navigate("/login");
  }
  function showToast(message, type = "success") {
    setToast({ message, type });
  }
  function handleCreated(newApplication) {
    setApplications((prev) => [newApplication, ...prev]);
    showToast("Application added successfully.");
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
    showToast("Application updated successfully.");
  }
  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      setError(null);
      await api(`/api/applications/${deleteTarget.id}`, {
        method: "DELETE",
      });

      setApplications((prevApplications) =>
        prevApplications.filter((application) => application.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      showToast("Application deleted.");
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
      showToast(err.message, "error");
    }
  }
  function handleDelete(application) {
    setDeleteTarget(application);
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
      showToast("Status updated.");
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    }
  }

  function toggleDarkMode() {
    setIsDarkMode((current) => {
      const next = !current;
      localStorage.setItem("jobtracker-theme", next ? "dark" : "light");
      return next;
    });
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  function renderApplicationCard(app, compact = false) {
    const Card = compact ? "article" : "li";
    const salaryMin = formatSalary(app.salary_min);
    const salaryMax = formatSalary(app.salary_max);
    return (
      <Card className={`application-card${compact ? " kanban-card" : ""}`} key={app.id}>
        <div className="application-card-top">
          <div className="company-mark">{app.company?.charAt(0)?.toUpperCase() || "?"}</div>
          <div className="application-title"><h3>{app.position}</h3><p>{app.company}</p></div>
          <select className={`status-select status-${app.status}`} value={app.status || "wishlist"} aria-label={`Status for ${app.position}`} onChange={(e) => handleStatusChange(app.id, e.target.value)}>
            <option value="wishlist">Wishlist</option><option value="applied">Applied</option><option value="interview">Interview</option><option value="offer">Offer</option><option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="application-details">
          <span><b>Applied</b>{formatDate(app.date_applied)}</span>
          <span><b>Work setup</b>{workSetupLabel(app.work_setup)}</span>
          {(salaryMin || salaryMax) && <span><b>Salary</b>{salaryMin && salaryMax ? `${salaryMin} – ${salaryMax}` : salaryMin || salaryMax}</span>}
          {app.source && <span><b>Source</b>{app.source}</span>}
        </div>
        {app.notes && <p className="application-notes">“{app.notes}”</p>}
        <div className="application-card-footer">
          {app.job_url ? <a href={app.job_url} target="_blank" rel="noreferrer">View job posting ↗</a> : <span />}
          <div><small>Updated {formatDate(app.updated_at || app.created_at)}</small><button onClick={() => setEditingApplication(app)}>Edit</button><button className="delete-button" onClick={() => handleDelete(app)}>Delete</button></div>
        </div>
      </Card>
    );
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
    <main className={`dashboard-page${isDarkMode ? " dark-mode" : ""}`}>
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <span>J</span>
          <strong>
            job<span>tracker</span>
          </strong>
        </div>
        <div className="dashboard-header-actions">
          <span className="dashboard-user">Your job search workspace</span>
          <button className="theme-toggle" onClick={toggleDarkMode} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
            {isDarkMode ? "☀ Light" : "☾ Dark"}
          </button>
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

          <div className="application-toolbar">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input type="search" placeholder="Search company, role, source..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
              <option value="all">All statuses</option><option value="wishlist">Wishlist</option><option value="applied">Applied</option><option value="interview">Interview</option><option value="offer">Offer</option><option value="rejected">Rejected</option>
            </select>
            <select value={workSetupFilter} onChange={(e) => setWorkSetupFilter(e.target.value)} aria-label="Filter by work setup">
              <option value="all">All setups</option><option value="wfh">Remote / WFH</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option>
            </select>
            <div className="view-toggle" aria-label="Application view">
              <button className={viewMode === "list" ? "active" : ""} onClick={() => setViewMode("list")}>List</button>
              <button className={viewMode === "kanban" ? "active" : ""} onClick={() => setViewMode("kanban")}>Board</button>
            </div>
          </div>

          {isLoading && <div className="skeleton-list" aria-label="Loading applications">{[1, 2, 3].map((item) => <div className="skeleton-card" key={item}><span className="skeleton skeleton-avatar" /><div className="skeleton-lines"><span className="skeleton skeleton-title" /><span className="skeleton skeleton-subtitle" /><span className="skeleton skeleton-meta" /></div><span className="skeleton skeleton-pill" /></div>)}</div>}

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

          {!isLoading && !error && applications.length > 0 && filteredApplications.length === 0 && <div className="empty-state"><span className="empty-icon">⌕</span><strong>No matching applications</strong><p>Try a different search or filter.</p></div>}

          {!isLoading && !error && filteredApplications.length > 0 && viewMode === "list" && <ul className="application-list">{filteredApplications.map((app) => renderApplicationCard(app))}</ul>}

          {!isLoading && !error && filteredApplications.length > 0 && viewMode === "kanban" && <div className="kanban-board">{kanbanColumns.map((column) => { const columnApps = filteredApplications.filter((app) => app.status === column.id); return <section className="kanban-column" key={column.id}><div className="kanban-column-heading"><h3>{column.label}</h3><span>{columnApps.length}</span></div><div className="kanban-column-cards">{columnApps.length ? columnApps.map((app) => renderApplicationCard(app, true)) : <p className="kanban-empty">No applications</p>}</div></section>; })}</div>}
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
            onValidationError={(message) => showToast(message, "error")}
          />
        </aside>
      </div>
      {toast && <div className={`toast toast-${toast.type}`} role="status"><span>{toast.type === "error" ? "!" : "✓"}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Dismiss notification">×</button></div>}
      {deleteTarget && <div className="modal-backdrop" role="presentation" onClick={() => setDeleteTarget(null)}><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title" onClick={(event) => event.stopPropagation()}><span className="modal-icon">!</span><h2 id="delete-title">Delete this application?</h2><p>This will permanently remove <strong>{deleteTarget.position}</strong> at {deleteTarget.company}.</p><div className="modal-actions"><button className="modal-cancel" onClick={() => setDeleteTarget(null)}>Keep application</button><button className="modal-delete" onClick={confirmDelete}>Delete application</button></div></section></div>}
    </main>
  );
}
