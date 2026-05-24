import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Star, Volume2, Copy, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient'; // Import cấu hình gửi token chung

const PhraseCard = ({ id, category, en, vi, note, onDeleteSuccess }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(vi);
    alert('Đã sao chép từ vựng!');
  };

  const handleUnstar = async () => {
    try {
      // Gọi API xóa từ vựng khỏi Database dựa trên ID của bản ghi
      await axiosClient.delete(`/phrasebook/delete/${id}`);
      onDeleteSuccess(id); // Kích hoạt callback báo về component cha cập nhật lại giao diện
    } catch (error) {
      console.error("❌ Lỗi khi xóa từ vựng:", error);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <span className="text-[11px] font-bold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md uppercase tracking-wider">
          {category}
        </span>
        <button onClick={handleUnstar} className="text-yellow-500 hover:scale-110 transition-transform p-1 hover:bg-yellow-50 rounded-full">
          <Star size={18} fill="currentColor" />
        </button>
      </div>

      <div className="flex-1 space-y-3">
        <h3 className="text-xl font-semibold text-gray-800 leading-tight">
          {en}
        </h3>
        <p className="text-gray-500 leading-relaxed font-medium">
          {vi}
        </p>
        {note && (
          <span className="inline-block mt-2 text-[10px] font-bold bg-purple-50 text-purple-600 px-2 py-0.5 rounded uppercase">
            {note}
          </span>
        )}
      </div>

      <div className="pt-6 mt-6 border-t border-gray-50 flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
          <Volume2 size={18} />
        </button>
        <button onClick={handleCopy} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
          <Copy size={18} />
        </button>
      </div>
    </div>
  );
};

const PhrasebookPage = () => {
  const [phrases, setPhrases] = useState([]); // State danh sách từ vựng thật từ Database
  const [loading, setLoading] = useState(true); // Trạng thái chờ tải dữ liệu
  const [activeFilter, setActiveFilter] = useState('All Phrases');
  const [searchQuery, setSearchQuery] = useState(""); // State thanh tìm kiếm
  
  const filters = ['All Phrases', 'General', 'Business & Meetings', 'Travel', 'Dining', 'Emergencies'];

  // Hàm lấy danh sách kho từ vựng từ Backend
  const fetchPhrasebook = async () => {
    try {
      setLoading(true);
      const response = await axiosClient.get('/phrasebook/all');
      
      // Định dạng lại các trường dữ liệu khớp với Component con
      const formattedPhrases = response.data.map(item => ({
        id: item._id,
        category: item.category,
        en: item.en,
        vi: item.vi,
        note: item.note
      }));
      
      setPhrases(formattedPhrases);
    } catch (error) {
      console.error("❌ Không thể lấy danh sách kho từ vựng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhrasebook();
  }, []);

  // Xử lý xóa thẻ từ vựng ngay lập tức trên UI sau khi xóa DB thành công mà không cần tải lại trang
  const handleDeleteCardOnUI = (id) => {
    setPhrases(prevPhrases => prevPhrases.filter(phrase => phrase.id !== id));
  };

  // Hệ thống bộ lọc kép kết hợp: Phân loại Tag và Tìm kiếm văn bản thời gian thực
  const filteredPhrases = phrases.filter(item => {
    const matchesFilter = activeFilter === 'All Phrases' || item.category.toLowerCase() === activeFilter.toLowerCase();
    const matchesSearch = item.en.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.vi.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 duration-500 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Kho Từ vựng</h2>
          <p className="text-gray-500 mt-1 font-medium">Your saved translations and essential phrases.</p>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search phrasebook..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-blue-50/50 border border-transparent focus:border-blue-200 focus:bg-white rounded-xl focus:ring-4 focus:ring-blue-100 outline-none transition-all"
            />
          </div>
          <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all">
            <SlidersHorizontal size={20} />
          </button>
        </div>
      </header>

      {/* Các Tag Phân loại Từ vựng */}
      <div className="flex flex-wrap gap-2 mb-10">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              activeFilter === filter 
              ? 'bg-blue-800 text-white shadow-lg shadow-blue-200' 
              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* KHU VỰC HIỂN THỊ DANH SÁCH THẺ TỪ VỰNG */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
          <Loader2 className="animate-spin text-blue-600" size={32} />
          <p className="text-sm font-medium">Đang đồng bộ kho từ vựng từ đám mây...</p>
        </div>
      ) : filteredPhrases.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-3xl bg-white">
          <p className="text-gray-400 font-medium">
            {searchQuery || activeFilter !== 'All Phrases' 
              ? "Không tìm thấy từ vựng nào khớp với bộ lọc." 
              : "Kho từ vựng yêu thích của bạn đang trống!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhrases.map((item) => (
            <PhraseCard 
              key={item.id} 
              {...item} 
              onDeleteSuccess={handleDeleteCardOnUI} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PhrasebookPage;