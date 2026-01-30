import { useState, useRef, useEffect } from 'react';
import { ChatPane } from './ChatPane';
import { ContextPane } from './ContextPane';
import { MultiModalInput } from './MultiModalInput';
import { AgentFlow } from './AgentFlow';
import { Resizable } from 're-resizable';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, FileText, X, ChevronUp } from 'lucide-react';
import { api } from '../api';
import { useTheme } from '../contexts/ThemeContext';

export interface Message {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  attachment?: {
    type: 'file' | 'image' | 'audio';
    name: string;
    size: string;
  };
}

export interface ContextContent {
  type: 'idle' | 'document-preview' | 'risk-radar' | 'document-diff' | 'report';
  data?: any;
}

export function ChatCanvas() {
  const { darkMode } = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: '您好！我是您的 AI 法务助手。我可以帮您进行合同审查、尽职调查、法律咨询等工作。请告诉我您需要什么帮助？',
      timestamp: new Date(),
    },
  ]);
  
  const [contextContent, setContextContent] = useState<ContextContent>({ type: 'idle' });
  const [showAgentFlow, setShowAgentFlow] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [chatWidth, setChatWidth] = useState(50); // 百分比
  const [isMobile, setIsMobile] = useState(false);
  const [mobileView, setMobileView] = useState<'chat' | 'context'>('chat');
  const [showContextPanel, setShowContextPanel] = useState(false);

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSendMessage = async (content: string, files?: File[]) => {
    const first = files?.[0];
    const hasFiles = !!files && files.length > 0;
    const isAudio = first?.type?.startsWith('audio/');
    const isImage = first?.type?.startsWith('image/');

    // 添加用户消息（仅展示第一个附件）
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: content || (hasFiles ? `上传了 ${files!.length} 个文件` : ''),
      timestamp: new Date(),
      attachment: first
        ? {
            type: isAudio ? 'audio' : isImage ? 'image' : 'file',
            name: first.name + (files!.length > 1 ? ` 等(${files!.length})` : ''),
            size: `${(first.size / 1024).toFixed(1)} KB`,
          }
        : undefined,
    };
    setMessages((prev) => [...prev, userMessage]);

    let finishDelayMs: number | null = null;
    try {
      setIsProcessing(true);

      // 多模态上传：全面分析 -> 证据链/风险雷达/文档对比/舆情分析
      if (hasFiles) {
        const res = await api.ai.multimodalIngest({ content, files });

        setContextContent({
          type: 'report',
          data: res,
        });
        if (isMobile) setShowContextPanel(true);

        // 构建分析结果摘要
        const analysisItems: string[] = [];
        analysisItems.push(`📊 证据链图谱：${res.graph.nodes.length} 个实体，${res.graph.edges.length} 个关系`);
        
        if (res.riskRadar) {
          const riskLevel = res.riskRadar.overallScore >= 70 ? '低风险' : res.riskRadar.overallScore >= 50 ? '中风险' : '高风险';
          analysisItems.push(`🛡️ 风险评估：${res.riskRadar.overallScore}/100（${riskLevel}）`);
        }
        
        if (res.documentDiff) {
          analysisItems.push(`📝 文档对比：${res.documentDiff.summary.riskCount} 处风险，${res.documentDiff.summary.suggestions} 条优化建议`);
        }
        
        if (res.sentimentAnalysis) {
          const sentimentMap: Record<string, string> = { positive: '正面', negative: '负面', neutral: '中性', mixed: '混合' };
          analysisItems.push(`📈 舆情分析：整体倾向 ${sentimentMap[res.sentimentAnalysis.overallSentiment] || '未知'}`);
        }

        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: `✅ 已完成全面法务分析！\n\n${analysisItems.join('\n')}\n\n` +
            (res.neo4j.ok 
              ? `💾 数据已同步至知识库（Neo4j）` 
              : res.neo4j.skipped 
                ? `ℹ️ Neo4j 已跳过：${res.neo4j.reason}` 
                : `⚠️ Neo4j 写入失败：${res.neo4j.reason}`) +
            `\n\n请查看右侧面板了解详细分析结果。`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMsg]);
        return;
      }

      // 合同审查：改为后端事件序列驱动（复用现有交互体验）
      if (content.includes('合同')) {
        finishDelayMs = await startContractReviewFlow({ content });
        return;
      }

      // 普通对话：调用后端
      const chatRes = await api.ai.chat(content);
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: chatRes.reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (e: any) {
      const errMsg: Message = {
        id: (Date.now() + 2).toString(),
        type: 'system',
        content: `请求失败：${e?.message || 'unknown'}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      if (finishDelayMs != null) {
        setTimeout(() => {
          setIsProcessing(false);
          setShowAgentFlow(false);
        }, finishDelayMs + 200);
      } else {
        setIsProcessing(false);
      }
    }
  };

  const startContractReviewFlow = async (payload: { content?: string; filename?: string }) => {
    const res = await api.ai.contractReview(payload);

    // Schedule events according to delayMs (they are absolute delays in backend demo)
    let maxDelay = 0;
    for (const ev of res.events) {
      maxDelay = Math.max(maxDelay, ev.delayMs);
      setTimeout(() => {
        if (ev.kind === 'system') {
          const systemMsg: Message = {
            id: Date.now().toString(),
            type: 'system',
            content: ev.payload.content,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, systemMsg]);
          return;
        }

        if (ev.kind === 'message') {
          if (ev.payload.type === 'ai' && ev.payload.content?.includes('正在启动多智能体')) {
            setShowAgentFlow(true);
          }
          if (ev.payload.type === 'ai' && ev.payload.content?.includes('✅')) {
            setShowAgentFlow(false);
          }
          const msg: Message = {
            id: Date.now().toString(),
            type: ev.payload.type || 'ai',
            content: ev.payload.content,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, msg]);
          return;
        }

        if (ev.kind === 'context') {
          setContextContent({ type: ev.payload.type, data: ev.payload.data });
          if (isMobile) setShowContextPanel(true);
          // last context event turns off processing in previous version, keep consistent
        }
      }, ev.delayMs);
    }
    return maxDelay;
  };

  // 移动端布局
  if (isMobile) {
    return (
      <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
        {/* Agent Flow Overlay */}
        {showAgentFlow && <AgentFlow />}

        {/* Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatPane messages={messages} isProcessing={isProcessing} darkMode={darkMode} />
          <MultiModalInput onSend={handleSendMessage} disabled={isProcessing} darkMode={darkMode} />
        </div>

        {/* Context Bottom Sheet */}
        <AnimatePresence>
          {showContextPanel && contextContent.type !== 'idle' && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowContextPanel(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              />
              
              {/* Bottom Sheet */}
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className={`fixed inset-x-0 bottom-0 z-50 rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col ${darkMode ? 'bg-[#2C2C2E]' : 'bg-white'}`}
              >
                {/* Handle */}
                <div className={`flex items-center justify-center py-3 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <div className={`w-10 h-1 rounded-full ${darkMode ? 'bg-[#48484A]' : 'bg-[#C7C7CC]'}`} />
                </div>

                {/* Header */}
                <div className={`px-4 py-3 border-b flex items-center justify-between ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>分析结果</h3>
                  <button
                    onClick={() => setShowContextPanel(false)}
                    className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
                  >
                    <X className={`w-5 h-5 ${darkMode ? 'text-[#AEAEB2]' : 'text-[#8E8E93]'}`} />
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                  <ContextPane content={contextContent} darkMode={darkMode} />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Floating Action Button - Show when context available */}
        {contextContent.type !== 'idle' && !showContextPanel && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={() => setShowContextPanel(true)}
            className="fixed bottom-20 right-4 w-14 h-14 bg-[#007AFF] rounded-full shadow-lg flex items-center justify-center text-white z-30 active:scale-95 transition-transform"
          >
            <FileText className="w-6 h-6" />
            {contextContent.data?.detectedIssues && (
              <span className="absolute -top-1 -right-1 w-6 h-6 bg-[#FF3B30] rounded-full text-xs font-bold flex items-center justify-center">
                {contextContent.data.detectedIssues}
              </span>
            )}
          </motion.button>
        )}
      </div>
    );
  }

  // 桌面端布局
  return (
    <div className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}>
      {/* Agent Flow Overlay */}
      {showAgentFlow && <AgentFlow />}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Chat Pane - Resizable */}
        <Resizable
          size={{ width: `${chatWidth}%`, height: '100%' }}
          onResizeStop={(e, direction, ref, d) => {
            const newWidth = chatWidth + (d.width / ref.parentElement!.offsetWidth) * 100;
            setChatWidth(Math.min(Math.max(newWidth, 30), 70)); // 限制在30%-70%
          }}
          minWidth="30%"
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
          className={`border-r flex flex-col transition-colors ${darkMode ? 'border-[#3A3A3C] bg-[#1C1C1E]' : 'border-[#E5E5EA] bg-white'}`}
        >
          <ChatPane messages={messages} isProcessing={isProcessing} darkMode={darkMode} />
          <MultiModalInput onSend={handleSendMessage} disabled={isProcessing} darkMode={darkMode} />
        </Resizable>

        {/* Right: Context Pane */}
        <div className={`flex-1 overflow-hidden transition-colors ${darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}>
          <ContextPane content={contextContent} darkMode={darkMode} />
        </div>
      </div>
    </div>
  );
}