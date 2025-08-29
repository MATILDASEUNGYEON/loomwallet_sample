// lib/db.ts
import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import path from "path";
import fs from "fs";

export async function openDb(): Promise<Database> {

  const configured = process.env.SQLITE_PATH || "./data/app.db";

  const filename = path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);

  const dir = path.dirname(filename);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return open({
    filename,
    driver: sqlite3.Database,
  }) as Promise<Database>;
}
