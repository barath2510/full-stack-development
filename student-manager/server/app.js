import express from "express";
import mysql from "mysql2/promise";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

if (existsSync(".env")) process.loadEnvFile(".env");
const env = process.env;
if (!env.DB_NAME || !env.DB_USER || !env.DB_PASSWORD) {
  throw Error(
    "Set DB_NAME, DB_USER and DB_PASSWORD in .env or the environment.",
  );
}
export const db = mysql.createPool({
  host: env.DB_HOST || "127.0.0.1",
  port: Number(env.DB_PORT || 3306),
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  connectionLimit: 8,
  charset: "utf8mb4",
  allowPublicKeyRetrieval:
    ["127.0.0.1", "localhost", "::1"].includes(env.DB_HOST || "127.0.0.1") ||
    env.LOCAL_COMPOSE === "true",
  ...(env.DB_TLS === "true" && { ssl: { rejectUnauthorized: true } }),
});
export async function init() {
  await db.query(
    await readFile(new URL("./schema.sql", import.meta.url), "utf8"),
  );
}

export const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12kb" }));
app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));
app.get("/api/health", async (req, res) => {
  await db.query("SELECT id FROM students LIMIT 1");
  res.json({ status: "ok" });
});

const router = express.Router();
app.use("/api/students", router);
router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 4294967295)
    return res.status(400).json({ error: "Invalid student ID." });
  next();
});
function student(req, res, next) {
  const field = (key) =>
    typeof req.body?.[key] === "string" ? req.body[key].trim() : "";
  const roll = field("roll").toUpperCase();
  const name = field("name"),
    course = field("course"),
    email = field("email").toLowerCase();
  const year = req.body?.year;
  const reject = (error) => res.status(400).json({ error });
  if (!/^[A-Z0-9][A-Z0-9_-]{0,23}$/.test(roll))
    return reject(
      "Check the roll number. Use letters, digits, hyphens or underscores.",
    );
  if (!name || name.length > 100 || !course || course.length > 80)
    return reject("Enter a valid name and course.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)
    return reject("Enter a valid email address.");
  if (!Number.isInteger(year) || year < 1 || year > 6)
    return reject("Choose a year from 1 to 6.");
  req.values = [roll, name, email, course, year];
  next();
}
const missing = (res) =>
  res.status(404).json({ error: "Student no longer exists." });
router.get("/", async (req, res) => {
  const q = req.query.q ?? "";
  if (typeof q !== "string" || q.length > 160)
    return res.status(400).json({ error: "Invalid search." });
  const term = q.trim();
  const [rows] = await db.execute(
    "SELECT * FROM students WHERE INSTR(name,?) OR INSTR(roll,?) OR INSTR(email,?) OR INSTR(course,?) ORDER BY id DESC",
    [term, term, term, term],
  );
  res.json(rows);
});
router.get("/:id", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM students WHERE id=?", [
    req.params.id,
  ]);
  if (!rows.length) return missing(res);
  res.json(rows[0]);
});
router.post("/", student, async (req, res) => {
  const [result] = await db.execute(
    "INSERT INTO students (roll,name,email,course,year) VALUES (?,?,?,?,?)",
    req.values,
  );
  res.status(201).json({ id: result.insertId });
});
router.put("/:id", student, async (req, res) => {
  const [result] = await db.execute(
    "UPDATE students SET roll=?,name=?,email=?,course=?,year=? WHERE id=?",
    [...req.values, req.params.id],
  );
  if (!result.affectedRows) return missing(res);
  res.sendStatus(204);
});
router.delete("/:id", async (req, res) => {
  const [result] = await db.execute("DELETE FROM students WHERE id=?", [
    req.params.id,
  ]);
  if (!result.affectedRows) return missing(res);
  res.sendStatus(204);
});
app.use((req, res) => res.status(404).json({ error: "Route not found." }));
app.use((err, req, res, next) => {
  if (err.code === "ER_DUP_ENTRY")
    return res
      .status(409)
      .json({ error: "Roll number or email already registered." });
  if ([400, 413, 415].includes(err.status))
    return res.status(err.status).json({ error: "Invalid request body." });
  console.error(err.code || err.message);
  res
    .status(503)
    .json({ error: "Database unavailable. Check the server and retry." });
});
