# Firebase Setup Guide

Firebase is **optional**. The app automatically uses local JSON storage if Firebase credentials are not provided.

---

## Step 1: Create a Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project**
3. Enter project name: `studyai`
4. Disable Google Analytics (optional)
5. Click **Create project**

---

## Step 2: Enable Authentication

1. In Firebase Console → **Authentication** → **Get started**
2. Click **Sign-in method** tab
3. Enable **Email/Password**
4. Click **Save**

---

## Step 3: Create Firestore Database

1. In Firebase Console → **Firestore Database** → **Create database**
2. Choose **Start in production mode**
3. Select a region (e.g., `us-central`)
4. Click **Enable**

### Firestore Security Rules
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## Step 4: Enable Firebase Storage

1. In Firebase Console → **Storage** → **Get started**
2. Choose **Start in production mode**
3. Select same region as Firestore
4. Click **Done**

### Storage Security Rules
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## Step 5: Generate Service Account Key (Backend)

1. In Firebase Console → **Project Settings** (gear icon)
2. Click **Service accounts** tab
3. Click **Generate new private key**
4. Download the JSON file

Extract values for your backend `.env`:
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=key_id_from_json
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=client_id_from_json
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
USE_LOCAL_STORAGE=false
```

> **Important:** The `FIREBASE_PRIVATE_KEY` must include the full key with `\n` for newlines.

---

## Step 6: Get Web App Config (Frontend)

1. In Firebase Console → **Project Settings** → **General**
2. Scroll to **Your apps** → Click **</>** (Web)
3. Register app name: `studyai-web`
4. Copy the config values to frontend `.env`:

```env
REACT_APP_USE_LOCAL_AUTH=false
REACT_APP_FIREBASE_API_KEY=AIzaSy...
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## Step 7: Install Firebase SDK (Frontend)

```bash
cd frontend
npm install firebase
```

---

## Firestore Collections

The app uses these collections:
| Collection | Description |
|------------|-------------|
| `users` | User profiles |
| `materials` | Uploaded study materials |
| `flashcards` | Flashcard sets |
| `quizzes` | Generated quizzes |
| `quiz_results` | Quiz submission results |
| `study_plans` | Generated study plans |
| `user_stats` | Aggregated user statistics |
