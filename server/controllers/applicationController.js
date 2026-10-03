import pool from "../config/db.js";

const allowedStatuses = ["wishlist", "applied", "interview", "offer", "rejected"];
const allowedWorkSetups = ["onsite", "hybrid", "wfh"];

function validateApplicationInput(input) {
  const company = input.company?.trim();
  const position = input.position?.trim();
  const status = input.status ?? "wishlist";
  const workSetup = input.work_setup ?? null;
  const salaryMin = input.salary_min === null || input.salary_min === "" ? null : Number(input.salary_min);
  const salaryMax = input.salary_max === null || input.salary_max === "" ? null : Number(input.salary_max);

  if (!company || !position) return "Company and position are required";
  if (company.length > 150 || position.length > 150) return "Company and position must be 150 characters or fewer";
  if (!allowedStatuses.includes(status)) return "Invalid status";
  if (workSetup !== null && !allowedWorkSetups.includes(workSetup)) return "Invalid work setup";
  if (salaryMin !== null && (!Number.isInteger(salaryMin) || salaryMin < 0)) return "Minimum salary must be a non-negative whole number";
  if (salaryMax !== null && (!Number.isInteger(salaryMax) || salaryMax < 0)) return "Maximum salary must be a non-negative whole number";
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) return "Minimum salary cannot exceed maximum salary";
  if (input.source && input.source.length > 50) return "Source must be 50 characters or fewer";
  if (input.job_url && input.job_url.length > 500) return "Job URL must be 500 characters or fewer";
  if (input.job_url) {
    try {
      const url = new URL(input.job_url);
      if (!["http:", "https:"].includes(url.protocol)) return "Job URL must use http or https";
    } catch {
      return "Please enter a valid job URL";
    }
  }
  if (input.date_applied && !/^\d{4}-\d{2}-\d{2}$/.test(input.date_applied)) return "Date applied must be a valid date";
  return null;
}

export const createApplication = async (req, res, next) => {
  try {
    const {
      company,
      position,
      status,
      salary_min,
      salary_max,
      work_setup,
      source,
      job_url,
      date_applied,
      notes,
    } = req.body;
    const validationError = validateApplicationInput(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }
    const [result] = await pool.query(
      `INSERT INTO applications
        (user_id, company, position, status, salary_min, salary_max,
         work_setup, source, job_url, date_applied, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        company,
        position,
        status ?? "wishlist",
        salary_min ?? null,
        salary_max ?? null,
        work_setup ?? null,
        source ?? null,
        job_url ?? null,
        date_applied ?? null,
        notes ?? null,
      ],
    );
    const [rows] = await pool.query(
      "SELECT * FROM applications WHERE id = ? AND user_id = ?",
      [result.insertId, req.user.id],
    );
    res.status(201).json({
      success: true,
      message: "Application created",
      id: result.insertId,
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};
export const getApplications = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id],
    );
    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};
export const updateApplication = async (req, res, next) => {
  try {
    const id = req.params.id;
    const {
      company,
      position,
      status,
      salary_min,
      salary_max,
      work_setup,
      source,
      job_url,
      date_applied,
      notes,
    } = req.body;
    const validationError = validateApplicationInput(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }
    const [result] = await pool.query(
      "UPDATE applications SET company = ?, position = ?, status = ?, salary_min = ?, salary_max = ?, work_setup = ?, source = ?, job_url = ?, date_applied = ?, notes = ? WHERE id = ? AND user_id = ?",
      [
        company,
        position,
        status ?? "wishlist",
        salary_min ?? null,
        salary_max ?? null,
        work_setup ?? null,
        source ?? null,
        job_url ?? null,
        date_applied ?? null,
        notes ?? null,
        id,
        req.user.id,
      ],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }
    const [rows] = await pool.query(
      "SELECT * FROM applications WHERE id = ? and user_id = ?",
      [id, req.user.id],
    );
    res.status(200).json({
      success: true,
      message: "Application updated",
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};
export const updateStatus = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }
    const [result] = await pool.query(
      "UPDATE applications SET status = ? WHERE id = ? AND user_id = ?",
      [status, id, req.user.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Status updated",
    });
  } catch (error) {
    next(error);
  }
};
export const deleteApplication = async (req, res, next) => {
  try {
    const id = req.params.id;

    const [result] = await pool.query(
      "DELETE FROM applications WHERE id = ? AND user_id = ?",
      [id, req.user.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
