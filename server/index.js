import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoute from "./routes/authRoute.js";
import applicationRoute from "./routes/applicationRoute.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);
app.use(express.json());

const port = Number(process.env.PORT);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});
app.use("/api/auth", authRoute);
app.use("/api/applications", applicationRoute);
app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
