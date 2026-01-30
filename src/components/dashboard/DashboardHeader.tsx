import { motion } from 'motion/react';
import { Briefcase, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import type { DashboardStat } from '../../api/types';

const iconConfig: Record<string, { icon: any; color: string; bgLight: string; bgDark: string }> = {
  '进行中案件': { icon: Briefcase, color: '#0A84FF', bgLight: 'bg-[#E5F3FF]', bgDark: 'bg-[#1C3A5E]' },
  '活跃律师': { icon: Users, color: '#30D158', bgLight: 'bg-[#E8F8EE]', bgDark: 'bg-[#1E3A2F]' },
  '本月处理量': { icon: TrendingUp, color: '#BF5AF2', bgLight: 'bg-[#F5EDFF]', bgDark: 'bg-[#3A2E4A]' },
  '高风险预警': { icon: AlertTriangle, color: '#FF9F0A', bgLight: 'bg-[#FFF8ED]', bgDark: 'bg-[#3A3020]' },
};

interface DashboardHeaderProps {
  stats: DashboardStat[];
  darkMode?: boolean;
}

export function DashboardHeader({ stats, darkMode = false }: DashboardHeaderProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      {stats.map((stat, index) => {
        const config = iconConfig[stat.label] || { icon: Briefcase, color: '#0A84FF', bgLight: 'bg-[#E5F3FF]', bgDark: 'bg-[#1C3A5E]' };
        const Icon = config.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`rounded-2xl border p-4 lg:p-6 transition-all ${
              darkMode 
                ? 'bg-[#2C2C2E] border-[#3A3A3C] hover:bg-[#3A3A3C]' 
                : 'bg-white border-[#E5E5EA] hover:shadow-lg'
            }`}
          >
            <div className="flex items-start justify-between mb-3 lg:mb-4">
              <div 
                className={`w-10 h-10 lg:w-12 lg:h-12 rounded-2xl flex items-center justify-center shadow-sm ${darkMode ? config.bgDark : config.bgLight}`} 
                style={{ color: config.color }}
              >
                <Icon className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <span
                className={`text-xs font-semibold px-2 lg:px-2.5 py-1 rounded-full ${
                  stat.trend === 'up'
                    ? darkMode ? 'bg-[#1E3A2F] text-[#30D158]' : 'bg-[#E8F8EE] text-[#34C759]'
                    : stat.trend === 'down'
                    ? darkMode ? 'bg-[#3A2020] text-[#FF453A]' : 'bg-[#FFF1F0] text-[#FF3B30]'
                    : darkMode ? 'bg-[#3A3A3C] text-[#8E8E93]' : 'bg-[#F2F2F7] text-[#8E8E93]'
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className={`text-2xl lg:text-3xl font-semibold mb-1 ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{stat.value}</p>
            <p className={`text-xs lg:text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>{stat.label}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
