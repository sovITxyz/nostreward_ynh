import { Router } from "express";
import { config } from "../config.js";
import { loadDaemonEnv, getCodeStats } from "../lib/daemon-manager.js";
import { loadCodes } from "../lib/codes-bridge.js";

const router = Router();

router.get("/", (req, res) => {
  const codesData = loadCodes(config.codesFile);
  const stats = getCodeStats(codesData);
  const daemonEnv = loadDaemonEnv(config.daemonEnvPath);

  res.render("dashboard", {
    stats,
    daemonConfig: daemonEnv.config,
    daemonError: daemonEnv.error,
  });
});

export default router;
