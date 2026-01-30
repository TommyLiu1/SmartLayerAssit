import { motion } from 'motion/react';
import { BookOpen, ExternalLink, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../../api';
import type { KnowledgeItem } from '../../api/types';

interface LegalKnowledgeBaseProps {
  darkMode?: boolean;
}

export function LegalKnowledgeBase({ darkMode = false }: LegalKnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.knowledge.search(searchQuery || undefined);
      setKnowledgeItems(data);
    } catch (e: any) {
      setError(e?.message || '无法连接到服务器');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(loadData, 300);
    return () => { clearTimeout(debounce); };
  }, [searchQuery]);

  return (
    <div className="h-full bg-slate-50 p-6">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-900">法律知识库</h3>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索法律条文、案例..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      {loading && (
        <div className="text-center py-6 text-slate-500 text-sm">加载中...</div>
      )}

      {error && (
        <div className="text-center py-6 space-y-3">
          <div className="w-10 h-10 mx-auto bg-red-50 rounded-full flex items-center justify-center">
            <Search className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-sm text-red-500">{error}</p>
          <button
            onClick={loadData}
            className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs"
          >
            重试
          </button>
        </div>
      )}

      {!loading && !error && knowledgeItems.length === 0 && (
        <div className="text-center py-6 text-slate-500 text-sm">暂无数据</div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {knowledgeItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg border border-slate-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <span className="text-xs font-medium text-blue-600 mb-1 block">
                    {item.category}
                  </span>
                  <h4 className="font-medium text-slate-900 text-sm mb-1">{item.title}</h4>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">{item.summary}</p>
              <div className="flex gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
