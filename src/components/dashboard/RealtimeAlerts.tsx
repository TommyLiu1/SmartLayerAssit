import { motion } from 'motion/react';
import { Bell, AlertTriangle, Clock, FileWarning } from 'lucide-react';
import type { DashboardAlert } from '../../api/types';

const iconMap: Record<string, any> = {
  urgent: AlertTriangle,
  warning: Clock,
  info: FileWarning,
};

interface RealtimeAlertsProps {
  alerts: DashboardAlert[];
  darkMode?: boolean;
}

export function RealtimeAlerts({ alerts, darkMode = false }: RealtimeAlertsProps) {
  const typeStyles = {
    urgent: darkMode 
      ? 'bg-[#3A2020] border-[#FF453A] text-[#FF453A]' 
      : 'bg-[#FFF1F0] border-[#FF3B30] text-[#FF3B30]',
    warning: darkMode 
      ? 'bg-[#3A3020] border-[#FF9F0A] text-[#FF9F0A]' 
      : 'bg-[#FFF8ED] border-[#FF9500] text-[#FF9500]',
    info: darkMode 
      ? 'bg-[#1C3A5E] border-[#0A84FF] text-[#0A84FF]' 
      : 'bg-[#E5F3FF] border-[#007AFF] text-[#007AFF]',
  };

  const iconBgStyles = {
    urgent: darkMode ? 'bg-[#FF453A]/20 text-[#FF453A]' : 'bg-[#FF3B30]/10 text-[#FF3B30]',
    warning: darkMode ? 'bg-[#FF9F0A]/20 text-[#FF9F0A]' : 'bg-[#FF9500]/10 text-[#FF9500]',
    info: darkMode ? 'bg-[#0A84FF]/20 text-[#0A84FF]' : 'bg-[#007AFF]/10 text-[#007AFF]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className={`rounded-2xl border p-6 transition-colors ${
        darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center relative ${
          darkMode ? 'bg-[#FF453A]/20' : 'bg-[#FF3B30]/10'
        }`}>
          <Bell className={`w-4 h-4 ${darkMode ? 'text-[#FF453A]' : 'text-[#FF3B30]'}`} />
          <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 ${
            darkMode ? 'bg-[#FF453A] border-[#2C2C2E]' : 'bg-[#FF3B30] border-white'
          }`}></div>
        </div>
        <div>
          <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>实时预警</h3>
          <p className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>{alerts.length} 条待处理</p>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert, index) => {
          const Icon = iconMap[alert.type] || FileWarning;
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`border rounded-xl p-3 ${typeStyles[alert.type as keyof typeof typeStyles]}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBgStyles[alert.type as keyof typeof iconBgStyles]}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm mb-1">{alert.title}</h4>
                  <p className="text-xs opacity-80 leading-relaxed">{alert.content}</p>
                  <p className="text-xs opacity-60 mt-1">{alert.time}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <button className={`w-full mt-4 py-2 text-sm font-medium transition-colors active:opacity-70 ${
        darkMode ? 'text-[#0A84FF] hover:text-[#409CFF]' : 'text-[#007AFF] hover:text-[#0051D5]'
      }`}>
        查看全部预警 →
      </button>
    </motion.div>
  );
}
