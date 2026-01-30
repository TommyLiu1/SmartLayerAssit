import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useState } from 'react';
import type { DashboardCasePieItem, DashboardCaseBarItem } from '../../api/types';

interface CaseDistributionProps {
  pieData: DashboardCasePieItem[];
  barData: DashboardCaseBarItem[];
  darkMode?: boolean;
}

export function CaseDistribution({ pieData, barData, darkMode = false }: CaseDistributionProps) {
  const [viewType, setViewType] = useState<'pie' | 'bar'>('pie');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={`rounded-2xl border p-6 transition-colors ${
        darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>案件分布</h3>
          <p className={`text-sm mt-1 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>当前进行中的案件类型统计</p>
        </div>
        <div className={`flex gap-2 p-1 rounded-xl ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'}`}>
          <button
            onClick={() => setViewType('pie')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewType === 'pie'
                ? darkMode 
                  ? 'bg-[#48484A] text-[#0A84FF] shadow-sm' 
                  : 'bg-white text-[#007AFF] shadow-sm'
                : darkMode 
                  ? 'text-[#8E8E93] hover:text-white' 
                  : 'text-[#8E8E93] hover:text-[#1C1C1E]'
            }`}
          >
            饼图
          </button>
          <button
            onClick={() => setViewType('bar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewType === 'bar'
                ? darkMode 
                  ? 'bg-[#48484A] text-[#0A84FF] shadow-sm' 
                  : 'bg-white text-[#007AFF] shadow-sm'
                : darkMode 
                  ? 'text-[#8E8E93] hover:text-white' 
                  : 'text-[#8E8E93] hover:text-[#1C1C1E]'
            }`}
          >
            趋势
          </button>
        </div>
      </div>

      {viewType === 'pie' ? (
        <div className="flex items-center gap-8">
          <ResponsiveContainer width="60%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={90}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="flex-1 space-y-3">
            {pieData.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className={`text-sm ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>{item.name}</span>
                </div>
                <span className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{item.value}</span>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#3A3A3C' : '#E5E5EA'} />
            <XAxis dataKey="month" tick={{ fill: darkMode ? '#EBEBF5' : '#8E8E93', fontSize: 12 }} />
            <YAxis tick={{ fill: darkMode ? '#EBEBF5' : '#8E8E93', fontSize: 12 }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: darkMode ? '#2C2C2E' : '#fff',
                border: `1px solid ${darkMode ? '#3A3A3C' : '#E5E5EA'}`,
                borderRadius: '8px',
                color: darkMode ? '#EBEBF5' : '#1C1C1E'
              }}
            />
            <Legend wrapperStyle={{ color: darkMode ? '#EBEBF5' : '#1C1C1E' }} />
            <Bar dataKey="合同纠纷" fill="#0A84FF" radius={[8, 8, 0, 0]} />
            <Bar dataKey="知识产权" fill="#BF5AF2" radius={[8, 8, 0, 0]} />
            <Bar dataKey="劳动争议" fill="#FF2D55" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );
}
