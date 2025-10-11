import React, { useState } from 'react';
import { Shield, Key, Copy, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function MFASetup() {
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

  const handleSetupMFA = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/v1/mfa/setup', {
        email: 'user@example.com' // 实际应该从用户 context 获取
      });
      
      setQrCode(response.data.qrCode);
      setSecret(response.data.secret);
      toast.success('MFA 密钥生成成功！');
    } catch (error: any) {
      toast.error(error.response?.data?.error || '生成 MFA 密钥失败');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async () => {
    if (!verificationToken || verificationToken.length !== 6) {
      toast.error('请输入 6 位数字验证码');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/v1/mfa/verify', {
        token: verificationToken,
        secret: secret
      });
      
      if (response.data.valid) {
        setIsVerified(true);
        toast.success('MFA 验证成功！');
        // 生成恢复代码
        await generateRecoveryCodes();
      } else {
        toast.error('验证码无效，请重试');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || '验证失败');
    } finally {
      setLoading(false);
    }
  };

  const generateRecoveryCodes = async () => {
    try {
      const response = await axios.post('/api/v1/mfa/recovery-codes', {
        count: 10
      });
      setRecoveryCodes(response.data.recoveryCodes);
    } catch (error) {
      console.error('生成恢复代码失败:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('已复制到剪贴板');
  };

  const downloadRecoveryCodes = () => {
    const text = `TaiResilient AI - MFA 恢复代码\n\n${recoveryCodes.join('\n')}\n\n请安全保存这些代码！`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tairesilient-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('恢复代码已下载');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              设置双因素认证 (MFA)
            </h1>
          </div>
          <p className="text-gray-600">
            通过启用 MFA，为您的账户添加额外的安全保护层
          </p>
        </div>

        {/* 步骤 1: 生成 QR Code */}
        {!qrCode && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                1
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  生成 MFA 密钥
                </h2>
                <p className="text-gray-600 mb-4">
                  点击下方按钮生成您的专属 MFA 密钥和 QR Code
                </p>
                <button
                  onClick={handleSetupMFA}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                >
                  {loading ? '生成中...' : '生成 MFA 密钥'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 步骤 2: 扫描 QR Code */}
        {qrCode && !isVerified && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                2
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  扫描 QR Code
                </h2>
                <p className="text-gray-600 mb-4">
                  使用 Google Authenticator 或 Authy 扫描下方 QR Code
                </p>
                
                {/* QR Code 显示 */}
                <div className="bg-gray-50 rounded-lg p-6 mb-4 flex flex-col items-center">
                  <img 
                    src={qrCode} 
                    alt="MFA QR Code" 
                    className="w-64 h-64 border-4 border-white shadow-lg"
                  />
                  
                  {/* 密钥显示 */}
                  <div className="mt-4 w-full max-w-md">
                    <p className="text-sm text-gray-600 mb-2">或手动输入密钥：</p>
                    <div className="flex items-center gap-2 bg-white p-3 rounded border">
                      <Key className="w-4 h-4 text-gray-400" />
                      <code className="flex-1 text-sm font-mono">{secret}</code>
                      <button
                        onClick={() => copyToClipboard(secret)}
                        className="p-2 hover:bg-gray-100 rounded transition-colors"
                      >
                        <Copy className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 验证输入 */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-gray-900 mb-3">验证设置</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    请输入认证器 App 中显示的 6 位数字验证码
                  </p>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      maxLength={6}
                      value={verificationToken}
                      onChange={(e) => setVerificationToken(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="flex-1 px-4 py-2 border rounded-lg text-center text-2xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleVerifyToken}
                      disabled={loading || verificationToken.length !== 6}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                    >
                      {loading ? '验证中...' : '验证'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 步骤 3: 保存恢复代码 */}
        {isVerified && recoveryCodes.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  保存恢复代码
                </h2>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <p className="font-semibold mb-1">重要提示：</p>
                      <p>请将这些恢复代码保存在安全的地方。如果您丢失了认证器设备，可以使用这些代码恢复访问。</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-3">
                    {recoveryCodes.map((code, index) => (
                      <div
                        key={index}
                        className="bg-white p-3 rounded border font-mono text-sm flex items-center justify-between"
                      >
                        <span>{code}</span>
                        <button
                          onClick={() => copyToClipboard(code)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <Copy className="w-4 h-4 text-gray-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={downloadRecoveryCodes}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    下载恢复代码
                  </button>
                  <button
                    onClick={() => copyToClipboard(recoveryCodes.join('\n'))}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    复制全部
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 成功提示 */}
        {isVerified && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <p className="font-semibold">
                双因素认证已成功启用！您的账户现在更加安全了。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

