import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const typeConfig = {
  Concrete: { icon: '🏗️', color: 'blue', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', bar: 'bg-blue-500' },
  Steel: { icon: '⚙️', color: 'gray', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', bar: 'bg-slate-500' },
  Timber: { icon: '🪵', color: 'amber', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', bar: 'bg-amber-500' },
};

export default function PredictionResult() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state?.result) {
    return (
      <div className="text-center py-24">
        <div className="text-6xl mb-4">🤔</div>
        <p className="text-gray-500 text-lg mb-4">No prediction result found.</p>
        <button onClick={() => navigate('/upload')} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700">
          Upload an Image
        </button>
      </div>
    );
  }

  const { result, imageUrl, filename } = state;
  const { waste_type, confidence, recyclers } = result;
  const config = typeConfig[waste_type] || typeConfig.Concrete;
  const pct = Math.round((confidence || 0) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">AI Prediction Result</h1>
          <p className="text-gray-500 mt-1">{filename}</p>
        </div>
        <button onClick={() => navigate('/upload')} className="text-sm text-blue-600 hover:underline">← New Upload</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Image */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <img src={imageUrl} alt="Uploaded waste" className="w-full h-56 object-cover" />
          <div className="px-4 py-3 text-center text-xs text-gray-400">Submitted for classification</div>
        </div>

        {/* Prediction Card */}
        <div className={`rounded-2xl shadow-md border-2 ${config.border} ${config.bg} p-6 flex flex-col justify-between`}>
          <div>
            <div className="text-5xl mb-3">{config.icon}</div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Detected Waste Type</p>
            <p className={`text-4xl font-extrabold mt-1 ${config.text}`}>{waste_type}</p>
          </div>

          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-500 font-medium">Confidence</span>
              <span className={`font-bold ${config.text}`}>{pct}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`${config.bar} h-3 rounded-full transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {pct >= 90 ? '✅ High confidence' : pct >= 70 ? '⚠️ Moderate confidence' : '❌ Low confidence – consider re-uploading'}
            </p>
          </div>
        </div>
      </div>

      {/* Recycler Preview */}
      {recyclers?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">🗺️ Nearby Recyclers</h2>
          <div className="space-y-3">
            {recyclers.map((r, i) => (
              <div key={i} className="flex items-center justify-between bg-blue-50 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <span className="font-semibold text-gray-700">{r.name}</span>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>{r.distance}</p>
                  <p className="text-green-600 font-semibold">{r.cost}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/recyclers" state={{ recyclers, waste_type }} className="mt-4 block text-center py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all">
            View Full Recycler List →
          </Link>
        </div>
      )}
    </div>
  );
}
