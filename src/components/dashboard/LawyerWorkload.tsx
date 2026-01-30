import { motion } from 'motion/react';
import { User } from 'lucide-react';
import type { DashboardLawyer } from '../../api/types';

interface LawyerWorkloadProps {
  lawyers: DashboardLawyer[];
  darkMode?: boolean;
}

export function LawyerWorkload({ lawyers, darkMode = false }: LawyerWorkloadProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className={`rounded-2xl border p-6 transition-colors ${
        darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'
      }`}
    >
      <div className="mb-6">
        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>律师工作负载</h3>
        <p className={`text-sm mt-1 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>实时监控团队成员工作状态</p>
      </div>

      <div className="space-y-4">
        {lawyers.map((lawyer, index) => {
          const workloadPercent = (lawyer.cases / lawyer.capacity) * 100;
          const isOverloaded = workloadPercent > 80;

          return (
            <motion.div
              key={lawyer.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`border rounded-xl p-4 transition-colors ${
                darkMode 
                  ? 'border-[#3A3A3C] hover:border-[#48484A]' 
                  : 'border-[#E5E5EA] hover:border-[#C7C7CC]'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                  darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'
                }`}>
                  {lawyer.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className={`font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{lawyer.name}</h4>
                    <span className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>
                      {lawyer.cases}/{lawyer.capacity} 案件
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1">
                      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]'}`}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${workloadPercent}%` }}
                          transition={{ duration: 1, delay: index * 0.05 }}
                          className={`h-full rounded-full ${
                            isOverloaded 
                              ? darkMode ? 'bg-[#FF453A]' : 'bg-[#FF3B30]' 
                              : darkMode ? 'bg-[#34C759]' : 'bg-[#34C759]'
                          }`}
                        />
                      </div>
                    </div>
                    <span className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>
                      效率 {lawyer.efficiency}%
                    </span>
                  </div>
                </div>
              </div>

              {isOverloaded && (
                <div className={`mt-2 px-3 py-1.5 border rounded-lg ${
                  darkMode 
                    ? 'bg-[#3A3020] border-[#FF9F0A]' 
                    : 'bg-[#FFF8ED] border-[#FF9500]'
                }`}>
                  <p className={`text-xs ${darkMode ? 'text-[#FF9F0A]' : 'text-[#FF9500]'}`}>
                    ⚠️ 工作负载较高，建议重新分配任务
                  </p>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
