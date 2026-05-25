import React, { useState, useRef } from 'react';
import {
  User, Palette, Camera, Sun, Moon, Trash2,
  X, Check, Loader2, AlertCircle, Edit3,
  ImagePlus, Upload, RefreshCw, Lock, Eye, EyeOff, ShieldCheck
} from 'lucide-react';
import axiosClient from '../api/axiosClient';

// ─── Reusable Card ────────────────────────────────────────────────────────────
const SettingsCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col h-full transition-colors duration-300">
    <div className="flex items-center gap-2 mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
      <Icon className="text-blue-600 dark:text-blue-400" size={20} />
      <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg">{title}</h3>
    </div>
    {children}
  </div>
);

// ─── Avatar Component ─────────────────────────────────────────────────────────
const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=1e40af&color=fff&size=200&bold=true&name=';

const UserAvatar = ({ user, size = 'lg', className = '' }) => {
  const src = user?.avatar || `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`;
  const sizeClass = size === 'lg' ? 'w-24 h-24' : 'w-10 h-10';
  const rounded = size === 'lg' ? 'rounded-full' : 'rounded-xl';
  return (
    <img
      src={src}
      alt="Avatar"
      className={`${sizeClass} ${rounded} object-cover border-4 border-blue-50 dark:border-gray-700 ${className}`}
      onError={(e) => {
        e.target.src = `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`;
      }}
    />
  );
};

// ─── Modal Wrapper ────────────────────────────────────────────────────────────
const Modal = ({ show, onClose, title, children }) => {
  if (!show) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in-95 duration-300 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          >
            <X size={18} />
          </button>
        </div>
        {/* Body */}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

// ─── Toast Notification ───────────────────────────────────────────────────────
const Toast = ({ message, type }) => {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <div className={`flex items-center gap-3 p-3.5 rounded-2xl text-sm font-semibold mb-4 ${
      isError
        ? 'bg-red-50 border border-red-100 text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'
        : 'bg-green-50 border border-green-100 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400'
    }`}>
      {isError ? <AlertCircle size={16} /> : <Check size={16} />}
      {message}
    </div>
  );
};

