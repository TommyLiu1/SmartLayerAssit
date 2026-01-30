import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, MessageSquare, Newspaper } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { DueSentimentItem, DueNews } from '../../api/types';

interface SentimentAnalysisProps {
  sentimentData: DueSentimentItem[];
  recentNews: DueNews[];
}

export function SentimentAnalysis({ sentimentData, recentNews }: SentimentAnalysisProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white rounded-xl border border-slate-200 p-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-blue-600" />
        <div>
          <h3 className="font-semibold text-slate-900">舆情分析</h3>
          <p className="text-sm text-slate-500">基于 MiroFish 舆情数据引擎</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Chart */}
        <div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={sentimentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="source" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="positive" stackId="a" fill="#10b981" />
              <Bar dataKey="neutral" stackId="a" fill="#94a3b8" />
              <Bar dataKey="negative" stackId="a" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
          
          <div className="flex items-center justify-center gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-600">正面</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-slate-400"></div>
              <span className="text-slate-600">中性</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-600">负面</span>
            </div>
          </div>
        </div>

        {/* Recent News */}
        <div>
          <h4 className="font-medium text-slate-900 mb-3 text-sm">近期舆情动态</h4>
          <div className="space-y-3">
            {recentNews.map((news, index) => (
              <motion.div
                key={news.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border ${
                  news.sentiment === 'positive'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start gap-2 mb-1">
                  {news.sentiment === 'positive' ? (
                    <TrendingUp className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm leading-relaxed text-slate-900">{news.title}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 ml-6">
                  <span>{news.source}</span>
                  <span>•</span>
                  <span>{news.date}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
