import { motion } from 'motion/react';
import { ArrowLeft, Lock, Key, Shield, Eye, EyeOff, Loader2, Check, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

interface SecurityPanelProps {
  onBack: () => void;
}

export function SecurityPanel({ onBack }: SecurityPanelProps) {
  const { darkMode } = useTheme();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (password.length < 6) errors.push('至少 6 个字符');
    if (!/[A-Za-z]/.test(password)) errors.push('包含字母');
    if (!/[0-9]/.test(password)) errors.push('包含数字');
    return errors;
  };

  const handleChangePassword = async () => {
    setError(null);
    setSuccess(null);
    
    // 验证
    if (!formData.oldPassword) {
      setError('请输入当前密码');
      return;
    }
    if (!formData.newPassword) {
      setError('请输入新密码');
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError('两次输入的新密码不一致');
      return;
    }
    
    const passwordErrors = validatePassword(formData.newPassword);
    if (passwordErrors.length > 0) {
      setError(`密码强度不足：${passwordErrors.join('、')}`);
      return;
    }

    setIsLoading(true);
    try {
      await api.users.changePassword({
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword,
      });
      setSuccess('密码修改成功');
      setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setShowChangePassword(false);
    } catch (err: any) {
      setError(err.message || '密码修改失败，请检查当前密码是否正确');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = formData.newPassword ? (
    validatePassword(formData.newPassword).length === 0 ? 'strong' :
    validatePassword(formData.newPassword).length <= 1 ? 'medium' : 'weak'
  ) : null;

  const sectionBg = darkMode ? 'bg-[#2C2C2E]' : 'bg-[#F2F2F7]';
  const inputBg = darkMode ? 'bg-[#3A3A3C] text-white placeholder:text-[#636366]' : 'bg-white text-[#1C1C1E]';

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
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>安全与隐私</h3>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* 成功/错误提示 */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 border rounded-xl flex items-center gap-2 ${
              darkMode 
                ? 'bg-[#1E3A2F] border-[#30D158]' 
                : 'bg-green-50 border-green-200'
            }`}
          >
            <Check className={`w-5 h-5 ${darkMode ? 'text-[#30D158]' : 'text-green-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-[#30D158]' : 'text-green-700'}`}>{success}</span>
          </motion.div>
        )}
        
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 border rounded-xl flex items-center gap-2 ${
              darkMode 
                ? 'bg-[#3A2020] border-[#FF453A]' 
                : 'bg-red-50 border-red-200'
            }`}
          >
            <AlertCircle className={`w-5 h-5 ${darkMode ? 'text-[#FF453A]' : 'text-red-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-[#FF453A]' : 'text-red-700'}`}>{error}</span>
          </motion.div>
        )}

        {/* 密码设置 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">账号安全</h4>
          
          {!showChangePassword ? (
            <button
              onClick={() => setShowChangePassword(true)}
              className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${
                darkMode ? 'bg-[#2C2C2E] hover:bg-[#3A3A3C]' : 'bg-[#F2F2F7] hover:bg-[#E5E5EA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-[#8E8E93]" />
                <div className="text-left">
                  <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>修改密码</span>
                  <p className="text-xs text-[#8E8E93] mt-0.5">定期更换密码以保护账号安全</p>
                </div>
              </div>
              <ArrowLeft className="w-5 h-5 text-[#8E8E93] rotate-180" />
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={`p-4 rounded-xl space-y-4 ${sectionBg}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <Key className="w-5 h-5 text-[#8E8E93]" />
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>修改密码</span>
              </div>

              {/* 当前密码 */}
              <div className="space-y-2">
                <label className="text-xs text-[#8E8E93]">当前密码</label>
                <div className="relative">
                  <input
                    type={showOldPassword ? 'text' : 'password'}
                    value={formData.oldPassword}
                    onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                    className={`w-full px-4 py-3 pr-12 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] ${inputBg}`}
                    placeholder="请输入当前密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93]"
                  >
                    {showOldPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* 新密码 */}
              <div className="space-y-2">
                <label className="text-xs text-[#8E8E93]">新密码</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    className={`w-full px-4 py-3 pr-12 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] ${inputBg}`}
                    placeholder="请输入新密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93]"
                  >
                    {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {passwordStrength && (
                  <div className="flex items-center gap-2">
                    <div className={`flex-1 h-1 rounded-full overflow-hidden ${darkMode ? 'bg-[#48484A]' : 'bg-[#E5E5EA]'}`}>
                      <div
                        className={`h-full transition-all ${
                          passwordStrength === 'strong' ? 'w-full bg-[#34C759]' :
                          passwordStrength === 'medium' ? 'w-2/3 bg-[#FF9F0A]' :
                          'w-1/3 bg-[#FF453A]'
                        }`}
                      />
                    </div>
                    <span className={`text-xs ${
                      passwordStrength === 'strong' ? 'text-[#30D158]' :
                      passwordStrength === 'medium' ? 'text-[#FF9F0A]' :
                      'text-[#FF453A]'
                    }`}>
                      {passwordStrength === 'strong' ? '强' :
                       passwordStrength === 'medium' ? '中' : '弱'}
                    </span>
                  </div>
                )}
              </div>

              {/* 确认新密码 */}
              <div className="space-y-2">
                <label className="text-xs text-[#8E8E93]">确认新密码</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`w-full px-4 py-3 pr-12 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A84FF] ${inputBg}`}
                    placeholder="请再次输入新密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                  <p className="text-xs text-[#FF453A]">两次输入的密码不一致</p>
                )}
              </div>

              {/* 按钮 */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowChangePassword(false);
                    setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                    setError(null);
                  }}
                  className={`flex-1 py-3 text-sm font-medium rounded-lg transition-colors ${
                    darkMode 
                      ? 'text-[#8E8E93] bg-[#3A3A3C] hover:bg-[#48484A]' 
                      : 'text-[#8E8E93] bg-white hover:bg-[#E5E5EA]'
                  }`}
                >
                  取消
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={isLoading}
                  className="flex-1 py-3 text-sm text-white font-medium bg-[#0A84FF] rounded-lg hover:bg-[#0056CC] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    '确认修改'
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* 隐私设置 */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-[#8E8E93] px-1">隐私设置</h4>
          
          <div className={`p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-[#30D158]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>数据保护</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">您的数据受到端到端加密保护</p>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-xl ${sectionBg}`}>
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-[#0A84FF]" />
              <div>
                <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-[#1C1C1E]'}`}>登录安全</span>
                <p className="text-xs text-[#8E8E93] mt-0.5">JWT 令牌认证，自动过期保护</p>
              </div>
            </div>
          </div>
        </div>

        {/* 安全提示 */}
        <div className={`p-4 rounded-xl ${darkMode ? 'bg-[#1C3A5E]' : 'bg-[#E8F4FD]'}`}>
          <h5 className={`text-sm font-medium mb-2 ${darkMode ? 'text-[#0A84FF]' : 'text-[#007AFF]'}`}>安全建议</h5>
          <ul className={`text-xs space-y-1.5 ${darkMode ? 'text-[#EBEBF5]' : 'text-[#3C3C43]'}`}>
            <li>• 定期更换密码，建议每 90 天更换一次</li>
            <li>• 使用强密码，包含字母、数字和特殊字符</li>
            <li>• 不要在公共设备上保存登录状态</li>
            <li>• 发现异常登录请立即修改密码</li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
