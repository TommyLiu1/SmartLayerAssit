import { useState, useCallback } from 'react';
import { ChatCanvas } from './components/ChatCanvas';
import { Dashboard } from './components/Dashboard';
import { DueDiligence } from './components/DueDiligence';
import { AIAssistant } from './components/AIAssistant';
import { CaseManagement } from './components/CaseManagement';
import { DocumentLibrary } from './components/DocumentLibrary';
import { LoginPage } from './components/LoginPage';
import { MessageSquare, BarChart3, Search, GraduationCap, Briefcase, FileStack, Bell, User, Menu, X, Loader2 } from 'lucide-react';
import { NotificationCenter } from './components/NotificationCenter';
import { UserProfile } from './components/UserProfile';
import { WelcomeGuide } from './components/WelcomeGuide';
import { motion, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

// 主应用内容（需要登录）
function AppContent() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const [currentView, setCurrentView] = useState<'chat' | 'dashboard' | 'due-diligence' | 'ai-assistant' | 'cases' | 'documents'>('chat');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleDarkModeChange = (newDarkMode: boolean) => {
    setDarkMode(newDarkMode);
  };

  const handleSelectView = (view: string) => {
    setCurrentView(view as any);
    setShowMobileMenu(false);
  };

  const handleLogout = async () => {
    setShowProfile(false);
    await logout();
  };

  const navItems = [
    { id: 'chat', label: '智能对话', icon: MessageSquare },
    { id: 'cases', label: '案件管理', icon: Briefcase },
    { id: 'documents', label: '智能文档', icon: FileStack },
    { id: 'dashboard', label: '监控看板', icon: BarChart3 },
    { id: 'due-diligence', label: '尽职调查', icon: Search },
    { id: 'ai-assistant', label: '司法学院', icon: GraduationCap },
  ];

  return (
    <div className={`h-screen flex flex-col overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'}`}>
      {/* Welcome Guide */}
      {showWelcome && (
        <WelcomeGuide
          onClose={() => setShowWelcome(false)}
          onSelectView={handleSelectView}
        />
      )}

      {/* Navigation - Desktop */}
      <div className={`hidden lg:block border-b px-6 py-3 transition-colors duration-300 ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#007AFF] rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-semibold text-base">AI</span>
            </div>
            <h1 className={`text-lg font-semibold transition-colors ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>法务协同系统</h1>
          </div>
          
          <div className="flex-1" />
          
          <div className="flex gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as any)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                    currentView === item.id
                      ? 'bg-[#007AFF] text-white shadow-sm'
                      : darkMode
                        ? 'text-[#EBEBF5] hover:bg-[#3A3A3C] active:scale-95'
                        : 'text-[#3C3C43] hover:bg-[#F2F2F7] active:scale-95'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-xl transition-colors active:scale-95 ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
            >
              <Bell className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-[#FF3B30] text-white text-[11px] font-semibold flex items-center justify-center rounded-full px-1">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className={`flex items-center gap-2 p-1.5 rounded-xl transition-colors active:scale-95 ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
            >
              <div className="w-8 h-8 bg-[#007AFF] rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              {user && (
                <span className={`text-sm font-medium hidden xl:block ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>
                  {user.displayName}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation - Mobile */}
      <div className={`lg:hidden border-b px-4 py-3 transition-colors duration-300 ${darkMode ? 'bg-[#2C2C2E] border-[#3A3A3C]' : 'bg-white border-[#E5E5EA]'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#007AFF] rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-semibold text-sm">AI</span>
            </div>
            <h1 className={`text-base font-semibold transition-colors ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>法务协同</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-lg transition-colors active:scale-95 ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
            >
              <Bell className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] bg-[#FF3B30] text-white text-[10px] font-semibold flex items-center justify-center rounded-full px-1">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className={`p-2 rounded-lg transition-colors active:scale-95 ${darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'}`}
            >
              {showMobileMenu ? (
                <X className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
              ) : (
                <Menu className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-4 pb-2 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectView(item.id)}
                      className={`w-full px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-3 ${
                        currentView === item.id
                          ? 'bg-[#007AFF] text-white shadow-sm'
                          : darkMode
                            ? 'text-[#EBEBF5] hover:bg-[#3A3A3C] active:bg-[#48484A]'
                            : 'text-[#3C3C43] hover:bg-[#F2F2F7] active:bg-[#E5E5EA]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    setShowProfile(true);
                    setShowMobileMenu(false);
                  }}
                  className={`w-full px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-3 ${darkMode ? 'text-[#EBEBF5] hover:bg-[#3A3A3C] active:bg-[#48484A]' : 'text-[#3C3C43] hover:bg-[#F2F2F7] active:bg-[#E5E5EA]'}`}
                >
                  <User className="w-5 h-5" />
                  用户中心
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'chat' && <ChatCanvas />}
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'due-diligence' && <DueDiligence />}
        {currentView === 'ai-assistant' && <AIAssistant />}
        {currentView === 'cases' && <CaseManagement />}
        {currentView === 'documents' && <DocumentLibrary />}
      </div>

      {/* Notification Center */}
      {showNotifications && (
        <NotificationCenter
          onClose={() => setShowNotifications(false)}
          onClearAll={() => setUnreadCount(0)}
        />
      )}

      {/* User Profile */}
      {showProfile && (
        <UserProfile 
          onClose={() => setShowProfile(false)} 
          onLogout={handleLogout}
          user={user}
          onDarkModeChange={handleDarkModeChange}
        />
      )}
    </div>
  );
}

// 加载屏幕
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-[#007AFF] to-[#5856D6] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
        <p className="text-white/60 text-sm">加载中...</p>
      </div>
    </div>
  );
}

// 根组件
function AppRoot() {
  const { isLoggedIn, isLoading, login } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={login} />;
  }

  return <AppContent />;
}

// 导出包装了 AuthProvider 和 ThemeProvider 的 App
export default function App() {
  const [authRequired, setAuthRequired] = useState(false);

  const handleAuthRequired = useCallback(() => {
    setAuthRequired(true);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider onAuthRequired={handleAuthRequired}>
        <AppRoot />
      </AuthProvider>
    </ThemeProvider>
  );
}
