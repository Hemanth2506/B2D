import React from 'react';
import { useLocation } from 'react-router-dom';

const allRecyclers = {
  Concrete: [
    { name: 'Green Concrete Recycling', distance: '2.5 km', cost: '$12/ton', rating: 4.8, accepts: 'Concrete, Rubble', phone: '(555) 010-2020' },
    { name: 'Urban Build Waste Co.', distance: '3.8 km', cost: '$15/ton', rating: 4.5, accepts: 'Concrete, Brick', phone: '(555) 030-4050' },
    { name: 'City Reclaim Yards', distance: '5.1 km', cost: '$10/ton', rating: 4.2, accepts: 'Concrete, Mixed', phone: '(555) 060-7080' },
  ],
  Steel: [
    { name: 'Urban Steel Recyclers', distance: '4.1 km', cost: '$10/ton', rating: 4.9, accepts: 'Steel, Iron', phone: '(555) 110-2230' },
    { name: 'MetalLoop Industries', distance: '6.3 km', cost: '$9/ton', rating: 4.6, accepts: 'All Metals', phone: '(555) 340-5560' },
    { name: 'SteelBridge Scrap', distance: '7.0 km', cost: '$11/ton', rating: 4.3, accepts: 'Steel, Copper', phone: '(555) 770-8890' },
  ],
  Timber: [
    { name: 'TimberCycle Ltd.', distance: '3.3 km', cost: '$8/ton', rating: 4.7, accepts: 'Timber, Plywood', phone: '(555) 210-3340' },
    { name: 'WoodWise Reclaim', distance: '5.5 km', cost: '$7/ton', rating: 4.4, accepts: 'Timber, Pallets', phone: '(555) 450-6670' },
    { name: 'ForestBack Recyclers', distance: '8.2 km', cost: '$9/ton', rating: 4.1, accepts: 'Timber, MDF', phone: '(555) 680-9910' },
  ],
};

const rankColors = ['bg-yellow-400', 'bg-gray-300', 'bg-amber-600'];
const rankLabels = ['🥇 Top Pick', '🥈 Runner Up', '🥉 Third'];

export default function RecyclerRecommendations() {
  const { state } = useLocation();
  const wasteType = state?.waste_type || 'Concrete';
  const recyclers = state?.recyclers || allRecyclers[wasteType] || allRecyclers.Concrete;

  const [activeType, setActiveType] = React.useState(wasteType);

  const displayed = allRecyclers[activeType] || allRecyclers.Concrete;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Recycler Recommendations</h1>
        <p className="text-gray-500 mt-1">Ranked recyclers near your site, sorted by distance and cost</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {Object.keys(allRecyclers).map((type) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${
              activeType === type ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Recycler Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayed.map((r, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow overflow-hidden border border-gray-100">
            {/* Rank Badge */}
            <div className={`${rankColors[i] || 'bg-blue-100'} px-4 py-2 flex items-center justify-between`}>
              <span className="font-bold text-sm text-gray-800">{rankLabels[i] || `#${i + 1}`}</span>
              <div className="flex gap-1">
                {Array.from({ length: 5 }, (_, j) => (
                  <span key={j} className={j < Math.round(r.rating) ? 'text-yellow-600' : 'text-gray-300'}>★</span>
                ))}
              </div>
            </div>
            <div className="p-5 space-y-3">
              <h3 className="font-bold text-gray-800 text-lg">{r.name}</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-blue-50 rounded-lg p-2">
                  <p className="text-gray-400 text-xs">Distance</p>
                  <p className="font-semibold text-blue-700">📍 {r.distance}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-2">
                  <p className="text-gray-400 text-xs">Cost</p>
                  <p className="font-semibold text-green-700">💰 {r.cost}</p>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                <p>♻️ Accepts: <span className="font-medium text-gray-700">{r.accepts}</span></p>
                <p>📞 <span className="font-medium text-gray-700">{r.phone}</span></p>
              </div>
              <button className="w-full mt-2 py-2 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all">
                Contact Recycler
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl p-6 text-white flex items-center gap-4">
        <span className="text-4xl">🌍</span>
        <div>
          <h3 className="font-bold text-lg">Every ton recycled matters</h3>
          <p className="text-blue-200 text-sm">Recycling construction waste reduces CO₂ emissions, conserves natural resources, and supports the circular economy.</p>
        </div>
      </div>
    </div>
  );
}
