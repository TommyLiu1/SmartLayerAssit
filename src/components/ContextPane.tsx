import { useState } from 'react';
import { ContextContent } from './ChatCanvas';
import { RiskRadar } from './RiskRadar';
import { DocumentDiff } from './DocumentDiff';
import { FileSearch, Sparkles, Network, Shield, FileText, TrendingUp, ChevronRight, AlertTriangle, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ContextPaneProps {
  content: ContextContent;
  darkMode?: boolean;
}

type ReportTab = 'graph' | 'risk' | 'diff' | 'sentiment';

export function ContextPane({ content, darkMode = false }: ContextPaneProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>('graph');

  if (content.type === 'idle') {
    return (
      <div className={`h-full flex items-center justify-center transition-colors ${darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}>
        <div className="text-center space-y-4 px-8">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${darkMode ? 'bg-[#3A3A3C]' : 'bg-slate-200'}`}>
            <Sparkles className={`w-10 h-10 ${darkMode ? 'text-[#636366]' : 'text-slate-400'}`} />
          </div>
          <div>
            <h3 className={`font-medium mb-2 ${darkMode ? 'text-white' : 'text-slate-700'}`}>A2UI 动态画布</h3>
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>
              此区域将根据 AI 分析结果<br />动态渲染专业组件
            </p>
          </div>
          <div className="pt-4 flex flex-wrap gap-2 justify-center">
            <span className={`px-3 py-1 rounded-full text-xs border ${darkMode ? 'bg-[#3A3A3C] text-white border-[#48484A]' : 'bg-white text-slate-600 border-slate-200'}`}>
              证据链图谱
            </span>
            <span className={`px-3 py-1 rounded-full text-xs border ${darkMode ? 'bg-[#3A3A3C] text-white border-[#48484A]' : 'bg-white text-slate-600 border-slate-200'}`}>
              风险雷达
            </span>
            <span className={`px-3 py-1 rounded-full text-xs border ${darkMode ? 'bg-[#3A3A3C] text-white border-[#48484A]' : 'bg-white text-slate-600 border-slate-200'}`}>
              文档对比
            </span>
            <span className={`px-3 py-1 rounded-full text-xs border ${darkMode ? 'bg-[#3A3A3C] text-white border-[#48484A]' : 'bg-white text-slate-600 border-slate-200'}`}>
              舆情分析
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (content.type === 'document-preview') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full p-6"
      >
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileSearch className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-slate-900">文档分析中</h3>
              <p className="text-sm text-slate-500">{content.data?.fileName}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <span className="text-sm text-slate-600">页数</span>
              <span className="font-medium text-slate-900">{content.data?.pages} 页</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <span className="text-sm text-slate-600">检测到的风险点</span>
              <span className="font-medium text-amber-600">{content.data?.detectedIssues} 处</span>
            </div>
          </div>

          <div className="mt-6">
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.5, delay: i * 0.3 }}
                    className="h-full bg-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (content.type === 'risk-radar') {
    return <RiskRadar data={content.data} />;
  }

  if (content.type === 'document-diff') {
    return <DocumentDiff />;
  }

  if (content.type === 'report') {
    const data = content.data || {};
    const neo4j = data.neo4j || {};
    const graph = data.graph || {};
    const nodesCount = Array.isArray(graph.nodes) ? graph.nodes.length : 0;
    const edgesCount = Array.isArray(graph.edges) ? graph.edges.length : 0;
    const riskRadar = data.riskRadar;
    const documentDiff = data.documentDiff;
    const sentimentAnalysis = data.sentimentAnalysis;

    const tabs: { id: ReportTab; label: string; icon: typeof Network; available: boolean }[] = [
      { id: 'graph', label: '证据链图谱', icon: Network, available: nodesCount > 0 || edgesCount > 0 },
      { id: 'risk', label: '风险雷达', icon: Shield, available: !!riskRadar },
      { id: 'diff', label: '文档对比', icon: FileText, available: !!documentDiff },
      { id: 'sentiment', label: '舆情分析', icon: TrendingUp, available: !!sentimentAnalysis },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`h-full flex flex-col transition-colors ${darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}
      >
        {/* Tabs */}
        <div className={`border-b px-4 py-2 flex gap-1 overflow-x-auto transition-colors ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                disabled={!tab.available}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : tab.available
                    ? darkMode
                      ? 'text-white hover:bg-[#3A3A3C]'
                      : 'text-slate-600 hover:bg-slate-100'
                    : darkMode
                      ? 'text-[#636366] cursor-not-allowed'
                      : 'text-slate-300 cursor-not-allowed'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            {activeTab === 'graph' && (
              <GraphTabContent key="graph" graph={graph} neo4j={neo4j} extractedText={data.extractedText} darkMode={darkMode} />
            )}
            {activeTab === 'risk' && riskRadar && (
              <RiskTabContent key="risk" data={riskRadar} darkMode={darkMode} />
            )}
            {activeTab === 'diff' && documentDiff && (
              <DiffTabContent key="diff" data={documentDiff} darkMode={darkMode} />
            )}
            {activeTab === 'sentiment' && sentimentAnalysis && (
              <SentimentTabContent key="sentiment" data={sentimentAnalysis} darkMode={darkMode} />
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return null;
}

// 证据链图谱 Tab
function GraphTabContent({ graph, neo4j, extractedText, darkMode = false }: { graph: any; neo4j: any; extractedText?: string; darkMode?: boolean }) {
  const nodes = graph.nodes || [];
  const edges = graph.edges || [];

  // 按类型分组节点
  const nodesByLabel: Record<string, any[]> = {};
  nodes.forEach((n: any) => {
    const label = n.label || 'Other';
    if (!nodesByLabel[label]) nodesByLabel[label] = [];
    nodesByLabel[label].push(n);
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* 统计概览 */}
      <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
            <Network className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>知识图谱</h3>
            <p className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>从多模态内容中抽取的实体关系</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className={`p-3 rounded-lg border ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`text-xs mb-1 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>实体节点</div>
            <div className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{nodes.length}</div>
          </div>
          <div className={`p-3 rounded-lg border ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}>
            <div className={`text-xs mb-1 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>关系边</div>
            <div className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{edges.length}</div>
          </div>
        </div>

        {/* Neo4j 状态 */}
        <div className={`p-3 rounded-lg border ${neo4j.ok ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
          <div className="flex items-center gap-2">
            {neo4j.ok ? (
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            ) : (
              <Info className="w-4 h-4 text-amber-600" />
            )}
            <span className="text-sm font-medium">
              {neo4j.ok
                ? `已写入 Neo4j（${neo4j.nodesUpserted} 节点，${neo4j.edgesUpserted} 关系）`
                : neo4j.skipped
                ? `Neo4j 跳过：${neo4j.reason || '未配置'}`
                : `Neo4j 失败：${neo4j.reason || 'unknown'}`}
            </span>
          </div>
        </div>
      </div>

      {/* 实体列表 */}
      {Object.entries(nodesByLabel).map(([label, labelNodes]) => (
        <div key={label} className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          <h4 className={`font-medium mb-3 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            {label}
            <span className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-slate-400'}`}>({labelNodes.length})</span>
          </h4>
          <div className="space-y-2">
            {labelNodes.slice(0, 5).map((node: any, idx: number) => (
              <div key={idx} className={`flex items-center justify-between py-2 border-b last:border-0 ${darkMode ? 'border-[#3A3A3C]' : 'border-slate-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-slate-700'}`}>{node.properties?.name || node.id}</span>
                <ChevronRight className={`w-4 h-4 ${darkMode ? 'text-[#636366]' : 'text-slate-300'}`} />
              </div>
            ))}
            {labelNodes.length > 5 && (
              <p className={`text-xs pt-1 ${darkMode ? 'text-[#8E8E93]' : 'text-slate-400'}`}>还有 {labelNodes.length - 5} 个...</p>
            )}
          </div>
        </div>
      ))}

      {/* 解析文本预览 */}
      {extractedText && (
        <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          <h4 className={`font-medium mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>原始文本（节选）</h4>
          <pre className={`text-xs rounded-lg p-3 whitespace-pre-wrap max-h-40 overflow-y-auto border ${darkMode ? 'text-white bg-[#2C2C2E] border-[#3A3A3C]' : 'text-slate-600 bg-slate-50 border-slate-200'}`}>
            {extractedText.slice(0, 1500) || '（无）'}
          </pre>
        </div>
      )}
    </motion.div>
  );
}

// 风险雷达 Tab
function RiskTabContent({ data, darkMode = false }: { data: any; darkMode?: boolean }) {
  const issueIcons = {
    high: AlertTriangle,
    medium: AlertCircle,
    low: Info,
  };

  const issueColors = {
    high: 'bg-red-50 border-red-200 text-red-700',
    medium: 'bg-amber-50 border-amber-200 text-amber-700',
    low: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  const chartData = Object.entries(data.scores || {}).map(([name, value]) => ({
    name,
    value: value as number,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* 综合评分 */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm mb-1">综合风险评分</p>
            <p className="text-3xl font-bold">{data.overallScore || 0} <span className="text-lg font-normal">/ 100</span></p>
          </div>
          <div className="text-right">
            <p className="text-blue-100 text-sm mb-1">建议</p>
            <p className="font-medium text-sm">{data.suggestion || '待评估'}</p>
          </div>
        </div>
      </div>

      {/* 维度分析 */}
      <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
        <h4 className={`font-medium mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>多维度风险分析</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={darkMode ? '#3A3A3C' : '#E2E8F0'} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: darkMode ? '#FFFFFF' : '#64748B' }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: darkMode ? '#FFFFFF' : '#64748B' }} width={80} />
            <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1C1C1E' : '#FFFFFF', borderColor: darkMode ? '#3A3A3C' : '#E2E8F0', color: darkMode ? '#FFFFFF' : '#1E293B' }} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.value >= 70 ? '#10B981' : entry.value >= 50 ? '#F59E0B' : '#EF4444'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className={`mt-3 flex items-center justify-center gap-4 text-xs ${darkMode ? 'text-white' : 'text-slate-500'}`}>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-emerald-500" />
            <span>≥70 低风险</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-amber-500" />
            <span>50-69 中风险</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-red-500" />
            <span>&lt;50 高风险</span>
          </div>
        </div>
      </div>

      {/* 问题列表 */}
      <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
        <h4 className={`font-medium mb-4 ${darkMode ? 'text-white' : 'text-slate-900'}`}>发现的问题</h4>
        <div className="space-y-3">
          {(data.issues || []).map((issue: any, index: number) => {
            const Icon = issueIcons[issue.type as keyof typeof issueIcons] || Info;
            const colorClass = issueColors[issue.type as keyof typeof issueColors] || issueColors.low;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${colorClass}`}
              >
                <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p className="text-sm leading-relaxed">{issue.text}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// 文档对比 Tab
function DiffTabContent({ data, darkMode = false }: { data: any; darkMode?: boolean }) {
  const summary = data.summary || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* 摘要 */}
      <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
        <h4 className={`font-medium mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>修改摘要</h4>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 bg-red-50 rounded-lg">
            <p className="text-2xl font-bold text-red-600">{summary.riskCount || 0}</p>
            <p className="text-xs text-red-700 mt-1">风险点</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
            <p className="text-2xl font-bold text-emerald-600">{summary.suggestions || 0}</p>
            <p className="text-xs text-emerald-700 mt-1">优化建议</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{summary.newClauses || 0}</p>
            <p className="text-xs text-blue-700 mt-1">新增条款</p>
          </div>
        </div>
      </div>

      {/* 原始 vs 优化 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 原始文档 */}
        <div className={`rounded-xl border overflow-hidden ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          <div className={`px-4 py-3 border-b ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-100 border-slate-200'}`}>
            <div className="flex items-center gap-2">
              <FileText className={`w-4 h-4 ${darkMode ? 'text-white' : 'text-slate-600'}`} />
              <span className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-slate-900'}`}>原始内容</span>
            </div>
          </div>
          <div className="p-4 space-y-2 max-h-60 overflow-y-auto">
            {(data.original || []).map((item: any) => (
              <div key={item.id}>
                <p className={`text-sm leading-relaxed p-2 rounded ${
                  item.type === 'risk' 
                    ? 'bg-red-50 border border-red-200 text-red-900' 
                    : darkMode ? 'text-white' : 'text-slate-700'
                }`}>
                  {item.text}
                </p>
                {item.issue && (
                  <div className="mt-1 flex items-start gap-2 text-xs text-red-600 px-2">
                    <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{item.issue}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 优化版本 */}
        <div className={`rounded-xl border overflow-hidden ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          <div className="bg-emerald-100 px-4 py-3 border-b border-emerald-200">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span className="font-medium text-sm text-emerald-900">AI 优化版本</span>
            </div>
          </div>
          <div className="p-4 space-y-2 max-h-60 overflow-y-auto">
            {(data.suggested || []).map((item: any) => (
              <div key={item.id}>
                <p className={`text-sm leading-relaxed p-2 rounded ${
                  item.type === 'added' || item.type === 'new'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : darkMode ? 'text-white' : 'text-slate-700'
                }`}>
                  {item.text}
                </p>
                {item.reason && (
                  <div className="mt-1 flex items-start gap-2 text-xs text-emerald-700 px-2">
                    <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{item.reason}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex justify-end">
        <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          接受全部建议
        </button>
      </div>
    </motion.div>
  );
}

// 舆情分析 Tab
function SentimentTabContent({ data, darkMode = false }: { data: any; darkMode?: boolean }) {
  const sentimentColors = {
    positive: 'bg-emerald-500',
    negative: 'bg-red-500',
    neutral: 'bg-slate-400',
    mixed: 'bg-amber-500',
  };

  const sentimentLabels = {
    positive: '正面',
    negative: '负面',
    neutral: '中性',
    mixed: '混合',
  };

  const chartData = (data.distribution || []).map((item: any) => ({
    name: item.source,
    正面: item.positive,
    负面: item.negative,
    中性: item.neutral,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* 整体情感 */}
      <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>舆情分析</h4>
            <p className={`text-sm ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>{data.summary || '基于多源数据的情感分析'}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-white text-sm font-medium ${sentimentColors[data.overallSentiment as keyof typeof sentimentColors] || sentimentColors.neutral}`}>
            {sentimentLabels[data.overallSentiment as keyof typeof sentimentLabels] || '未知'}
          </div>
        </div>

        {/* 分布图 */}
        {chartData.length > 0 && (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#3A3A3C' : '#E2E8F0'} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: darkMode ? '#FFFFFF' : '#64748B' }} />
              <YAxis tick={{ fontSize: 12, fill: darkMode ? '#FFFFFF' : '#64748B' }} />
              <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1C1C1E' : '#FFFFFF', borderColor: darkMode ? '#3A3A3C' : '#E2E8F0', color: darkMode ? '#FFFFFF' : '#1E293B' }} />
              <Bar dataKey="正面" fill="#10B981" stackId="a" />
              <Bar dataKey="负面" fill="#EF4444" stackId="a" />
              <Bar dataKey="中性" fill="#94A3B8" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        )}

        <div className={`mt-3 flex items-center justify-center gap-4 text-xs ${darkMode ? 'text-white' : 'text-slate-500'}`}>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-emerald-500" />
            <span>正面</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-red-500" />
            <span>负面</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-slate-400" />
            <span>中性</span>
          </div>
        </div>
      </div>

      {/* 相关新闻 */}
      {(data.news || []).length > 0 && (
        <div className={`rounded-xl shadow-sm border p-4 ${darkMode ? 'bg-[#1C1C1E] border-[#3A3A3C]' : 'bg-white border-slate-200'}`}>
          <h4 className={`font-medium mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>相关舆情</h4>
          <div className="space-y-3">
            {(data.news || []).map((news: any, index: number) => (
              <motion.div
                key={news.id || index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-slate-50 border-slate-200'}`}
              >
                <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${
                  news.sentiment === 'positive' ? 'bg-emerald-500' : 
                  news.sentiment === 'negative' ? 'bg-red-500' : 'bg-slate-400'
                }`} />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{news.title}</p>
                  <div className={`flex items-center gap-2 mt-1 text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-slate-500'}`}>
                    <span>{news.source}</span>
                    <span>·</span>
                    <span>{news.date}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
