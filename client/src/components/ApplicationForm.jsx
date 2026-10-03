import { useState } from "react";
import { api } from "../api/client.js";

function getFormData(application) {
  if (!application) {
    return {
      company: "",
      position: "",
      status: "wishlist",
      salary_min: "",
      salary_max: "",
      work_setup: "",
      source: "",
      job_url: "",
      date_applied: "",
      notes: "",
    };
  }

  return {
    company: application.company ?? "",
    position: application.position ?? "",
    status: application.status ?? "wishlist",
    salary_min: application.salary_min ?? "",
    salary_max: application.salary_max ?? "",
    work_setup:
      application.work_setup === "remote"
        ? "wfh"
        : application.work_setup ?? "",
    source: application.source ?? "",
    job_url: application.job_url ?? "",
    date_applied: application.date_applied
      ? String(application.date_applied).slice(0, 10)
      : "",
    notes: application.notes ?? "",
  };
}

function validateFormData(formData) {
  const company = formData.company.trim();
  const position = formData.position.trim();
  const salaryMin = formData.salary_min === "" ? null : Number(formData.salary_min);
  const salaryMax = formData.salary_max === "" ? null : Number(formData.salary_max);

  if (!company || !position) return "Company and position are required.";
  if (company.length > 150 || position.length > 150) return "Company and position must be 150 characters or fewer.";
  if (salaryMin !== null && (!Number.isInteger(salaryMin) || salaryMin < 0)) return "Minimum salary must be a non-negative whole number.";
  if (salaryMax !== null && (!Number.isInteger(salaryMax) || salaryMax < 0)) return "Maximum salary must be a non-negative whole number.";
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) return "Minimum salary cannot exceed maximum salary.";
  if (formData.source.length > 50) return "Source must be 50 characters or fewer.";
  if (formData.job_url) {
    try {
      const url = new URL(formData.job_url);
      if (!["http:", "https:"].includes(url.protocol)) return "Job URL must use http or https.";
    } catch {
      return "Please enter a valid job URL.";
    }
  }
  return null;
}

export default function ApplicationForm({
  editingApplication,
  onCreated,
  onUpdated,
  onCancel,
  onValidationError,
}) {
  const [formData, setFormData] = useState(() =>
    getFormData(editingApplication),
  );
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError(null);
      const validationError = validateFormData(formData);
      if (validationError) {
        setError(validationError);
        onValidationError?.(validationError);
        return;
      }
      setSubmitting(true);
      const res = await api(
        editingApplication
          ? `/api/applications/${editingApplication.id}`
          : "/api/applications",
        {
          method: editingApplication ? "PUT" : "POST",
          body: {
          ...formData,
          company: formData.company.trim(),
          position: formData.position.trim(),
            salary_min: formData.salary_min || null,
            salary_max: formData.salary_max || null,
            work_setup: formData.work_setup || null,
            source: formData.source || null,
            job_url: formData.job_url || null,
            date_applied: formData.date_applied || null,
            notes: formData.notes || null,
          },
        },
      );

      if (editingApplication) {
        onUpdated(res.data);
      } else {
        onCreated(res.data);
        setFormData(getFormData(null));
      }
    } catch (err) {
      setError(err.message);
      onValidationError?.(err.message);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <form className="application-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="company">Company</label>
      <input
        id="company"
        type="text"
        name="company"
        placeholder="Company"
        maxLength={150}
        value={formData.company}
        onChange={handleChange}
        required
      />
      </div>

      <div className="form-field">
        <label htmlFor="position">Position</label>
      <input
        id="position"
        type="text"
        name="position"
        placeholder="Position"
        maxLength={150}
        value={formData.position}
        onChange={handleChange}
        required
      />
      </div>

      <div className="form-field">
        <label htmlFor="status">Status</label>
      <select name="status" value={formData.status} onChange={handleChange}>
        <option value="wishlist">Wishlist</option>
        <option value="applied">Applied</option>
        <option value="interview">Interview</option>
        <option value="offer">Offer</option>
        <option value="rejected">Rejected</option>
      </select>
      </div>

      <div className="form-grid">
      <div className="form-field">
        <label htmlFor="salary_min">Minimum salary (₱)</label>
      <input
        id="salary_min"
        type="number"
        name="salary_min"
        placeholder="e.g. 30000"
        min="0"
        step="1"
        value={formData.salary_min}
        onChange={handleChange}
      />
      </div>

      <div className="form-field">
        <label htmlFor="salary_max">Maximum salary (₱)</label>
      <input
        id="salary_max"
        type="number"
        name="salary_max"
        placeholder="e.g. 50000"
        min="0"
        step="1"
        value={formData.salary_max}
        onChange={handleChange}
      />
      </div>
      </div>

      <div className="form-field">
        <label htmlFor="work_setup">Work setup</label>
      <select
        id="work_setup"
        name="work_setup"
        value={formData.work_setup}
        onChange={handleChange}
      >
        <option value="">Select work setup</option>
        <option value="wfh">Remote / WFH</option>
        <option value="hybrid">Hybrid</option>
        <option value="onsite">Onsite</option>
      </select>
      </div>

      <div className="form-field">
        <label htmlFor="source">Source</label>
      <input
        id="source"
        type="text"
        name="source"
        placeholder="Source"
        maxLength={50}
        value={formData.source}
        onChange={handleChange}
      />
      </div>

      <div className="form-field">
        <label htmlFor="job_url">Job posting URL</label>
      <input
        id="job_url"
        type="url"
        name="job_url"
        placeholder="Job URL"
        maxLength={500}
        value={formData.job_url}
        onChange={handleChange}
      />
      </div>

      <div className="form-field">
        <label htmlFor="date_applied">Date applied</label>
      <input
        id="date_applied"
        type="date"
        name="date_applied"
        value={formData.date_applied}
        onChange={handleChange}
      />
      </div>

      <div className="form-field">
        <label htmlFor="notes">Notes</label>
      <textarea
        id="notes"
        name="notes"
        placeholder="Notes"
        value={formData.notes}
        onChange={handleChange}
      />
      </div>

      <div className="form-actions">
      <button className="form-submit" disabled={submitting} type="submit">
        {submitting ? "Saving..." : editingApplication ? "Save Changes" : "Add Application"}
      </button>

      {editingApplication && (
        <button className="form-cancel" type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
      )}
      </div>

      {error && <p>{error}</p>}
    </form>
  );
}
