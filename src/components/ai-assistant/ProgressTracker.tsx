import { motion } from 'motion/react';
import { Award, Target, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../../api';
import type { ProgressTrackerResponse } from '../../api/types';

interface ProgressTrackerProps {
  darkMode?: boolean;
}

export function ProgressTracker({ darkMode = false }: ProgressTrackerProps) {
  const [data, setData] = useState<ProgressTrackerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.ai.progress();
      setData(res);
    } catch (e: any) {
      setError(e?.message || '无法连接到服务器');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className={`p-4 lg:p-6 border-b ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
        <div className="text-center text-[#8E8E93] text-sm">加载中...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`p-4 lg:p-6 border-b ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
        <div className="text-center space-y-2">
          <p className="text-sm text-[#FF3B30]">{error || '加载失败'}</p>
          <button
            onClick={loadData}
            className="px-3 py-1.5 bg-[#007AFF] text-white rounded-lg text-xs"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    { label: '文书质量分', value: String(data.docQualityScore), max: 100, icon: Award, color: '#007AFF', bg: darkMode ? 'bg-[#1E3A5F]' : 'bg-[#E5F3FF]' },
    { label: '合规率', value: String(data.complianceRate), max: 100, icon: Target, color: '#34C759', bg: darkMode ? 'bg-[#1E3A2F]' : 'bg-[#E8F8EE]' },
    { label: '本周进步', value: `+${data.weeklyImprovement}`, icon: TrendingUp, color: '#AF52DE', bg: darkMode ? 'bg-[#2E1E3F]' : 'bg-[#F5EDFF]' },
  ];

  return (
    <div className={`p-4 lg:p-6 border-b ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
      <div className="flex items-center gap-2 mb-3 lg:mb-4">
        <h3 className={`font-semibold text-sm lg:text-base ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>成长追踪</h3>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${darkMode ? 'bg-[#1E3A2F] text-[#34C759]' : 'bg-[#E8F8EE] text-[#34C759]'}`}>
          新人模式
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 lg:gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="text-center"
            >
              <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-2 shadow-sm`} style={{ color: stat.color }}>
                <Icon className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <p className={`text-xl lg:text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{stat.value}</p>
              <p className="text-xs text-[#8E8E93] mt-1">{stat.label}</p>
              {stat.max && (
                <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(parseInt(stat.value) / stat.max) * 100}%` }}
                    transition={{ duration: 1, delay: index * 0.05 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: stat.color }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}