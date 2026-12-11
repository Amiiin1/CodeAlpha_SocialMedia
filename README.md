# Pulse — a mini social media platform

A small social network built for **CodeAlpha Full Stack Development — Task 2**.

People can create an account, set up a profile, write posts, comment, like posts and follow each other.
Everything is stored in a real SQLite database: users, posts, comments, likes and follows.

React (Vite) on the front end, Node/Express on the back end, SQLite for storage. No external services,
no database server to install. Clone it, install, run.

![Home feed](docs/screenshots/home-feed.png)

---

## Features

**Accounts and profiles**
- Register with name, username, email and password. Passwords are hashed with bcrypt, sessions use JWT.
- Profile page at `/u/:username`: avatar (image URL or generated initials), bio, location, website, join date.
- Edit your profile from the settings page.
- Followers and following lists.

**Posts**
- 280-character posts with an optional image link.
- Home feed with two views: **Following** (your posts plus the people you follow) and **Everyone**.
- Post detail page with the full comment thread.
- Delete your own posts.

**Comments and likes**
- Comment on any post, delete your own comments (post owners can also remove comments on their posts).
- Like and unlike with an instant optimistic update, backed by a unique `(post, user)` row.

**Discovery**
- Explore page with people search (name, username, bio) and post search.
- `#hashtags` and `@mentions` in posts are clickable.
- "Who to follow" suggestions and live counters for the whole network.

**Everything else**
- Seed script fills the database with 7 users, 18 posts, 19 comments, 55 likes and 16 follows,
  so the app looks alive the first time you open it.
- Responsive layout: three columns on desktop, single column with a compact header on mobile.
- Sensible empty states, loading states and readable API error messages.

---

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | React 18 + Vite, React Router | Fast dev server, component model, file-based pages |
| Styling | One hand-written CSS file | No build step or utility framework to learn |
| API | Node.js + Express 4 | Small, familiar, easy to read route files |
| Database | SQLite via `better-sqlite3` | A single file, synchronous queries, zero setup |
| Auth | `jsonwebtoken` + `bcryptjs` | JWT in an `Authorization: Bearer` header, hashed passwords |

---

## Project structure

```
CodeAlpha_SocialMedia/
├── package.json              # root scripts: setup, dev, build, start, seed
├── README.md
├── docs/
│   ├── screenshots/          # screenshots used in this README
│   └── LINKEDIN-VIDEO-OUTLINE.md
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js          # Express app, routes, static build serving
│       ├── db.js             # SQLite connection + schema
│       ├── seed.js           # demo data (also runnable with --reset)
│       ├── lib/
│       │   ├── auth.js       # JWT signing, auth middleware, user shape
│       │   └── validate.js   # input cleaning and validation helpers
│       └── routes/
│           ├── auth.js       # register, login, me
│           ├── users.js      # profiles, search, follow/unfollow
│           ├── posts.js      # feed, create, delete, like, comments
│           └── comments.js   # delete a comment
└── client/
    ├── index.html
    ├── vite.config.js        # dev server proxies /api to :4000
    ├── public/media/         # illustrations used by the seeded posts
    └── src/
        ├── main.jsx
        ├── App.jsx           # routes + protected route wrapper
        ├── styles.css        # all styling
        ├── lib/              # api client, formatting helpers
        ├── context/          # AuthContext (login, register, session restore)
        ├── components/       # Layout, PostCard, Composer, FollowButton, Avatar...
        └── pages/            # Feed, Explore, Profile, PostDetail, Settings, FollowList
```

---

## Getting started

**Requirements:** Node.js 18 or newer (20+ recommended) and npm.

```bash
# 1. install the root tooling, the API and the client, then seed the database
npm install
npm run setup

# 2. start the API and the React dev server together
npm run dev
```

Open **http://localhost:5173**. The API runs on **http://localhost:4000** and the Vite dev server
proxies `/api` requests to it.

**Demo account**

```
email:    ahmed@example.com
password: password123
```

The login page has a "Use the demo account" button that fills this in for you. Every seeded user
(`layla`, `omar`, `nour`, `youssef`, `salma`, `karim`) uses the same password.

### Prefer two terminals?

```bash
# terminal 1
cd server && npm install && npm run dev

# terminal 2
cd client && npm install && npm run dev
```

### Configuration

The app runs with no configuration at all. To change the port, the JWT secret or where the database
file lives, copy the example file:

