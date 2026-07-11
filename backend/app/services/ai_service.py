import os
from groq import Groq

_client = None


def get_client():
    global _client
    if _client is None:
        _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


MODEL = "llama-3.3-70b-versatile"


def chat(messages, temperature=0.7, max_tokens=4096):
    response = get_client().chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return response.choices[0].message.content


def summarize_content(text):
    prompt = f"""Analyze the following study material and generate a comprehensive summary in Markdown format.

Structure your response with these exact sections:
## Topic Overview
## Key Concepts
## Definitions
## Important Points
## Revision Notes

Study Material:
{text[:8000]}"""
    return chat([{"role": "user", "content": prompt}], temperature=0.5)


def generate_flashcards(text, count=10):
    import json
    prompt = f"""Generate {count} flashcards from the following study material.
Return ONLY a valid JSON array with no extra text. Each object must have:
- "question": string
- "answer": string  
- "difficulty": "easy" | "medium" | "hard"
- "topic": string

Study Material:
{text[:6000]}"""
    result = chat([{"role": "user", "content": prompt}], temperature=0.6)
    start = result.find("[")
    end = result.rfind("]") + 1
    return json.loads(result[start:end])


def generate_quiz(text, question_type="mcq", count=10):
    import json
    if question_type == "mcq":
        format_desc = """Each object must have:
- "question": string
- "options": array of 4 strings
- "correct_answer": string (must match one option exactly)
- "explanation": string
- "topic": string"""
    elif question_type == "true_false":
        format_desc = """Each object must have:
- "question": string
- "correct_answer": "True" or "False"
- "explanation": string
- "topic": string"""
    else:
        format_desc = """Each object must have:
- "question": string
- "correct_answer": string
- "explanation": string
- "topic": string"""

    prompt = f"""Generate {count} {question_type} questions from the following study material.
Return ONLY a valid JSON array with no extra text.
{format_desc}

Study Material:
{text[:6000]}"""
    result = chat([{"role": "user", "content": prompt}], temperature=0.6)
    start = result.find("[")
    end = result.rfind("]") + 1
    return json.loads(result[start:end])


def generate_study_plan(topics, weak_topics, days=7):
    import json
    prompt = f"""Create a {days}-day study plan based on:
Topics: {', '.join(topics)}
Weak Areas: {', '.join(weak_topics) if weak_topics else 'None identified'}

Return ONLY a valid JSON array with {days} objects. Each object must have:
- "day": number (1-{days})
- "date_label": string (e.g., "Day 1")
- "focus_topics": array of strings
- "tasks": array of strings (3-4 specific tasks)
- "time_slots": array of objects with "time" and "activity" keys
- "study_tips": string"""
    result = chat([{"role": "user", "content": prompt}], temperature=0.7)
    start = result.find("[")
    end = result.rfind("]") + 1
    return json.loads(result[start:end])


def explain_answer(question, correct_answer, user_answer, context=""):
    prompt = f"""A student answered a quiz question incorrectly.

Question: {question}
Correct Answer: {correct_answer}
Student's Answer: {user_answer}
Context: {context[:1000] if context else 'Not provided'}

Provide a clear, concise explanation (2-3 sentences) of why the correct answer is right."""
    return chat([{"role": "user", "content": prompt}], temperature=0.5, max_tokens=300)
