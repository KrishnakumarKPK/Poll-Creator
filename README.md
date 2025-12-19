# 📊 Poll Creator Application

A simple, intern-level web application for creating and voting on polls. Built with React + Tailwind CSS on the frontend and Node.js + Express on the backend, using in-memory storage (no database required).

## 🧩 Tech Stack

- **Frontend:** React (JSX), Tailwind CSS, Axios, React Router, Vite
- **Backend:** Node.js, Express, CORS
- **Storage:** In-memory objects (no database)

## 📄 Features

### 1. Create Poll Page (/)
- Create polls with custom questions
- Add/remove poll options (minimum 2)
- Option to allow multiple selections
- Optional expiry date
- Redirects to voting page after creation

### 2. Poll Voting Page (/poll/:id)
- Vote using radio buttons (single) or checkboxes (multiple)
- Prevents duplicate voting using session IDs
- Disabled for expired/closed polls
- Automatic redirect to results after voting

### 3. Poll Results Page (/poll/:id/results)
- Live results with vote counts and percentages
- Visual progress bars for each option
- Copy shareable link button
- Refresh results button
- Shows poll status (Active/Closed/Expired)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory:**
   ```powershell
   cd "c:\Users\kondo\OneDrive\Desktop\Poll project"
   ```

2. **Install Backend Dependencies:**
   ```powershell
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```powershell
   cd ..\frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server** (Terminal 1):
   ```powershell
   cd "c:\Users\kondo\OneDrive\Desktop\Poll project\backend"
   npm start
   ```
   Backend will run on: http://localhost:5000

2. **Start the Frontend Development Server** (Terminal 2):
   ```powershell
   cd "c:\Users\kondo\OneDrive\Desktop\Poll project\frontend"
   npm run dev
   ```
   Frontend will run on: http://localhost:3000

3. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
Poll project/
├── backend/
│   ├── routes/
│   │   └── polls.js          # API routes for polls
│   ├── index.js               # Express server setup
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── CreatePoll.jsx # Poll creation page
    │   │   ├── VotePoll.jsx   # Voting page
    │   │   └── Results.jsx    # Results page
    │   ├── App.jsx            # Main app with routing
    │   ├── main.jsx           # Entry point
    │   └── index.css          # Tailwind CSS
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/polls` | Create a new poll |
| GET | `/api/polls/:id` | Get poll details |
| POST | `/api/polls/:id/vote` | Submit a vote |
| POST | `/api/polls/:id/close` | Close a poll |
| GET | `/api/polls/:id/check-vote/:sessionId` | Check if user voted |

## 💡 How It Works

1. **In-Memory Storage:** Polls and votes are stored in JavaScript objects in the backend server's memory. Data is lost when the server restarts.

2. **Vote Tracking:** Uses browser sessionStorage to generate unique session IDs, preventing duplicate votes from the same browser session.

3. **Real-Time Updates:** Results page can be manually refreshed to see updated vote counts.

## 🎨 UI Features

- Clean, centered layout
- Responsive design for mobile and desktop
- Modern cards and buttons
- Progress bars for visual results
- Status badges (Active, Closed, Expired)
- Toast notifications for actions

## ⚠️ Limitations

- **No Database:** All data is stored in memory and will be lost when the server restarts
- **Session-Based Voting:** Duplicate vote prevention works per browser session only
- **Single Server:** Not suitable for production or distributed environments

## 🛠️ Development

### Backend Development Mode (with auto-restart):
```powershell
cd backend
npm run dev
```

### Frontend Development Mode (with hot reload):
```powershell
cd frontend
npm run dev
```

### Build Frontend for Production:
```powershell
cd frontend
npm run build
```

## 📝 Notes

- This is an intern-level project designed for learning purposes
- Perfect for understanding client-server architecture and REST APIs
- Demonstrates React state management and routing
- Shows how to style with Tailwind CSS

## 🐛 Troubleshooting

**Backend won't start:**
- Make sure port 5000 is not already in use
- Check that all dependencies are installed (`npm install`)

**Frontend can't connect to backend:**
- Ensure backend is running on port 5000
- Check CORS settings in backend/index.js

**Votes not being saved:**
- This is expected behavior - data is stored in memory only
- Restarting the backend server will clear all data

---

**Happy Polling! 🎉**
