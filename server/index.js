import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "./config/db.js";


const app = express();

app.use(cors());
app.use(express.json());

const port = Number(process.env.PORT);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