```bash
cd server
cp .env.example .env
```

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `JWT_SECRET` | `dev-only-secret-change-me` | Signs login tokens. Set your own for anything public. |
| `JWT_EXPIRES_IN` | `7d` | How long a login lasts |
| `DB_PATH` | `server/data/app.db` | Where the SQLite file is created |
| `SEED_ON_START` | `true` | Seed demo data when the database is empty |

### Production build

```bash
npm run build     # builds the React app into client/dist
npm start         # Express serves the API and the built app on http://localhost:4000
```

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run setup` | Installs both apps and seeds the database |
| `npm run dev` | Runs the API and the Vite dev server together |
| `npm run build` | Builds the client for production |
| `npm start` | Starts the API (serves `client/dist` if it exists) |
| `npm run seed` | Adds demo data if the database is empty |
| `npm run reset` | Wipes all rows and re-seeds from scratch |

---

## API

All responses are JSON. Protected routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | — | Create an account, returns `{ token, user }` |
| `POST` | `/api/auth/login` | — | Log in with email or username |
| `GET` | `/api/auth/me` | ✓ | Current user |
| `GET` | `/api/users` | — | List or search people (`?q=`) |
| `GET` | `/api/users/suggestions` | — | People you do not follow yet |
| `GET` | `/api/users/:username` | — | Profile with post/follower/following counts |
| `PATCH` | `/api/users/me` | ✓ | Update name, bio, location, website, avatar |
| `GET` | `/api/users/:username/followers` | — | Follower list |
| `GET` | `/api/users/:username/following` | — | Following list |
| `POST` | `/api/users/:username/follow` | ✓ | Follow |
| `DELETE` | `/api/users/:username/follow` | ✓ | Unfollow |
| `GET` | `/api/posts` | — | Feed: `?scope=following\|all`, `?username=`, `?q=`, `?limit=`, `?offset=` |
| `POST` | `/api/posts` | ✓ | Create a post |
| `GET` | `/api/posts/:id` | — | One post with its comments |
| `DELETE` | `/api/posts/:id` | ✓ | Delete your own post |
| `POST` | `/api/posts/:id/like` | ✓ | Toggle a like |
| `GET` | `/api/posts/:id/comments` | — | Comments on a post |
| `POST` | `/api/posts/:id/comments` | ✓ | Add a comment |
| `DELETE` | `/api/comments/:id` | ✓ | Delete your comment (or one on your post) |
| `GET` | `/api/stats` | — | Totals for the sidebar |

---

## Database

Five tables, created automatically on first run (`server/src/db.js`):

```sql
users    (id, username UNIQUE, email UNIQUE, password_hash, name, bio, location, website, avatar_url, created_at)
posts    (id, user_id → users, content, image_url, created_at)
comments (id, post_id → posts, user_id → users, content, created_at)
likes    (id, post_id → posts, user_id → users, created_at, UNIQUE(post_id, user_id))
follows  (id, follower_id → users, following_id → users, created_at, UNIQUE(follower_id, following_id),
          CHECK (follower_id <> following_id))
```

Foreign keys are on with `ON DELETE CASCADE`, so deleting a user removes their posts, comments,
likes and follows. The unique constraints are what stop double likes and duplicate follows.

---

## How a few things work

**Auth.** `POST /api/auth/register` and `/login` return a JWT signed with `JWT_SECRET`. The client
keeps it in `localStorage`, sends it as a bearer token, and restores the session on reload through
`GET /api/auth/me`. Passwords are hashed with bcrypt (10 rounds) and never returned by the API.

**Feed.** `scope=following` selects your own posts plus posts from everyone in your `follows` rows;
`scope=all` returns everything. Post rows carry `like_count`, `comment_count` and `liked_by_me`
computed with subqueries, so the client needs one request per page.

**Likes.** `POST /api/posts/:id/like` toggles: it inserts or deletes the row, then returns the new
count. The button updates optimistically and rolls back if the request fails.

**Follows.** Follow and unfollow are separate `POST` and `DELETE` calls on
`/api/users/:username/follow`. The profile page updates its follower count from the response.

---

## Known limitations

- Images are links, not uploads. Adding uploads would mean a storage layer, which was out of scope.
- Tokens live in `localStorage`; an httpOnly cookie would be the next step for a production app.
- The feed uses `limit`/`offset` pagination, which is fine at this size but not for very large tables.
- No email confirmation, password reset or rate limiting yet.

---

## Screenshots

| | |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Profile](docs/screenshots/profile.png) |
| ![Post with comments](docs/screenshots/post-comments.png) | ![Explore](docs/screenshots/explore.png) |

---

Built by **Ahmed Amin** for the CodeAlpha Full Stack Development internship.
