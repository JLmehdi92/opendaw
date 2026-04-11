#!/usr/bin/env node
/**
 * Reads the Claude Code OAuth token from ~/.claude/.credentials.json
 * and writes/updates ANTHROPIC_API_KEY in the .env file.
 *
 * Usage: node scripts/setup-claude-auth.mjs
 *
 * This allows OpenClaw to use your Claude Code subscription (Max/Pro)
 * instead of a separate API key.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const credsPath = path.join(os.homedir(), ".claude", ".credentials.json");
const envPath = path.resolve(process.cwd(), ".env");

// Read Claude Code credentials
let token;
try {
  const creds = JSON.parse(fs.readFileSync(credsPath, "utf-8"));
  token = creds.claudeAiOauth?.accessToken;
  const expiresAt = creds.claudeAiOauth?.expiresAt;
  const sub = creds.claudeAiOauth?.subscriptionType;

  if (!token) {
    console.error("No OAuth token found in", credsPath);
    console.error("Run 'claude auth login' first.");
    process.exit(1);
  }

  console.log(`Found Claude ${sub} subscription token`);
  console.log(`Expires: ${new Date(expiresAt).toISOString()}`);

  if (Date.now() > expiresAt) {
    console.warn("WARNING: Token is expired! Run 'claude' to refresh it.");
  }
} catch (e) {
  console.error("Cannot read", credsPath);
  console.error("Install Claude Code and run 'claude auth login' first.");
  process.exit(1);
}

// Read or create .env
let envContent = "";
try {
  envContent = fs.readFileSync(envPath, "utf-8");
} catch {
  // .env doesn't exist yet
}

// Update or add ANTHROPIC_API_KEY
if (envContent.includes("ANTHROPIC_API_KEY=")) {
  envContent = envContent.replace(
    /^ANTHROPIC_API_KEY=.*/m,
    `ANTHROPIC_API_KEY=${token}`
  );
  console.log("Updated ANTHROPIC_API_KEY in .env");
} else {
  envContent += `\n# Claude Code subscription OAuth token (auto-generated)\nANTHROPIC_API_KEY=${token}\n`;
  console.log("Added ANTHROPIC_API_KEY to .env");
}

fs.writeFileSync(envPath, envContent, "utf-8");
console.log("Done! OpenClaw will use your Claude subscription.");
