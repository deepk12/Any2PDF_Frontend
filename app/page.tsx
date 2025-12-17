"use client";
import { useState } from "react";

const compressionLevels = [0, 10, 30, 50, 70, 90];

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [compression, setCompression] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setCompression(null);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setMessage("⚠️ Please upload a file first.");
      return;
    }

    if (compression === null) {
      setMessage("⚠️ Please select compression level.");
      return;
    }

    setLoading(true);
    setMessage("🚀 Converting to optimized PDF...");

    const formData = new FormData();
    formData.append("uploadedFile", selectedFile);
    formData.append("compression", compression);

    try {
      const res = await fetch("http://localhost:5000/api/convert", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${selectedFile.name.split(".")[0]}.pdf`;
        a.click();
        URL.revokeObjectURL(url);

        setMessage("✅ Success! Your PDF is ready.");
        setTimeout(() => window.location.reload(), 2500);
      } else {
        const err = await res.text();
        setMessage(`❌ ${err}`);
        setLoading(false);
      }
    } catch {
      setMessage("⚠️ Network error. Is backend running?");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-900 to-pink-900 flex items-center justify-center px-4">
      <div className="w-full max-w-lg backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-8">

        <h1 className="text-4xl font-extrabold text-white text-center">
          Image <span className="text-pink-300">to PDF</span>
        </h1>
        <p className="text-center text-white/70 mt-2 font-light italic">
          High-quality conversion with size reduction.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-8">

          {/* YOUR ORIGINAL UPLOAD UI – UNCHANGED */}
          <div>
            <label className="block text-white font-medium mb-3">
              1. Select Image
            </label>

            <label className="w-full flex flex-col items-center justify-center border-2 border-dashed border-white/40 rounded-xl p-8 cursor-pointer bg-white/5 hover:bg-white/10 transition">
              <span className="text-white text-xl">
                {selectedFile ? "✅ File Selected" : "📂 Upload JPG, PNG, or WEBP"}
              </span>
              <span className="text-sm text-white/60 mt-2">
                {selectedFile ? selectedFile.name : "We'll convert it to an optimized PDF"}
              </span>
              <input
                type="file"
                className="hidden"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {/* ✅ COMPRESSION BUTTONS – NEW */}
          {selectedFile && (
            <div>
              <label className="block text-white font-medium mb-3">
                2. Select Compression Level
              </label>

              <div className="grid grid-cols-3 gap-3">
                {compressionLevels.map((level) => (
                  <button
                    type="button"
                    key={level}
                    onClick={() => setCompression(level)}
                    className={`py-3 rounded-xl font-bold transition
                      ${
                        compression === level
                          ? "bg-pink-500 text-white"
                          : "bg-white/20 text-white hover:bg-white/30"
                      }`}
                  >
                    {level}%
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-extrabold text-xl shadow-xl transition active:scale-95 disabled:opacity-50 ${
              loading ? "animate-pulse" : ""
            }`}
          >
            {loading ? "⚡ Generating PDF..." : "Convert to PDF"}
          </button>
        </form>

        {message && (
          <div className="mt-8 p-4 rounded-xl text-center font-medium border-2 bg-indigo-300/80 text-indigo-900">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