// ─── Edit Profile Modal ────────────────────────────────────────────────────────
const EditProfileModal = ({ show, onClose, user, onSuccess }) => {
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ msg: '', type: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    if (type === 'success') setTimeout(() => { setToast({ msg: '', type: '' }); onClose(); }, 1500);
    else setTimeout(() => setToast({ msg: '', type: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Họ và tên không được để trống!', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await axiosClient.put('/auth/update-profile', { fullName, bio });
      // Cập nhật localStorage
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      const updated = { ...stored, ...res.data.user };
      localStorage.setItem('user', JSON.stringify(updated));
      onSuccess(updated);
      showToast('Cập nhật hồ sơ thành công!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Reset form khi mở modal
  const handleOpen = () => {
    setFullName(user?.fullName || '');
    setBio(user?.bio || '');
    setToast({ msg: '', type: '' });
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Chỉnh sửa hồ sơ"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Toast message={toast.msg} type={toast.type} />

        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            Họ và Tên *
          </label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nhập họ và tên..."
              maxLength={60}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all"
            />
          </div>
        </div>

        {/* Email (readonly) */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            Email
          </label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-400 dark:text-gray-500 cursor-not-allowed"
          />
          <p className="text-[11px] text-gray-400 dark:text-gray-500 ml-1">Email không thể thay đổi.</p>
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            Giới thiệu bản thân
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Một vài dòng giới thiệu về bạn..."
            rows={3}
            maxLength={200}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all resize-none"
          />
          <p className="text-[11px] text-gray-400 dark:text-gray-500 text-right">{bio.length}/200</p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Change Avatar Modal ───────────────────────────────────────────────────────
const ChangeAvatarModal = ({ show, onClose, user, onSuccess }) => {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [base64Data, setBase64Data] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ msg: '', type: '' });
  const [dragging, setDragging] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    if (type === 'success') setTimeout(() => { setToast({ msg: '', type: '' }); onClose(); }, 1500);
    else setTimeout(() => setToast({ msg: '', type: '' }), 3000);
  };

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chọn file ảnh (JPG, PNG, GIF, WebP)!', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ảnh quá lớn! Vui lòng chọn ảnh nhỏ hơn 2MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
      setBase64Data(e.target.result); // đã là data URL (base64)
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!base64Data) {
      showToast('Vui lòng chọn ảnh trước!', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await axiosClient.put('/auth/change-avatar', { avatar: base64Data });
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      const updated = { ...stored, ...res.data.user };
      localStorage.setItem('user', JSON.stringify(updated));
      onSuccess(updated);
      showToast('Cập nhật ảnh đại diện thành công!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setBase64Data('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    handleReset();
    setToast({ msg: '', type: '' });
    onClose();
  };

  const currentSrc = user?.avatar || `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`;

  return (
    <Modal show={show} onClose={handleClose} title="Thay đổi ảnh đại diện">
      <div className="space-y-5">
        <Toast message={toast.msg} type={toast.type} />

        {/* Preview */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <img
              src={preview || currentSrc}
              alt="Preview"
              className="w-28 h-28 rounded-full object-cover border-4 border-blue-100 dark:border-gray-600 shadow-lg transition-all duration-300"
              onError={(e) => { e.target.src = `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`; }}
            />
            {preview && (
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800">
                <Check size={12} className="text-white" />
              </div>
            )}
          </div>
          {preview && (
            <p className="text-xs text-green-600 dark:text-green-400 font-semibold">Ảnh xem trước mới</p>
          )}
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
            dragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-200 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            <div className={`p-3 rounded-xl transition-colors ${dragging ? 'bg-blue-100 dark:bg-blue-800' : 'bg-gray-100 dark:bg-gray-700'}`}>
              <ImagePlus size={22} className={dragging ? 'text-blue-600' : 'text-gray-400'} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                {dragging ? 'Thả ảnh vào đây!' : 'Kéo thả ảnh hoặc nhấn để chọn'}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">JPG, PNG, GIF, WebP · Tối đa 2MB</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {preview ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center justify-center gap-2 flex-1 py-3 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                <RefreshCw size={15} /> Chọn lại
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={loading}
                className="flex items-center justify-center gap-2 flex-1 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition-all disabled:opacity-60 disabled:pointer-events-none shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
              >
                {loading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {loading ? 'Đang tải...' : 'Lưu ảnh'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
            >
              Đóng
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

// ─── Change Password Modal ────────────────────────────────────────────────────
const PasswordInput = ({ label, value, onChange, placeholder, id }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
        {label}
      </label>
      <div className="relative">
        <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-11 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all"
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  );
};

// Tính độ mạnh mật khẩu (0–4)
const getPasswordStrength = (pwd) => {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return Math.min(score, 4);
};

const StrengthBar = ({ password }) => {
  const strength = getPasswordStrength(password);
  const labels = ['', 'Yếu', 'Trung bình', 'Khá mạnh', 'Rất mạnh'];
  const colors = ['', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  const textColors = ['', 'text-red-500', 'text-orange-500', 'text-yellow-600', 'text-green-600'];
  if (!password) return null;
  return (
    <div className="space-y-1.5 mt-1">
      <div className="flex gap-1">
        {[1,2,3,4].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= strength ? colors[strength] : 'bg-gray-200 dark:bg-gray-600'
            }`}
          />
        ))}
      </div>
      <p className={`text-[11px] font-bold ${textColors[strength]}`}>
        {labels[strength]}
      </p>
    </div>
  );
};

const ChangePasswordModal = ({ show, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [toast, setToast]       = useState({ msg: '', type: '' });

  const reset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setToast({ msg: '', type: '' });
  };

  const handleClose = () => { reset(); onClose(); };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    if (type === 'success') {
      setTimeout(() => { reset(); onClose(); }, 1800);
    } else {
      setTimeout(() => setToast({ msg: '', type: '' }), 3500);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Client-side validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Vui lòng điền đầy đủ tất cả các trường!', 'error'); return;
    }
    if (newPassword.length < 8) {
      showToast('Mật khẩu mới phải có ít nhất 8 ký tự!', 'error'); return;
    }
    if (newPassword === currentPassword) {
      showToast('Mật khẩu mới phải khác mật khẩu hiện tại!', 'error'); return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Xác nhận mật khẩu không khớp!', 'error'); return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.put('/auth/change-password', { currentPassword, newPassword });
      showToast(res.data.message || 'Đổi mật khẩu thành công!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const matchOk = confirmPassword && newPassword === confirmPassword;
  const matchFail = confirmPassword && newPassword !== confirmPassword;

  return (
    <Modal show={show} onClose={handleClose} title="Đổi mật khẩu">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Toast message={toast.msg} type={toast.type} />

        {/* Mật khẩu hiện tại */}
        <PasswordInput
          id="current-password"
          label="Mật khẩu hiện tại *"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          placeholder="Nhập mật khẩu hiện tại..."
        />

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-gray-700 pt-1" />

        {/* Mật khẩu mới */}
        <div className="space-y-1">
          <PasswordInput
            id="new-password"
            label="Mật khẩu mới *"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự..."
          />
          <StrengthBar password={newPassword} />
        </div>

        {/* Xác nhận mật khẩu mới */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            Xác nhận mật khẩu mới *
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới..."
              className={`w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-700 border rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                matchOk
                  ? 'border-green-400 focus:border-green-500 focus:ring-green-100 dark:focus:ring-green-900/40'
                  : matchFail
                  ? 'border-red-400 focus:border-red-400 focus:ring-red-100 dark:focus:ring-red-900/40'
                  : 'border-gray-200 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-100 dark:focus:ring-blue-900/50'
              }`}
            />
            {matchOk && (
              <Check size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green-500" />
            )}
            {matchFail && (
              <AlertCircle size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-red-400" />
            )}
          </div>
          {matchFail && (
            <p className="text-[11px] text-red-500 font-semibold ml-1">Mật khẩu xác nhận không khớp!</p>
          )}
          {matchOk && (
            <p className="text-[11px] text-green-600 font-semibold ml-1">Mật khẩu khớp ✓</p>
          )}
        </div>

        {/* Gợi ý bảo mật */}
        <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
          <ShieldCheck size={15} className="text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-blue-600 dark:text-blue-400 leading-relaxed">
            Mật khẩu mạnh nên có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 py-3 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading || matchFail}
            className="flex-1 py-3 bg-blue-700 text-white font-bold rounded-xl hover:bg-blue-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            {loading ? 'Đang lưu...' : 'Đổi mật khẩu'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Main SettingsPage ────────────────────────────────────────────────────────
const SettingsPage = ({ onLogout, isDark, setIsDark, user, onUserUpdate }) => {
  const [showEditModal, setShowEditModal]         = useState(false);
  const [showAvatarModal, setShowAvatarModal]     = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Cài đặt</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium">Quản lý tài khoản và giao diện của bạn.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* ─── Card: Tài khoản ─── */}
        <SettingsCard title="Tài khoản" icon={User}>
          <div className="flex flex-col items-center text-center py-4">

            {/* Avatar + Camera button */}
            <div className="relative mb-4 group">
              <UserAvatar user={user} size="lg" />
              <button
                onClick={() => setShowAvatarModal(true)}
                className="absolute bottom-0 right-0 p-2 bg-blue-700 text-white rounded-full border-2 border-white dark:border-gray-800 hover:bg-blue-800 hover:scale-110 transition-all shadow-md"
                title="Thay đổi ảnh đại diện"
              >
                <Camera size={13} />
              </button>
              {/* Hover overlay */}
              <div
                onClick={() => setShowAvatarModal(true)}
                className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center"
              >
                <Camera size={22} className="text-white" />
              </div>
            </div>

            <h4 className="text-xl font-bold text-gray-800 dark:text-gray-100">{user?.fullName || 'Người dùng'}</h4>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email || 'user@example.com'}</p>

            {/* Bio */}
            {user?.bio && (
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 italic max-w-xs leading-relaxed">
                "{user.bio}"
              </p>
            )}

            {/* Plan badge */}
            <span className={`mt-3 mb-6 px-3 py-1 text-xs font-bold rounded-full ${
              user?.isPremium
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}>
              {user?.isPremium ? '⭐ Premium' : '🆓 Free Plan'}
            </span>

            <div className="w-full space-y-3">
              <button
                onClick={() => setShowEditModal(true)}
                className="w-full py-2.5 flex items-center justify-center gap-2 bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
              >
                <Edit3 size={15} /> Chỉnh sửa hồ sơ
              </button>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="w-full py-2.5 flex items-center justify-center gap-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              >
                <Lock size={15} /> Đổi mật khẩu
              </button>
            </div>
          </div>
        </SettingsCard>

        {/* Cột phải: Giao diện & Lưu trữ */}
        <div className="flex flex-col gap-6">
          <SettingsCard title="Giao diện" icon={Palette}>
            <div className="grid grid-cols-2 gap-4">
              {/* Nút Sáng */}
              <button
                onClick={() => setIsDark(false)}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  !isDark
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30'
                    : 'border-transparent bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                <div className={`p-2 rounded-lg shadow-sm ${!isDark ? 'bg-white text-blue-600' : 'bg-white dark:bg-gray-600 text-gray-400'}`}>
                  <Sun size={24} />
                </div>
                <span className={`font-bold text-sm ${!isDark ? 'text-blue-700 dark:text-blue-300' : 'text-gray-500 dark:text-gray-400'}`}>
                  Sáng
                </span>
              </button>

              {/* Nút Tối */}
              <button
                onClick={() => setIsDark(true)}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  isDark
                    ? 'border-blue-500 bg-blue-900/30'
                    : 'border-transparent bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className={`p-2 rounded-lg shadow-sm ${isDark ? 'bg-gray-700 text-yellow-400' : 'bg-white text-gray-400'}`}>
                  <Moon size={24} />
                </div>
                <span className={`font-bold text-sm ${isDark ? 'text-blue-300' : 'text-gray-500'}`}>
                  Tối
                </span>
              </button>
            </div>
          </SettingsCard>

          {/* Lưu trữ lịch sử */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm transition-colors duration-300">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-bold text-gray-800 dark:text-gray-100">Lưu trữ lịch sử</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">Lưu các bản dịch trên thiết bị</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-900"></div>
              </label>
            </div>
            <button className="flex items-center gap-2 text-red-500 text-sm font-bold hover:underline mt-2">
              <Trash2 size={16} />
              Xóa toàn bộ lịch sử
            </button>
          </div>
        </div>

      </div>

      {/* ─── Modals ─── */}
      <EditProfileModal
        show={showEditModal}
        onClose={() => setShowEditModal(false)}
        user={user}
        onSuccess={onUserUpdate}
      />
      <ChangeAvatarModal
        show={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        user={user}
        onSuccess={onUserUpdate}
      />
      <ChangePasswordModal
        show={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
};

export default SettingsPage;