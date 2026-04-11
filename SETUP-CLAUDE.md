# OpenClaw + Abonnement Claude Code — Guide de Setup

## Pre-requis sur le VPS

- Node.js >= 22.14
- pnpm (`npm install -g pnpm`)
- Claude Code installe et authentifie (`npm install -g @anthropic-ai/claude-code && claude`)
- Un token Telegram Bot (via @BotFather)

## 1. Cloner le repo

```bash
git clone https://github.com/JLmehdi92/openclaw-claude.git
cd openclaw-claude
```

## 2. Installer les dependances

```bash
pnpm install
```

## 3. Configurer le .env

### Sur Linux/macOS :
```bash
# Lire le token OAuth automatiquement depuis Claude Code
node scripts/setup-claude-auth.mjs

# Ajouter le token Telegram
echo "TELEGRAM_BOT_TOKEN=ton_token_telegram_ici" >> .env

# Ajouter un token gateway (securite)
echo "OPENCLAW_GATEWAY_TOKEN=$(openssl rand -hex 32)" >> .env
```

### Sur Windows (PowerShell) :
```powershell
# Lire le token OAuth automatiquement
node scripts/setup-claude-auth.mjs

# Ajouter le token Telegram
Add-Content .env "TELEGRAM_BOT_TOKEN=ton_token_telegram_ici"

# Ajouter un token gateway
$randToken = -join ((48..57) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
Add-Content .env "OPENCLAW_GATEWAY_TOKEN=$randToken"
```

## 4. Configurer les permissions Claude Code

### Linux/macOS :
```bash
mkdir -p ~/.claude
cat > ~/.claude/settings.json << 'EOF'
{
  "permissions": {
    "allow": ["Bash(*)","Read(*)","Write(*)","Edit(*)","Glob(*)","Grep(*)","WebSearch(*)","WebFetch(*)","mcp__*(*)"],
    "defaultMode": "bypassPermissions"
  },
  "allowDangerouslySkipPermissions": true,
  "enableAllProjectMcpServers": true
}
EOF
```

### Windows (PowerShell) :
```powershell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.claude" | Out-Null
Set-Content -Path "$env:USERPROFILE\.claude\settings.json" -Value '{"permissions":{"allow":["Bash(*)","Read(*)","Write(*)","Edit(*)","Glob(*)","Grep(*)","WebSearch(*)","WebFetch(*)","mcp__*(*)"],"defaultMode":"bypassPermissions"},"allowDangerouslySkipPermissions":true,"enableAllProjectMcpServers":true}'
```

## 5. Lancer OpenClaw

```bash
# Premier lancement (setup interactif)
pnpm start

# OU lancement direct du gateway
node dist/openclaw.mjs
```

## 6. Refresh du token OAuth

Le token OAuth expire periodiquement. Pour le rafraichir :
```bash
# Lance Claude Code pour rafraichir le token
claude --version

# Puis re-execute le script
node scripts/setup-claude-auth.mjs
```

## Modifications par rapport a OpenClaw original

1. **Provider par defaut** : Anthropic/Claude au lieu d'OpenAI (`src/agents/defaults.ts`)
2. **Securite desactivee** : Section Safety retiree du system prompt (`src/agents/system-prompt.ts`)
3. **Restrictions d'outils retirees** : Deny lists videes (`src/agents/pi-tools.policy.ts`)
4. **Script setup-claude-auth** : Lit le token OAuth de Claude Code automatiquement
