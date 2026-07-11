# Running Guide – Local Development

## Prerequisites

- Python 3.10+
- Node.js 18+
- npm 9+
- Groq API Key (free at console.groq.com)

---

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Create virtual environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
GROQ_API_KEY=gsk_your_actual_groq_key
USE_LOCAL_STORAGE=true          # Set to true to skip Firebase
FLASK_SECRET_KEY=any-random-string-here
ALLOWED_ORIGINS=http://localhost:3000
```

### 5. Start the backend server
```bash
python wsgi.py
```

Backend runs at: **http://localhost:5000**

Verify: Open http://localhost:5000/api/health — should return `{"status": "ok"}`

---

## Frontend Setup

### 1. Navigate to frontend directory
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_USE_LOCAL_AUTH=true
```

### 4. Start the development server
```bash
npm start
```

Frontend runs at: **http://localhost:3000**

---

## Using the Application

1. Open http://localhost:3000
2. Click **Sign up free** to create an account
3. Upload a study material (PDF, DOCX, TXT, or paste text)
4. Use the sidebar to navigate to:
   - **Materials** → View uploaded content, generate summaries
   - **Flashcards** → Generate and study flashcards
   - **Quiz** → Generate and take quizzes
   - **Study Planner** → Generate a 7-day study plan
   - **Analytics** → View your performance

---

## Local Storage Mode

When `USE_LOCAL_STORAGE=true` and `REACT_APP_USE_LOCAL_AUTH=true`:
- User data is stored in `backend/local_data/*.json`
- No Firebase or external database required
- All features work identically

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `CORS error` | Ensure `ALLOWED_ORIGINS=http://localhost:3000` in backend `.env` |
| `401 Unauthorized` | Check that `REACT_APP_USE_LOCAL_AUTH=true` matches backend `USE_LOCAL_STORAGE=true` |
| `AI service error` | Verify `GROQ_API_KEY` is set correctly in backend `.env` |
| `File upload fails` | Check file is under 16MB and is PDF/DOCX/TXT format |
| `Module not found` | Run `pip install -r requirements.txt` again in activated venv |
