import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import { Alert } from "../components/ui/Common";
import { Spinner } from "../components/ui/Spinner";
import { UserCircleIcon } from "@heroicons/react/24/outline";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ display_name: user?.display_name || "", bio: user?.bio || "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      await authAPI.updateProfile(form);
      updateUser(form);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>

      <div className="card">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="gradient-bg p-4 rounded-2xl">
            <UserCircleIcon className="h-10 w-10 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{user?.display_name}</h2>
            <p className="text-gray-500">{user?.email}</p>
          </div>
        </div>

        {success && <Alert type="success" message={success} onClose={() => setSuccess("")} autoClose className="mb-4" />}
        {error && <Alert type="error" message={error} onClose={() => setError("")} className="mb-4" />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Display Name</label>
            <input type="text" className="input-field" value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
            <textarea className="input-field min-h-[100px] resize-none" placeholder="Tell us about yourself..."
              value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input type="email" className="input-field bg-gray-50" value={user?.email} disabled />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Spinner size="sm" /> Saving...</> : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
