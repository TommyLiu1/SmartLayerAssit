import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Filter, Clock, AlertCircle } from 'lucide-react';
import type { Case } from '../../api/types';

interface CaseListProps {
  cases: Case[];
  selectedCase: Case | null;
  onSelectCase: (caseItem: Case) => void;
  onCreateCase: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  darkMode?: boolean;
}

export function CaseList({ cases, selectedCase, onSelectCase, onCreateCase, loading, error, onRetry, darkMode = false }: CaseListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.caseNumber.includes(searchQuery) ||
      c.client.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const statusConfig = {
    pending: { 
      label: '待处理', 
      color: darkMode ? 'bg-[#3A3A3C] text-[#EBEBF5]' : 'bg-slate-100 text-slate-700' 
    },
    'in-progress': { 
      label: '进行中', 
      color: darkMode ? 'bg-[#1C3A5E] text-[#0A84FF]' : 'bg-blue-100 text-blue-700' 
    },
    waiting: { 
      label: '等待中', 
      color: darkMode ? 'bg-[#3A3020] text-[#FF9F0A]' : 'bg-amber-100 text-amber-700' 
    },
    closed: { 
      label: '已结案', 
      color: darkMode ? 'bg-[#1E3A2F] text-[#30D158]' : 'bg-emerald-100 text-emerald-700' 
    },
  };

  const priorityConfig = {
    low: { color: darkMode ? 'border-[#48484A]' : 'border-slate-300', dot: darkMode ? 'bg-[#636366]' : 'bg-slate-400' },
    medium: { color: darkMode ? 'border-[#0A84FF]' : 'border-blue-300', dot: darkMode ? 'bg-[#0A84FF]' : 'bg-blue-500' },
    high: { color: darkMode ? 'border-[#FF9F0A]' : 'border-amber-300', dot: darkMode ? 'bg-[#FF9F0A]' : 'bg-amber-500' },
    urgent: { color: darkMode ? 'border-[#FF453A]' : 'border-red-300', dot: darkMode ? 'bg-[#FF453A]' : 'bg-red-500' },
  };

  return (
    <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-6 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-slate-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>案件管理</h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>共 {cases.length} 个案件</p>
          </div>
          <button
            onClick={onCreateCase}
            className="px-4 py-2 bg-[#0A84FF] text-white rounded-lg hover:bg-[#0051D5] transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            新建案件
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-[#636366]' : 'text-slate-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索案件编号、标题、客户..."
            className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A84FF] focus:border-transparent text-sm transition-colors ${
              darkMode 
                ? 'bg-[#2C2C2E] border-[#3A3A3C] text-white placeholder:text-[#636366]' 
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
            }`}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'in-progress', 'waiting', 'closed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === status
                  ? darkMode 
                    ? 'bg-[#0A84FF] text-white' 
                    : 'bg-blue-100 text-blue-700'
                  : darkMode 
                    ? 'bg-[#3A3A3C] text-[#EBEBF5] hover:bg-[#48484A]' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? '全部' : statusConfig[status as keyof typeof statusConfig].label}
            </button>
          ))}
        </div>
      </div>

      {/* Case List */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className={`text-sm p-4 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>加载中...</div>
        ) : error ? (
          <div className="p-4 space-y-3">
            <div className={`text-sm ${darkMode ? 'text-[#FF453A]' : 'text-red-600'}`}>加载失败：{error}</div>
            <button
              onClick={onRetry}
              className={`px-3 py-2 rounded-lg text-sm ${darkMode ? 'bg-[#0A84FF] text-white' : 'bg-slate-900 text-white'}`}
            >
              重试
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCases.map((caseItem, index) => {
            const status = statusConfig[caseItem.status];
            const priority = priorityConfig[caseItem.priority];

            return (
              <motion.div
                key={caseItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onSelectCase(caseItem)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedCase?.id === caseItem.id
                    ? darkMode 
                      ? 'border-[#0A84FF] bg-[#1C3A5E]' 
                      : 'border-blue-500 bg-blue-50'
                    : darkMode 
                      ? `${priority.color} bg-[#2C2C2E] hover:border-[#636366]` 
                      : `${priority.color} bg-white hover:border-slate-400`
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full ${priority.dot}`}></div>
                      <span className={`text-xs font-mono ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>{caseItem.caseNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </div>
                    <h3 className={`font-medium mb-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.title}</h3>
                    <div className={`flex items-center gap-3 text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>
                      <span>客户：{caseItem.client}</span>
                      <span>•</span>
                      <span>{caseItem.type}</span>
                    </div>
                  </div>
                </div>

                <div className={`flex items-center justify-between text-xs mb-2 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>
                  <span>负责人：{caseItem.lawyer}</span>
                  {caseItem.deadline && (
                    <div className={`flex items-center gap-1 ${darkMode ? 'text-[#FF9F0A]' : 'text-amber-600'}`}>
                      <Clock className="w-3 h-3" />
                      <span>{caseItem.deadline}</span>
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}>进度</span>
                    <span className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.progress}%</span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#3A3A3C]' : 'bg-slate-100'}`}>
                    <div
                      className="h-full bg-gradient-to-r from-[#0A84FF] to-[#0051D5] rounded-full transition-all"
                      style={{ width: `${caseItem.progress}%` }}
                    ></div>
                  </div>
                </div>
              </motion.div>
            );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
