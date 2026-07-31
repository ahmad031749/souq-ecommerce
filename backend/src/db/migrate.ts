import fs from "fs";
import path from "path";
import { pool } from "../config/db";

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
  await pool.query(sql);
  console.log("Migration complete");
  await pool.end();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
