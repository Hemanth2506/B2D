import React, { useState, useEffect } from 'react';

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className={`bg-white rounded-2xl shadow-md p-6 border-l-4 ${color} hover:shadow-lg transition-shadow`}>
    <div className="flex items-center justify-between mb-2">
      <span className="text-3xl">{icon}</span>
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
    </div>
    <p className="text-3xl font-extrabold text-gray-800">{value}</p>
    {sub && <p className="text-sm text-gray-500 mt-1">{sub}</p>}
  </div>
);

const mockUploads = [
  { id: 1, filename: 'site_a_concrete.jpg', type: 'Concrete', confidence: '94%', date: '2025-02-18', status: 'Recycled' },
  { id: 2, filename: 'steel_beam_01.jpg', type: 'Steel', confidence: '91%', date: '2025-02-17', status: 'Pending' },
  { id: 3, filename: 'timber_logs.jpg', type: 'Timber', confidence: '88%', date: '2025-02-16', status: 'Recycled' },
  { id: 4, filename: 'mixed_waste_2.jpg', type: 'Concrete', confidence: '79%', date: '2025-02-15', status: 'Recycled' },
  { id: 5, filename: 'steel_pipes.png', type: 'Steel', confidence: '96%', date: '2025-02-14', status: 'Pending' },
];

const statusBadge = (status) => {
  const cls = status === 'Recycled'
    ? 'bg-green-100 text-green-700'
    : 'bg-yellow-100 text-yellow-700';
  return <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>{status}</span>;
};

const typeColor = { Concrete: 'bg-blue-100 text-blue-700', Steel: 'bg-gray-100 text-gray-700', Timber: 'bg-amber-100 text-amber-700' };

export default function Dashboard() {
  const [uploads, setUploads] = useState([]);

  useEffect(() => {
    // Load from localStorage if any AI results saved
    const stored = JSON.parse(localStorage.getItem('wasteUploads') || '[]');
    setUploads([...stored, ...mockUploads].slice(0, 10));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">AI-powered construction waste analytics overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard icon="🏗️" label="Total Uploaded" value="1,248" sub="Images analyzed" color="border-blue-500" />
        <StatCard icon="♻️" label="Waste Recycled" value="874" sub="70% recycling rate" color="border-green-500" />
        <StatCard icon="🌿" label="Carbon Saved" value="3.2 t" sub="CO₂ equivalent avoided" color="border-teal-500" />
      </div>

      {/* Recent Uploads Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Recent Uploads</h2>
          <span className="text-xs text-gray-400">{uploads.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-50 text-blue-700 uppercase text-xs tracking-wider">
                <th className="px-6 py-3 text-left">#</th>
                <th className="px-6 py-3 text-left">Filename</th>
                <th className="px-6 py-3 text-left">Waste Type</th>
                <th className="px-6 py-3 text-left">Confidence</th>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {uploads.map((row, i) => (
                <tr key={row.id || i} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-6 py-3 font-mono text-gray-700">{row.filename}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-md text-xs font-semibold ${typeColor[row.type] || 'bg-gray-100 text-gray-600'}`}>{row.type}</span>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{row.confidence}</td>
                  <td className="px-6 py-3 text-gray-500">{row.date}</td>
                  <td className="px-6 py-3">{statusBadge(row.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
