# Public web launch

Public address: https://proxy-plane-beta.vercel.app/
Support/privacy contact: manafiquetcg@yahoo.com

## Admission and private data

Production uses BETA_MODE=false and VITE_PRIVATE_BETA=false. Apply
supabase/public-launch.sql to the existing project to disable only the seat gate.
Ownership RLS, storage policies and private-by-default records remain enforced.
Keep Preview tools disabled; do not re-enable AI, billing or developer credits.
The Vercel canonical production domain stays public; keep preview/deployment URL
protection in place. Legal pages are /privacy, /terms and /support.

Public mode also retains password recovery and adds a reset-link request button.
Verify actual confirmation/reset email delivery in Supabase Auth settings before
relying on public email signup. The app's tests mock delivery and do not prove
SMTP configuration. Supabase's default mail service has delivery/rate limits;
custom SMTP may be necessary for general public email registration.

## Plans and usage

The inspected Vercel team is Hobby and Supabase organization is Free. No plan was
upgraded or paid add-on enabled. Vercel usage notifications are automatic; custom
Spend Management thresholds are a Pro feature. Hobby limits can pause features
rather than create ordinary overage billing.

Supabase database size at the launch review was about 28.8 MB, with 0 Storage
objects and 0 cloud-saved card records. Device work is separate from the cloud.
Review database and Storage usage in the dashboard as usage grows. Alert at 80%
of the currently published free allowances (500 MB database and 1 GB Storage),
and check current provider limits before relying on these numbers.

Provider references:
- https://vercel.com/docs/pricing/manage-and-optimize-usage
- https://vercel.com/docs/plans/hobby
- https://supabase.com/docs/guides/platform/manage-your-usage

## Backups: free plan limitation

Automatic Supabase daily database backups are not included on this Free plan.
They were not enabled, and there is no claim of a completed production dump.
Keep regular encrypted, off-site database exports. Uploaded Storage file bytes
are not included in database dumps and require a separate copy.

A manual export helper is included as scripts/backup-database.sh. Install the
current Supabase CLI, its Docker prerequisites and GPG on a trusted machine.
Read supabase db dump --help for the installed CLI. Set
PROXY_PLANE_DATABASE_URL and PROXY_PLANE_BACKUP_PASSPHRASE securely in that shell
(do not paste them into chat or commit them). Run:

    bash scripts/backup-database.sh /path/to/private/offsite-backups

The helper produces an encrypted archive and cleans plaintext temporary files.
Store the passphrase separately. The database export can include sensitive Auth
material; restrict access even to encrypted archives. Use the Supabase dashboard
Storage/S3 tools to copy artwork files separately. Back up Auth provider/SMTP
configuration, credentials, policies on managed schemas, and external settings
through their appropriate secure processes.

Restore an export into an isolated non-production project and verify ownership,
row counts, Storage access and sign-in before considering the backup recoverable.
Do not test restoration by overwriting production.

Device-only work is not included in a server database export: use Backup projects,
Download decklist, and standalone print downloads. Recent prints retain only the
last three prepared jobs.

References:
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/guides/self-hosting/restore-from-platform
