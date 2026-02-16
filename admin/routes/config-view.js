import { Router } from "express";
import { config } from "../config.js";
import { loadDaemonEnv } from "../lib/daemon-manager.js";

const router = Router();

/**
 * GET /config - Show read-only daemon configuration.
 */
router.get("/config", (req, res) => {
  const daemonEnv = loadDaemonEnv(config.daemonEnvPath);

  res.render("config", {
    daemonConfig: daemonEnv.config,
    daemonError: daemonEnv.error,
  });
});

export default router;
