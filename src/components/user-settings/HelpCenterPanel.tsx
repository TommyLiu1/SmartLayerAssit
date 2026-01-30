import { motion } from 'motion/react';
import { ArrowLeft, Book, MessageCircle, FileQuestion, ExternalLink, Mail, Phone, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface HelpCenterPanelProps {
  onBack: () => void;
}

const faqs = [
  {
    question: '如何上传合同进行审核？',
    answer: '在智能对话页面，点击输入框左侧的附件按钮，选择需要上传的合同文件（支持 PDF、Word、图片等格式），系统会自动进行 AI 审核分析。',
  },
  {
    question: '如何进行企业尽职调查？',
    answer: '进入"尽职调查"页面，在搜索框中输入企业名称，系统会自动收集该企业的工商信息、诉讼案件、关联关系等数据，并生成风险评估报告。',
  },
  {
    question: 'AI 助手可以帮我做什么？',
    answer: 'AI 助手可以帮您解答法律问题、审核合同、生成法律文书、进行案例检索、提供合规建议等。您可以通过智能对话直接与 AI 交流。',
  },
  {
    question: '如何导出生成的法律文书？',
    answer: '在文档库中找到需要导出的文书，点击右侧的下载按钮，可以选择导出为 Word 或 PDF 格式。',
  },
  {
    question: '案件管理如何使用？',
    answer: '在"案件管理"页面可以创建新案件，记录案件信息、上传相关文档、跟踪进度等。系统会自动提醒重要节点和截止日期。',
  },
  {
    question: '如何修改个人信息和密码？',
    answer: '点击右上角的用户头像，在弹出的面板中可以修改个人信息。点击"安全与隐私"可以修改登录密码。',
  },
];

export function HelpCenterPanel({ onBack }: HelpCenterPanelProps) {
  const { darkMode } = useTheme();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const sectionBg = darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]';
  const hoverBg = darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#E5E5EA]';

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
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>帮助中心</h3>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 快速入口 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">快速帮助</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <a
              href="#"
              className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors ${sectionBg} ${hoverBg}`}
            >
              <Book className="w-6 h-6 text-[#0A84FF]" />
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>使用指南</span>
            </a>
            <a
              href="#"
              className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors ${sectionBg} ${hoverBg}`}
            >
              <FileQuestion className="w-6 h-6 text-[#FF9F0A]" />
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>常见问题</span>
            </a>
          </div>
        </div>

        {/* FAQ */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">常见问题</h4>
          
          <div className="space-y-2">
            {faqs.map((faq, index) => (
              <div key={index} className={`rounded-xl overflow-hidden ${sectionBg}`}>
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className={`text-sm font-medium pr-4 ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{faq.question}</span>
                  {expandedFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-[#8E8E93] flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#8E8E93] flex-shrink-0" />
                  )}
                </button>
                {expandedFaq === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4"
                  >
                    <p className={`text-sm leading-relaxed ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>{faq.answer}</p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 联系我们 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">联系我们</h4>
          
          <div className="space-y-2">
            <a
              href="mailto:support@legalai.com"
              className={`flex items-center gap-3 p-4 rounded-xl transition-colors ${sectionBg} ${hoverBg}`}
            >
              <Mail className="w-5 h-5 text-[#0A84FF]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>邮件支持</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">support@legalai.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#8E8E93]" />
            </a>

            <a
              href="tel:400-888-8888"
              className={`flex items-center gap-3 p-4 rounded-xl transition-colors ${sectionBg} ${hoverBg}`}
            >
              <Phone className="w-5 h-5 text-[#30D158]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>电话支持</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">400-888-8888（工作日 9:00-18:00）</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#8E8E93]" />
            </a>

            <a
              href="#"
              className={`flex items-center gap-3 p-4 rounded-xl transition-colors ${sectionBg} ${hoverBg}`}
            >
              <MessageCircle className="w-5 h-5 text-[#FF9F0A]" />
              <div className="flex-1">
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>在线客服</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">实时在线解答您的问题</p>
              </div>
              <ExternalLink className="w-4 h-4 text-[#8E8E93]" />
            </a>
          </div>
        </div>

        {/* 版本信息 */}
        <div className={`pt-4 border-t text-center ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
          <p className="text-xs text-[#8E8E93]">AI 法务系统 v1.0.0</p>
          <p className="text-xs text-[#8E8E93] mt-1">© 2026 LegalAI. All rights reserved.</p>
        </div>
      </div>
    </motion.div>
  );
}
