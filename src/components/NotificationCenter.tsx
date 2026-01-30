import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell, Check, AlertCircle, Calendar, FileText, MessageSquare } from 'lucide-react';
import { api } from '../api';
import type { NotificationItem } from '../api/types';
import { useTheme } from '../contexts/ThemeContext';

interface NotificationCenterProps {
  onClose: () => void;
  onClearAll: () => void;
}

const iconMap: Record<string, any> = {
  urgent: AlertCircle,
  warning: Calendar,
  info: FileText,
  success: MessageSquare,
};

export function NotificationCenter({ onClose, onClearAll }: NotificationCenterProps) {
  const { darkMode } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.notifications.list();
      setNotifications(data);
    } catch (e: any) {
      setError(e?.message || '无法连接到服务器');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClearAll = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch {
      // ignore
    }
    onClearAll();
  };

  const typeConfig = {
    urgent: { 
      bg: darkMode ? 'bg-[#3A2020]' : 'bg-[#FFF1F0]', 
      border: darkMode ? 'border-[#FF453A]' : 'border-[#FF3B30]', 
      text: darkMode ? 'text-[#FF453A]' : 'text-[#FF3B30]' 
    },
    warning: { 
      bg: darkMode ? 'bg-[#3A3020]' : 'bg-[#FFF8ED]', 
      border: darkMode ? 'border-[#FF9F0A]' : 'border-[#FF9500]', 
      text: darkMode ? 'text-[#FF9F0A]' : 'text-[#FF9500]' 
    },
    info: { 
      bg: darkMode ? 'bg-[#1C3A5E]' : 'bg-[#E5F3FF]', 
      border: darkMode ? 'border-[#0A84FF]' : 'border-[#007AFF]', 
      text: darkMode ? 'text-[#0A84FF]' : 'text-[#007AFF]' 
    },
    success: { 
      bg: darkMode ? 'bg-[#1E3A2F]' : 'bg-[#E8F8EE]', 
      border: darkMode ? 'border-[#30D158]' : 'border-[#34C759]', 
      text: darkMode ? 'text-[#30D158]' : 'text-[#34C759]' 
    },
  };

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
          className={`absolute right-0 top-0 bottom-0 w-96 shadow-2xl flex flex-col transition-colors ${
            darkMode ? 'bg-[#1C1C1E]' : 'bg-white'
          }`}
        >
          {/* Header */}
          <div className={`p-6 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className={`w-5 h-5 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`} />
                <h2 className={`font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>通知中心</h2>
              </div>
              <button
                onClick={onClose}
                className={`p-1.5 rounded-full transition-colors ${
                  darkMode ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#F2F2F7]'
                }`}
              >
                <X className={`w-5 h-5 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`} />
              </button>
            </div>
            <button
              onClick={handleClearAll}
              className={`text-sm font-medium active:opacity-70 transition-opacity ${
                darkMode ? 'text-[#0A84FF] hover:text-[#409CFF]' : 'text-[#007AFF] hover:text-[#0051D5]'
              }`}
            >
              全部标记为已读
            </button>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto p-4">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className={darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}>加载中...</div>
              </div>
            )}
            {error && (
              <div className="text-center py-8 space-y-3">
                <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
                  darkMode ? 'bg-[#3A2020]' : 'bg-[#FFF1F0]'
                }`}>
                  <AlertCircle className={`w-6 h-6 ${darkMode ? 'text-[#FF453A]' : 'text-[#FF3B30]'}`} />
                </div>
                <p className={`text-sm ${darkMode ? 'text-[#FF453A]' : 'text-[#FF3B30]'}`}>{error}</p>
                <button
                  onClick={loadData}
                  className="px-3 py-1.5 bg-[#0A84FF] text-white rounded-lg text-sm"
                >
                  重试
                </button>
              </div>
            )}
            {!loading && !error && notifications.length === 0 && (
              <div className={`text-center py-8 ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>暂无通知</div>
            )}
            {!loading && !error && (
              <div className="space-y-3">
                {notifications.map((notification, index) => {
                  const Icon = iconMap[notification.type] || Bell;
                  const config = typeConfig[notification.type as keyof typeof typeConfig];

                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-4 rounded-2xl border ${config.border} ${config.bg} cursor-pointer active:scale-98 transition-all ${
                        !notification.read ? 'border-l-4' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-4 h-4 ${config.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{notification.title}</h4>
                            {!notification.read && (
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${darkMode ? 'bg-[#0A84FF]' : 'bg-[#007AFF]'}`}></div>
                            )}
                          </div>
                          <p className={`text-sm leading-relaxed mb-2 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>
                            {notification.message}
                          </p>
                          <p className={`text-xs ${darkMode ? 'text-[#8E8E93]' : 'text-[#8E8E93]'}`}>{notification.time}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className={`p-4 border-t ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
            <button className={`w-full py-2.5 text-sm font-medium rounded-xl transition-colors active:scale-98 ${
              darkMode 
                ? 'text-[#0A84FF] hover:bg-[#2C2C2E]' 
                : 'text-[#007AFF] hover:bg-[#F2F2F7]'
            }`}>
              查看全部通知
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
