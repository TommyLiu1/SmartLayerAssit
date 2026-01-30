import { motion } from 'motion/react';
import { Calendar, CheckCircle, Clock, Circle } from 'lucide-react';
import type { DashboardTimelineEvent } from '../../api/types';

interface CaseTimelineProps {
  events: DashboardTimelineEvent[];
  darkMode?: boolean;
}

export function CaseTimeline({ events, darkMode = false }: CaseTimelineProps) {
  const timelineEvents = events;
  const statusConfig = {
    completed: {
      icon: CheckCircle,
      color: darkMode ? 'text-[#30D158]' : 'text-[#34C759]',
      bg: darkMode ? 'bg-[#1E3A2F]' : 'bg-[#E8F8EE]',
      border: darkMode ? 'border-[#30D158]' : 'border-[#34C759]',
    },
    upcoming: {
      icon: Clock,
      color: darkMode ? 'text-[#0A84FF]' : 'text-[#007AFF]',
      bg: darkMode ? 'bg-[#1C3A5E]' : 'bg-[#E5F3FF]',
      border: darkMode ? 'border-[#0A84FF]' : 'border-[#007AFF]',
    },
    scheduled: {
      icon: Calendar,
      color: darkMode ? 'text-[#BF5AF2]' : 'text-[#AF52DE]',
      bg: darkMode ? 'bg-[#3A2E4A]' : 'bg-[#F5EDFF]',
      border: darkMode ? 'border-[#BF5AF2]' : 'border-[#AF52DE]',
    },
    pending: {
      icon: Circle,
      color: 'text-[#8E8E93]',
      bg: darkMode ? 'bg-[#3A3A3C]' : 'bg-[#F2F2F7]',
      border: darkMode ? 'border-[#48484A]' : 'border-[#E5E5EA]',
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={`rounded-2xl border p-6 transition-colors ${
        darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'
      }`}
    >
      <div className="mb-6">
        <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>案件时间轴</h3>
        <p className={`text-sm mt-1 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>关键节点与进度追踪</p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className={`absolute left-4 top-0 bottom-0 w-0.5 ${darkMode ? 'bg-[#3A3A3C]' : 'bg-[#E5E5EA]'}`}></div>

        <div className="space-y-6">
          {timelineEvents.map((event, index) => {
            const config = statusConfig[event.status as keyof typeof statusConfig];
            const Icon = config.icon;

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative pl-12"
              >
                {/* Icon */}
                <div className={`absolute left-0 w-8 h-8 rounded-full ${config.bg} ${config.border} border-2 flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>

                {/* Content */}
                <div className={`rounded-xl p-4 border transition-colors ${
                  darkMode 
                    ? 'bg-[#3A3A3C] border-[#48484A]' 
                    : 'bg-[#F2F2F7] border-[#E5E5EA]'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className={`text-xs font-medium ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>{event.case}</span>
                      <h4 className={`font-medium mt-0.5 ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{event.title}</h4>
                    </div>
                    <span className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>{event.date}</span>
                  </div>
                  <p className={`text-sm ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>{event.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
