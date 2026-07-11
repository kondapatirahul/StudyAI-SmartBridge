# Groq API Setup Guide

StudyAI uses the **Groq API** with the **Llama 3.3 70B Versatile** model for all AI features.

---

## Step 1: Create a Groq Account

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up with Google or email
3. Verify your email

---

## Step 2: Generate an API Key

1. In Groq Console → **API Keys**
2. Click **Create API Key**
3. Name it: `studyai`
4. Copy the key (starts with `gsk_`)

> **Important:** Save the key immediately — it won't be shown again.

---

## Step 3: Configure the Backend

Add to `backend/.env`:
```env
GROQ_API_KEY=gsk_your_actual_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

---

## Model Information

| Property | Value |
|----------|-------|
| Model | `llama-3.3-70b-versatile` |
| Context Window | 128,000 tokens |
| Max Output | 32,768 tokens |
| Speed | ~750 tokens/second |
| Cost | Free tier available |

---

## Free Tier Limits

Groq offers a generous free tier:
- **Requests per minute:** 30
- **Requests per day:** 14,400
- **Tokens per minute:** 6,000

For production use, consider upgrading to a paid plan.

---

## AI Features Using Groq

| Feature | Prompt Type | Avg Tokens |
|---------|-------------|------------|
| AI Summary | Single prompt | ~2,000 |
| Flashcard Generation | Single prompt | ~1,500 |
| Quiz Generation | Single prompt | ~2,000 |
| Study Plan | Single prompt | ~2,500 |

---

## Troubleshooting

**Error: `AuthenticationError`**
- Verify `GROQ_API_KEY` is set correctly in `.env`
- Ensure no extra spaces or quotes around the key

**Error: `RateLimitError`**
- You've hit the free tier limit
- Wait 1 minute or upgrade your plan

**Error: `Invalid JSON from AI`**
- Rare occurrence — retry the request
- The app handles this gracefully with error messages
