import React, { useState } from 'react';
import { Mic, Volume2, X, ArrowLeftRight, Star, Copy } from 'lucide-react';
import axiosClient from '../api/axiosClient'; // Import client cấu hình chung

const ActionButton = ({ icon: Icon, onClick }) => (
  <button onClick={onClick} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
    <Icon size={18} />
  </button>
);

const TranslatePage = () => {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState(""); // State lưu kết quả dịch
  const [loading, setLoading] = useState(false); // State quản lý trạng thái tải
  const [isStarred, setIsStarred] = useState(false); // State quản lý trạng thái nút gắn sao
  const [langFrom, setLangFrom] = useState("English");
  const [langTo, setLangTo] = useState("Vietnamese");

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    setIsStarred(false); // Reset lại trạng thái ngôi sao cho câu dịch mới
    
    try {
      // 1. CHỖ NÀY GỌI API DỊCH THUẬT CỦA BẠN (Google/AI...)
      const mockResult = `[Bản dịch thử nghiệm]: ${inputText}`;
      
      // Cập nhật kết quả lên màn hình bên phải
      setTranslatedText(mockResult);

      // 2. TỰ ĐỘNG GỬI LÊN BACKEND ĐỂ LƯU LỊCH SỬ CHÍNH CHỦ
      const dataDich = {
        textIn: inputText,
        textOut: mockResult,
        langFrom: langFrom.substring(0, 2).toLowerCase(), 
        langTo: langTo.substring(0, 2).toLowerCase()
      };

      await axiosClient.post('/history/save', dataDich);
      console.log('🌿 Hệ thống đã lưu bài viết này vào lịch sử cá nhân của bạn!');

    } catch (error) {
      console.error('❌ Lỗi trong quá trình dịch thuật hoặc lưu lịch sử:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwapLanguages = () => {
    setLangFrom(langTo);
    setLangTo(langFrom);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  // Hàm xử lý khi bấm nút Gắn Sao (Lưu / Xóa khỏi Kho từ vựng)
  const handleToggleStar = async () => {
    if (!inputText.trim() || !translatedText.trim()) return;

    try {
      // Xác định đâu là tiếng Anh, đâu là tiếng Việt
      const isEnToVi = langFrom === 'English';
      const enText = isEnToVi ? inputText : translatedText;
      const viText = isEnToVi ? translatedText : inputText;

      const dataWord = {
        en: enText,
        vi: viText,
        category: 'General' // Mặc định xếp vào phân loại chung
      };

      const response = await axiosClient.post('/phrasebook/toggle', dataWord);
      setIsStarred(response.data.isStarred); // Cập nhật icon sáng/tối dựa trên kết quả trả về
      
      // Hiển thị thông báo (có thể dùng alert hoặc toast tuỳ ý)
      // alert(response.data.message);
    } catch (error) {
      console.error("❌ Lỗi khi tương tác kho từ vựng:", error);
    }
  };

  // Hàm xóa nhanh nội dung text nhập vào
  const handleClear = () => {
    setInputText("");
    setTranslatedText("");
    setIsStarred(false);
  };

  // Hàm copy văn bản dịch
  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    alert('Đã sao chép bản dịch!');
  };

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-semibold text-gray-800">Dịch thuật</h2>
      </header>
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-6xl w-full mx-auto">
        
        {/* Ô NHẬP LIỆU (BÊN TRÁI) */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col min-h-[450px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button className="text-sm font-medium text-gray-700 px-3 py-1 hover:bg-gray-50 rounded-md border border-transparent">{langFrom}</button>
            </div>
            <button onClick={handleClear} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>
          <textarea
            className="flex-1 p-6 text-xl resize-none focus:outline-none placeholder-gray-300"
            placeholder={langFrom === 'English' ? 'Enter text to translate...' : 'Nhập văn bản để dịch...'}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <div className="p-4 flex items-center justify-between border-t border-gray-50 bg-gray-50/30 rounded-b-2xl">
            <div className="flex gap-1"><ActionButton icon={Mic} /><ActionButton icon={Volume2} /></div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 font-mono">{inputText.length} / 5000</span>
              <button 
                onClick={handleTranslate}
                disabled={loading || !inputText.trim()}
                className="bg-blue-800 text-white px-8 py-2.5 rounded-lg font-medium hover:bg-blue-900 transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? 'Translating...' : 'Translate'}
              </button>
            </div>
          </div>
        </div>

        {/* NÚT CHUYỂN ĐỔI NGÔN NGỮ GIỮA 2 Ô */}
        <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <button onClick={handleSwapLanguages} className="bg-white border border-gray-200 p-3 rounded-full shadow-lg hover:rotate-180 transition-all duration-500 text-gray-600"><ArrowLeftRight size={20} /></button>
        </div>

        {/* Ô KẾT QUẢ (BÊN PHẢI) */}
        <div className="bg-blue-50/30 rounded-2xl border border-blue-100 shadow-sm flex flex-col min-h-[450px]">
          <div className="p-4 border-b border-blue-50 flex items-center">
            <button className="text-sm font-medium text-gray-700 px-3 py-1 hover:bg-white/50 rounded-md">{langTo}</button>
          </div>
          
          <div className={`flex-1 p-6 text-xl focus:outline-none ${translatedText ? 'text-gray-800 font-normal' : 'text-gray-400 italic'}`}>
            {translatedText ? translatedText : "Bản dịch sẽ xuất hiện ở đây..."}
          </div>

          <div className="p-4 flex items-center justify-between border-t border-blue-50">
            <div className="flex gap-1">
              <ActionButton icon={Volume2} />
              <ActionButton icon={Copy} onClick={handleCopy} />
            </div>
            
            {/* NÚT BẤM GẮN SAO THỰC TẾ ĐÃ KẾT NỐI API */}
            <button 
              onClick={handleToggleStar}
              disabled={!translatedText}
              className={`p-2 rounded-full transition-all duration-200 ${isStarred ? 'text-yellow-500 bg-yellow-50 scale-110 shadow-sm' : 'text-gray-400 hover:bg-gray-100 disabled:opacity-30'}`}
            >
              <Star size={18} fill={isStarred ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TranslatePage;