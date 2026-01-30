import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Zap } from 'lucide-react';
import type { DashboardTokenUsageItem } from '../../api/types';

interface TokenUsageProps {
  usage: DashboardTokenUsageItem[];
  darkMode?: boolean;
}

export function TokenUsage({ usage, darkMode = false }: TokenUsageProps) {
  const data = usage;
  const totalTokens = data.reduce((sum, item) => sum + item.tokens, 0);
  const avgTokens = Math.round(totalTokens / data.length);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.25 }}
      className={`rounded-2xl border p-6 transition-colors ${
        darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
          darkMode ? 'bg-[#3A3020]' : 'bg-[#FFF8ED]'
        }`}>
          <Zap className={`w-4 h-4 ${darkMode ? 'text-[#FF9F0A]' : 'text-[#FF9500]'}`} />
        </div>
        <div>
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>Token 消耗</h3>
          <p className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>本周 AI 调用统计</p>
        </div>
      </div>

      <div className="mb-4">
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#3A3A3C' : '#E5E5EA'} />
            <XAxis dataKey="day" tick={{ fill: darkMode ? '#EBEBF5' : '#8E8E93', fontSize: 10 }} />
            <YAxis tick={{ fill: darkMode ? '#EBEBF5' : '#8E8E93', fontSize: 10 }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: darkMode ? '#2C2C2E' : '#fff',
                border: `1px solid ${darkMode ? '#3A3A3C' : '#E5E5EA'}`,
                borderRadius: '8px',
                color: darkMode ? '#EBEBF5' : '#1C1C1E'
              }}
            />
            <Line
              type="monotone"
              dataKey="tokens"
              stroke={darkMode ? '#FF9F0A' : '#FF9500'}
              strokeWidth={2}
              dot={{ fill: darkMode ? '#FF9F0A' : '#FF9500', r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-xl p-3 ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'}`}>
          <p className={`text-xs mb-1 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>总消耗</p>
          <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            {(totalTokens / 1000).toFixed(1)}K
          </p>
        </div>
        <div className={`rounded-xl p-3 ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'}`}>
          <p className={`text-xs mb-1 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>日均值</p>
          <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            {(avgTokens / 1000).toFixed(1)}K
          </p>
        </div>
      </div>
    </motion.div>
  );
}
