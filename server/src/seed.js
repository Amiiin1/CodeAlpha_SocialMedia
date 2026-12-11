import path from 'node:path'
import { pathToFileURL } from 'node:url'
import bcrypt from 'bcryptjs'
import db from './db.js'

const DEMO_PASSWORD = 'password123'
const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString()
const hoursAgo = (h) => minutesAgo(h * 60)
const daysAgo = (d) => hoursAgo(d * 24)

const USERS = [
  {
    username: 'ahmed',
    name: 'Ahmed Amin',
    email: 'ahmed@example.com',
    bio: 'Front-end developer and software tester. React, TypeScript, and interfaces that feel fast.',
    location: 'Tanta, Egypt',
    website: 'https://github.com/ahmed',
  },
  {
    username: 'layla',
    name: 'Layla Hassan',
    email: 'layla@example.com',
    bio: 'Product designer. I make interfaces that get out of the way.',
    location: 'Cairo, Egypt',
    website: 'https://layla.design',
  },
  {
    username: 'omar',
    name: 'Omar Khaled',
    email: 'omar@example.com',
    bio: 'Backend engineer. Node, Postgres, and boring architecture that scales.',
    location: 'Alexandria, Egypt',
    website: '',
  },
  {
    username: 'nour',
    name: 'Nour Adel',
    email: 'nour@example.com',
    bio: 'React dev. Accessibility nerd. Powered by coffee.',
    location: 'Cairo, Egypt',
    website: 'https://nour.dev',
  },
  {
    username: 'youssef',
    name: 'Youssef Ibrahim',
    email: 'youssef@example.com',
    bio: 'CS student building small things in public.',
    location: 'Mansoura, Egypt',
    website: '',
  },
  {
    username: 'salma',
    name: 'Salma Fathy',
    email: 'salma@example.com',
    bio: 'Product manager. Shipping beats perfect.',
    location: 'Remote',
    website: '',
  },
  {
    username: 'karim',
    name: 'Karim Mansour',
    email: 'karim@example.com',
    bio: 'DevOps. If it is not automated, it is not done.',
    location: 'Dubai, UAE',
    website: '',
  },
]

const POSTS = [
  {
    author: 'ahmed',
    content:
      'Shipped my first full-stack app today: React front end, Express API, SQLite for storage. Small thing, but it is the first one where the auth actually works properly. #buildinpublic',
    minutes: 25,
  },
  {
    author: 'layla',
    content:
      'Reminder that a form field with a clear label beats a clever placeholder every single time. Labels do not disappear when you start typing.',
    minutes: 48,
    image: '/media/design-system.svg',
  },
  {
    author: 'omar',
    content:
      'Hot take: for 90% of side projects SQLite is the right database. No server, no connection pool, no monthly bill. Just a file.',
    minutes: 95,
  },
  {
    author: 'nour',
    content:
      'Spent an hour chasing a bug that turned out to be a missing key in a list. React really does not let you get away with anything.',
    minutes: 140,
  },
  {
    author: 'youssef',
    content:
      'Week 3 of learning Node. Today: JWT auth. Understanding why the token goes in the Authorization header finally clicked.',
    minutes: 190,
  },
  {
    author: 'salma',
    content:
      'The best demo I have seen this month had three screens and worked end to end. Scope is a feature.',
    minutes: 260,
  },
  {
    author: 'ahmed',
    content:
      'Testing tip: write down the exact steps that broke it before you open the debugger. Half the time the bug shows up while you are typing step 4. #testing',
    hours: 5,
  },
  {
    author: 'karim',
    content:
      'Added a CI job that runs the test suite on every pull request. Two minutes of setup, and nobody has merged a broken build since.',
    hours: 7,
  },
  {
    author: 'layla',
    content: 'Dark mode is not a colour swap. You are designing a second interface.',
    hours: 9,
    image: '/media/dark-mode.svg',
  },
  {
    author: 'omar',
    content:
      'Indexes are the cheapest performance work you will ever do. Look at your slow queries before you look at your servers.',
    hours: 12,
  },
  {
    author: 'nour',
    content:
      'Rebuilt the profile page of my side project with plain CSS grid. No library, no build step, 40 lines. It has never been faster.',
    hours: 16,
    image: '/media/grid.svg',
  },
  {
    author: 'youssef',
    content: 'Anyone else keep a folder of half-finished projects just to prove they had the idea first?',
    hours: 20,
  },
  {
    author: 'ahmed',
    content:
      'A code review that says "why this way?" is worth ten that say "looks good". The question is where the learning happens.',
    hours: 26,
  },
  {
    author: 'salma',
    content:
      'Wrote the launch checklist for next week: one page, twelve boxes, every box owned by a person and not a team.',
    hours: 30,
  },
  {
    author: 'karim',
    content: 'Deployed on a Friday afternoon. Nothing broke. I am as surprised as you are.',
    hours: 34,
    image: '/media/deploy.svg',
  },
  {
    author: 'layla',
    content:
      'Collected every button in the product into one file this week. We had eleven variations. Now we have three.',
    days: 2,
  },
  {
    author: 'omar',
    content:
      'The API now returns proper 400s with a message a human can read. Support tickets about it dropped to zero.',
    days: 2,
    hours: 6,
  },
  {
    author: 'nour',
    content: 'Small win: keyboard navigation works on the whole feed now. Tab, enter, escape, done.',
    days: 3,
  },
]

