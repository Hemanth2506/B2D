import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { classifyWaste } from '../services/api';

export default function WasteUpload() {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();
  const cameraRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const handleCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Simple approach: open a video stream in a new window or use canvas
      alert('Camera capture: select an image file from your device for now (full camera integration requires a media server).');
      stream.getTracks().forEach(t => t.stop());
    } catch {
      setError('Camera access denied. Please use file upload instead.');
    }
  };

  const handleSubmit = async () => {
    if (!file) { setError('Please select an image first.'); return; }
    setLoading(true);
    setError('');
    try {
      const result = await classifyWaste(file);
      // Save result + file info to navigate
      navigate('/result', { state: { result, imageUrl: preview, filename: file.name } });
    } catch (err) {
      setError(err.message || 'Classification failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Upload Waste Image</h1>
        <p className="text-gray-500 mt-1">Capture or upload a photo of construction waste for AI classification</p>
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileRef.current.click()}
        className="border-2 border-dashed border-blue-300 rounded-2xl p-10 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
      >
        {preview ? (
          <img src={preview} alt="preview" className="mx-auto max-h-56 rounded-xl object-contain shadow" />
        ) : (
          <>
            <div className="text-6xl mb-3 group-hover:scale-110 transition-transform">📷</div>
            <p className="text-blue-600 font-semibold">Drag & drop or click to select</p>
            <p className="text-gray-400 text-sm mt-1">PNG, JPG, JPEG supported</p>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {file && (
        <div className="bg-blue-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-blue-500 text-xl">🖼️</span>
          <div>
            <p className="text-sm font-semibold text-blue-800">{file.name}</p>
            <p className="text-xs text-blue-500">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
          <button onClick={() => { setFile(null); setPreview(null); }} className="ml-auto text-gray-400 hover:text-red-400 transition-colors">✕</button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm">{error}</div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleCamera}
          className="flex-1 py-3 rounded-xl border-2 border-blue-300 text-blue-600 font-semibold hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
        >
          📸 Use Camera
        </button>
        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-md"
        >
          {loading ? (
            <><span className="animate-spin">⏳</span> Classifying...</>
          ) : (
            <><span>🤖</span> Classify Waste</>
          )}
        </button>
      </div>

      <div className="bg-blue-900 rounded-2xl p-6 text-white">
        <h3 className="font-bold mb-2">💡 Tips for best results</h3>
        <ul className="text-sm text-blue-200 space-y-1 list-disc list-inside">
          <li>Ensure good lighting and clear focus</li>
          <li>Frame a single waste type per image</li>
          <li>Supported: Concrete, Steel, Timber</li>
          <li>Avoid blurry or dark images</li>
        </ul>
      </div>
    </div>
  );
}
