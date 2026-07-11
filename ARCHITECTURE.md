# System Architecture

## Overview

StudyAI follows a standard three-tier architecture with an AI service layer.

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                      │
│              React.js + Tailwind CSS                     │
│         React Router · Axios · Context API               │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTPS REST API
┌─────────────────────▼───────────────────────────────────┐
│                  BACKEND (Flask)                         │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │  /auth   │ │/materials│ │  /quiz   │ │/planner  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Services Layer                       │   │
│  │   ai_service.py    │    file_service.py           │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Utils Layer                          │   │
│  │   auth_middleware.py  │  helpers.py               │   │
│  └──────────────────────────────────────────────────┘   │
└──────────┬──────────────────────────┬───────────────────┘
           │                          │
┌──────────▼──────────┐  ┌───────────▼──────────────────┐
│    Groq API          │  │    Firebase / Local Storage   │
│  Llama 3.3 70B       │  │  Firestore · Storage · Auth  │
│  (AI Generation)     │  │  (Fallback: JSON files)      │
└─────────────────────┘  └──────────────────────────────┘
```

---

## Component Architecture

### Backend (Flask)

```
backend/
├── wsgi.py                    # Entry point
└── app/
    ├── __init__.py            # App factory (create_app)
    ├── firebase_config.py     # DB abstraction layer
    ├── routes/
    │   ├── auth.py            # Registration, login, profile
    │   ├── materials.py       # Upload, extract, summarize
    │   ├── quiz.py            # Generate, submit, results
    │   ├── planner.py         # Study plan generation
    │   └── analytics.py      # Dashboard statistics
    ├── services/
    │   ├── ai_service.py      # All Groq API calls
    │   └── file_service.py    # Text extraction, file storage
    └── utils/
        ├── auth_middleware.py # JWT/token verification decorator
        └── helpers.py         # Response formatters, validators
```

### Frontend (React)

```
frontend/src/
├── App.js                     # Router configuration
├── index.js                   # React entry point
├── context/
│   └── AuthContext.js         # Global auth state
├── hooks/
│   └── useAsync.js            # Async operation hook
├── services/
│   └── api.js                 # Axios client + all API calls
├── components/
│   ├── layout/
│   │   ├── Layout.js          # Sidebar + main layout
│   │   └── ProtectedRoute.js  # Auth guard wrapper
│   └── ui/
│       ├── Common.js          # Alert, Modal, Badge, StatCard...
│       └── Spinner.js         # Loading components
└── pages/
    ├── auth/
    │   ├── Login.js
    │   ├── Register.js
    │   └── ForgotPassword.js
    ├── Dashboard.js
    ├── Materials.js
    ├── Flashcards.js
    ├── Quiz.js
    ├── Planner.js
    ├── Analytics.js
    └── Profile.js
```

---

## Data Flow

### Upload & Summarize Flow
```
User uploads file
    → Frontend sends multipart/form-data to /api/materials/upload
    → Backend extracts text (PyPDF2 / python-docx / plain text)
    → Text stored in Firestore/local JSON
    → User requests summary → /api/materials/:id/summary
    → Backend sends text to Groq API (Llama 3.3 70B)
    → Markdown summary returned and cached
    → Frontend renders with react-markdown
```

### Quiz Flow
```
User selects material + config
    → POST /api/quiz/generate
    → Backend sends text + prompt to Groq
    → JSON array of questions returned
    → Quiz stored in DB, returned to frontend
    → User answers questions
    → POST /api/quiz/:id/submit with answers dict
    → Backend scores answers, identifies weak topics
    → Updates user_stats collection
    → Returns detailed results with explanations
```

### Authentication Flow (Local Mode)
```
Register: POST /api/auth/register
    → Password hashed with SHA-256
    → User stored in local JSON
    → Base64 token generated and returned

Login: POST /api/auth/login
    → Password verified
    → Token returned

Protected requests:
    → Frontend adds "Authorization: Bearer <token>" header
    → auth_middleware.py decodes token → extracts uid
    → request.uid set for route handler
```

---

## Storage Abstraction

The `firebase_config.py` module provides a unified interface:

```python
save_document(collection, doc_id, data)   # Create/update
get_document(collection, doc_id)           # Read single
query_documents(collection, field, op, value)  # Query
delete_document(collection, doc_id)        # Delete
```

When `USE_LOCAL_STORAGE=true`, these functions read/write JSON files in `./local_data/`. When Firebase is configured, they use Firestore. The rest of the application is completely unaware of which backend is used.

---

## Security

- All API routes (except auth) protected by `@require_auth` decorator
- Tokens verified against Firebase Auth or decoded from local base64 format
- User data isolation: all queries filter by `user_id == request.uid`
- File size limited to 16MB
- CORS restricted to configured origins only
- Passwords hashed with SHA-256 in local mode
