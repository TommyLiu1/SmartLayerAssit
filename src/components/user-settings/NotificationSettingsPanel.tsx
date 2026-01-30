import { motion } from 'motion/react';
import { ArrowLeft, Bell, Mail, MessageSquare, AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { SystemSettings } from '../../api/types';
import { api } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

interface NotificationSettingsPanelProps {
  settings: SystemSettings | null;
  onBack: () => void;
  onUpdate: (settings: SystemSettings) => void;
}

export function NotificationSettingsPanel({ settings, onBack, onUpdate }: NotificationSettingsPanelProps) {
  const { darkMode } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    notifications: settings?.notifications ?? true,
    emailNotifications: settings?.emailNotifications ?? true,
    caseUpdates: settings?.caseUpdates ?? true,
    riskAlerts: settings?.riskAlerts ?? true,
    documentReminders: settings?.documentReminders ?? true,
  });

  const handleSave = async (key: string, value: boolean) => {
    const newFormData = { ...formData, [key]: value };
    setFormData(newFormData);
    
    setIsSaving(true);
    try {
      const updated = await api.users.updateSettings({ [key]: value });
      onUpdate(updated);
    } catch (err) {
      setFormData(formData);
      console.error('更新设置失败:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const Toggle = ({ checked, onChange, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
    <button
      onClick={() => onChange(!checked)}
      disabled={isSaving || disabled}
      className={`w-12 h-7 rounded-full transition-colors ${
        checked ? 'bg-[#34C759]' : darkMode ? 'bg-[#3A3A3C]' : 'bg-[#E5E5EA]'
      } disabled:opacity-50`}
    >
      <motion.div
        animate={{ x: checked ? 20 : 2 }}
        className="w-6 h-6 bg-white rounded-full my-0.5 shadow-sm"
      />
    </button>
  );

  const sectionBg = darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]';

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className={`absolute inset-0 flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}
    >
      {/* Header */}
      <div className={`flex items-center gap-3 p-4 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
        <button
          onClick={onBack}
          className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-[#2C2C2E]' : 'hover:bg-[#F2F2F7]'}`}
        >
          <ArrowLeft className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
        </button>
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>通知偏好</h3>
        {isSaving && <Loader2 className="w-4 h-4 animate-spin text-[#0A84FF] ml-auto" />}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 主开关 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">通知总开关</h4>
          
          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#8E8E93]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>推送通知</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">接收系统推送通知</p>
              </div>
            </div>
            <Toggle
              checked={formData.notifications}
              onChange={(v) => handleSave('notifications', v)}
            />
          </div>

          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#8E8E93]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>邮件通知</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">通过邮件接收重要通知</p>
              </div>
            </div>
            <Toggle
              checked={formData.emailNotifications}
              onChange={(v) => handleSave('emailNotifications', v)}
              disabled={!formData.notifications}
            />
          </div>
        </div>

        {/* 通知类型 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">通知类型</h4>
          
          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-[#0A84FF]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>案件更新</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">案件状态变更、新评论等</p>
              </div>
            </div>
            <Toggle
              checked={formData.caseUpdates}
              onChange={(v) => handleSave('caseUpdates', v)}
              disabled={!formData.notifications}
            />
          </div>

          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#FF9F0A]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>风险预警</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">合规风险、截止日期提醒</p>
              </div>
            </div>
            <Toggle
              checked={formData.riskAlerts}
              onChange={(v) => handleSave('riskAlerts', v)}
              disabled={!formData.notifications}
            />
          </div>

          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-[#30D158]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>文档提醒</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">文档审批、到期提醒</p>
              </div>
            </div>
            <Toggle
              checked={formData.documentReminders}
              onChange={(v) => handleSave('documentReminders', v)}
              disabled={!formData.notifications}
            />
          </div>
        </div>

        {/* 提示信息 */}
        {!formData.notifications && (
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-[#3A3020]' : 'bg-[#FFF3CD]'}`}>
            <p className={`text-sm ${darkMode ? 'text-[#FF9F0A]' : 'text-[#856404]'}`}>
              推送通知已关闭，您可能会错过重要的系统消息。建议开启通知以便及时了解案件进展。
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
