# SocialApp — a Facebook-style social feed, built entirely with React + localStorage

A frontend-only social media app: sign up, post updates, like, comment, and manage a profile —
no backend, no database, everything persists in the browser's `localStorage`.

## Screenshots

![alt text](<Screenshot 2026-07-31 103437.png>)

![alt text](<Screenshot 2026-07-31 103450.png>)

![alt text](<Screenshot 2026-07-31 103502.png>)



## Tech stack

- **React (Vite)** — frontend framework and build tool
- **React Router v6** — multi-page navigation, dynamic routes, protected routes
- **Tailwind CSS** — utility-first styling, dark mode, responsive design
- **React Hook Form** — login, signup, post creation/editing, profile settings forms
- **Context API** — global auth state (`AuthContext`)
- **localStorage** — all persistence: users, posts, comments, likes
- **clsx** — conditional className composition
- **React.lazy + Suspense** — code-split pages that load on demand
- **OpenAI API (gpt-4o-mini)** — AI writing assistant, comment suggestions, profile
  optimisation, and AI-powered chat replies (Assignment 2)

## Features

- Email/password signup and login with validation (React Hook Form), session persists on refresh
- Public feed of all published posts, newest first, with a live search filter
- Create posts with an image upload + live preview, description, and public/private visibility
- Save posts as drafts or publish immediately; publish a draft later from the dashboard
- Edit and delete your own posts; toggle a post's visibility instantly
- Like/unlike posts; guests are redirected to `/login` with a contextual message
- Comment on any post; delete your own comments with an inline (non-native) confirmation
- Public profile pages with cover image, avatar, bio, location, and joined date
- Profile settings: update name, bio (with live character counter), location, and avatar —
  changes reflect immediately in the navbar and profile without a refresh
- Protected `/dashboard/*` routes that redirect guests to `/login`
- Dark mode toggle, persisted across reloads
- Fully responsive, mobile-first Tailwind layout

## How to run locally

```bash
git clone https://github.com/your-username/social-app-your-name.git
cd social-app-your-name
npm install
npm run dev
# open http://localhost:5173
```

To build for production:

```bash
npm run build
npm run preview
```

## Folder structure

```
social-app/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── post/
│   │   │   ├── PostCard.jsx
│   │   │   ├── PostForm.jsx
│   │   │   ├── PostActions.jsx
│   │   │   └── CommentSection.jsx
│   │   ├── profile/
│   │   │   └── ProfileHeader.jsx
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Avatar.jsx
│   │   │   └── Badge.jsx
│   │   └── RequireAuth.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useLocalStorage.js
│   │   ├── usePosts.js
│   │   └── useAuth.js
│   ├── pages/
│   │   ├── FeedPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   ├── PostDetailPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── dashboard/
│   │       ├── DashboardLayout.jsx
│   │       ├── PostsDashboard.jsx
│   │       ├── CreatePost.jsx
│   │       ├── EditPost.jsx
│   │       └── ProfileSettings.jsx
│   ├── utils/
│   │   ├── storage.js
│   │   └── helpers.js
│   ├── App.jsx
│   └── main.jsx
```

## localStorage data structure

```js
// Key: 'users'
[
  {
    id: 'usr_1703001234_abc',
    name: 'Asad Khan',
    email: 'asad@test.com',
    password: 'Password123',
    bio: 'React developer from Lahore',
    location: 'Lahore, Pakistan',
    avatar: 'data:image/jpeg;base64,...',
    coverImage: 'data:image/jpeg;base64,...',
    joinedAt: '2025-01-15T10:00:00Z',
  }
]

// Key: 'posts'
[
  {
    id: 'post_1703001234_xyz',
    authorId: 'usr_1703001234_abc',
    description: 'Hello everyone! This is my first post.',
    image: 'data:image/jpeg;base64,...',
    isPublic: true,
    isDraft: false,
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z',
  }
]

// Key: 'comments'
[
  {
    id: 'cmt_1703001234',
    postId: 'post_1703001234_xyz',
    authorId: 'usr_1703001234_abc',
    text: 'Great post!',
    createdAt: '2025-01-15T10:05:00Z',
  }
]

// Key: 'likes'
[
  {
    id: 'like_1703001234',
    postId: 'post_1703001234_xyz',
    userId: 'usr_1703001234_abc',
    createdAt: '2025-01-15T10:03:00Z',
  }
]

// Key: 'currentUser' — the logged-in user's safe object (no password), or absent if logged out
```

## What I learned

> Replace this with your own honest reflection (5+ sentences) before submitting — talk about
> what React Router, Context API, React Hook Form, and structuring localStorage as a fake
> database taught you, and where you had to rethink your first approach.

## Known limitations

- No real backend means data only lives in one browser — it won't sync across devices, and
  clearing browser storage wipes everything.
- Passwords are stored in plain text in localStorage, which is fine for a learning project but
  would need real hashing and a server in production.
- No pagination — the feed loads every public post at once, which wouldn't scale past a few
  hundred posts.
