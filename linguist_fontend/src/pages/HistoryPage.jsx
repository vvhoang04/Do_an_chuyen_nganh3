import React, { useState, useEffect } from 'react';
import { Search, ArrowDown, Copy, Star, Loader2, Trash2 } from 'lucide-react';
import axiosClient from '../api/axiosClient'; // Import axiosClient chung để tự đính kèm token

const HistoryCard = ({ id, en, vi, time, starred, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  // Hàm xử lý copy nhanh văn bản dịch
  const handleCopy = () => {
    navigator.clipboard.writeText(vi);
    alert('Đã sao chép bản dịch vào bộ nhớ tạm!');
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await axiosClient.delete(`/history/delete/${id}`);
      onDelete(id);
    } catch (error) {
      console.error("❌ Lỗi khi xóa bản dịch:", error);
      alert("Không thể xóa bản dịch này, vui lòng thử lại.");
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow relative group">
      <div className="space-y-4">
        <div>
          <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded mr-2 uppercase">EN</span>
          <p className="text-gray-700 mt-2 leading-relaxed">{en}</p>
        </div>
        <div className="flex justify-center text-gray-300"><ArrowDown size={16} /></div>
        <div>
          <span className="text-[10px] font-bold bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded mr-2 uppercase">VI</span>
          <p className="text-blue-900 font-medium mt-2 leading-relaxed">{vi}</p>
        </div>
        <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
          <span className="text-xs text-gray-400 font-medium tracking-tight uppercase">{time}</span>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={handleCopy} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-full" title="Sao chép"><Copy size={16} /></button>
            <button className={`p-1.5 rounded-full ${starred ? 'text-blue-500 bg-blue-50' : 'text-gray-400 hover:bg-gray-100'}`} title="Lưu vào kho từ vựng"><Star size={16} /></button>
            <button 
              onClick={handleDelete} 
              disabled={isDeleting}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
              title="Xóa bản dịch này"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = () => {
  const [historyData, setHistoryData] = useState([]); // State lưu danh sách lịch sử thật từ DB
  const [loading, setLoading] = useState(true);        // State hiển thị màn hình chờ loading
  const [searchQuery, setSearchQuery] = useState(""); // State xử lý thanh tìm kiếm

  // Hàm gọi API lấy lịch sử từ backend
  const fetchHistory = async () => {
    try {
      setLoading(true);
      // Gọi API endpoint bảo mật của backend (được axiosClient tự động đính token chạy ngầm)
      const response = await axiosClient.get('/history/all');
      
      // Map lại dữ liệu từ DB (textIn, textOut, createdAt) khớp với các prop của HistoryCard (en, vi, time)
      const formattedData = response.data.map(item => ({
        id: item._id,
        en: item.textIn,
        vi: item.textOut,
        // Định dạng lại thời gian hiển thị trực quan trực tiếp từ createdAt của Mongo
        time: new Date(item.createdAt).toLocaleString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          day: '2-digit',
          month: '2-digit'
        }),
        starred: false // Tính năng này bạn có thể nâng cấp đồng bộ với Phrasebook sau
      }));

      setHistoryData(formattedData);
    } catch (error) {
      console.error("❌ Không thể lấy dữ liệu lịch sử dịch:", error);
    } finally {
      setLoading(false);
    }
  };

  // Chạy hàm lấy dữ liệu ngay khi vừa mở trang History
  useEffect(() => {
    fetchHistory();
  }, []);

  // Xóa toàn bộ lịch sử
  const handleClearHistory = async () => {
    if (historyData.length === 0) return;
    const confirmDelete = window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử dịch thuật? Hành động này không thể hoàn tác.");
    if (!confirmDelete) return;

    try {
      await axiosClient.delete('/history/clear');
      setHistoryData([]); // Xóa sạch dữ liệu trên UI
      alert("Đã xóa toàn bộ lịch sử dịch thuật!");
    } catch (error) {
      console.error("❌ Lỗi khi xóa lịch sử:", error);
      alert("Lỗi khi xóa lịch sử, vui lòng thử lại sau.");
    }
  };

  // Xóa một bản ghi cụ thể (Truyền xuống HistoryCard)
  const handleDeleteItem = (id) => {
    setHistoryData(prevData => prevData.filter(item => item.id !== id));
  };

  // Bộ lọc tìm kiếm thông minh: Tìm kiếm cả từ tiếng Anh lẫn tiếng Việt trực tiếp trên giao diện
  const filteredHistory = historyData.filter(item => 
    item.en.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.vi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-semibold text-gray-800">Lịch sử Dịch</h2>
          <p className="text-gray-500 mt-1">Review and manage your past translations.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search history..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
            />
          </div>
          <button 
            onClick={handleClearHistory}
            disabled={historyData.length === 0}
            className="flex items-center gap-2 p-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-all font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed border border-transparent hover:border-red-200"
            title="Xóa toàn bộ lịch sử"
          >
            <Trash2 size={18} />
            <span className="hidden md:inline">Xóa lịch sử</span>
          </button>
        </div>
      </header>

      {/* TRẠNG THÁI LOADING KHI ĐANG ĐỢI BACKEND TRẢ DỮ LIỆU */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
          <Loader2 className="animate-spin text-blue-600" size={32} />
          <p className="text-sm font-medium">Đang tải lịch sử dịch của bạn...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        /* TRẠNG THÁI TRỐNG: NẾU KHÔNG CÓ BÀI DỊCH NÀO TRONG DB HOẶC TÌM KIẾM KHÔNG RA */
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-3xl bg-white">
          <p className="text-gray-400 font-medium">
            {searchQuery ? "Không tìm thấy kết quả phù hợp." : "Bạn chưa thực hiện bài dịch nào!"}
          </p>
        </div>
      ) : (
        /* DANH SÁCH LỊCH SỬ THẬT */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {filteredHistory.map((item) => (
            <HistoryCard key={item.id} {...item} onDelete={handleDeleteItem} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;