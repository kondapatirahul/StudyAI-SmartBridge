import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { materialsAPI } from "../services/api";
import { Alert, EmptyState, Badge, Modal } from "../components/ui/Common";
import { PageLoader, Spinner } from "../components/ui/Spinner";
import ReactMarkdown from "react-markdown";
import {
  DocumentTextIcon, CloudArrowUpIcon,
  SparklesIcon, AcademicCapIcon, BookOpenIcon,
} from "@heroicons/react/24/outline";

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("file");
  const [pasteText, setPasteText] = useState("");
  const [pasteTitle, setPasteTitle] = useState("");
  const [summaryModal, setSummaryModal] = useState({ open: false, content: "", loading: false, title: "" });
  const fileRef = useRef();

  const fetchMaterials = () => {
    materialsAPI.getAll()
      .then((r) => setMaterials(r.data.data || []))
      .catch(() => setError("Failed to load materials"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMaterials(); }, []);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    const file = fileRef.current?.files[0];
    if (!file) return setError("Please select a file");
    setUploading(true); setError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", file.name.replace(/\.[^.]+$/, ""));
    try {
      await materialsAPI.upload(fd);
      setSuccess("Material uploaded successfully!");
      fileRef.current.value = "";
      fetchMaterials();
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handlePasteUpload = async (e) => {
    e.preventDefault();
    if (!pasteText.trim()) return setError("Please enter some text");
    setUploading(true); setError("");
    const fd = new FormData();
    fd.append("text_content", pasteText);
    fd.append("title", pasteTitle || "Pasted Text");
    try {
      await materialsAPI.upload(fd);
      setSuccess("Text saved successfully!");
      setPasteText(""); setPasteTitle("");
      fetchMaterials();
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const viewSummary = async (material) => {
    setSummaryModal({ open: true, content: "", loading: true, title: material.title });
    try {
      const res = await materialsAPI.getSummary(material.id);
      setSummaryModal((p) => ({ ...p, content: res.data.data.summary, loading: false }));
    } catch {
      setSummaryModal((p) => ({ ...p, content: "Failed to generate summary.", loading: false }));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Study Materials</h1>
          <p className="text-gray-500 text-sm mt-1">Upload PDFs, DOCX, TXT files or paste text</p>
        </div>
        <span className="badge bg-primary-100 text-primary-700">{materials.length} materials</span>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} autoClose />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess("")} autoClose />}

      {/* Upload Card */}
      <div className="card">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CloudArrowUpIcon className="h-5 w-5 text-primary-600" /> Upload New Material
        </h2>
        <div className="flex gap-2 mb-4">
          {["file", "paste"].map((t) => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === t ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
              {t === "file" ? "Upload File" : "Paste Text"}
            </button>
          ))}
        </div>

        {activeTab === "file" ? (
          <form onSubmit={handleFileUpload} className="space-y-4">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer"
              onClick={() => fileRef.current?.click()}>
              <CloudArrowUpIcon className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">Click to select or drag & drop</p>
              <p className="text-gray-400 text-sm mt-1">PDF, DOCX, TXT — Max 16MB</p>
              <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt" className="hidden" />
            </div>
            <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2">
              {uploading ? <><Spinner size="sm" /> Uploading...</> : <><CloudArrowUpIcon className="h-4 w-4" /> Upload</>}
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasteUpload} className="space-y-4">
            <input type="text" className="input-field" placeholder="Title (optional)"
              value={pasteTitle} onChange={(e) => setPasteTitle(e.target.value)} />
            <textarea className="input-field min-h-[160px] resize-y" placeholder="Paste your study material here..."
              value={pasteText} onChange={(e) => setPasteText(e.target.value)} />
            <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2">
              {uploading ? <><Spinner size="sm" /> Saving...</> : "Save Text"}
            </button>
          </form>
        )}
      </div>

      {/* Materials List */}
      {materials.length === 0 ? (
        <EmptyState icon={<DocumentTextIcon className="h-16 w-16" />}
          title="No materials yet" description="Upload your first study material to get started" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {materials.map((m) => (
            <div key={m.id} className="card hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-3">
                <div className="bg-primary-50 p-2.5 rounded-xl">
                  <DocumentTextIcon className="h-5 w-5 text-primary-600" />
                </div>
                <Badge color="gray">{m.word_count?.toLocaleString() || 0} words</Badge>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 truncate">{m.title}</h3>
              <p className="text-xs text-gray-500 mb-4">{new Date(m.created_at).toLocaleDateString()}</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => viewSummary(m)}
                  className="flex items-center gap-1.5 text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors">
                  <SparklesIcon className="h-3.5 w-3.5" /> Summary
                </button>
                <Link to={`/quiz?material=${m.id}`}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                  <AcademicCapIcon className="h-3.5 w-3.5" /> Quiz
                </Link>
                <Link to={`/flashcards?material=${m.id}`}
                  className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors">
                  <BookOpenIcon className="h-3.5 w-3.5" /> Flashcards
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Modal */}
      <Modal isOpen={summaryModal.open} onClose={() => setSummaryModal((p) => ({ ...p, open: false }))}
        title={`Summary: ${summaryModal.title}`} size="lg">
        {summaryModal.loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Spinner size="lg" className="mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Generating AI summary...</p>
            </div>
          </div>
        ) : (
          <div className="prose max-w-none">
            <ReactMarkdown>{summaryModal.content}</ReactMarkdown>
          </div>
        )}
      </Modal>
    </div>
  );
}