- With a real backend (e.g. Node/Express + MongoDB), this would add real authentication (JWT),
  image storage in a bucket instead of base64 strings, and real-time updates via WebSockets.

---

## Assignment 2 — Add-on features

Built on top of Assignment 1. Three new feature sets:

1. **Friend system** — People suggestions, send/accept/reject/cancel requests, a friends list,
   and relationship-aware buttons on every profile page.
2. **Real-time one-to-one chat** — text, image, and video messages, delivered instantly across
   browser tabs with no backend.
3. **AI integration (OpenAI, gpt-4o-mini)** — writing assistance in post creation, comment
   suggestions, profile bio optimisation, and two AI chat modes (suggested replies and full
   auto-reply).

### AI features — how each one uses the OpenAI API

Every AI call goes through a single hook (`src/hooks/useAI.js`), which wraps one OpenAI client
(`src/lib/openai.js`). Every call uses `gpt-4o-mini` and `max_tokens: 300`, and every call is
wrapped in a try/catch so a failed request never crashes the app.

- **AI Writing Assistant** (Create/Edit Post): a collapsible panel above the description field.
  The user types a short idea, AI returns a suggested post (JSON: `{ "description": "..." }`),
  and a "Use this content" button fills the textarea — nothing is ever auto-submitted.
- **AI Comment Suggestion** (Post Detail): a "✨ Suggest comment" button reads the post's
  description and returns one short, relevant comment suggestion into the comment input.
- **AI Profile Optimisation** (Profile Settings): reads the current name/bio/location and
  returns an improved, under-150-character bio in a suggestion card.
- **AI Chat — Mode 1 (suggested replies, always on):** whenever a friend sends a message, three
  short reply chips are generated from the last 5 messages of the conversation. Clicking a chip
  fills the input; the user still has to hit Send.
- **AI Chat — Mode 2 (auto-reply, opt-in only):** toggled from the chat header's AI menu. When
  enabled, incoming messages get an AI-generated reply after a short delay, sent automatically
  and marked with a ✨ icon. The user can always type their own message instead, and can disable
  the mode any time from the banner shown at the top of the chat.

### Real-time chat architecture

There is no backend and no WebSocket library. Instead, the app relies on the browser's built-in
`storage` event: whenever one tab writes to `localStorage`, every *other* open tab on the same
origin fires a `storage` event automatically. `useChat.js` listens for this event, and whenever
the `messages` key changes, it re-reads messages from `localStorage` and updates state — so two
users chatting in two separate tabs see new messages appear without any refresh. The listener is
always cleaned up with `removeEventListener` in the `useEffect` return function to avoid memory
leaks. Conversations are identified by a `conversationId` built from both users' IDs, sorted
alphabetically and joined with `_`, so the same conversation ID is produced regardless of who
opens the chat first.

### How to set up the API key

AI features need your own OpenAI API key. Costs are controlled by always using the cheap
`gpt-4o-mini` model and capping every request at `max_tokens: 300`.

1. Get a key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. In the project root, copy the example env file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and paste your key:
   ```
   VITE_OPENAI_API_KEY=sk-your-key-here
   ```
4. Restart `npm run dev` if it was already running

> **Note:** `.env` is listed in `.gitignore` and is never committed to GitHub. Only
> `.env.example` (a placeholder, no real key) is tracked. Anyone cloning this repo must add
> their own key to run the AI features — without one, the rest of the app still works normally.

### Bonus add-on features (Assignment 2)

All 5 optional bonus features are implemented:

1. **Message read receipts** — a single ✓ shows under a sent message once it's delivered, and
   a double ✓✓ once the recipient has opened that conversation (driven by the message's `read`
   field, updated in `markConversationRead`).
2. **Emoji reactions** — hover any message bubble to reveal a small emoji picker (👍 ❤️ 😂 😮 😢).
   Clicking adds your reaction with a count below the bubble; clicking the same emoji again
   removes it. Reactions are stored per-message as `{ emoji: [userId, ...] }` and toggled via
   `useChat.toggleReaction`.
3. **Message search in chat** — the 🔍 icon in the chat header opens a search bar. Typing
   filters the open conversation with a plain `.filter()` on the messages array, highlights the
   matching text inline, and shows a match count. Escape closes the search bar.
4. **AI chat personality** — the AI menu in the chat header includes a personality selector
   (Friendly / Professional / Casual / Funny). The choice is saved per-user to `aiSettings` and
   is injected into the system prompt for both AI chat features (suggested replies and
   auto-reply); the active personality is shown next to "AI" in the chat header.
5. **Mutual friends count** — every card on the People Suggestions page shows "X mutual
   friends", computed by intersecting both users' accepted-friend lists
   (`getMutualFriendsCount` in `friendHelpers.js`).



> Add these 4 screenshots before submitting: People page, a chat conversation with AI reply
> chips visible, AI post generation in action, and AI auto-reply mode active with the banner
> showing.

## video link:

https://drive.google.com/file/d/1F6o1kxX0F0-NGXMFRaCe9FXiRSDG3IRq/view?usp=drivesdk

