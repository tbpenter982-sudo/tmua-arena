# Math Arena v0.4 — activate online features

GitHub Pages continues to host the website. The online service requires a Supabase project. Do not expose a database password, secret key, service-role key, or Google OAuth secret in GitHub or browser JavaScript.

## Browser-only setup

1. Visit https://supabase.com/dashboard and create a project you own.
2. Open SQL Editor, create a new query, copy the complete contents of `backend/arena-v1.sql` from this repository and run it once on the fresh project. The migration is transactional. It creates private tables, a restricted RPC API and 40 initial original challenge questions. If an error is returned, stop and inspect it rather than bypassing permissions.
3. In Authentication, enable anonymous sign-ins and email/password signup. Keep email confirmation enabled. Review anonymous sign-in rate limits and abuse protection before opening the service publicly. The current client does not yet supply CAPTCHA tokens; integrate CAPTCHA before enabling a CAPTCHA requirement.
4. In Authentication URL Configuration, set the Site URL to https://tbpenter982-sudo.github.io/tmua-arena/ and add that exact URL to allowed redirects.
5. In Project Settings > API Keys, obtain the browser-safe **publishable** key (starts with `sb_publishable_`) and the project URL (https://PROJECT.supabase.co). Edit `arena-config.js` in GitHub and fill those two strings. Never put any secret in that file. GitHub Pages will deploy the commit.
6. For Google, follow https://supabase.com/docs/guides/auth/social-sign-in/auth-google . Create a Google OAuth web client, authorize the project callback URL displayed by Supabase, and configure the Google client ID and secret in the Supabase Authentication provider settings, not GitHub. Configure consent-screen/test users as required.
7. Open the published site and test in two different browser profiles or devices. Guests create or join casual rooms without a visible registration form; rated players register or use Google and claim unique public handles.

## Acceptance checks before public launch

- Create an unranked room as a guest, join from an independent browser, ready both, start; confirm both receive identical questions and timers.
- Repeat with four or eight players. Paired mode requires an even number; casual free-for-all allows 2–8.
- Submit, check answers lock, and check results appear after all submit or the deadline. Close/reopen a tab and check room recovery.
- Create two confirmed permanent accounts, claim handles, play a rated paired duel. Equal 1200 ratings should change by +16 and -16 for a decisive outcome, and not change for a draw. Repeated state requests must not settle a match twice.
- Check leaderboard for the selected format. Only registered accounts with completed rated duels appear, up to 100 per format. Guest accounts and local bot ratings never appear.
- Verify direct table access is denied and non-members cannot read room state. Try answering invalid question IDs and after a deadline. Verify clients cannot submit scores or rating deltas.
- Verify Google OAuth redirect and email confirmation on the actual Pages URL. Use separate browser profiles; opening two tabs in one profile shares the same auth identity.

## Limitations

The online backend and authentication require their own live acceptance checks; the revision upgrade does not migrate or reconfigure Supabase. This is a beta competitive service, not an anti-cheat system: the original question bank is public, friends can collude, and the same players can meet repeatedly. Ratings are informal Elo (starting 1200, K=32, minimum 100), with distinct formats; Chess.com uses Glicko rather than exactly this formula. Rate limiting, abuse monitoring, stronger anti-farming, and a private fresh rated-question pool should precede a serious public launch.

The existing encrypted local training profiles are separate from online accounts. Cloud syncing of training history, password reset UI and guest-to-permanent account migration are not implemented. STEP now has a separate local written-response workspace, practice and self-marked mocks. TMUA mocks prefer unseen questions from the broader original practice pool; they are not independent held-out papers. Adaptive skill checks track distinct, delayed evidence across 150 skills without claiming calibrated mastery or exam scores. External sources require licence or explicit permission for redistribution. 
