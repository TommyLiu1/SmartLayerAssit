import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Folder, MoreVertical, Download, Edit, Trash2, Upload } from 'lucide-react';
import { api } from '../../api';
import type { MyDocument } from '../../api/types';

interface MyDocumentsProps {
  darkMode?: boolean;
}

export function MyDocuments({ darkMode = false }: MyDocumentsProps) {
  const [documents, setDocuments] = useState<MyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.documents.list();
      setDocuments(data);
    } catch (e: any) {
      setError(e?.message || '无法连接到服务器');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="h-full overflow-y-auto p-4 lg:p-6 bg-[#F2F2F7]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4 lg:mb-6 gap-3">
        <div>
          <h3 className="font-semibold text-[#1C1C1E]">我的文档</h3>
          <p className="text-sm text-[#8E8E93] mt-1">{documents.length} 个文档</p>
        </div>
        <button className="px-4 py-2.5 bg-[#007AFF] text-white rounded-xl hover:bg-[#0051D5] transition-colors text-sm font-medium flex items-center justify-center gap-2 shadow-sm active:scale-98">
          <Upload className="w-4 h-4" />
          上传文档
        </button>
      </div>

      {/* Documents List */}
      {loading && (
        <div className="text-sm text-[#8E8E93] mb-4 text-center py-8">加载文档中...</div>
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
      {!loading && !error && documents.length === 0 && (
        <div className="text-center py-8 text-[#8E8E93]">暂无文档</div>
      )}
      {!loading && !error && (
      <div className="space-y-2 lg:space-y-3">
        {documents.map((doc, index) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 lg:p-4 bg-white border border-[#E5E5EA] rounded-2xl hover:border-[#007AFF] hover:shadow-lg transition-all group active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
              {/* Icon */}
              <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                doc.type === 'pdf' ? 'bg-[#FF3B30]/10' : 'bg-[#007AFF]/10'
              }`}>
                <FileText className={`w-5 h-5 lg:w-6 lg:h-6 ${
                  doc.type === 'pdf' ? 'text-[#FF3B30]' : 'text-[#007AFF]'
                }`} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-[#1C1C1E] truncate text-sm lg:text-base">{doc.name}</h4>
                <div className="flex items-center gap-2 text-xs text-[#8E8E93] mt-1 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Folder className="w-3 h-3" />
                    <span>{doc.folder}</span>
                  </div>
                  <span className="hidden lg:inline">•</span>
                  <span className="hidden lg:inline">{doc.size}</span>
                  <span className="hidden lg:inline">•</span>
                  <span>{doc.date}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
              <button className="p-2 hover:bg-[#E5F3FF] rounded-lg text-[#007AFF] transition-colors active:scale-95">
                <Download className="w-4 h-4" />
              </button>
              <button className="hidden lg:block p-2 hover:bg-[#E5F3FF] rounded-lg text-[#007AFF] transition-colors active:scale-95">
                <Edit className="w-4 h-4" />
              </button>
              <button className="hidden lg:block p-2 hover:bg-[#FFF1F0] rounded-lg text-[#FF3B30] transition-colors active:scale-95">
                <Trash2 className="w-4 h-4" />
              </button>
              <button className="lg:hidden p-2 hover:bg-[#F2F2F7] rounded-lg text-[#8E8E93] transition-colors active:scale-95">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      )}
    </div>
  );
}