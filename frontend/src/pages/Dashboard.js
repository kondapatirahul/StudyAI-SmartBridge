import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { analyticsAPI } from "../services/api";
import { StatCard, Badge, EmptyState } from "../components/ui/Common";
import { PageLoader } from "../components/ui/Spinner";
import {
  DocumentTextIcon, AcademicCapIcon, ChartBarIcon,
  ExclamationTriangleIcon, CalendarIcon, ArrowRightIcon,
  SparklesIcon, TrophyIcon,
} from "@heroicons/react/24/outline";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then((res) => setStats(res.data.data))
      .catch(() => setStats({}))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="gradient-bg rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-blue-200 text-sm font-medium">{greeting} 👋</p>
            <h1 className="text-2xl font-bold mt-1">{user?.display_name || "Student"}</h1>
            <p className="text-blue-100 text-sm mt-1">Ready to learn something new today?</p>
          </div>
          <div className="flex gap-3">
            <Link to="/materials" className="bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2">
              <DocumentTextIcon className="h-4 w-4" /> Upload Material
            </Link>
            <Link to="/quiz" className="bg-white text-primary-700 text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2">
              <AcademicCapIcon className="h-4 w-4" /> Take Quiz
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Study Materials" value={stats?.total_materials ?? 0} icon={<DocumentTextIcon className="h-5 w-5" />} color="blue" />
        <StatCard label="Quizzes Taken" value={stats?.total_quizzes ?? 0} icon={<AcademicCapIcon className="h-5 w-5" />} color="purple" />
        <StatCard label="Average Score" value={`${stats?.avg_score ?? 0}%`} icon={<TrophyIcon className="h-5 w-5" />} color="green" />
        <StatCard label="Weak Topics" value={stats?.weak_topics?.length ?? 0} icon={<ExclamationTriangleIcon className="h-5 w-5" />} color="orange" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Quizzes */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Quizzes</h2>
            <Link to="/analytics" className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
              View all <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
          {stats?.recent_quizzes?.length > 0 ? (
            <div className="space-y-3">
              {stats.recent_quizzes.map((q) => (
                <div key={q.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{q.material_title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{new Date(q.submitted_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-3">
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-sm">{q.score}%</p>
                      <p className="text-xs text-gray-500">{q.total} Qs</p>
                    </div>
                    <div className={`w-2 h-8 rounded-full ${q.score >= 70 ? "bg-green-400" : q.score >= 50 ? "bg-yellow-400" : "bg-red-400"}`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<AcademicCapIcon className="h-12 w-12" />}
              title="No quizzes yet"
              description="Upload study material and generate your first quiz"
              action={<Link to="/quiz" className="btn-primary text-sm">Generate Quiz</Link>}
            />
          )}
        </div>

        {/* Weak Topics & Quick Actions */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" /> Weak Topics
            </h2>
            {stats?.weak_topics?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {stats.weak_topics.map((t) => (
                  <Badge key={t} color="red">{t}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No weak topics identified yet. Take a quiz to get started!</p>
            )}
          </div>

          <div className="card">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <SparklesIcon className="h-5 w-5 text-purple-500" /> Quick Actions
            </h2>
            <div className="space-y-2">
              {[
                { to: "/materials", label: "Upload Material", icon: DocumentTextIcon, color: "text-blue-600 bg-blue-50" },
                { to: "/flashcards", label: "Study Flashcards", icon: ChartBarIcon, color: "text-purple-600 bg-purple-50" },
                { to: "/planner", label: "Generate Study Plan", icon: CalendarIcon, color: "text-green-600 bg-green-50" },
              ].map(({ to, label, icon: Icon, color }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                  <div className={`p-2 rounded-lg ${color}`}><Icon className="h-4 w-4" /></div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{label}</span>
                  <ArrowRightIcon className="h-3.5 w-3.5 text-gray-400 ml-auto" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
