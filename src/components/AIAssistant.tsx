import { useState, useEffect } from 'react';
import { DocumentEditor } from './ai-assistant/DocumentEditor';
import { AnnotationPanel } from './ai-assistant/AnnotationPanel';
import { LegalKnowledgeBase } from './ai-assistant/LegalKnowledgeBase';
import { ProgressTracker } from './ai-assistant/ProgressTracker';
import { Resizable } from 're-resizable';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, BookOpen, X, Lightbulb } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export interface Annotation {
  id: string;
  lineNumber: number;
  type: 'error' | 'warning' | 'suggestion' | 'learn';
  message: string;
  reference?: string;
  detail?: string;
}

export function AIAssistant() {
  const { darkMode } = useTheme();
  const [selectedAnnotation, setSelectedAnnotation] = useState<Annotation | null>(null);
  const [documentContent, setDocumentContent] = useState<string>('');
  const [editorWidth, setEditorWidth] = useState(60); // 百分比
  const [isMobile, setIsMobile] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'annotation' | 'knowledge'>('editor');
  const [showAnnotationSheet, setShowAnnotationSheet] = useState(false);

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 当选中批注时，在移动端自动打开底部面板
  useEffect(() => {
    if (isMobile && selectedAnnotation) {
      setShowAnnotationSheet(true);
    }
  }, [selectedAnnotation, isMobile]);

  // 移动端布局
  if (isMobile) {
    return (
      <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
        {/* Progress Tracker - 固定在顶部 */}
        <div className={`border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
          <ProgressTracker darkMode={darkMode} />
        </div>

        {/* Tab Navigation */}
        <div className={`border-b px-2 py-2 flex gap-2 overflow-x-auto ${darkMode ? 'border-[#3A3A3C] bg-[#1C1C1E]' : 'border-[#E5E5EA] bg-white'}`}>
          <button
            onClick={() => setMobileTab('editor')}
            className={`flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
              mobileTab === 'editor'
                ? 'bg-[#007AFF] text-white shadow-sm'
                : darkMode 
                  ? 'bg-[#2C2C2E] text-[#EBEBF5] active:bg-[#3A3A3C]'
                  : 'bg-[#F2F2F7] text-[#3C3C43] active:bg-[#E5E5EA]'
            }`}
          >
            <FileText className="w-4 h-4" />
            文档编辑
          </button>
          <button
            onClick={() => setMobileTab('annotation')}
            className={`flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
              mobileTab === 'annotation'
                ? 'bg-[#007AFF] text-white shadow-sm'
                : darkMode 
                  ? 'bg-[#2C2C2E] text-[#EBEBF5] active:bg-[#3A3A3C]'
                  : 'bg-[#F2F2F7] text-[#3C3C43] active:bg-[#E5E5EA]'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            智能批注
          </button>
          <button
            onClick={() => setMobileTab('knowledge')}
            className={`flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
              mobileTab === 'knowledge'
                ? 'bg-[#007AFF] text-white shadow-sm'
                : darkMode 
                  ? 'bg-[#2C2C2E] text-[#EBEBF5] active:bg-[#3A3A3C]'
                  : 'bg-[#F2F2F7] text-[#3C3C43] active:bg-[#E5E5EA]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            知识库
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {mobileTab === 'editor' && (
            <DocumentEditor
              content={documentContent}
              onContentChange={setDocumentContent}
              onAnnotationClick={setSelectedAnnotation}
              darkMode={darkMode}
            />
          )}
          {mobileTab === 'annotation' && (
            <div className="h-full overflow-y-auto">
              <AnnotationPanel
                selectedAnnotation={selectedAnnotation}
                onClose={() => setSelectedAnnotation(null)}
                darkMode={darkMode}
              />
            </div>
          )}
          {mobileTab === 'knowledge' && (
            <div className={`h-full overflow-y-auto ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
              <LegalKnowledgeBase darkMode={darkMode} />
            </div>
          )}
        </div>

        {/* Annotation Detail Bottom Sheet */}
        <AnimatePresence>
          {showAnnotationSheet && selectedAnnotation && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAnnotationSheet(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              />
              
              {/* Bottom Sheet */}
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className={`fixed inset-x-0 bottom-0 z-50 rounded-t-3xl shadow-2xl max-h-[70vh] flex flex-col ${darkMode ? 'bg-[#2C2C2E]' : 'bg-white'}`}
              >
                {/* Handle */}
                <div className={`flex items-center justify-center py-3 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <div className={`w-10 h-1 rounded-full ${darkMode ? 'bg-[#545456]' : 'bg-[#C7C7CC]'}`} />
                </div>

                {/* Header */}
                <div className={`px-4 py-3 border-b flex items-center justify-between ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      selectedAnnotation.type === 'error' ? 'bg-[#FF3B30]' :
                      selectedAnnotation.type === 'warning' ? 'bg-[#FF9500]' :
                      selectedAnnotation.type === 'suggestion' ? 'bg-[#007AFF]' :
                      'bg-[#AF52DE]'
                    }`} />
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
                      {selectedAnnotation.type === 'error' ? '错误' :
                       selectedAnnotation.type === 'warning' ? '警告' :
                       selectedAnnotation.type === 'suggestion' ? '建议' :
                       '学习点'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowAnnotationSheet(false)}
                    className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
                  >
                    <X className="w-5 h-5 text-[#8E8E93]" />
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                  <p className={`font-medium mb-2 ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
                    第 {selectedAnnotation.lineNumber} 行
                  </p>
                  <p className={`text-sm mb-4 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>
                    {selectedAnnotation.message}
                  </p>
                  {selectedAnnotation.detail && (
                    <div className={`rounded-xl p-4 mb-3 ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
                      <p className="text-xs font-medium text-[#8E8E93] mb-2">详细说明</p>
                      <p className={`text-sm leading-relaxed ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>
                        {selectedAnnotation.detail}
                      </p>
                    </div>
                  )}
                  {selectedAnnotation.reference && (
                    <div className={`border rounded-xl p-4 ${darkMode ? 'bg-[#1E3A5F] border-[#007AFF]/30' : 'bg-[#E5F3FF] border-[#007AFF]/20'}`}>
                      <p className="text-xs font-medium text-[#007AFF] mb-2">法律依据</p>
                      <p className={`text-sm ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
                        {selectedAnnotation.reference}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // 桌面端布局
  return (
    <div className={`h-full flex transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
      {/* Left: Document Editor (Resizable) */}
      <Resizable
        size={{ width: `${editorWidth}%`, height: '100%' }}
        onResizeStop={(e, direction, ref, d) => {
          const newWidth = editorWidth + (d.width / ref.parentElement!.offsetWidth) * 100;
          setEditorWidth(Math.min(Math.max(newWidth, 40), 70)); // 限制在40%-70%
        }}
        minWidth="40%"
        maxWidth="70%"
        enable={{
          top: false,
          right: true,
          bottom: false,
          left: false,
          topRight: false,
          bottomRight: false,
          bottomLeft: false,
          topLeft: false,
        }}
        handleStyles={{
          right: {
            width: '4px',
            right: '-2px',
            cursor: 'col-resize',
          },
        }}
        handleClasses={{
          right: 'hover:bg-[#007AFF] transition-colors',
        }}
        className={`border-r flex flex-col ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}
      >
        <DocumentEditor
          content={documentContent}
          onContentChange={setDocumentContent}
          onAnnotationClick={setSelectedAnnotation}
          darkMode={darkMode}
        />
      </Resizable>

      {/* Right: Annotation & Knowledge */}
      <div className="flex-1 flex flex-col">
        {/* Top: Progress Tracker */}
        <div className={`border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
          <ProgressTracker darkMode={darkMode} />
        </div>

        {/* Middle: Annotation Panel */}
        <div className={`flex-1 overflow-y-auto border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
          <AnnotationPanel
            selectedAnnotation={selectedAnnotation}
            onClose={() => setSelectedAnnotation(null)}
            darkMode={darkMode}
          />
        </div>

        {/* Bottom: Knowledge Base */}
        <div className={`h-64 overflow-y-auto ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
          <LegalKnowledgeBase darkMode={darkMode} />
        </div>
      </div>
    </div>
  );
}