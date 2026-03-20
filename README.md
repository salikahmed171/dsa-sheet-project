# DSA Sheet

A full-stack DSA practice app where students can solve topic-wise problems and track progress, while admins manage the content.

URL to run the app: http://dsa-sheet-frontend-saif.s3-website.eu-north-1.amazonaws.com/

## What this app does

- User registration and login with JWT auth
- Topic-wise DSA problem list
- Difficulty labels: Easy, Medium, Tough
- Links per problem: Practice, YouTube, Article
- Checkbox-based progress tracking saved per user
- Admin panel to add/delete topics and problems
- Role-based access (student/admin)

## Tech used

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose

## Local setup

### 1) Install dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 2) Configure backend env (`server/.env`)

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/dsa_sheet
JWT_SECRET=replace-with-strong-secret
```

### 3) Optional: seed sample DSA data

```bash
cd server
npm run seed
```

### 4) Run app

```bash
# backend
cd server
npm run dev

# frontend
cd client
npm run dev
```

## Admin promotion

New users are created with `student` role.

To promote a user:

```bash
cd server
npm run promote-admin -- user@example.com
```

## Important API routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/topics`
- `GET /api/progress`
- `POST /api/progress/:problemId`
- `POST /api/admin/topics`
- `DELETE /api/admin/topics/:topicId`
- `POST /api/admin/topics/:topicId/problems`
- `DELETE /api/admin/problems/:problemId`


## License

MIT
