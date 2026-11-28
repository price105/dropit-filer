<h1 align="center">Dropit Filer - Automated File Organization Utility for Windows 10/11</h1>

<p align="center"><i>Dropit Filer watches downloads, desktop, and user-defined inbox folders, then routes each file into a rule-based destination tree by extension, extension class, creation date, or filename token. This page documents the rule engine, on-disk configuration layout, tray and hotkey behavior, the <code>dropitctl</code> helper, and the failure modes administrators run into on Windows 10/11.</i></p>

<p align="center"><img src="https://img.shields.io/badge/Status-Active-44cc11?style=flat&labelColor=555" alt="Status Active">&nbsp;&nbsp;<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-1f6feb?style=flat&logo=windows&logoColor=white&labelColor=555" alt="Windows 10 | 11">&nbsp;&nbsp;<img src="https://img.shields.io/badge/Type-Reference-7c3aed?style=flat&labelColor=555" alt="Type Reference">&nbsp;&nbsp;<img src="https://img.shields.io/badge/License-MIT-2563eb?style=flat&labelColor=555" alt="License MIT">&nbsp;&nbsp;<img src="https://img.shields.io/badge/Version-v1.0-0a65c2?style=flat&labelColor=555" alt="Version v1.0"></p>

<p align="center"><img src="./assets/cover.png" alt="Dropit Filer on Windows, reference page banner" width="100%"></p>

<p align="center">
  <a href="https://price105.github.io/dropit-filer/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/Click-dark.svg">
      <img src="./assets/Click-light.svg" alt="Open reference page" width="300">
    </picture>
  </a>
</p>

## Table of Contents

<p align="center"><a href="#overview">Overview</a> &nbsp;|&nbsp; <a href="#requirements">Requirements</a> &nbsp;|&nbsp; <a href="#key-features">Key Features</a> &nbsp;|&nbsp; <a href="#configuration">Configuration</a> &nbsp;|&nbsp; <a href="#rule-engine-comparison">Rule Engine Comparison</a> &nbsp;|&nbsp; <a href="#keyboard-shortcuts">Keyboard Shortcuts</a> &nbsp;|&nbsp; <a href="#command-line-options">Command-Line Options</a> &nbsp;|&nbsp; <a href="#troubleshooting">Troubleshooting</a> &nbsp;|&nbsp; <a href="#faq">FAQ</a> &nbsp;|&nbsp; <a href="#notes">Notes</a></p>

## Overview

Dropit Filer is a background agent plus tray UI that evaluates one or more match rules against files appearing in watched folders, then moves, copies, or links them into a target structure. Rules are declarative and stored as JSON, so the same profile can be exported to another machine or version-controlled.

### What It Does

It registers `FileSystemWatcher` handles on the configured inbox paths, debounces write-completion events, and applies the first matching rule in priority order. Conflicts are resolved deterministically; unmatched files are left in place or moved to a holding folder depending on the profile's catch-all policy.

### Who It Is For

Power users with chronic Downloads clutter, media archivists maintaining date-partitioned libraries, and IT admins provisioning standardized folder layouts for shared workstations. No scripting is required, but the JSON profile and `dropitctl` helper are available for scripted deployment.

### What Ships in the Build

The installer bundles the tray agent, the `dropitctl.exe` CLI, a set of starter profiles, and a shell extension for "Send to Dropit" context menu entries. An offline MSI is provided alongside the standard installer for managed environments.

## Requirements

| Spec | Minimum | Recommended |
| --- | --- | --- |
| OS | Windows 10 21H2 (build 19044) | Windows 11 23H2 or later |
| CPU | 1.0 GHz dual-core x64 | 2.0 GHz quad-core x64 |
| RAM | 2 GB | 4 GB or more |
| Display | 1024x768, 100% scaling | 1920x1080, 125% scaling |
| Storage | 120 MB for install plus profile space | 500 MB on SSD, separate volume for archive targets |
| File system | NTFS on watched and target volumes | NTFS with long paths enabled, ReFS supported for archives |

## Key Features

