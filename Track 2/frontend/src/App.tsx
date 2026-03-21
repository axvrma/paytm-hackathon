import { useState } from 'react';
import axios from 'axios';
import {
  MapPin,
  Calendar,
  CloudLightning,
  LineChart,
  ShieldAlert,
  Loader2,
  ChevronDown,
  ChevronUp,
  Activity,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const footfallData = [
  { day: 'Mon', current: 120, predicted: 135 },
  { day: 'Tue', current: 110, predicted: 125 },
  { day: 'Wed', current: 105, predicted: 130 },
  { day: 'Thu', current: 140, predicted: 160 },
  { day: 'Fri', current: 180, predicted: 240 },
  { day: 'Sat', current: 220, predicted: 310 },
  { day: 'Sun', current: 190, predicted: 280 },
];

const revenueData = [
  { Metric: 'Morning', 'Avg Revenue': 4000, 'AI Forecast': 4500 },
  { Metric: 'Afternoon', 'Avg Revenue': 3000, 'AI Forecast': 3200 },
  { Metric: 'Evening', 'Avg Revenue': 7000, 'AI Forecast': 11500 },
];

const API_URL = 'http://localhost:8000/api/diagnostics';

const AGENTS = [
  { id: 'spatial', name: 'Spatial Scout', icon: MapPin },
  { id: 'temporal', name: 'Temporal Scout', icon: Calendar },
  { id: 'climate', name: 'Climate Scout', icon: CloudLightning },
  { id: 'macro', name: 'Macro-Economics Scout', icon: LineChart },
  { id: 'adversarial', name: 'Adversarial Agent', icon: ShieldAlert },
];

export default function App() {
  const [loading, setLoading] = useState(false);
  const [activeAgentIndex, setActiveAgentIndex] = useState(-1);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});
  const [storeType, setStoreType] = useState('Grocery store');
  const [location, setLocation] = useState('HSR Layout');
  const [language, setLanguage] = useState('English');

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const runDiagnostics = async () => {
    setLoading(true);
    setRecommendations([]);
    
    // Simulate sequential agent loading for visual effect
    for (let i = 0; i < AGENTS.length; i++) {
        setActiveAgentIndex(i);
        await new Promise(resolve => setTimeout(resolve, 600)); // 600ms per agent
    }
    
    try {
      const response = await axios.get(API_URL, {
        params: { storeType, location, language }
      });
      if (response.data && response.data.recommendations) {
        setRecommendations(response.data.recommendations);
      }
    } catch (error) {
      console.error('Failed to run diagnostics', error);
      alert('Error fetching diagnostics. Is the backend running?');
    } finally {
      setLoading(false);
      setActiveAgentIndex(-1);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800 font-sans p-6 md:p-12 overflow-x-hidden">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between pb-8 border-b border-slate-200 gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
            {/* Paytm-like generic aesthetic logo */}
            <div className="flex items-center gap-1 font-bold text-2xl tracking-tight">
              <span className="text-[#002970]">Paytm</span>
              <Activity className="w-6 h-6 text-[#00baf2]" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#002970]">
              Business Shield
            </h1>
            <p className="text-sm font-medium text-slate-500">AI Virtual COO &middot; Interactive Demo</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto mt-4 md:mt-0">
          <div className="flex flex-col sm:flex-row bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden text-sm w-full sm:w-auto">
            <select 
              value={storeType}
              onChange={(e) => setStoreType(e.target.value)}
              className="p-3.5 bg-transparent text-[#002970] font-semibold focus:outline-none border-b sm:border-b-0 sm:border-r border-slate-200 cursor-pointer min-w-[140px]"
            >
              <option value="Grocery store">Grocery store</option>
              <option value="Pani-puri shop">Pani-puri shop</option>
              <option value="Garment store">Garment store</option>
            </select>
            <select 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="p-3.5 bg-transparent text-[#002970] font-semibold focus:outline-none border-b sm:border-b-0 sm:border-r border-slate-200 cursor-pointer min-w-[140px]"
            >
              <option value="HSR Layout">HSR Layout</option>
              <option value="Koramangala">Koramangala</option>
              <option value="Sector 61 Gurgaon">Sector 61 Gurgaon</option>
            </select>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="p-3.5 bg-transparent text-[#002970] font-semibold focus:outline-none cursor-pointer min-w-[100px]"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>
          <button
            onClick={runDiagnostics}
            disabled={loading}
            className="w-full sm:w-auto relative inline-flex items-center justify-center gap-2 px-6 py-3.5 font-bold text-white transition-all duration-300 ease-in-out bg-[#00baf2] rounded-xl hover:bg-[#00a3d9] disabled:opacity-60 disabled:cursor-not-allowed group shadow-md hover:shadow-lg whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Run Diagnostics
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto mt-12">
        {/* Loading State: Agent Sequence */}
        {(loading || recommendations.length === 0) && (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 mb-10">
              {AGENTS.map((agent, index) => {
                const Icon = agent.icon;
                const isActive = index === activeAgentIndex;
                const isPast = activeAgentIndex > index;
                const isWaiting = activeAgentIndex === -1 && !loading;

                return (
                  <div
                    key={agent.id}
                    className={`flex flex-col items-center gap-4 transition-all duration-500 ${
                      isActive ? 'scale-110 opacity-100' : 
                      isPast ? 'scale-100 opacity-80' : 
                      isWaiting ? 'opacity-40' : 'opacity-40'
                    }`}
                  >
                    <div className={`p-5 rounded-2xl border-2 transition-all duration-500 ${
                      isActive ? 'border-[#00baf2] bg-[#e0f7fb] text-[#00baf2] shadow-[0_0_20px_rgba(0,186,242,0.3)]' :
                      isPast ? 'border-emerald-500 bg-emerald-50 text-emerald-600' :
                      'border-slate-200 bg-slate-50 text-slate-400'
                    }`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-bold tracking-wide uppercase text-slate-500">
                      {agent.name}
                    </span>
                  </div>
                );
              })}
            </div>
            {loading && (
              <p className="text-[#002970] font-semibold text-lg flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#00baf2]" />
                {AGENTS[activeAgentIndex]?.name} is gathering intel...
              </p>
            )}
            {!loading && recommendations.length === 0 && (
              <div className="text-center">
                <h3 className="text-xl font-bold text-[#002970] mb-2">Ready for Action</h3>
                <p className="text-slate-500">
                  Click the <span className="text-[#00baf2] font-semibold">"Run Daily AI Diagnostics"</span> button to fetch today's insights.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {!loading && recommendations.length > 0 && (
          <div className="space-y-8">
            
            {/* Fancy Graphs Dashboard area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              {/* Chart 1 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-[#002970] mb-6 flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-[#00baf2]" />
                  AI 7-Day Footfall Forecast
                </h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={footfallData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00baf2" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#00baf2" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Area type="monotone" dataKey="predicted" name="AI Predicted" stroke="#00baf2" fillOpacity={1} fill="url(#colorPredicted)" strokeWidth={3} />
                      <Area type="monotone" dataKey="current" name="Current Trend" stroke="#cbd5e1" fill="none" strokeWidth={2} strokeDasharray="4 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2 */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-[#002970] mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#00baf2]" />
                  Revenue Optimization Shift
                </h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="Metric" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Bar dataKey="Avg Revenue" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} />
                      <Bar dataKey="AI Forecast" fill="#002970" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-[#002970]">
              <span className="w-2.5 h-8 bg-[#00baf2] rounded-full inline-block"></span>
              AI Recommendations & Scenarios
            </h2>
            
            <div className="grid grid-cols-1 gap-6">
              {recommendations.map((rec, index) => (
                <div 
                  key={rec.id || index}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                    {/* Left: Primary Insight */}
                    <div className="flex-1 space-y-5">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                            rec.urgency.toLowerCase() === 'high' ? 'bg-red-50 text-red-600 border border-red-200' :
                            rec.urgency.toLowerCase() === 'medium' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                            'bg-[#e0f7fb] text-[#00baf2] border border-[#b3ebfa]'
                        }`}>
                          {rec.urgency} Priority
                        </span>
                        <span className="text-sm font-semibold text-[#002970] bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                          {rec.category}
                        </span>
                      </div>
                      
                      <div>
                        <h3 className="text-2xl font-bold text-[#002970] pb-2 leading-tight">
                          {rec.primary_action.recommendation_text}
                        </h3>
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
                          <p className="text-slate-700 text-[15px] leading-relaxed">
                            <strong className="text-slate-900">Trigger:</strong> {rec.primary_trigger} <br className="hidden md:block"/>
                            <strong className="text-slate-900">Insight:</strong> {rec.primary_action.insight}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Toggle Section */}
                  <div className="border-t border-slate-100 bg-slate-50/50">
                    <button 
                      onClick={() => toggleCard(rec.id)}
                      className="w-full flex items-center justify-between p-4 px-6 md:px-8 hover:bg-slate-100 transition-colors group"
                    >
                      <span className="font-semibold text-[#002970] flex items-center gap-2 text-sm">
                        <ShieldAlert className="w-5 h-5 text-[#00baf2]" />
                        View AI Risk Analysis (Devil's Advocate)
                      </span>
                      {expandedCards[rec.id] ? (
                        <ChevronUp className="w-5 h-5 text-[#00baf2] transition-colors" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-[#00baf2] transition-colors" />
                      )}
                    </button>
                    
                    {/* Expanded Content */}
                    <div 
                      className={`overflow-hidden transition-all duration-500 ease-in-out bg-white
                        ${expandedCards[rec.id] ? 'max-h-[500px] opacity-100 border-t border-slate-100' : 'max-h-0 opacity-0'}
                      `}
                    >
                      <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                        <div className="flex-1 bg-red-50/50 rounded-2xl p-6 border border-red-100">
                          <h4 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                            What If Scenario
                          </h4>
                          <p className="text-red-900 font-medium text-[15px] leading-relaxed">
                            "{rec.adversarial_scenario.what_if}"
                          </p>
                        </div>
                        <div className="flex-1 bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100">
                          <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3">
                            Contingency Plan
                          </h4>
                          <p className="text-emerald-900 font-medium text-[15px] leading-relaxed">
                            {rec.adversarial_scenario.contingency_plan}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
