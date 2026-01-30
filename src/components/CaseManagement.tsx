import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CaseList } from './case-management/CaseList';
import { CaseDetail } from './case-management/CaseDetail';
import { CreateCaseModal } from './case-management/CreateCaseModal';
import type { Case } from '../api/types';
import { api } from '../api';
import { useTheme } from '../contexts/ThemeContext';

export function CaseManagement() {
  const { darkMode } = useTheme();
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCases = async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await api.cases.list();
      setCases(data);
    } catch (e: any) {
      setError(e?.message || '加载案件失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  return (
    <div className={`h-full flex transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
      {/* Case List */}
      <div className={`${selectedCase ? 'w-1/3' : 'w-full'} transition-all duration-300`}>
        <CaseList
          cases={cases}
          selectedCase={selectedCase}
          onSelectCase={setSelectedCase}
          onCreateCase={() => setShowCreateModal(true)}
          loading={loading}
          error={error}
          onRetry={loadCases}
          darkMode={darkMode}
        />
      </div>

      {/* Case Detail */}
      <AnimatePresence>
        {selectedCase && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`w-2/3 border-l ${darkMode ? 'border-[#3A3A3C]' : 'border-slate-200'}`}
          >
            <CaseDetail case={selectedCase} onClose={() => setSelectedCase(null)} darkMode={darkMode} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Case Modal */}
      {showCreateModal && (
        <CreateCaseModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(newCase) => {
            setCases([newCase, ...cases]);
            setSelectedCase(newCase);
            setShowCreateModal(false);
          }}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}
