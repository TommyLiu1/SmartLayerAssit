import { motion } from 'motion/react';
import { ArrowLeft, Moon, Sun, Globe, Clock, Bot, Save as SaveIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { SystemSettings } from '../../api/types';
import { api } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

interface SystemSettingsPanelProps {
  settings: SystemSettings | null;
  onBack: () => void;
  onUpdate: (settings: SystemSettings) => void;
}

const languages = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-TW', label: '繁體中文' },
  { value: 'en-US', label: 'English' },
];

const timezones = [
  { value: 'Asia/Shanghai', label: '中国标准时间 (UTC+8)' },
  { value: 'Asia/Tokyo', label: '日本标准时间 (UTC+9)' },
  { value: 'America/New_York', label: '美国东部时间 (UTC-5)' },
  { value: 'Europe/London', label: '格林威治标准时间 (UTC+0)' },
];

const aiModels = [
  { value: 'glm-4-flash', label: 'GLM-4-Flash（快速）' },
  { value: 'glm-4', label: 'GLM-4（标准）' },
  { value: 'glm-4-plus', label: 'GLM-4-Plus（高级）' },
  { value: 'gpt-4o', label: 'GPT-4o（OpenAI）' },
];

export function SystemSettingsPanel({ settings, onBack, onUpdate }: SystemSettingsPanelProps) {
  const { darkMode, setDarkMode: setThemeDarkMode } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    darkMode: settings?.darkMode ?? false,
    language: settings?.language ?? 'zh-CN',
    timezone: settings?.timezone ?? 'Asia/Shanghai',
    aiModel: settings?.aiModel ?? 'glm-4-flash',
    autoSave: settings?.autoSave ?? true,
  });

  const handleSave = async (key: string, value: any) => {
    const newFormData = { ...formData, [key]: value };
    setFormData(newFormData);
    
    // 立即更新主题
    if (key === 'darkMode') {
      setThemeDarkMode(value);
    }
    
    setIsSaving(true);
    try {
      const updated = await api.users.updateSettings({ [key]: value });
      onUpdate(updated);
    } catch (err) {
      // 回滚
      setFormData(formData);
      if (key === 'darkMode') {
        setThemeDarkMode(!value);
      }
      console.error('更新设置失败:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      disabled={isSaving}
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
  const selectBg = darkMode ? 'bg-[#3A3A3C] text-white' : 'bg-white text-[#1C1C1E]';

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
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>系统设置</h3>
        {isSaving && <Loader2 className="w-4 h-4 animate-spin text-[#0A84FF] ml-auto" />}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 外观设置 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">外观</h4>
          
          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              {formData.darkMode ? (
                <Moon className="w-5 h-5 text-[#8E8E93]" />
              ) : (
                <Sun className="w-5 h-5 text-[#8E8E93]" />
              )}
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>深色模式</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">使用深色主题减少眼睛疲劳</p>
              </div>
            </div>
            <Toggle
              checked={formData.darkMode}
              onChange={(v) => handleSave('darkMode', v)}
            />
          </div>
        </div>

        {/* 语言和地区 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">语言和地区</h4>
          
          <div className={`p-4 rounded-xl space-y-4 ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#8E8E93]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>语言</span>
                <select
                  value={formData.language}
                  onChange={(e) => handleSave('language', e.target.value)}
                  disabled={isSaving}
                  className={`mt-2 w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] disabled:opacity-50 ${selectBg}`}
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-xl space-y-4 ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#8E8E93]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>时区</span>
                <select
                  value={formData.timezone}
                  onChange={(e) => handleSave('timezone', e.target.value)}
                  disabled={isSaving}
                  className={`mt-2 w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] disabled:opacity-50 ${selectBg}`}
                >
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* AI 设置 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">AI 助手</h4>
          
          <div className={`p-4 rounded-xl space-y-4 ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Bot className="w-5 h-5 text-[#8E8E93]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>默认 AI 模型</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">选择对话时使用的 AI 模型</p>
                <select
                  value={formData.aiModel}
                  onChange={(e) => handleSave('aiModel', e.target.value)}
                  disabled={isSaving}
                  className={`mt-2 w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] disabled:opacity-50 ${selectBg}`}
                >
                  {aiModels.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={`flex items-center justify-between p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <SaveIcon className="w-5 h-5 text-[#8E8E93]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>自动保存</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">自动保存文档编辑内容</p>
              </div>
            </div>
            <Toggle
              checked={formData.autoSave}
              onChange={(v) => handleSave('autoSave', v)}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
