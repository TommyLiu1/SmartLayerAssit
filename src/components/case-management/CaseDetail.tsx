import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, DollarSign, User, Clock, FileText, MessageSquare, Paperclip, CheckCircle } from 'lucide-react';
import type { Case, CaseActivity, CaseDocument } from '../../api/types';
import { api } from '../../api';

interface CaseDetailProps {
  case: Case;
  onClose: () => void;
  darkMode?: boolean;
}

export function CaseDetail({ case: caseItem, onClose, darkMode = false }: CaseDetailProps) {
  const [activities, setActivities] = useState<CaseActivity[]>([]);
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const [acts, docs] = await Promise.all([
          api.cases.activities(caseItem.id),
          api.cases.documents(caseItem.id),
        ]);
        if (!mounted) return;
        setActivities(acts);
        setDocuments(docs);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [caseItem.id]);

  const statusColors = {
    pending: darkMode ? 'bg-[#3A3A3C] text-[#EBEBF5]' : 'bg-slate-100 text-slate-700',
    'in-progress': darkMode ? 'bg-[#1C3A5E] text-[#0A84FF]' : 'bg-blue-100 text-blue-700',
    waiting: darkMode ? 'bg-[#3A3020] text-[#FF9F0A]' : 'bg-amber-100 text-amber-700',
    closed: darkMode ? 'bg-[#1E3A2F] text-[#30D158]' : 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-6 border-b ${
        darkMode 
          ? 'border-[#3A3A3C] bg-gradient-to-r from-[#1C3A5E] to-[#3A2E4A]' 
          : 'border-slate-200 bg-gradient-to-r from-blue-50 to-purple-50'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-sm font-mono ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-600'}`}>{caseItem.caseNumber}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[caseItem.status]}`}>
                {caseItem.status === 'in-progress' ? '进行中' : caseItem.status}
              </span>
            </div>
            <h2 className={`text-xl font-semibold mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.title}</h2>
            <p className={`text-sm ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-600'}`}>{caseItem.description}</p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-white/10' : 'hover:bg-white/50'}`}
          >
            <X className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-600'}`} />
          </button>
        </div>

        {/* Quick Info */}
        <div className="grid grid-cols-4 gap-3">
          <div className={`backdrop-blur-sm rounded-lg p-3 ${darkMode ? 'bg-white/10' : 'bg-white/60'}`}>
            <div className="flex items-center gap-2 mb-1">
              <User className={`w-4 h-4 ${darkMode ? 'text-[#0A84FF]' : 'text-blue-600'}`} />
              <span className={`text-xs ${darkMode ? 'text-[#EBEBF5]/70' : 'text-slate-600'}`}>客户</span>
            </div>
            <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.client}</p>
          </div>
          <div className={`backdrop-blur-sm rounded-lg p-3 ${darkMode ? 'bg-white/10' : 'bg-white/60'}`}>
            <div className="flex items-center gap-2 mb-1">
              <User className={`w-4 h-4 ${darkMode ? 'text-[#BF5AF2]' : 'text-purple-600'}`} />
              <span className={`text-xs ${darkMode ? 'text-[#EBEBF5]/70' : 'text-slate-600'}`}>负责律师</span>
            </div>
            <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.lawyer}</p>
          </div>
          <div className={`backdrop-blur-sm rounded-lg p-3 ${darkMode ? 'bg-white/10' : 'bg-white/60'}`}>
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className={`w-4 h-4 ${darkMode ? 'text-[#30D158]' : 'text-emerald-600'}`} />
              <span className={`text-xs ${darkMode ? 'text-[#EBEBF5]/70' : 'text-slate-600'}`}>标的额</span>
            </div>
            <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.amount}</p>
          </div>
          <div className={`backdrop-blur-sm rounded-lg p-3 ${darkMode ? 'bg-white/10' : 'bg-white/60'}`}>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className={`w-4 h-4 ${darkMode ? 'text-[#FF9F0A]' : 'text-amber-600'}`} />
              <span className={`text-xs ${darkMode ? 'text-[#EBEBF5]/70' : 'text-slate-600'}`}>截止日期</span>
            </div>
            <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{caseItem.deadline}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
          {/* Progress */}
          <div>
            <h3 className={`font-semibold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <CheckCircle className={`w-5 h-5 ${darkMode ? 'text-[#0A84FF]' : 'text-blue-600'}`} />
              案件进度
            </h3>
            <div className={`rounded-lg p-4 border ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-slate-600'}`}>整体完成度</span>
                <span className={`text-lg font-bold ${darkMode ? 'text-[#0A84FF]' : 'text-blue-600'}`}>{caseItem.progress}%</span>
              </div>
              <div className={`h-3 rounded-full overflow-hidden border ${darkMode ? 'bg-[#3A3A3C] border-[#48484A]' : 'bg-white border-slate-200'}`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${caseItem.progress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-[#0A84FF] to-[#0051D5] rounded-full"
                ></motion.div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div>
            <h3 className={`font-semibold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <Paperclip className={`w-5 h-5 ${darkMode ? 'text-[#BF5AF2]' : 'text-purple-600'}`} />
              相关文档 ({documents.length})
            </h3>
            <div className="space-y-2">
              {loading && documents.length === 0 && (
                <div className={`text-sm p-3 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>加载文档中...</div>
              )}
              {documents.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                    darkMode 
                      ? 'bg-[#2C2C2E] border-[#3A3A3C] hover:border-[#0A84FF] hover:bg-[#1C3A5E]' 
                      : 'bg-slate-50 border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FileText className={`w-8 h-8 ${darkMode ? 'text-[#0A84FF]' : 'text-blue-600'}`} />
                    <div>
                      <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{doc.name}</p>
                      <div className={`flex items-center gap-2 text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>
                        <span>{doc.type}</span>
                        <span>•</span>
                        <span>{doc.size}</span>
                        <span>•</span>
                        <span>{doc.date}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div>
            <h3 className={`font-semibold mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <Clock className={`w-5 h-5 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-600'}`} />
              活动记录
            </h3>
            <div className="relative">
              <div className={`absolute left-4 top-0 bottom-0 w-0.5 ${darkMode ? 'bg-[#3A3A3C]' : 'bg-slate-200'}`}></div>
              <div className="space-y-4">
                {loading && activities.length === 0 && (
                  <div className={`text-sm pl-10 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>加载活动中...</div>
                )}
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative pl-10"
                  >
                    <div className={`absolute left-2 w-4 h-4 rounded-full border-2 ${darkMode ? 'bg-[#0A84FF] border-[#1C1C1E]' : 'bg-blue-500 border-white'}`}></div>
                    <div className={`rounded-lg p-3 border ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>{activity.user}</span>
                        <span className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>{activity.time}</span>
                      </div>
                      <p className={`text-sm ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-600'}`}>{activity.content}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className={`p-4 border-t ${darkMode ? 'border-[#3A3A3C] bg-[#2C2C2E]' : 'border-slate-200 bg-slate-50'}`}>
        <div className="flex gap-2">
          <button className="flex-1 py-2 bg-[#0A84FF] text-white rounded-lg hover:bg-[#0051D5] transition-colors text-sm font-medium">
            更新进度
          </button>
          <button className={`flex-1 py-2 border rounded-lg transition-colors text-sm font-medium ${
            darkMode 
              ? 'border-[#3A3A3C] text-[#EBEBF5] hover:bg-[#3A3A3C]' 
              : 'border-slate-300 text-slate-700 hover:bg-white'
          }`}>
            添加备注
          </button>
        </div>
      </div>
    </div>
  );
}
