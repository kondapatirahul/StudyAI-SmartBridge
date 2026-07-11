import React, { useEffect, useState } from "react";
import { materialsAPI, plannerAPI } from "../services/api";
import { Alert, EmptyState, Badge } from "../components/ui/Common";
import { PageLoader, Spinner } from "../components/ui/Spinner";
import { CalendarIcon, SparklesIcon, ClockIcon, LightBulbIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

export default function Planner() {
  const [materials, setMaterials] = useState([]);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [days, setDays] = useState(7);
  const [activeDay, setActiveDay] = useState(0);

  useEffect(() => {
    Promise.all([materialsAPI.getAll(), plannerAPI.getLatest()])
      .then(([matsRes, planRes]) => {
        setMaterials(matsRes.data.data || []);
        if (planRes.data.data) setPlan(planRes.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleMaterial = (id) => {
    setSelectedMaterials((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  };

  const generatePlan = async () => {
    setGenerating(true); setError("");
    try {
      const res = await plannerAPI.generate({ material_ids: selectedMaterials, days });
      setPlan(res.data.data);
      setActiveDay(0);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate plan");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Study Planner</h1>
        <p className="text-gray-500 text-sm mt-1">AI-generated personalized study plans</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} />}

      {/* Generator */}
      <div className="card">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <SparklesIcon className="h-5 w-5 text-purple-500" /> Generate New Plan
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Materials (optional)</label>
            <div className="flex flex-wrap gap-2">
              {materials.map((m) => (
                <button key={m.id} onClick={() => toggleMaterial(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border-2 transition-all ${selectedMaterials.includes(m.id) ? "border-primary-500 bg-primary-50 text-primary-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                  {m.title}
                </button>
              ))}
              {materials.length === 0 && <p className="text-sm text-gray-500">No materials uploaded yet</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Plan Duration: <span className="text-primary-600 font-bold">{days} days</span></label>
            <input type="range" min="3" max="14" value={days} onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-primary-600" />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>3 days</span><span>7 days</span><span>14 days</span></div>
          </div>
          <button onClick={generatePlan} disabled={generating} className="btn-primary flex items-center gap-2">
            {generating ? <><Spinner size="sm" /> Generating Plan...</> : <><CalendarIcon className="h-4 w-4" /> Generate {days}-Day Plan</>}
          </button>
        </div>
      </div>

      {/* Plan Display */}
      {plan ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900">{plan.days}-Day Study Plan</h2>
            <p className="text-xs text-gray-500">Generated {new Date(plan.created_at).toLocaleDateString()}</p>
          </div>

          {/* Day Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {plan.plan.map((day, i) => (
              <button key={i} onClick={() => setActiveDay(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeDay === i ? "bg-primary-600 text-white shadow-sm" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300"}`}>
                Day {day.day}
              </button>
            ))}
          </div>

          {/* Active Day Detail */}
          {plan.plan[activeDay] && (() => {
            const day = plan.plan[activeDay];
            return (
              <div className="grid lg:grid-cols-3 gap-4 animate-fade-in">
                <div className="lg:col-span-2 space-y-4">
                  <div className="card">
                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <CheckCircleIcon className="h-5 w-5 text-primary-600" /> Daily Tasks
                    </h3>
                    <ul className="space-y-2">
                      {day.tasks?.map((task, j) => (
                        <li key={j} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                          <span className="w-6 h-6 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{j + 1}</span>
                          <span className="text-sm text-gray-700">{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="card">
                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <ClockIcon className="h-5 w-5 text-blue-600" /> Time Schedule
                    </h3>
                    <div className="space-y-2">
                      {day.time_slots?.map((slot, j) => (
                        <div key={j} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
                          <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg whitespace-nowrap">{slot.time}</span>
                          <span className="text-sm text-gray-700">{slot.activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="card">
                    <h3 className="font-bold text-gray-900 mb-3">Focus Topics</h3>
                    <div className="flex flex-wrap gap-2">
                      {day.focus_topics?.map((t) => <Badge key={t} color="blue">{t}</Badge>)}
                    </div>
                  </div>
                  <div className="card bg-amber-50 border-amber-200">
                    <h3 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                      <LightBulbIcon className="h-4 w-4" /> Study Tip
                    </h3>
                    <p className="text-sm text-amber-700">{day.study_tips}</p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <EmptyState icon={<CalendarIcon className="h-16 w-16" />}
          title="No study plan yet"
          description="Generate a personalized AI study plan based on your materials and weak topics" />
      )}
    </div>
  );
}