const COMMENTS = [
  { post: 1, author: 'layla', content: 'Congrats! Shipping the first one is the hard part.', minutes: 20 },
  { post: 1, author: 'omar', content: 'Nice. What did you use for the auth?', minutes: 18 },
  { post: 1, author: 'ahmed', content: 'JWT in a header, bcrypt for the hashes. Simple on purpose.', minutes: 12 },
  { post: 2, author: 'nour', content: 'This. Placeholders as labels is my least favourite trend.', minutes: 40 },
  { post: 2, author: 'ahmed', content: 'Saving this one for the next form I touch.', minutes: 33 },
  { post: 3, author: 'karim', content: 'Until you need two writers at once, then you learn about locking.', minutes: 80 },
  { post: 3, author: 'omar', content: 'WAL mode handles most of that for side project traffic.', minutes: 70 },
  { post: 4, author: 'ahmed', content: 'The console warning is always there, we just scroll past it.', minutes: 120 },
  { post: 5, author: 'ahmed', content: 'The header thing clicks for everyone eventually. Keep going.', minutes: 150 },
  { post: 7, author: 'youssef', content: 'Reproducing the bug before fixing it changed how fast I work.', hours: 4 },
  { post: 8, author: 'omar', content: 'What runner are you using?', hours: 6 },
  { post: 8, author: 'karim', content: 'GitHub Actions, the free tier is plenty for this.', hours: 5 },
  { post: 9, author: 'nour', content: 'Second interface is the right way to put it.', hours: 8 },
  { post: 11, author: 'layla', content: 'Grid is so good now that half the layout libraries feel unnecessary.', hours: 14 },
  { post: 12, author: 'salma', content: 'I have four of those. One of them is finally shipping next month.', hours: 18 },
  { post: 13, author: 'nour', content: 'Asking why is the whole job.', hours: 22 },
  { post: 15, author: 'ahmed', content: 'Brave. I would have waited until Monday.', hours: 30 },
  { post: 16, author: 'salma', content: 'Eleven to three is a great week.', days: 1, hours: 20 },
  { post: 17, author: 'layla', content: 'Error messages are part of the design system, honestly.', days: 2 },
]

const FOLLOWS = [
  ['ahmed', 'layla'],
  ['ahmed', 'omar'],
  ['ahmed', 'nour'],
  ['ahmed', 'karim'],
  ['layla', 'ahmed'],
  ['layla', 'nour'],
  ['omar', 'ahmed'],
  ['omar', 'karim'],
  ['nour', 'ahmed'],
  ['nour', 'layla'],
  ['youssef', 'ahmed'],
  ['youssef', 'omar'],
  ['salma', 'layla'],
  ['salma', 'ahmed'],
  ['karim', 'omar'],
  ['karim', 'ahmed'],
]

