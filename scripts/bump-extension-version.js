#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const pkgPath = path.join(__dirname, '..', 'packages', 'vscode-extension', 'package.json');
const raw = fs.readFileSync(pkgPath, 'utf8');
const pkg = JSON.parse(raw);
const version = pkg.version || '0.0.0';
const parts = version.split('.').map(Number);
parts[2] = (parts[2] || 0) + 1; // patch
const newVersion = parts.join('.')
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log(newVersion);
process.exit(0);
