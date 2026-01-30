import { motion, AnimatePresence } from 'motion/react';
import { X, User as UserIcon, Settings, Bell, Lock, HelpCircle, LogOut, Moon, Sun, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { User, UserProfile as UserProfileData, SystemSettings } from '../api/types';
import { api } from '../api';
import {
  PersonalInfoPanel,
  SystemSettingsPanel,
  NotificationSettingsPanel,
  SecurityPanel,
  HelpCenterPanel,
} from './user-settings';
import { useTheme } from '../contexts/ThemeContext';

interface UserProfileProps {
  onClose: () => void;
  onLogout?: () => Promise<void>;
  user?: User | null;
  onDarkModeChange?: (darkMode: boolean) => void;
}

type ActivePanel = 'main' | 'personal' | 'settings' | 'notifications' | 'security' | 'help';

export function UserProfile({ onClose, onLogout, user, onDarkModeChange }: UserProfileProps) {
  const { darkMode: themeDarkMode, setDarkMode: setThemeDarkMode } = useTheme();
  const [localDarkMode, setLocalDarkMode] = useState(themeDarkMode);
  const [notifications, setNotifications] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [settingsData, setSettingsData] = useState<SystemSettings | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [activePanel, setActivePanel] = useState<ActivePanel>('main');

  // 加载用户资料和设置
  useEffect(() => {
    async function loadProfile() {
      try {
        const [profile, settings] = await Promise.all([
          api.users.profile(),
          api.users.getSettings(),
        ]);
        setProfileData(profile);
        setSettingsData(settings);
        setLocalDarkMode(settings.darkMode);
        setNotifications(settings.notifications);
        // 同步主题
        if (settings.darkMode !== themeDarkMode) {
          setThemeDarkMode(settings.darkMode);
        }
      } catch (error) {
        console.error('加载用户资料失败:', error);
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadProfile();
  }, []);

  // 更新设置
  const handleToggleDarkMode = async () => {
    const newValue = !localDarkMode;
    setLocalDarkMode(newValue);
    setThemeDarkMode(newValue); // 立即更新主题
    try {
      const updated = await api.users.updateSettings({ darkMode: newValue });
      setSettingsData(updated);
      onDarkModeChange?.(newValue);
    } catch (error) {
      console.error('更新设置失败:', error);
      setLocalDarkMode(!newValue); // 回滚
      setThemeDarkMode(!newValue);
    }
  };

  const handleToggleNotifications = async () => {
    const newValue = !notifications;
    setNotifications(newValue);
    try {
      const updated = await api.users.updateSettings({ notifications: newValue });
      setSettingsData(updated);
    } catch (error) {
      console.error('更新设置失败:', error);
      setNotifications(!newValue); // 回滚
    }
  };

  // 登出
  const handleLogout = async () => {
    if (!onLogout) return;
    
    setIsLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  // 处理设置更新
  const handleSettingsUpdate = (settings: SystemSettings) => {
    setSettingsData(settings);
    setLocalDarkMode(settings.darkMode);
    setNotifications(settings.notifications);
    setThemeDarkMode(settings.darkMode);
    onDarkModeChange?.(settings.darkMode);
  };

  // 处理个人信息更新
  const handleProfileUpdate = (profile: UserProfileData) => {
    setProfileData(profile);
  };

  const menuItems = [
    { icon: UserIcon, label: '个人信息', panel: 'personal' as ActivePanel },
    { icon: Settings, label: '系统设置', panel: 'settings' as ActivePanel },
    { icon: Bell, label: '通知偏好', panel: 'notifications' as ActivePanel },
    { icon: Lock, label: '安全与隐私', panel: 'security' as ActivePanel },
    { icon: HelpCircle, label: '帮助中心', panel: 'help' as ActivePanel },
  ];

  // 显示的用户信息（优先使用 profileData，降级到 user prop）
  const displayUser = profileData?.user || user;
  const stats = profileData?.stats || { inProgress: 0, monthlyProcessed: 0, efficiency: 0 };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
      >
        <motion.div
          initial={{ opacity: 0, x: 320 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 320 }}
          onClick={(e) => e.stopPropagation()}
          className={`absolute right-0 top-0 bottom-0 w-80 shadow-2xl flex flex-col overflow-hidden transition-colors ${
            themeDarkMode ? 'bg-[#1C1C1E]' : 'bg-white'
          }`}
        >
          {/* 子面板 */}
          <AnimatePresence mode="wait">
            {activePanel === 'personal' && (
              <PersonalInfoPanel
                key="personal"
                profile={profileData}
                onBack={() => setActivePanel('main')}
                onUpdate={handleProfileUpdate}
              />
            )}
            {activePanel === 'settings' && (
              <SystemSettingsPanel
                key="settings"
                settings={settingsData}
                onBack={() => setActivePanel('main')}
                onUpdate={handleSettingsUpdate}
              />
            )}
            {activePanel === 'notifications' && (
              <NotificationSettingsPanel
                key="notifications"
                settings={settingsData}
                onBack={() => setActivePanel('main')}
                onUpdate={handleSettingsUpdate}
              />
            )}
            {activePanel === 'security' && (
              <SecurityPanel
                key="security"
                onBack={() => setActivePanel('main')}
              />
            )}
            {activePanel === 'help' && (
              <HelpCenterPanel
                key="help"
                onBack={() => setActivePanel('main')}
              />
            )}
          </AnimatePresence>

          {/* 主面板 */}
          {activePanel === 'main' && (
            <>
              {/* Header */}
              <div className="p-6 bg-[#007AFF] text-white">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center overflow-hidden">
                    {displayUser?.avatar ? (
                      <img src={displayUser.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-8 h-8" />
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {isLoadingProfile ? (
                  <div className="h-12 flex items-center">
                    <Loader2 className="w-5 h-5 animate-spin text-white/60" />
                  </div>
                ) : (
                  <>
                    <h3 className="font-semibold text-lg mb-1">
                      {displayUser?.displayName || displayUser?.username || '用户'}
                    </h3>
                    <p className="text-white/80 text-sm">{displayUser?.email || ''}</p>
                    {displayUser?.role && (
                      <span className="inline-block mt-2 px-2 py-0.5 bg-white/20 rounded text-xs">
                        {displayUser.role === 'admin' && '管理员'}
                        {displayUser.role === 'lawyer' && '律师'}
                        {displayUser.role === 'user' && '普通用户'}
                        {displayUser.role === 'superadmin' && '超级管理员'}
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-2 mb-6">
                  {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={() => setActivePanel(item.panel)}
                        className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-colors text-left active:scale-98 ${
                          themeDarkMode ? 'hover:bg-[#2C2C2E]' : 'hover:bg-[#F2F2F7]'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-[#8E8E93]" />
                        <span className={`text-sm font-medium ${themeDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Settings */}
                <div className={`space-y-3 pt-4 border-t ${themeDarkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <div className={`flex items-center justify-between p-3.5 rounded-xl ${themeDarkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}>
                    <div className="flex items-center gap-3">
                      {localDarkMode ? (
                        <Moon className="w-5 h-5 text-[#8E8E93]" />
                      ) : (
                        <Sun className="w-5 h-5 text-[#8E8E93]" />
                      )}
                      <span className={`text-sm font-medium ${themeDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>深色模式</span>
                    </div>
                    <button
                      onClick={handleToggleDarkMode}
                      className={`w-12 h-7 rounded-full transition-colors ${
                        localDarkMode ? 'bg-[#34C759]' : themeDarkMode ? 'bg-[#3A3A3C]' : 'bg-[#E5E5EA]'
                      }`}
                    >
                      <motion.div
                        animate={{ x: localDarkMode ? 20 : 2 }}
                        className="w-6 h-6 bg-white rounded-full my-0.5 shadow-sm"
                      />
                    </button>
                  </div>

                  <div className={`flex items-center justify-between p-3.5 rounded-xl ${themeDarkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'}`}>
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-[#8E8E93]" />
                      <span className={`text-sm font-medium ${themeDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>推送通知</span>
                    </div>
                    <button
                      onClick={handleToggleNotifications}
                      className={`w-12 h-7 rounded-full transition-colors ${
                        notifications ? 'bg-[#34C759]' : themeDarkMode ? 'bg-[#3A3A3C]' : 'bg-[#E5E5EA]'
                      }`}
                    >
                      <motion.div
                        animate={{ x: notifications ? 20 : 2 }}
                        className="w-6 h-6 bg-white rounded-full my-0.5 shadow-sm"
                      />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className={`grid grid-cols-3 gap-3 mt-6 pt-6 border-t ${themeDarkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                  <div className="text-center">
                    <p className={`text-2xl font-semibold ${themeDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
                      {isLoadingProfile ? '-' : stats.inProgress}
                    </p>
                    <p className="text-xs text-[#8E8E93] mt-1">进行中</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-semibold ${themeDarkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
                      {isLoadingProfile ? '-' : stats.monthlyProcessed}
                    </p>
                    <p className="text-xs text-[#8E8E93] mt-1">本月处理</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-semibold text-[#30D158]">
                      {isLoadingProfile ? '-' : `${stats.efficiency}%`}
                    </p>
                    <p className="text-xs text-[#8E8E93] mt-1">效率</p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className={`p-4 border-t ${themeDarkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
                <button 
                  onClick={handleLogout}
                  disabled={isLoggingOut || !onLogout}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-colors font-medium active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${
                    themeDarkMode 
                      ? 'text-[#FF453A] hover:bg-[#3A2020]' 
                      : 'text-[#FF3B30] hover:bg-[#FFF1F0]'
                  }`}
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      退出中...
                    </>
                  ) : (
                    <>
                      <LogOut className="w-5 h-5" />
                      退出登录
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
