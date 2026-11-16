/**
 * Runtime configuration for Dropit Filer.
 *
 * Reads settings from %LOCALAPPDATA%/Dropit Filer/config.json. Returns
 * compiled defaults if the file is missing or malformed.
 */

import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export const CONFIG_DIR = "Dropit Filer";
export const CONFIG_FILE = "config.json";
export const SCHEMA_VERSION = 5;

export interface Settings {
  autoUpdate: boolean;
  telemetry: boolean;
  uiScale: number;
  logLevel: "trace" | "debug" | "info" | "warn" | "error";
  maxLogBytes: number;
  updateChannel: "stable" | "beta" | "lts";
}

export const defaults: Settings = {
  autoUpdate: true,
  telemetry: false,
  uiScale: 1.0,
  logLevel: "debug",
  maxLogBytes: 5242880,
  updateChannel: "stable",
};

export function configPath(): string {
  const base = process.env.LOCALAPPDATA || os.homedir();
  return path.join(base, CONFIG_DIR, CONFIG_FILE);
}

export function load(): Settings {
  try {
    const raw = fs.readFileSync(configPath(), "utf-8");
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...defaults, ...parsed };
  } catch {
    return { ...defaults };
  }
}

export function save(settings: Settings): void {
  const p = configPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(settings, null, 2), "utf-8");
}