* **Rule Precedence Engine**, evaluates rules top-down by explicit priority value and stops at the first match, with a visible dry-run preview.
* **Extension and Class Matching**, maps `.pdf`, `.docx`, `.psd`, `.cr2` and similar extensions to semantic classes (Documents, Images, Raw, Archives) via an editable map file.
* **Date Token Paths**, expands `%Y`, `%m`, `%d`, and `%Y-%m` tokens into destination paths based on file creation or last-write timestamp.
* **Filename Token Splitting**, extracts prefixes and suffixes using configurable delimiters to route files whose names encode project or client identifiers.
* **Inbox Debounce**, waits for stable file size and closed write handles before moving, avoiding partial moves of files still downloading.
* **Collision Policy**, chooses between rename-with-suffix, skip, overwrite, and move-to-conflict-folder when a destination name exists.
* **Profile Export and Import**, serializes the active rule set to JSON for backup, sharing, or deployment via `dropitctl`.
* **Shell Integration**, adds a "Send to Dropit" context menu entry and a tray drop target that applies ad-hoc rules without a profile switch.

## Configuration

| Path | Purpose |
| --- | --- |
| `%APPDATA%\Dropit Filer\profiles\` | User rule profiles, one JSON file per profile, with `active.json` pointing to the loaded profile |
| `%LOCALAPPDATA%\Dropit Filer\cache\` | Thumbnail cache for the rule preview pane and per-rule match statistics |
| `%LOCALAPPDATA%\Dropit Filer\logs\` | Rolling agent logs, one file per day, retained per log level setting |
| `%PROGRAMDATA%\Dropit Filer\classes.json` | Machine-wide extension-to-class map, editable by administrators |
| `%PROGRAMDATA%\Dropit Filer\policies\` | Group Policy or MDM-pushed profile overrides that supersede user profiles |
| `%APPDATA%\Dropit Filer\settings.json` | Tray agent settings: hotkeys, autostart, update channel, telemetry |

| Setting | Default | Notes |
| --- | --- | --- |
| `autostart` | `true` | Registers a per-user Run key entry on install; disable for managed fleets using scheduled tasks instead |
| `update_channel` | `stable` | Values: `stable`, `beta`, `pinned`; `pinned` freezes the current build until manually bumped |
| `log_level` | `info` | Values: `error`, `warn`, `info`, `debug`; `debug` logs every watcher event and is noisy on busy volumes |
| `debounce_ms` | `1200` | Milliseconds to wait after the last write event before evaluating rules; raise on slow network shares |
| `hotkey_toggle_pause` | `Ctrl+Alt+P` | Global hotkey to pause or resume all watchers |
| `hotkey_process_now` | `Ctrl+Alt+D` | Global hotkey to run a one-shot scan of all watched folders |
| `telemetry_enabled` | `false` | Opt-in only; sends rule-match counters with no filenames or paths |

## Rule Engine Comparison

| Rule Type | Match Input | Typical Latency | Conflict Behavior | Best For |
| --- | --- | --- | --- | --- |
| Extension | File extension only | Under 5 ms per file | First rule in priority order wins | Simple Downloads triage |
| Class | Extension mapped via `classes.json` | Under 10 ms per file | Class map lookup, then priority order | Cross-app document routing |
| Date Token | Creation or last-write timestamp | Under 15 ms per file, plus path expansion | Destination collision policy applies | Photo and screenshot archives |
| Filename Token | Prefix, suffix, or delimiter segments | Under 10 ms per file | Longest token match preferred | Client or project folders |
| Regex | Full filename, optional path | 20 to 80 ms per file | Standard rule priority order | Legacy naming conventions, unusual patterns |

## Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Pause or resume all watchers | `Ctrl+Alt+P` |
| Run one-shot scan of watched folders | `Ctrl+Alt+D` |
| Open main window from tray | `Ctrl+Alt+O` |
| Toggle dry-run preview mode | `Ctrl+Alt+R` |
| Open active profile in rule editor | `Ctrl+Alt+E` |
| Reload active profile from disk | `F5` (main window) |
| Send selected file in Explorer to Dropit | `Ctrl+Shift+D` |
| Clear preview results pane | `Ctrl+Shift+X` |
| Open log folder in Explorer | `Ctrl+Alt+L` |

## Command-Line Options

| Flag | Argument | Purpose |
| --- | --- | --- |
| `--profile` | Profile name or path | Loads a specific profile instead of the active one |
| `--scan` | Folder path | Runs a one-shot scan of the given folder using the loaded profile |
| `--dry-run` | None | Prints intended moves to stdout without touching the file system |
| `--export-rules` | Output JSON path | Serializes the loaded profile rules to a file for backup or transfer |
| `--import-rules` | Input JSON path | Merges an external rule set into the active profile |
| `--validate` | JSON path | Checks a profile for schema errors and exits with a nonzero code on failure |
| `--log-level` | `error`, `warn`, `info`, `debug` | Overrides the configured log level for this invocation |
| `--service` | None | Runs the watcher headless under the Windows service control manager |

```
dropitctl.exe --profile "Downloads-Cleanup" --scan "%USERPROFILE%\Downloads" --dry-run --log-level debug
```

| Exit Code | Meaning |
| --- | --- |
| `0` | Scan completed, all rules evaluated, no errors |
| `1` | Profile failed schema validation or could not be loaded |
| `2` | One or more files could not be moved due to permissions or locks |
| `3` | Watched folder missing or inaccessible |
| `4` | Helper binary invoked with an unrecognized flag |

## Troubleshooting

### Files remain in the source folder after download

The rule matched but the move was rejected, usually because a destination folder was missing or a write handle was still open.

1. Open the log folder via `Ctrl+Alt+L` and search for `MOVE_FAIL` entries near the file's timestamp.
2. Run `dropitctl --scan "<folder>" --dry-run` to confirm which rule is meant to match.
3. Check that the target folder exists and the account running the agent has write access to it.
4. If the source is a browser download folder, raise `debounce_ms` to `2500` and retry, since some browsers hold a lock briefly after completion.

### Tray agent stopped matching new files

Watchers are still registered but rule evaluation silently halts, typically after a profile edit that failed validation only at reload time.

1. Open the main window and press `F5` to reload the profile from disk.
2. If a validation banner appears, run `dropitctl --validate "path\to\profile.json"` to surface the exact schema error.
3. Compare the profile's `priority` values for duplicate or missing entries.
4. Restart the agent from the tray menu, which re-registers all watchers against the current profile.

### Context menu entry missing in Explorer

The "Send to Dropit" shell extension is not registered for the current user, common after a per-machine install run without admin rights.

1. Re-run the installer and choose the per-user install scope.
2. Sign out and back in so Explorer re-reads the shell extension registry.
3. Verify the extension appears under `HKCU\Software\Classes\*\shell\Dropit` using `reg query`.
4. If it still does not appear, restart `explorer.exe` and retest on a `.txt` file.

### Scan takes minutes on a network share

File metadata lookups over SMB dominate the scan when date tokens or class matches require stat calls.

1. Confirm the watched path is a mapped drive or UNC path rather than a synced local folder.
2. Raise `debounce_ms` above `3000` for UNC paths to reduce redundant evaluations.
3. Prefer the Date Token rule over Regex on network volumes, since it avoids re-reading filename strings.
4. Restrict the profile to the fewest possible rules that still cover the file types you need routed.

## FAQ

### How do I make one rule take priority over another without reordering the whole profile?

Each rule in the profile JSON carries an integer `priority` field, lower numbers evaluated first. Duplicate values fall back to the order rules appear in the file, so set distinct priorities when you care about precedence. Use `dropitctl --validate` to confirm the profile loads with the intended ordering.

### Can Dropit Filer process a backlog of existing files after I install it?

Yes. A one-shot scan from the tray menu, the `--scan` flag, or the `hotkey_process_now` global shortcut evaluates every file currently in a watched folder against the active profile. Combine with `--dry-run` first if you want to review intended moves before any file is touched.

### What happens when two source files resolve to the same destination name?

The profile's collision policy governs the outcome: rename-with-suffix appends a counter, skip leaves the new file in the source folder, overwrite replaces the existing file, and move-to-conflict-folder isolates duplicates for manual review. The policy applies independently per rule, so quiet folders can skip while archives rename.

## Notes

Dropit Filer is an independent file organization utility for Windows. Windows, Windows 10, Windows 11, and Explorer are trademarks of Microsoft Corporation. Other product and company names mentioned are trademarks of their respective owners.