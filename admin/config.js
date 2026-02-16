import { resolve } from "path";

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  host: process.env.HOST || "127.0.0.1",
  dataDir: process.env.DATA_DIR || ".",
  daemonEnvPath: process.env.DAEMON_ENV_PATH || "../.env",
  codesFile: process.env.CODES_FILE || resolve(process.env.DATA_DIR || ".", "codes.json"),
  installDir: process.env.INSTALL_DIR || resolve("..", "daemon"),
};
