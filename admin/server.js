import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { config } from "./config.js";
import { requireAuth } from "./middleware/auth.js";
import dashboardRoutes from "./routes/dashboard.js";
import codesRoutes from "./routes/codes.js";
import configRoutes from "./routes/config-view.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Template engine
app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static(join(__dirname, "public")));

// SSO auth on all routes
app.use(requireAuth);

// Pass query-string messages to templates
app.use((req, res, next) => {
  res.locals.success = req.query.success || null;
  res.locals.error = req.query.error || null;
  next();
});

// Routes
app.use(dashboardRoutes);
app.use(codesRoutes);
app.use(configRoutes);

// 404
app.use((req, res) => {
  res.status(404).render("404");
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).render("error", { message: "Internal server error" });
});

app.listen(config.port, config.host, () => {
  console.log(`Nostreward Admin Panel running at http://${config.host}:${config.port}`);
  console.log(`Codes file: ${config.codesFile}`);
  console.log(`Daemon env: ${config.daemonEnvPath}`);
});
