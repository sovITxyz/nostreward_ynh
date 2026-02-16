import { Router } from "express";
import { config } from "../config.js";
import { loadCodes, saveCodes, addCode } from "../lib/codes-bridge.js";
import { getCodeStats } from "../lib/daemon-manager.js";
import { generateBatch } from "../lib/code-generator.js";

const router = Router();

/**
 * GET /codes - List codes with filtering and pagination.
 */
router.get("/codes", (req, res) => {
  const data = loadCodes(config.codesFile);
  const filter = req.query.filter || "all";

  let filtered = data.codes.map((c, i) => ({ ...c, index: i }));
  if (filter === "unused") filtered = filtered.filter((c) => !c.used);
  else if (filter === "used") filtered = filtered.filter((c) => c.used && !c.zapFailed);
  else if (filter === "failed") filtered = filtered.filter((c) => c.zapFailed);

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const perPage = 50;
  const totalPages = Math.ceil(filtered.length / perPage) || 1;
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  res.render("codes/index", {
    codes: paginated,
    filter,
    page,
    totalPages,
    stats: getCodeStats(data),
  });
});

/**
 * GET /codes/create - Show code creation form.
 */
router.get("/codes/create", (req, res) => {
  res.render("codes/create");
});

/**
 * POST /codes/create - Create single or batch codes.
 */
router.post("/codes/create", (req, res) => {
  const { mode, single_code, batch_count, code_length } = req.body;
  const results = [];
  const errors = [];

  if (mode === "single") {
    const plaintext = (single_code || "").trim();
    if (!plaintext) {
      return res.render("codes/create", { error: "Code cannot be empty" });
    }
    try {
      const hash = addCode(config.codesFile, plaintext);
      results.push({ plaintext, hash });
    } catch (err) {
      return res.render("codes/create", { error: err.message });
    }
  } else if (mode === "batch") {
    const count = Math.min(Math.max(parseInt(batch_count, 10) || 1, 1), 500);
    const length = Math.min(Math.max(parseInt(code_length, 10) || 12, 6), 32);
    const codes = generateBatch(count, length);

    for (const plaintext of codes) {
      try {
        const hash = addCode(config.codesFile, plaintext);
        results.push({ plaintext, hash });
      } catch (err) {
        errors.push(err.message);
      }
    }
  } else {
    return res.render("codes/create", { error: "Invalid mode" });
  }

  res.render("codes/created", { codes: results, errors });
});

/**
 * POST /codes/delete - Delete an unused code by hash.
 */
router.post("/codes/delete", (req, res) => {
  const { hash } = req.body;
  const data = loadCodes(config.codesFile);

  const index = data.codes.findIndex((c) => c.hash === hash);
  if (index === -1) {
    return res.redirect("/codes?error=not_found");
  }
  if (data.codes[index].used) {
    return res.redirect("/codes?error=already_used");
  }

  data.codes.splice(index, 1);
  saveCodes(config.codesFile, data);

  res.redirect("/codes?success=deleted");
});

/**
 * GET /codes/export - Export codes as CSV.
 */
router.get("/codes/export", (req, res) => {
  const data = loadCodes(config.codesFile);

  const header = "hash,status,createdAt,usedBy,usedAt,zapFailed\n";
  const rows = data.codes.map((c) => {
    const status = c.zapFailed ? "zap_failed" : c.used ? "used" : "unused";
    return [
      c.hash,
      status,
      c.createdAt,
      c.usedBy || "",
      c.usedAt || "",
      c.zapFailed,
    ].join(",");
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=nostreward-codes.csv");
  res.send(header + rows.join("\n") + "\n");
});

export default router;
