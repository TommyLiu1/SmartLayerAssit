import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Download, Eye, Star } from 'lucide-react';
import { api } from '../../api';
import type { Template } from '../../api/types';

interface TemplateGalleryProps {
  darkMode?: boolean;
}

export function TemplateGallery({ darkMode = false }: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = ['all', '合同协议', '诉讼文书', '催告函件'];

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.templates.list(selectedCategory === 'all' ? undefined : selectedCategory);
      setTemplates(data);
    } catch (e: any) {
      setError(e?.message || '无法连接到服务器');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  return (
    <div className="h-full overflow-y-auto p-4 lg:p-6 bg-[#F2F2F7]">
      {/* Filters */}
      <div className="flex gap-2 mb-4 lg:mb-6 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              selectedCategory === category
                ? 'bg-[#007AFF] text-white shadow-sm'
                : 'bg-white text-[#3C3C43] hover:bg-[#E5E5EA] border border-[#E5E5EA]'
            }`}
          >
            {category === 'all' ? '全部模板' : category}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      {loading && (
        <div className="text-sm text-[#8E8E93] mb-4 text-center py-8">加载模板中...</div>
      )}
      {error && (
        <div className="text-center py-8 space-y-3">
          <div className="w-12 h-12 mx-auto bg-[#FFF1F0] rounded-full flex items-center justify-center">
            <FileText className="w-6 h-6 text-[#FF3B30]" />
          </div>
          <p className="text-sm text-[#FF3B30]">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-[#007AFF] text-white rounded-xl text-sm"
          >
            重试
          </button>
        </div>
      )}
      {!loading && !error && templates.length === 0 && (
        <div className="text-center py-8 text-[#8E8E93]">暂无模板</div>
      )}
      {!loading && !error && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white border border-[#E5E5EA] rounded-2xl p-4 lg:p-5 hover:border-[#007AFF] hover:shadow-lg transition-all cursor-pointer group active:scale-98"
          >
            {/* Icon */}
            <div className="w-12 h-12 bg-gradient-to-br from-[#007AFF] to-[#0051D5] rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
              <FileText className="w-6 h-6 text-white" />
            </div>

            {/* Content */}
            <h3 className="font-semibold text-[#1C1C1E] mb-1">{template.name}</h3>
            <p className="text-xs text-[#8E8E93] mb-3">{template.category}</p>
            <p className="text-sm text-[#3C3C43] leading-relaxed mb-4 line-clamp-2">
              {template.description}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-[#F2F2F7] text-[#8E8E93] rounded-full text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Stats & Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E5E5EA]">
              <div className="flex items-center gap-3 text-xs text-[#8E8E93]">
                <div className="flex items-center gap-1">
                  <Download className="w-3 h-3" />
                  <span>{template.downloads}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-[#FF9500] text-[#FF9500]" />
                  <span>{template.rating}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <button className="p-1.5 hover:bg-[#E5F3FF] rounded-lg text-[#007AFF] active:scale-95 transition-all">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-1.5 hover:bg-[#E5F3FF] rounded-lg text-[#007AFF] active:scale-95 transition-all">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      )}
    </div>
  );
}