import React, { useEffect, useState } from "react";
import { analyticsAPI } from "../services/api";
import { StatCard, Badge, ProgressBar, EmptyState } from "../components/ui/Common";
import { PageLoader } from "../components/ui/Spinner";
import {
  ChartBarIcon, TrophyIcon, AcademicCapIcon,
  ExclamationTriangleIcon, DocumentTextIcon,
} from "@heroicons/react/24/outline";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then((r) => setData(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return <div className="card text-center py-12 text-gray-500">Failed to load analytics</div>;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Track your learning progress and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Materials" value={data.total_materials} icon={<DocumentTextIcon className="h-5 w-5" />} color="blue" />
        <StatCard label="Quizzes Taken" value={data.total_quizzes} icon={<AcademicCapIcon className="h-5 w-5" />} color="purple" />
        <StatCard label="Avg Score" value={`${data.avg_score}%`} icon={<TrophyIcon className="h-5 w-5" />} color="green" />
        <StatCard label="Weak Topics" value={data.weak_topics?.length || 0} icon={<ExclamationTriangleIcon className="h-5 w-5" />} color="orange" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Score Trend */}
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ChartBarIcon className="h-5 w-5 text-primary-600" /> Score Trend
          </h2>
          {data.score_trend?.length > 0 ? (
            <div className="space-y-3">
              {data.score_trend.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-20 flex-shrink-0">{s.date}</span>
                  <div className="flex-1">
                    <ProgressBar value={s.score} color={s.score >= 70 ? "green" : s.score >= 50 ? "blue" : "red"} />
                  </div>
                  <span className={`text-sm font-bold w-12 text-right ${s.score >= 70 ? "text-green-600" : s.score >= 50 ? "text-blue-600" : "text-red-600"}`}>
                    {s.score}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<ChartBarIcon className="h-10 w-10" />} title="No quiz data yet" description="Take quizzes to see your score trend" />
          )}
        </div>

        {/* Topic Accuracy */}
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Topic Accuracy</h2>
          {data.topic_accuracy?.length > 0 ? (
            <div className="space-y-3">
              {data.topic_accuracy.map((t) => (
                <div key={t.topic}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 font-medium truncate">{t.topic}</span>
                    <span className={`font-bold ml-2 flex-shrink-0 ${t.accuracy >= 70 ? "text-green-600" : t.accuracy >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                      {t.accuracy}%
                    </span>
                  </div>
                  <ProgressBar value={t.accuracy} color={t.accuracy >= 70 ? "green" : t.accuracy >= 50 ? "blue" : "red"} />
                  <p className="text-xs text-gray-400 mt-0.5">{t.total} questions</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<ChartBarIcon className="h-10 w-10" />} title="No topic data yet" />
          )}
        </div>
      </div>

      {/* Weak Topics */}
      {data.weak_topics?.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" /> Areas to Improve
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.weak_topics.map((t) => <Badge key={t} color="red">{t}</Badge>)}
          </div>
          <p className="text-sm text-gray-500 mt-3">Focus on these topics in your next study session to improve your scores.</p>
        </div>
      )}

      {/* Recent Quiz History */}
      <div className="card">
        <h2 className="font-bold text-gray-900 mb-4">Recent Quiz History</h2>
        {data.recent_quizzes?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Material</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Type</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Score</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_quizzes.map((q) => (
                  <tr key={q.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3 font-medium text-gray-900 max-w-[200px] truncate">{q.material_title}</td>
                    <td className="py-3 px-3"><Badge color="blue">{q.question_type?.replace("_", " ")}</Badge></td>
                    <td className="py-3 px-3">
                      <span className={`font-bold ${q.score >= 70 ? "text-green-600" : q.score >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                        {q.score}%
                      </span>
                      <span className="text-gray-400 ml-1">({q.total} Qs)</span>
                    </td>
                    <td className="py-3 px-3 text-gray-500">{new Date(q.submitted_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<AcademicCapIcon className="h-10 w-10" />} title="No quiz history yet" />
        )}
      </div>
    </div>
  );
}
