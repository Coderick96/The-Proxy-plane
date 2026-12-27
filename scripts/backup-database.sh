#!/usr/bin/env bash
# Manual encrypted off-site database export. Never commit credentials or backups.
set -euo pipefail
umask 077
: "${PROXY_PLANE_DATABASE_URL:?Set the database connection URL securely in this shell}"
: "${PROXY_PLANE_BACKUP_PASSPHRASE:?Set a long unique backup passphrase securely in this shell}"
for backup_tool in supabase tar gpg mktemp; do command -v "$backup_tool" >/dev/null || { echo "Missing required command: $backup_tool" >&2; exit 1; }; done
backup_output="${1:-./private-backups}"
mkdir -p "$backup_output"
backup_temporary="$(mktemp -d)"
backup_partial=""
cleanup(){ rm -rf "$backup_temporary"; if [[ -n "$backup_partial" ]]; then rm -f "$backup_partial"; fi; }
trap cleanup EXIT
dump_help="$(supabase db dump --help)"
if [[ "$dump_help" == *"--remote"* ]]; then connection_argument="--remote=$PROXY_PLANE_DATABASE_URL"; else connection_argument="--db-url=$PROXY_PLANE_DATABASE_URL"; fi
supabase db dump "$connection_argument" --role-only --file "$backup_temporary/roles.sql"
supabase db dump "$connection_argument" --file "$backup_temporary/schema.sql"
supabase db dump "$connection_argument" --data-only --use-copy --file "$backup_temporary/data.sql"
printf '%s\n' 'Database snapshot only. Storage image/file bytes, Auth provider/SMTP settings, API keys and external services require separate backups/configuration. Restore only into an isolated test project first.' > "$backup_temporary/RESTORE-NOTES.txt"
backup_name="proxy-plane-database-$(date -u +%Y%m%dT%H%M%SZ).tar.gz.gpg"
backup_partial="$backup_output/$backup_name.partial"
tar -czf - -C "$backup_temporary" roles.sql schema.sql data.sql RESTORE-NOTES.txt |
 gpg --batch --yes --pinentry-mode loopback --symmetric --cipher-algo AES256 --passphrase-fd 3 --output "$backup_partial" 3<<<"$PROXY_PLANE_BACKUP_PASSPHRASE"
mv "$backup_partial" "$backup_output/$backup_name"
backup_partial=""
printf 'Encrypted database export created: %s\n' "$backup_output/$backup_name"
printf '%s\n' 'Keep an off-site copy and its passphrase separately. This is not an automated backup schedule or a Storage-object backup.'
