Packaging helper

Use the npm helper to build and package the VSCode extension (creates a clean temporary folder and produces a .vsix in `packages/vscode-extension`).

Commands (from repository root):

```powershell
# Build + package
npm run package:extension

# Install/update locally
Use the VSCode Extensions View -> Three-dot menu (...) -> "Install from VSIX..." and select the generated VSIX file.
(Using the UI avoids terminal PATH failures that can occur with the `code --install-extension` command).
```

Notes:
- The helper script bundles the formatter into `dist/extension.js`, creates a minimal package.json in a temp folder, and runs `vsce package` there to avoid pulling monorepo files into the package.
- If you prefer direct packaging, ensure `packages/vscode-extension/package.json` has a `files` whitelist and that `dist/extension.js` is fully bundled.
