import { useEffect, useState } from 'react';
import { DashboardHeader } from './dashboard/DashboardHeader';
import { CaseDistribution } from './dashboard/CaseDistribution';
import { LawyerWorkload } from './dashboard/LawyerWorkload';
import { ComplianceScore } from './dashboard/ComplianceScore';
import { TokenUsage } from './dashboard/TokenUsage';
import { RealtimeAlerts } from './dashboard/RealtimeAlerts';
import { CaseTimeline } from './dashboard/CaseTimeline';
import { api } from '../api';
import type { DashboardOverview } from '../api/types';
import { useTheme } from '../contexts/ThemeContext';

export function Dashboard() {
  const { darkMode } = useTheme();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.dashboard.overview();
      setData(res);
    } catch (e: any) {
      console.error('Failed to load dashboard:', e);
      setError(e?.message || '无法连接到服务器，请确保后端服务已启动');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className={`h-full flex items-center justify-center transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
        <div className={darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}>加载中...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`h-full flex items-center justify-center transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
        <div className="text-center space-y-4 max-w-md mx-auto p-6">
          <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${darkMode ? 'bg-[#3A2020]' : 'bg-[#FFF1F0]'}`}>
            <svg className="w-8 h-8 text-[#FF453A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>服务不可用</h3>
            <p className="text-sm text-[#FF453A] mb-4">{error || '无法加载仪表盘数据'}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-[#0A84FF] text-white rounded-xl hover:bg-[#0051D5] transition-colors text-sm font-medium"
            >
              重试
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
      <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-4 lg:space-y-6">
        {/* Header Stats */}
        <DashboardHeader stats={data.stats} darkMode={darkMode} />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4 lg:space-y-6">
            <CaseDistribution pieData={data.caseDistributionPie} barData={data.caseDistributionBar} darkMode={darkMode} />
            <LawyerWorkload lawyers={data.lawyers} darkMode={darkMode} />
            <div className="lg:hidden">
              <ComplianceScore compliance={data.compliance} darkMode={darkMode} />
            </div>
            <CaseTimeline events={data.caseTimeline} darkMode={darkMode} />
          </div>

          {/* Right Column */}
          <div className="space-y-4 lg:space-y-6">
            <div className="hidden lg:block">
              <ComplianceScore compliance={data.compliance} darkMode={darkMode} />
            </div>
            <TokenUsage usage={data.tokenUsage} darkMode={darkMode} />
            <RealtimeAlerts alerts={data.realtimeAlerts} darkMode={darkMode} />
          </div>
        </div>
      </div>
    </div>
  );
}