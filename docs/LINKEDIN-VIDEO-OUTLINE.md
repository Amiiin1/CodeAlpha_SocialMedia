# LinkedIn video outline — Pulse (CodeAlpha Task 2)

Aim for **2 to 3 minutes**. Screen recording with your voice over it, no face needed.
Record at 1280x720 or larger, and keep the mouse slow.

---

## 0:00 — 0:20 · What it is

> "Hi, I'm Ahmed. This is Pulse, my submission for CodeAlpha Task 2: a mini social media platform.
> It has user profiles, posts, comments, likes and follows, with authentication and a real database.
> React on the front end, Node and Express on the back end, SQLite for storage."

Show: the login screen, then the home feed.

## 0:20 — 0:45 · The stack and the structure

> "The front end is React with Vite and React Router. The back end is Express with five route files:
> auth, users, posts and comments. The database is SQLite, so there is no server to install, it is
> just a file. The repo has a root package.json with a setup script and a dev script that starts both
> sides at once."

Show: the folder tree in the editor (server/src, client/src), then `npm run dev` in the terminal.

## 0:45 — 1:20 · Registration and auth

> "Registration hashes the password with bcrypt and returns a JWT. The client stores the token and
> sends it as a bearer header. On reload, the app calls /api/auth/me to restore the session."

Show: register a new account, land on the empty feed, point at the profile card in the sidebar.
Then open DevTools → Network → the `login` request and its `Authorization` header on the next call.

## 1:20 — 2:00 · The core features

> "Here is the flow the task asked for."

Show, in this order, pausing on each:
1. Write a post (point at the character counter) and post it.
2. Like it, and show the count change.
3. Open the post, write a comment, show it appear under the post.
4. Open someone's profile, hit **Follow**, show the button change and the follower count go up.
5. Switch the feed from **Following** to **Everyone** and note the difference.

## 2:00 — 2:25 · The database

> "Everything above is stored in SQLite. Five tables: users, posts, comments, likes and follows.
> Likes and follows have unique constraints, so nobody can like a post twice or follow the same person
> twice. Foreign keys cascade, so deleting a user removes their content."

Show: the schema in `server/src/db.js`, then a quick query in a SQLite viewer (or `sqlite3 server/data/app.db`
and `select count(*) from posts;`).

## 2:25 — 2:45 · Wrap up

> "The API has 20 endpoints, all documented in the README. Setup is two commands: npm install, then
> npm run setup, then npm run dev. The repo is on my GitHub at the link below. Thanks for watching."

Show: the README on GitHub, scroll to the API table, end on the feed.

---

## Things worth saying out loud (interviewers listen for these)

- Passwords are hashed, never stored or returned in plain text.
- The API validates input and returns readable errors ("That username is already taken").
- Likes and follows are toggles backed by unique database constraints, not client state.
- The client updates the like button optimistically and rolls back if the request fails.
- The seeded data exists so the app is not an empty shell when someone opens it.

## Recording tips

- Close other tabs, hide the bookmarks bar, use a clean browser profile.
- Seed fresh data right before recording: `npm run reset`.
- If you make a mistake, keep going. One clean take beats a perfect edit.
