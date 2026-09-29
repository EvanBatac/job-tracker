import pool from "../config/db.js";
export const createApplication = async (req, res) => {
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
    if (!company || !position) {
      return res.status(400).json({
        success: false,
        message: "Company and position are required",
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
    res.status(201).json({
      success: true,
      message: "Application created",
      id: result.insertId,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const getApplications = async (req, res) => {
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
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const updateApplication = async (req, res) => {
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
    if (!company || !position) {
      return res.status(400).json({
        success: false,
        message: "Company and position are required",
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
    res.status(200).json({
      success: true,
      message: "Application updated",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const updateStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    const allowedStatus = [
      "wishlist",
      "applied",
      "interview",
      "offer",
      "rejected",
    ];
    if (!status || !allowedStatus.includes(status)) {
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
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const deleteApplication = async (req, res) => {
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
    console.error(error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
