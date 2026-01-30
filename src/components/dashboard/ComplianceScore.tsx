import { motion } from 'motion/react';
import { Shield, TrendingUp, AlertCircle } from 'lucide-react';
import type { DashboardCompliance } from '../../api/types';

interface ComplianceScoreProps {
  compliance: DashboardCompliance;
  darkMode?: boolean;
}

export function ComplianceScore({ compliance, darkMode = false }: ComplianceScoreProps) {
  const score = compliance.score;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className={`rounded-2xl border p-6 text-white shadow-lg ${
        darkMode 
          ? 'bg-gradient-to-br from-[#0A84FF] to-[#0051D5] border-[#0A84FF]/30' 
          : 'bg-gradient-to-br from-[#007AFF] to-[#0051D5] border-[#007AFF]/30'
      }`}
    >
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-5 h-5" />
        <h3 className="font-semibold">合规健康分</h3>
      </div>

      <div className="flex items-center justify-center mb-6">
        <div className="relative">
          <svg width="140" height="140" className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="70"
              cy="70"
              r="45"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="10"
              fill="none"
            />
            {/* Progress circle */}
            <motion.circle
              cx="70"
              cy="70"
              r="45"
              stroke="white"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
              style={{
                strokeDasharray: circumference,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-4xl font-bold">{score}</p>
              <p className="text-xs text-white/70">健康分</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70">文档合规率</span>
          <span className="font-semibold">{compliance.documentComplianceRate}%</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70">风险控制率</span>
          <span className="font-semibold">{compliance.riskControlRate}%</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70">流程规范度</span>
          <span className="font-semibold">{compliance.processStandardRate}%</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/20">
        <div className="flex items-center gap-2 text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>较上月提升 {compliance.monthDelta} 分</span>
        </div>
      </div>
    </motion.div>
  );
}
