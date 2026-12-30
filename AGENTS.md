# Project Rules — E-Procurement Organization

## Git Branch & Push Workflow (Mandatory)

- **Repository:** `szrafi76/e-procurement-portal` (GitHub)
- **Default push branch:** `Pre-Production`
  - Whenever the user asks to push to Git / GitHub, **always push to `Pre-Production`** (never directly to `main`).
- **Merging to `main`:**
  - **Do NOT merge `Pre-Production` (or any other branch) into `main`** unless the user explicitly asks to merge into `main`.
  - Do not push directly to `main` unless explicitly requested.
- **Vercel notes:**
  - `neos-e-procurement` (`prj_BdjFXXVziP0QcYVYovnjO9Su09ir`) is connected to `szrafi76/e-procurement-portal` with Output Directory `e-procurement-svelte/build`.
  - Vercel CI is enabled for `szrafi76/e-procurement-portal` via root `turbo.json` (`e-procurement-svelte#build`).
  - Keep root `package-lock.json` cross-platform (do not overwrite with a Windows-only partial lockfile missing `@rollup/rollup-linux-x64-gnu`).
