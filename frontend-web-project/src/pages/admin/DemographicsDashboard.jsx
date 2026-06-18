import { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FiUsers, FiPieChart, FiBarChart } from 'react-icons/fi';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { motion } from 'framer-motion';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

const DemographicsDashboard = () => {
  const [data, setData] = useState({ gender: [], age: [], totalVoters: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDemographics = async () => {
      try {
        const res = await adminService.getDemographics();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDemographics();
  }, []);

  if (loading) return <LoadingSpinner text="Loading Demographics..." />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <FiUsers /> Voter Demographics
          </h1>
          <p className="text-slate-500">Breakdown of the {data.totalVoters} registered voters who cast their ballot.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800 dark:text-white"><FiPieChart /> Turnout by Gender</h2>
          {data.gender.length === 0 ? <p className="text-slate-500">No data available yet.</p> : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={data.gender} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label>
                  {data.gender.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800 dark:text-white"><FiBarChart /> Turnout by Age Group</h2>
          {data.age.length === 0 ? <p className="text-slate-500">No data available yet.</p> : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.age} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" tick={{fill: '#94a3b8'}} />
                <YAxis allowDecimals={false} tick={{fill: '#94a3b8'}} />
                <Tooltip cursor={{ fill: 'rgba(148,163,184,0.1)' }} contentStyle={{ borderRadius: '8px' }} />
                <Bar dataKey="value" name="Voters" radius={[6, 6, 0, 0]} maxBarSize={60}>
                  {data.age.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default DemographicsDashboard;
