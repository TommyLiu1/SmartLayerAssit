import { motion } from 'motion/react';
import { ArrowLeft, Camera, Save, Loader2, User, Mail, Phone, Building2 } from 'lucide-react';
import { useState } from 'react';
import { UserProfile } from '../../api/types';
import { api } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

interface PersonalInfoPanelProps {
  profile: UserProfile | null;
  onBack: () => void;
  onUpdate: (profile: UserProfile) => void;
}

export function PersonalInfoPanel({ profile, onBack, onUpdate }: PersonalInfoPanelProps) {
  const { darkMode } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    displayName: profile?.user.displayName || '',
    email: profile?.user.email || '',
    phone: profile?.user.phone || '',
    department: profile?.user.department || '',
  });

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const updatedUser = await api.users.updateProfile(formData);
      onUpdate({
        user: updatedUser,
        stats: profile?.stats || { inProgress: 0, monthlyProcessed: 0, efficiency: 0 },
      });
      setIsEditing(false);
    } catch (err) {
      setError('保存失败，请重试');
      console.error('保存用户信息失败:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      displayName: profile?.user.displayName || '',
      email: profile?.user.email || '',
      phone: profile?.user.phone || '',
      department: profile?.user.department || '',
    });
    setIsEditing(false);
    setError(null);
  };

  const inputClass = `w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A84FF] transition-colors ${
    darkMode 
      ? 'bg-[#2C2C2E] text-white placeholder:text-[#636366]' 
      : 'bg-[#F2F2F7] text-[#1C1C1E]'
  }`;

  const displayClass = `px-4 py-3 rounded-xl ${
    darkMode ? 'bg-[#2C2C2E] text-white' : 'bg-[#F2F2F7] text-[#1C1C1E]'
  }`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className={`absolute inset-0 flex flex-col transition-colors ${darkMode ? 'bg-[#1C1C1E]' : 'bg-white'}`}
    >
      {/* Header */}
      <div className={`flex items-center gap-3 p-4 border-b ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
        <button
          onClick={onBack}
          className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-[#2C2C2E]' : 'hover:bg-[#F2F2F7]'}`}
        >
          <ArrowLeft className={`w-5 h-5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`} />
        </button>
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>个人信息</h3>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="ml-auto text-sm text-[#0A84FF] font-medium"
          >
            编辑
          </button>
        ) : (
          <div className="ml-auto flex gap-2">
            <button
              onClick={handleCancel}
              className="text-sm text-[#8E8E93] font-medium"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1 text-sm text-[#0A84FF] font-medium disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              保存
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Avatar */}
        <div className="flex flex-col items-center py-6">
          <div className="relative">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden ${
              darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]'
            }`}>
              {profile?.user.avatar ? (
                <img src={profile.user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-[#8E8E93]" />
              )}
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-[#0A84FF] rounded-full flex items-center justify-center shadow-lg">
                <Camera className="w-4 h-4 text-white" />
              </button>
            )}
          </div>
          <p className={`mt-3 text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
            {profile?.user.displayName || profile?.user.username || '用户'}
          </p>
          <p className="text-sm text-[#8E8E93]">
            {profile?.user.role === 'admin' && '管理员'}
            {profile?.user.role === 'lawyer' && '律师'}
            {profile?.user.role === 'user' && '普通用户'}
            {profile?.user.role === 'superadmin' && '超级管理员'}
          </p>
        </div>

        {error && (
          <div className={`p-3 border rounded-xl text-sm ${
            darkMode 
              ? 'bg-[#3A2020] border-[#FF453A] text-[#FF453A]' 
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            {error}
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#8E8E93]">
              <User className="w-4 h-4" />
              显示名称
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className={inputClass}
                placeholder="请输入显示名称"
              />
            ) : (
              <div className={displayClass}>
                {profile?.user.displayName || '-'}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#8E8E93]">
              <Mail className="w-4 h-4" />
              邮箱
            </label>
            {isEditing ? (
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={inputClass}
                placeholder="请输入邮箱"
              />
            ) : (
              <div className={displayClass}>
                {profile?.user.email || '-'}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#8E8E93]">
              <Phone className="w-4 h-4" />
              手机号
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={inputClass}
                placeholder="请输入手机号"
              />
            ) : (
              <div className={displayClass}>
                {profile?.user.phone || '-'}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-[#8E8E93]">
              <Building2 className="w-4 h-4" />
              部门
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className={inputClass}
                placeholder="请输入部门"
              />
            ) : (
              <div className={displayClass}>
                {profile?.user.department || '-'}
              </div>
            )}
          </div>
        </div>

        {/* Account Info (Read Only) */}
        <div className={`mt-6 pt-6 border-t space-y-3 ${darkMode ? 'border-[#3A3A3C]' : 'border-[#E5E5EA]'}`}>
          <h4 className="text-sm font-medium text-[#8E8E93]">账号信息</h4>
          <div className="flex justify-between py-2">
            <span className="text-sm text-[#8E8E93]">用户名</span>
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{profile?.user.username || '-'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm text-[#8E8E93]">用户 ID</span>
            <span className={`text-sm font-mono ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>{profile?.user.id || '-'}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm text-[#8E8E93]">注册时间</span>
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
              {profile?.user.createdAt ? new Date(profile.user.createdAt).toLocaleDateString('zh-CN') : '-'}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm text-[#8E8E93]">上次登录</span>
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>
              {profile?.user.lastLoginAt ? new Date(profile.user.lastLoginAt).toLocaleString('zh-CN') : '-'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
