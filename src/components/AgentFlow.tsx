import { motion } from 'motion/react';
import { Search, Shield, FileCheck, Brain, Loader2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const agents = [
  {
    id: 'search',
    name: 'Search Agent',
    icon: Search,
    status: 'working',
    thought: '正在检索相关判例和法规...',
    color: 'blue',
  },
  {
    id: 'compliance',
    name: 'Compliance Agent',
    icon: Shield,
    status: 'working',
    thought: '对照《民法典》进行合规性审查...',
    color: 'emerald',
  },
  {
    id: 'risk',
    name: 'Risk Agent',
    icon: FileCheck,
    status: 'working',
    thought: '分析潜在法律风险点...',
    color: 'amber',
  },
  {
    id: 'orchestrator',
    name: 'Orchestrator',
    icon: Brain,
    status: 'coordinating',
    thought: '协调各智能体，整合分析结果...',
    color: 'purple',
  },
];

export function AgentFlow() {
  const { darkMode } = useTheme();
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`rounded-2xl shadow-2xl p-8 max-w-3xl w-full mx-4 ${darkMode ? 'bg-[#2C2C2E]' : 'bg-white'}`}
      >
        <div className="text-center mb-8">
          <h3 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Multi-Agent 协同分析中</h3>
          <p className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>多个智能体正在并行处理您的请求</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {agents.map((agent, index) => {
            const Icon = agent.icon;
            const colorClasses = {
              blue: darkMode ? 'bg-[#1E3A5F] text-blue-400' : 'bg-blue-100 text-blue-600',
              emerald: darkMode ? 'bg-[#1E3A2F] text-emerald-400' : 'bg-emerald-100 text-emerald-600',
              amber: darkMode ? 'bg-[#3A2E1E] text-amber-400' : 'bg-amber-100 text-amber-600',
              purple: darkMode ? 'bg-[#2E1E3F] text-purple-400' : 'bg-purple-100 text-purple-600',
            };

            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-xl p-4 border ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClasses[agent.color as keyof typeof colorClasses]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{agent.name}</h4>
                      <Loader2 className={`w-3 h-3 animate-spin ${darkMode ? 'text-[#8E8E93]' : 'text-slate-400'}`} />
                    </div>
                    <p className={`text-xs leading-relaxed ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-600'}`}>{agent.thought}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Connection Lines Animation */}
        <div className="mt-6 relative h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-full bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500 rounded-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
