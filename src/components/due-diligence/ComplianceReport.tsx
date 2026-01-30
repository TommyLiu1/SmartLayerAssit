import { motion } from 'motion/react';
import { FileCheck, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import type { DueComplianceItem } from '../../api/types';

interface ComplianceReportProps {
  items: DueComplianceItem[];
}

export function ComplianceReport({ items }: ComplianceReportProps) {
  const complianceItems = items;
  const statusConfig = {
    pass: {
      icon: CheckCircle,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
    },
    warning: {
      icon: AlertCircle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
    },
    fail: {
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-200',
    },
  };

  const passCount = complianceItems.filter((item) => item.status === 'pass').length;
  const complianceRate = Math.round((passCount / complianceItems.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white rounded-xl border border-slate-200 p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <FileCheck className="w-5 h-5 text-slate-600" />
        <div>
          <h3 className="font-semibold text-slate-900">合规检查</h3>
          <p className="text-sm text-slate-500">6项核心指标</p>
        </div>
      </div>

      {/* Overall Score */}
      <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-4 mb-4 border border-emerald-200">
        <div className="text-center">
          <p className="text-sm text-emerald-700 mb-1">合规率</p>
          <p className="text-3xl font-bold text-emerald-600">{complianceRate}%</p>
          <p className="text-xs text-emerald-600 mt-1">
            {passCount}/{complianceItems.length} 项通过
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-2">
        {complianceItems.map((item, index) => {
          const config = statusConfig[item.status as keyof typeof statusConfig];
          const Icon = config.icon;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-3 rounded-lg border ${config.bg} ${config.border}`}
            >
              <div className="flex items-start gap-2">
                <Icon className={`w-4 h-4 ${config.color} flex-shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-slate-900 mb-0.5">
                    {item.category}
                  </h4>
                  <p className="text-xs text-slate-600">{item.detail}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
