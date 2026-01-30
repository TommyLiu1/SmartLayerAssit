import { useState } from 'react';
import { SearchBar } from './due-diligence/SearchBar';
import { CompanyProfile } from './due-diligence/CompanyProfile';
import { SentimentAnalysis } from './due-diligence/SentimentAnalysis';
import { RelationshipGraph } from './due-diligence/RelationshipGraph';
import { RiskTimeline } from './due-diligence/RiskTimeline';
import { LegalCases } from './due-diligence/LegalCases';
import { ComplianceReport } from './due-diligence/ComplianceReport';
import { api } from '../api';
import type { DueDiligenceResult } from '../api/types';
import { useTheme } from '../contexts/ThemeContext';

export function DueDiligence() {
  const { darkMode } = useTheme();
  const [isSearching, setIsSearching] = useState(false);
  const [data, setData] = useState<DueDiligenceResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (companyName: string) => {
    setIsSearching(true);
    setData(null);
    setError(null);
    
    try {
      const result = await api.dueDiligence.search(companyName);
      setData(result);
    } catch (e: any) {
      setError(e?.message || '搜索失败');
    } finally {
      setIsSearching(false);
    }
  };

  const hasResults = !!data;

  return (
    <div className={`h-full overflow-y-auto transition-colors duration-300 ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
      <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-4 lg:space-y-6">
        {/* Search Bar */}
        <SearchBar onSearch={handleSearch} isSearching={isSearching} darkMode={darkMode} />

        {!hasResults && !isSearching && (
          <div className="flex items-center justify-center py-16 lg:py-20">
            <div className="text-center space-y-4">
              <div className={`w-16 h-16 lg:w-20 lg:h-20 mx-auto rounded-full flex items-center justify-center ${darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}>
                <Search className="w-8 h-8 lg:w-10 lg:h-10 text-[#8E8E93]" />
              </div>
              <div>
                <h3 className={`font-medium mb-2 text-base lg:text-lg ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>尽职调查</h3>
                <p className="text-sm text-[#8E8E93]">
                  输入企业名称，AI 将自动进行全方位调查
                </p>
              </div>
            </div>
          </div>
        )}

        {isSearching && (
          <div className="flex items-center justify-center py-16 lg:py-20">
            <div className="text-center space-y-4">
              <div className={`w-16 h-16 lg:w-20 lg:h-20 mx-auto rounded-full flex items-center justify-center animate-pulse ${darkMode ? 'bg-[#1E3A5F]' : 'bg-[#E5F3FF]'}`}>
                <Search className="w-8 h-8 lg:w-10 lg:h-10 text-[#007AFF] animate-spin" />
              </div>
              <div>
                <h3 className={`font-medium mb-2 text-base lg:text-lg ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>正在调查中...</h3>
                <p className="text-sm text-[#8E8E93]">
                  AI 正在从多个数据源获取企业信息
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center py-16 lg:py-20">
            <div className="text-center space-y-4">
              <div className={`w-16 h-16 lg:w-20 lg:h-20 mx-auto rounded-full flex items-center justify-center ${darkMode ? 'bg-[#3A2020]' : 'bg-[#FFF1F0]'}`}>
                <Search className="w-8 h-8 lg:w-10 lg:h-10 text-[#FF3B30]" />
              </div>
              <div>
                <h3 className={`font-medium mb-2 text-base lg:text-lg ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>搜索失败</h3>
                <p className="text-sm text-[#FF3B30]">{error}</p>
              </div>
            </div>
          </div>
        )}

        {hasResults && data && (
          <div className="space-y-4 lg:space-y-6">
            {/* Company Profile */}
            <CompanyProfile company={data.company} />

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-4 lg:space-y-6">
                <SentimentAnalysis sentimentData={data.sentimentData} recentNews={data.recentNews} />
                <RelationshipGraph relationships={data.relationships} />
                <LegalCases cases={data.legalCases} />
              </div>

              {/* Right Column */}
              <div className="space-y-4 lg:space-y-6">
                <RiskTimeline events={data.riskEvents} />
                <ComplianceReport items={data.complianceItems} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Search({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}