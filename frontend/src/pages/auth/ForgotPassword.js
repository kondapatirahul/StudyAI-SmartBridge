import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../../components/ui/Common";
import { SparklesIcon, EnvelopeIcon } from "@heroicons/react/24/outline";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // In local mode, just simulate sending
      // In Firebase mode, integrate firebase/auth sendPasswordResetEmail here
      setSent(true);
    } catch (err) {
      setError(err.message || "Failed to send reset email");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="gradient-bg p-2.5 rounded-xl">
            <SparklesIcon className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">StudyAI</h1>
        </div>

        <div className="card">
          {sent ? (
            <div className="text-center py-4">
              <div className="bg-green-100 p-4 rounded-full inline-block mb-4">
                <EnvelopeIcon className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
              <p className="text-gray-500 text-sm mb-6">
                If an account exists for <strong>{email}</strong>, you'll receive a password reset link shortly.
              </p>
              <Link to="/login" className="btn-primary inline-block">Back to Sign In</Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Reset password</h2>
              <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>
              {error && <Alert type="error" message={error} onClose={() => setError("")} />}
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <input type="email" required className="input-field" placeholder="you@example.com"
                    value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <button type="submit" className="btn-primary w-full">Send Reset Link</button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-6">
                <Link to="/login" className="text-primary-600 font-semibold hover:underline">← Back to Sign In</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
