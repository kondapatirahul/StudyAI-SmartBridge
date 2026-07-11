# API Documentation

Base URL: `http://localhost:5000` (development) | `https://your-backend.onrender.com` (production)

All protected endpoints require: `Authorization: Bearer <token>`

---

## Authentication

### POST /api/auth/register
Register a new user.

**Body:**
```json
{ "email": "user@example.com", "password": "secret123", "display_name": "John Doe" }
```

**Response 201:**
```json
{ "success": true, "data": { "uid": "uuid", "email": "...", "display_name": "...", "token": "..." } }
```

---

### POST /api/auth/login
Login (local storage mode only).

**Body:**
```json
{ "email": "user@example.com", "password": "secret123" }
```

**Response 200:**
```json
{ "success": true, "data": { "uid": "...", "email": "...", "display_name": "...", "token": "..." } }
```

---

### GET /api/auth/profile *(protected)*
Get current user profile.

---

### PUT /api/auth/profile *(protected)*
Update user profile.

**Body:**
```json
{ "display_name": "New Name", "bio": "About me" }
```

---

## Materials

### POST /api/materials/upload *(protected)*
Upload study material. Use `multipart/form-data`.

**Form fields:**
- `file` – PDF, DOCX, or TXT file (max 16MB)
- OR `text_content` – Raw text string
- `title` – Material title (optional)

**Response 201:**
```json
{ "success": true, "data": { "material_id": "uuid", "title": "...", "word_count": 1234 } }
```

---

### GET /api/materials/ *(protected)*
List all materials for the authenticated user.

---

### GET /api/materials/:id *(protected)*
Get a single material with full text content.

---

### GET /api/materials/:id/summary *(protected)*
Generate or retrieve AI summary (cached after first generation).

**Response:**
```json
{ "success": true, "data": { "summary": "## Topic Overview\n...", "cached": false } }
```

---

### POST /api/materials/:id/flashcards *(protected)*
Generate AI flashcards from a material.

**Body:**
```json
{ "count": 10 }
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "cards": [
      { "question": "...", "answer": "...", "difficulty": "medium", "topic": "..." }
    ]
  }
}
```

---

## Quiz

### POST /api/quiz/generate *(protected)*
Generate a quiz from a material.

**Body:**
```json
{ "material_id": "uuid", "question_type": "mcq", "count": 10 }
```

`question_type`: `mcq` | `true_false` | `short_answer`

---

### GET /api/quiz/:id *(protected)*
Get a quiz by ID.

---

### POST /api/quiz/:id/submit *(protected)*
Submit quiz answers.

**Body:**
```json
{ "answers": { "0": "Option A", "1": "True", "2": "photosynthesis" } }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 80.0,
    "correct": 8,
    "total": 10,
    "weak_topics": ["Mitosis"],
    "results": [{ "question": "...", "user_answer": "...", "correct_answer": "...", "is_correct": true, "explanation": "..." }]
  }
}
```

---

### GET /api/quiz/results *(protected)*
Get all quiz results for the user (without detailed per-question results).

---

### GET /api/quiz/results/:id *(protected)*
Get a specific quiz result with full details.

---

### GET /api/quiz/flashcards *(protected)*
Get all flashcard sets for the user.

---

## Study Planner

### POST /api/planner/generate *(protected)*
Generate a personalized study plan.

**Body:**
```json
{ "material_ids": ["uuid1", "uuid2"], "days": 7 }
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "plan": [
      {
        "day": 1,
        "date_label": "Day 1",
        "focus_topics": ["Topic A"],
        "tasks": ["Read chapter 1", "Make notes"],
        "time_slots": [{ "time": "9:00 AM", "activity": "Reading" }],
        "study_tips": "Use active recall..."
      }
    ]
  }
}
```

---

### GET /api/planner/latest *(protected)*
Get the most recently generated study plan.

---

## Analytics

### GET /api/analytics/dashboard *(protected)*
Get comprehensive dashboard analytics.

**Response:**
```json
{
  "success": true,
  "data": {
    "total_materials": 5,
    "total_quizzes": 12,
    "avg_score": 74.5,
    "weak_topics": ["Genetics", "Thermodynamics"],
    "recent_quizzes": [...],
    "topic_accuracy": [{ "topic": "...", "accuracy": 65.0, "total": 20 }],
    "score_trend": [{ "date": "2024-01-15", "score": 80.0 }]
  }
}
```

---

## Health Check

### GET /api/health
```json
{ "status": "ok", "service": "StudyAI API" }
```

---

## Error Responses

All errors follow this format:
```json
{ "success": false, "error": "Error message here" }
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthorized – missing or invalid token |
| 404 | Resource not found |
| 413 | File too large (>16MB) |
| 500 | Internal server error |
