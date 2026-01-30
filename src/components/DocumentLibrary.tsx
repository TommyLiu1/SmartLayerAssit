import { useState } from 'react';
import { motion } from 'motion/react';
import { TemplateGallery } from './document-library/TemplateGallery';
import { AIGenerator } from './document-library/AIGenerator';
import { MyDocuments } from './document-library/MyDocuments';
import { Sparkles, FileText, FolderOpen } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export function DocumentLibrary() {
  const { darkMode } = useTheme();
  const [activeTab, setActiveTab] = useState<'templates' | 'ai-generate' | 'my-docs'>('templates');

  const tabs = [
    { id: 'templates', label: '文档模板', icon: FileText },
    { id: 'ai-generate', label: 'AI 生成', icon: Sparkles },
    { id: 'my-docs', label: '我的文档', icon: FolderOpen },
  ];

  return (
    <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
      {/* Header with Tabs */}
      <div className={`border-b px-6 pt-6 ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
        <div className="mb-4">
          <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>智能文档</h2>
          <p className="text-sm text-[#8E8E93] mt-1">专业法律文书模板 + AI 智能生成</p>
        </div>

        <div className="flex gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-t-xl text-sm font-medium transition-all flex items-center gap-2 relative ${
                  activeTab === tab.id
                    ? 'text-[#007AFF]'
                    : darkMode 
                      ? 'text-[#8E8E93] hover:text-white'
                      : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007AFF]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'templates' && <TemplateGallery darkMode={darkMode} />}
        {activeTab === 'ai-generate' && <AIGenerator darkMode={darkMode} />}
        {activeTab === 'my-docs' && <MyDocuments darkMode={darkMode} />}
      </div>
    </div>
  );
}