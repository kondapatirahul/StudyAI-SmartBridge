# StudyAI – Smart AI Education Companion & Quiz Generator

> **SmartBridge Internship Capstone Project**
**Demo Link** : https://www.youtube.com/watch?v=hm4dpFqxsls&feature=youtu.be
> 
A production-ready full-stack web application that leverages AI to help students learn smarter through automated summaries, flashcards, quizzes, and personalized study plans.

## 🚀 Features

| Module | Description |
|--------|-------------|
| **Authentication** | Login, Signup, Forgot Password, Protected Routes |
| **Upload Materials** | PDF, DOCX, TXT, or paste raw text with auto text extraction |
| **AI Summary** | Topic overview, key concepts, definitions, revision notes |
| **Flashcards** | AI-generated with flip, shuffle, and mark-known functionality |
| **Quiz Generator** | MCQ, True/False, Short Answer with scoring and AI explanations |
| **Study Planner** | 7-day AI-generated personalized study plans |
| **Analytics** | Quiz history, performance trends, weak topic identification |

## 🛠 Tech Stack

**Frontend:** React.js · Tailwind CSS · React Router · Axios  
**Backend:** Python Flask · Flask Blueprints · REST API  
**AI:** Groq API · Llama 3.3 70B Versatile  
**Database:** Firebase Firestore + Storage (auto-fallback to local JSON)

## 📁 Project Structure

```
StudyAI/
├── backend/
│   ├── app/
│   │   ├── routes/          # auth, materials, quiz, planner, analytics
│   │   ├── services/        # ai_service, file_service
│   │   ├── utils/           # auth_middleware, helpers
│   │   ├── firebase_config.py
│   │   └── __init__.py
│   ├── wsgi.py
│   ├── Procfile
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/      # Layout, UI components
    │   ├── context/         # AuthContext
    │   ├── hooks/           # useAsync
    │   ├── pages/           # All page components
    │   └── services/        # API client
    └── package.json
```

## ⚡ Quick Start

See [RUNNING_GUIDE.md](./RUNNING_GUIDE.md) for detailed setup instructions.

```bash
# Backend
cd backend && pip install -r requirements.txt
cp .env.example .env  # Fill in your keys
python wsgi.py

# Frontend
cd frontend && npm install
cp .env.example .env  # Fill in your keys
npm start
```

## 🔑 Required API Keys

- **Groq API Key** – Get free at [console.groq.com](https://console.groq.com)
- **Firebase Project** – Optional (auto-falls back to local storage)

## 📚 Documentation

- [RUNNING_GUIDE.md](./RUNNING_GUIDE.md) – Local development setup
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) – Vercel + Render deployment
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) – REST API reference
- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) – Firebase configuration
- [GROQ_SETUP.md](./GROQ_SETUP.md) – Groq API setup
- [ARCHITECTURE.md](./ARCHITECTURE.md) – System architecture

## 🎓 SmartBridge Internship

This project was built as a capstone project for the SmartBridge Internship Program, demonstrating full-stack development with AI integration.
