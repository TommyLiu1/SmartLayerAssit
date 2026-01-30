import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles } from 'lucide-react';
import type { Case, CaseCreate } from '../../api/types';
import { api } from '../../api';

interface CreateCaseModalProps {
  onClose: () => void;
  onCreated: (newCase: Case) => void;
  darkMode?: boolean;
}

export function CreateCaseModal({ onClose, onCreated, darkMode = false }: CreateCaseModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    client: '',
    type: '合同纠纷',
    priority: 'medium' as const,
    lawyer: '张律师',
    amount: '',
    deadline: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setSubmitting(true);
      const payload: CaseCreate = {
        title: formData.title,
        client: formData.client,
        type: formData.type,
        priority: formData.priority,
        lawyer: formData.lawyer,
        amount: formData.amount || undefined,
        deadline: formData.deadline || undefined,
        description: formData.description,
      };
      const created = await api.cases.create(payload);
      onCreated(created);
    } catch (err: any) {
      setError(err?.message || '创建失败');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A84FF] transition-colors ${
    darkMode 
      ? 'bg-[#2C2C2E] border-[#3A3A3C] text-white placeholder:text-[#636366]' 
      : 'border-slate-300 text-slate-900'
  }`;

  const labelClass = `block text-sm font-medium mb-2 ${darkMode ? 'text-[#EBEBF5]' : 'text-slate-700'}`;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden ${
          darkMode ? 'bg-[#1C1C1E]' : 'bg-white'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2] px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <h2 className="text-lg font-semibold">创建新案件</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {error && (
            <div className={`mb-4 p-3 rounded-lg border text-sm ${
              darkMode 
                ? 'bg-[#3A2020] border-[#FF453A] text-[#FF453A]' 
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {error}
            </div>
          )}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className={labelClass}>案件标题 *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="例：甲公司技术服务合同纠纷"
                className={inputClass}
              />
            </div>

            {/* Client & Type */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>委托人 *</label>
                <input
                  type="text"
                  required
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  placeholder="客户名称"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>案件类型 *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className={inputClass}
                >
                  <option>合同纠纷</option>
                  <option>劳动争议</option>
                  <option>知识产权</option>
                  <option>公司诉讼</option>
                  <option>其他</option>
                </select>
              </div>
            </div>

            {/* Priority & Lawyer */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>优先级 *</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className={inputClass}
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                  <option value="urgent">紧急</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>负责律师 *</label>
                <select
                  value={formData.lawyer}
                  onChange={(e) => setFormData({ ...formData, lawyer: e.target.value })}
                  className={inputClass}
                >
                  <option>张律师</option>
                  <option>李律师</option>
                  <option>王律师</option>
                  <option>陈律师</option>
                </select>
              </div>
            </div>

            {/* Amount & Deadline */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>标的额</label>
                <input
                  type="text"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="例：100万元"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>截止日期</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>案件描述</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="简要描述案件情况..."
                rows={4}
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Actions */}
          <div className={`flex gap-3 mt-6 pt-6 border-t ${darkMode ? 'border-[#3A3A3C]' : 'border-slate-200'}`}>
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2.5 border rounded-lg font-medium transition-colors ${
                darkMode 
                  ? 'border-[#3A3A3C] text-[#EBEBF5] hover:bg-[#2C2C2E]' 
                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2] text-white rounded-lg hover:opacity-90 transition-opacity font-medium disabled:opacity-60"
            >
              {submitting ? '创建中...' : '创建案件'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