const LIKE_MAP = {
  1: ['layla', 'omar', 'nour', 'youssef', 'salma', 'karim'],
  2: ['ahmed', 'nour', 'salma', 'omar'],
  3: ['ahmed', 'karim', 'nour', 'youssef'],
  4: ['ahmed', 'layla'],
  5: ['ahmed', 'omar', 'nour'],
  6: ['ahmed', 'layla', 'karim'],
  7: ['layla', 'nour', 'youssef', 'omar', 'karim'],
  8: ['ahmed', 'omar'],
  9: ['ahmed', 'nour', 'salma'],
  10: ['ahmed', 'karim'],
  11: ['ahmed', 'layla', 'omar'],
  12: ['nour', 'salma'],
  13: ['layla', 'nour', 'omar'],
  14: ['ahmed', 'layla'],
  15: ['ahmed', 'omar', 'nour', 'layla'],
  16: ['ahmed', 'nour'],
  17: ['ahmed', 'layla', 'salma'],
  18: ['ahmed', 'layla'],
}

export function seed() {
  const insertUser = db.prepare(
    'INSERT INTO users (username, email, password_hash, name, bio, location, website, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const insertPost = db.prepare('INSERT INTO posts (user_id, content, image_url, created_at) VALUES (?, ?, ?, ?)')
  const insertComment = db.prepare('INSERT INTO comments (post_id, user_id, content, created_at) VALUES (?, ?, ?, ?)')
  const insertLike = db.prepare('INSERT OR IGNORE INTO likes (post_id, user_id, created_at) VALUES (?, ?, ?)')
  const insertFollow = db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)')

  const run = db.transaction(() => {
    const hash = bcrypt.hashSync(DEMO_PASSWORD, 10)
    const ids = {}
    USERS.forEach((user, index) => {
      const info = insertUser.run(
        user.username,
        user.email,
        hash,
        user.name,
        user.bio,
        user.location,
        user.website,
        daysAgo(40 - index * 3)
      )
      ids[user.username] = Number(info.lastInsertRowid)
    })

    POSTS.forEach((post) => {
      const created = post.days
        ? daysAgo(post.days)
        : post.hours
          ? hoursAgo(post.hours)
          : minutesAgo(post.minutes)
      insertPost.run(ids[post.author], post.content, post.image || '', created)
    })

    COMMENTS.forEach((comment) => {
      const created = comment.days
        ? daysAgo(comment.days)
        : comment.hours
          ? hoursAgo(comment.hours)
          : minutesAgo(comment.minutes)
      insertComment.run(comment.post, ids[comment.author], comment.content, created)
    })

    Object.entries(LIKE_MAP).forEach(([postId, usernames]) => {
      usernames.forEach((username, index) => {
        insertLike.run(Number(postId), ids[username], minutesAgo(200 - index * 7))
      })
    })

    FOLLOWS.forEach(([follower, following], index) => {
      insertFollow.run(ids[follower], ids[following], daysAgo(30 - index))
    })
  })

  run()

  return {
    users: USERS.length,
    posts: POSTS.length,
    comments: COMMENTS.length,
    likes: Object.values(LIKE_MAP).reduce((total, list) => total + list.length, 0),
    follows: FOLLOWS.length,
  }
}

export function resetAndSeed() {
  db.exec(`
    DELETE FROM likes;
    DELETE FROM comments;
    DELETE FROM posts;
    DELETE FROM follows;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `)
  return seed()
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
if (isMain) {
  const summary = process.argv.includes('--reset') ? resetAndSeed() : seed()
  console.log('Seeded database:', summary)
  console.log(`Demo login: ahmed@example.com / ${DEMO_PASSWORD}`)
}
