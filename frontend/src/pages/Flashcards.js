import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { materialsAPI, quizAPI } from "../services/api";
import { Alert, Badge, EmptyState, Modal } from "../components/ui/Common";
import { PageLoader, Spinner } from "../components/ui/Spinner";
import { BookOpenIcon, ArrowPathIcon, CheckIcon, SparklesIcon } from "@heroicons/react/24/outline";

export default function Flashcards() {
  const [searchParams] = useSearchParams();
  const [sets, setSets] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [activeSet, setActiveSet] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(new Set());
  const [cards, setCards] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [genModal, setGenModal] = useState(false);
  const [genConfig, setGenConfig] = useState({ material_id: searchParams.get("material") || "", count: 10 });

  useEffect(() => {
    Promise.all([quizAPI.getFlashcards(), materialsAPI.getAll()])
      .then(([setsRes, matsRes]) => {
        setSets(setsRes.data.data || []);
        setMaterials(matsRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const openSet = (set) => {
    setActiveSet(set);
    setCards([...set.cards]);
    setCardIndex(0);
    setFlipped(false);
    setKnown(new Set());
  };

  const shuffle = () => {
    setCards((c) => [...c].sort(() => Math.random() - 0.5));
    setCardIndex(0);
    setFlipped(false);
  };

  const markKnown = () => {
    setKnown((k) => new Set([...k, cardIndex]));
    next();
  };

  const next = () => { setCardIndex((i) => Math.min(i + 1, cards.length - 1)); setFlipped(false); };
  const prev = () => { setCardIndex((i) => Math.max(i - 1, 0)); setFlipped(false); };

  const generateSet = async () => {
    if (!genConfig.material_id) return setError("Select a material");
    setGenerating(true); setError("");
    try {
      const res = await materialsAPI.generateFlashcards(genConfig.material_id, genConfig.count);
      setSets((s) => [res.data.data, ...s]);
      setGenModal(false);
      openSet(res.data.data);
    } catch (err) {
      setError(err.response?.data?.error || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <PageLoader />;

  const diffColors = { easy: "green", medium: "yellow", hard: "red" };

  if (activeSet && cards.length > 0) {
    const card = cards[cardIndex];
    const progress = Math.round(((cardIndex + 1) / cards.length) * 100);
    return (
      <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <button onClick={() => setActiveSet(null)} className="btn-secondary text-sm">← Back</button>
          <div className="text-center">
            <p className="font-semibold text-gray-900">{activeSet.material_title}</p>
            <p className="text-xs text-gray-500">{cardIndex + 1} / {cards.length} · {known.size} known</p>
          </div>
          <button onClick={shuffle} className="btn-secondary text-sm flex items-center gap-1.5">
            <ArrowPathIcon className="h-4 w-4" /> Shuffle
          </button>
        </div>

        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="h-2 bg-primary-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        <div className="cursor-pointer" onClick={() => setFlipped(!flipped)} style={{ perspective: "1000px" }}>
          <div className={`relative transition-transform duration-500 ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
            style={{ transformStyle: "preserve-3d", minHeight: "280px" }}>
            <div className="absolute inset-0 card flex flex-col items-center justify-center text-center p-8"
              style={{ backfaceVisibility: "hidden" }}>
              <div className="flex items-center gap-2 mb-4">
                <Badge color={diffColors[card.difficulty] || "gray"}>{card.difficulty}</Badge>
                <Badge color="blue">{card.topic}</Badge>
              </div>
              <p className="text-xl font-semibold text-gray-900">{card.question}</p>
              <p className="text-gray-400 text-sm mt-6">Click to reveal answer</p>
            </div>
            <div className="absolute inset-0 card flex flex-col items-center justify-center text-center p-8 bg-primary-50 border-primary-200"
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <p className="text-lg font-medium text-gray-800">{card.answer}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={prev} disabled={cardIndex === 0} className="btn-secondary flex-1">← Prev</button>
          <button onClick={markKnown} className="flex items-center justify-center gap-2 flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-5 rounded-xl transition-colors">
            <CheckIcon className="h-4 w-4" /> Got it
          </button>
          <button onClick={next} disabled={cardIndex === cards.length - 1} className="btn-secondary flex-1">Next →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Flashcards</h1>
          <p className="text-gray-500 text-sm mt-1">AI-generated flashcards from your study materials</p>
        </div>
        <button onClick={() => setGenModal(true)} className="btn-primary flex items-center gap-2">
          <SparklesIcon className="h-4 w-4" /> Generate
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} />}

      {sets.length === 0 ? (
        <EmptyState icon={<BookOpenIcon className="h-16 w-16" />}
          title="No flashcard sets yet"
          description="Generate flashcards from your study materials"
          action={<button onClick={() => setGenModal(true)} className="btn-primary">Generate Flashcards</button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((s) => (
            <div key={s.id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => openSet(s)}>
              <div className="bg-purple-50 p-2.5 rounded-xl inline-block mb-3">
                <BookOpenIcon className="h-5 w-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{s.material_title}</h3>
              <p className="text-sm text-gray-500 mb-3">{s.cards?.length || 0} cards</p>
              <p className="text-xs text-gray-400">{new Date(s.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={genModal} onClose={() => setGenModal(false)} title="Generate Flashcards">
        <div className="space-y-4">
          {error && <Alert type="error" message={error} onClose={() => setError("")} />}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Study Material</label>
            <select className="input-field" value={genConfig.material_id}
              onChange={(e) => setGenConfig({ ...genConfig, material_id: e.target.value })}>
              <option value="">Select material...</option>
              {materials.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Number of Cards: <span className="text-primary-600 font-bold">{genConfig.count}</span></label>
            <input type="range" min="5" max="20" step="5" value={genConfig.count}
              onChange={(e) => setGenConfig({ ...genConfig, count: Number(e.target.value) })}
              className="w-full accent-primary-600" />
          </div>
          <button onClick={generateSet} disabled={generating} className="btn-primary w-full flex items-center justify-center gap-2">
            {generating ? <><Spinner size="sm" /> Generating...</> : "Generate Flashcards"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
