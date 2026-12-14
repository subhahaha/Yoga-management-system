# Morning Yoga

A community yoga management system. Yoga sessions are held every morning in different wards and societies, so each member's address decides which events and chat they see. New members sign up and wait for an admin to approve them before anything unlocks.

## Screenshots

<img src="docs/screenshots/login.png" alt="Login page" width="420">

<img src="docs/screenshots/admin.png" alt="Admin Dashboard " width="800">

<img src="docs/screenshots/user-message.png" alt="Kanban board with drag and drop" width="800">

## Features

**Members**
- Sign up with name (middle name optional), email, password, ward number, society, optional tole/street, and a photo
- Log in right away, but see only general yoga content until an admin approves the account
- Event feed showing events for all members, for their ward, and for their society
- Live chat with the other members of their ward, with saved history
- Meditation music player

**Admin**
- Review pending members (name, email, address and photo), then approve or reject with an optional reason
- Post events for everyone, one ward, or one society
- Manage the society list that members pick from at signup
- Read and moderate any ward's chat, and delete messages
- Upload and remove meditation tracks

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JWT in an httpOnly cookie, bcrypt password hashing |
| Real-time chat | Socket.io |
| File storage | Cloudinary (member photos and music) |

## Project structure

```
yoga-management-system/
├── yoga-backend/
│   └── src/
│       ├── config/        database and Cloudinary setup
│       ├── controllers/   request handlers
│       ├── middleware/    auth, uploads, async errors
│       ├── models/        User, Society, Event, Message, Track
│       ├── routes/        API routes
│       ├── scripts/       seedAdmin.js
│       ├── socket.js      Socket.io chat server
│       └── server.js
└── yoga-frontend/
    ├── app/               pages: login, signup, dashboard, admin, messages, music
    ├── components/        shared UI and auth context
    └── lib/api.js         fetch helper
```

## Getting started

### Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- A free Cloudinary account

### 1. Backend

```bash
cd yoga-backend
npm install
cp .env.example .env     # then fill in the values below
npm run seed:admin       # creates the first admin account
npm run dev              # starts the API on http://localhost:5000
```

Environment variables (`yoga-backend/.env`):

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default 5000 |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign login cookies |
| `CLIENT_URL` | Frontend address, default `http://localhost:3000` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Login for the admin created by `seed:admin` |

Never commit `.env`. It is already listed in `.gitignore`.

### 2. Frontend

```bash
cd yoga-frontend
npm install
npm run dev              # opens on http://localhost:3000
```

The frontend expects the API at `http://localhost:5000`. To change that, create `yoga-frontend/.env.local` with `NEXT_PUBLIC_API_URL=<your API address>`.

### 3. Try it

1. Log in as the admin and open **Societies** to add a few societies for different wards.
2. In a private window, sign up as a member and choose a ward and society.
3. As the admin, approve the new member under **Members**.
4. Post an event under **Events**, and the member will see it in their feed if it targets them.
5. Open **Messages** in both windows to chat, and **Music** to upload and play a track.

## API overview

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/signup`, `/login`, `/logout`, `GET /api/auth/me` |
| Societies | `GET /api/societies?ward=`, admin: `POST`, `DELETE /api/societies/:id` |
| Admin | `GET /api/admin/users`, `/users/:id`, `/stats`, `PATCH /api/admin/users/:id/status` |
| Events | `GET /api/events`, `/events/:id`, admin: `POST`, `PATCH`, `DELETE` |
| Messages | `GET /api/messages`, admin: `DELETE /api/messages/:id` (sending uses Socket.io) |
| Tracks | `GET /api/tracks`, admin: `POST`, `DELETE /api/tracks/:id` |

## How access works

- A new account starts as `pending`. Pending members can log in but the server refuses events, chat and music until an admin approves them.
- Role and approval status are read from the database on every request, so an admin's decision takes effect immediately.
- Members only ever receive events and chat for their own ward and society. The server decides this, not the browser.

## Possible next steps

- Edit events after posting
- Image support in events and chat
- Password reset by email
- Notifications for new events



