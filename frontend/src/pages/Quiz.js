import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { materialsAPI, quizAPI } from "../services/api";
import { Alert, Badge } from "../components/ui/Common";
import { PageLoader, Spinner } from "../components/ui/Spinner";
import { AcademicCapIcon, CheckCircleIcon, XCircleIcon, TrophyIcon } from "@heroicons/react/24/outline";

const QUESTION_TYPES = [
  { value: "mcq", label: "Multiple Choice" },
  { value: "true_false", label: "True / False" },
  { value: "short_answer", label: "Short Answer" },
];

export default function Quiz() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [config, setConfig] = useState({ material_id: searchParams.get("material") || "", question_type: "mcq", count: 10 });
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("config"); // config | quiz | result

  useEffect(() => {
    materialsAPI.getAll().then((r) => setMaterials(r.data.data || []));
  }, []);

  const generateQuiz = async () => {
    if (!config.material_id) return setError("Please select a study material");
    setLoading(true); setError("");
    try {
      const res = await quizAPI.generate(config);
      setQuiz(res.data.data);
      setAnswers({});
      setPhase("quiz");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async () => {
    const unanswered = quiz.questions.filter((_, i) => !answers[String(i)]);
    if (unanswered.length > 0 && !window.confirm(`${unanswered.length} question(s) unanswered. Submit anyway?`)) return;
    setSubmitting(true);
    try {
      const res = await quizAPI.submit(quiz.id, answers);
      setResult(res.data.data);
      setPhase("result");
    } catch (err) {
      setError(err.response?.data?.error || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === "config") return (
    <div className="space-y-6 animate-slide-up max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quiz Generator</h1>
        <p className="text-gray-500 text-sm mt-1">Generate AI-powered quizzes from your study materials</p>
      </div>
      {error && <Alert type="error" message={error} onClose={() => setError("")} />}
      <div className="card space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Study Material</label>
          <select className="input-field" value={config.material_id}
            onChange={(e) => setConfig({ ...config, material_id: e.target.value })}>
            <option value="">Select a material...</option>
            {materials.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Question Type</label>
          <div className="grid grid-cols-3 gap-3">
            {QUESTION_TYPES.map((t) => (
              <button key={t.value} onClick={() => setConfig({ ...config, question_type: t.value })}
                className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${config.question_type === t.value ? "border-primary-500 bg-primary-50 text-primary-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Number of Questions: <span className="text-primary-600 font-bold">{config.count}</span></label>
          <input type="range" min="5" max="20" step="5" value={config.count}
            onChange={(e) => setConfig({ ...config, count: Number(e.target.value) })}
            className="w-full accent-primary-600" />
          <div className="flex justify-between text-xs text-gray-400 mt-1"><span>5</span><span>10</span><span>15</span><span>20</span></div>
        </div>
        <button onClick={generateQuiz} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Spinner size="sm" /> Generating Quiz...</> : <><AcademicCapIcon className="h-5 w-5" /> Generate Quiz</>}
        </button>
      </div>
    </div>
  );

  if (phase === "quiz" && quiz) return (
    <div className="space-y-6 animate-slide-up max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{quiz.material_title}</h1>
          <p className="text-gray-500 text-sm">{quiz.questions.length} questions · {quiz.question_type.replace("_", " ")}</p>
        </div>
        <Badge color="blue">{Object.keys(answers).length}/{quiz.questions.length} answered</Badge>
      </div>
      {error && <Alert type="error" message={error} onClose={() => setError("")} />}
      <div className="space-y-4">
        {quiz.questions.map((q, i) => (
          <div key={i} className={`card transition-all ${answers[String(i)] ? "border-primary-200" : ""}`}>
            <p className="font-semibold text-gray-900 mb-4">
              <span className="text-primary-600 mr-2">Q{i + 1}.</span>{q.question}
            </p>
            {q.options ? (
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <label key={opt} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-all ${answers[String(i)] === opt ? "border-primary-500 bg-primary-50" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}>
                    <input type="radio" name={`q${i}`} value={opt} checked={answers[String(i)] === opt}
                      onChange={() => setAnswers({ ...answers, [String(i)]: opt })} className="accent-primary-600" />
                    <span className="text-sm text-gray-700">{opt}</span>
                  </label>
                ))}
              </div>
            ) : quiz.question_type === "true_false" ? (
              <div className="flex gap-3">
                {["True", "False"].map((v) => (
                  <button key={v} onClick={() => setAnswers({ ...answers, [String(i)]: v })}
                    className={`flex-1 py-3 rounded-xl border-2 font-medium text-sm transition-all ${answers[String(i)] === v ? "border-primary-500 bg-primary-50 text-primary-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <input type="text" className="input-field" placeholder="Type your answer..."
                value={answers[String(i)] || ""}
                onChange={(e) => setAnswers({ ...answers, [String(i)]: e.target.value })} />
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <button onClick={() => setPhase("config")} className="btn-secondary">← Back</button>
        <button onClick={submitQuiz} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
          {submitting ? <><Spinner size="sm" /> Submitting...</> : "Submit Quiz"}
        </button>
      </div>
    </div>
  );

  if (phase === "result" && result) return (
    <div className="space-y-6 animate-slide-up max-w-3xl">
      {/* Score Card */}
      <div className={`card text-center py-8 ${result.score >= 70 ? "bg-gradient-to-br from-green-50 to-emerald-50 border-green-200" : result.score >= 50 ? "bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200" : "bg-gradient-to-br from-red-50 to-rose-50 border-red-200"}`}>
        <TrophyIcon className={`h-12 w-12 mx-auto mb-3 ${result.score >= 70 ? "text-green-500" : result.score >= 50 ? "text-yellow-500" : "text-red-500"}`} />
        <p className="text-5xl font-bold text-gray-900 mb-2">{result.score}%</p>
        <p className="text-gray-600">{result.correct} of {result.total} correct</p>
        {result.weak_topics?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            <span className="text-sm text-gray-500">Weak areas:</span>
            {result.weak_topics.map((t) => <Badge key={t} color="red">{t}</Badge>)}
          </div>
        )}
      </div>

      {/* Detailed Results */}
      <div className="space-y-3">
        {result.results.map((r, i) => (
          <div key={i} className={`card border-l-4 ${r.is_correct ? "border-l-green-500" : "border-l-red-500"}`}>
            <div className="flex items-start gap-3">
              {r.is_correct ? <CheckCircleIcon className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" /> : <XCircleIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />}
              <div className="flex-1">
                <p className="font-medium text-gray-900 text-sm mb-2">Q{i + 1}. {r.question}</p>
                <div className="space-y-1 text-sm">
                  <p><span className="text-gray-500">Your answer:</span> <span className={r.is_correct ? "text-green-700 font-medium" : "text-red-700 font-medium"}>{r.user_answer || "Not answered"}</span></p>
                  {!r.is_correct && <p><span className="text-gray-500">Correct:</span> <span className="text-green-700 font-medium">{r.correct_answer}</span></p>}
                  {r.explanation && <p className="text-gray-600 bg-gray-50 p-2 rounded-lg mt-2">{r.explanation}</p>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={() => { setPhase("config"); setQuiz(null); setResult(null); }} className="btn-secondary flex-1">New Quiz</button>
        <button onClick={() => navigate("/analytics")} className="btn-primary flex-1">View Analytics</button>
      </div>
    </div>
  );

  return <PageLoader />;
}
