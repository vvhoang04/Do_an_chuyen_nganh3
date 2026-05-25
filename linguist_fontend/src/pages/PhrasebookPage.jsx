import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Star, Volume2, Copy, Loader2, BookOpen,
  Trash2, Filter, X, ChevronDown, GraduationCap,
  Check, BookMarked
} from 'lucide-react';
import axiosClient from '../api/axiosClient';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const POS_STYLES = {
  noun:        { label: 'n.',    bg: 'bg-blue-100 dark:bg-blue-900/40',   text: 'text-blue-700 dark:text-blue-300' },
  verb:        { label: 'v.',    bg: 'bg-green-100 dark:bg-green-900/40', text: 'text-green-700 dark:text-green-300' },
  adjective:   { label: 'adj.', bg: 'bg-purple-100 dark:bg-purple-900/40',text: 'text-purple-700 dark:text-purple-300' },
  adverb:      { label: 'adv.', bg: 'bg-orange-100 dark:bg-orange-900/40',text: 'text-orange-700 dark:text-orange-300' },
  preposition: { label: 'prep.',bg: 'bg-pink-100 dark:bg-pink-900/40',   text: 'text-pink-700 dark:text-pink-300' },
};

const getPosStyle = (pos) => {
  if (!pos) return null;
  const key = pos.toLowerCase();
  return POS_STYLES[key] || { label: pos, bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-600 dark:text-gray-400' };
};

const CATEGORY_COLORS = {
  'General':            'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  'Business & Meetings':'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300',
  'Travel':             'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300',
  'Dining':             'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  'Emergencies':        'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
};

const speakWord = (text) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
};

// ─── Word Card ─────────────────────────────────────────────────────────────
const WordCard = ({ item, onDelete }) => {
  const [copied, setCopied]   = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const posStyle = getPosStyle(item.partOfSpeech);
  const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['General'];

  const handleCopy = () => {
    navigator.clipboard.writeText(`${item.en} ${item.phonetic ? item.phonetic + ' ' : ''}- ${item.vi}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    setSpeaking(true);
    speakWord(item.en);
    setTimeout(() => setSpeaking(false), 1200);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/phrasebook/delete/${item.id}`);
      onDelete(item.id);
    } catch (err) {
      console.error('Lỗi xóa từ:', err);
      setDeleting(false);
    }
  };

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col">
      {/* Top row: category + POS + star */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${catColor}`}>
            {item.category}
          </span>
          {posStyle && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full italic ${posStyle.bg} ${posStyle.text}`}>
              {posStyle.label}
            </span>
          )}
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-yellow-400 hover:text-gray-300 dark:hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          title="Xóa khỏi kho"
        >
          {deleting
            ? <Loader2 size={16} className="animate-spin text-gray-400" />
            : <Star size={16} fill="currentColor" />
          }
        </button>
      </div>

      {/* Word + Phonetic */}
      <div className="flex items-baseline gap-3 mb-1">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">
          {item.en}
        </h3>
        {item.phonetic && (
          <span className="text-sm text-blue-500 dark:text-blue-400 font-mono font-medium">
            {item.phonetic}
          </span>
        )}
      </div>

      {/* Vietnamese meaning */}
      <p className="text-gray-500 dark:text-gray-400 text-[15px] leading-relaxed font-medium flex-1">
        {item.vi}
      </p>

      {/* Note (câu gốc) */}
      {item.note && (
        <div className="mt-3 px-3 py-2 bg-gray-50 dark:bg-gray-700/60 rounded-xl border-l-2 border-blue-300 dark:border-blue-700">
          <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed line-clamp-2">
            {item.note}
          </p>
        </div>
      )}

      {/* Action row */}
      <div className="mt-4 pt-3 border-t border-gray-50 dark:border-gray-700/50 flex items-center justify-end gap-1">
        <button
          onClick={handleSpeak}
          className={`p-2 rounded-full transition-all ${
            speaking
              ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 scale-110'
              : 'text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-500'
          }`}
          title="Phát âm"
        >
          <Volume2 size={16} />
        </button>
        <button
          onClick={handleCopy}
          className={`p-2 rounded-full transition-all ${
            copied
              ? 'bg-green-100 dark:bg-green-900/40 text-green-600 scale-110'
              : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600'
          }`}
          title="Sao chép"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
};

// ─── Empty State ───────────────────────────────────────────────────────────
const EmptyState = ({ isFiltered }) => (
  <div className="col-span-full flex flex-col items-center justify-center py-24 gap-5">
    <div className="w-20 h-20 rounded-3xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
      <BookOpen size={36} className="text-blue-400 dark:text-blue-500" />
    </div>
    <div className="text-center">
      <p className="text-gray-700 dark:text-gray-300 font-bold text-lg">
        {isFiltered ? 'Không tìm thấy từ vựng nào' : 'Kho từ vựng đang trống'}
      </p>
      <p className="text-gray-400 dark:text-gray-500 text-sm mt-1 max-w-xs">
        {isFiltered
          ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'
          : 'Nhấn vào biểu tượng ⭐ trong trang Dịch để lưu từ vựng vào đây.'}
      </p>
    </div>
  </div>
);

// ─── Stats Bar ─────────────────────────────────────────────────────────────
const StatsBar = ({ phrases }) => {
  const posCount = phrases.reduce((acc, p) => {
    const k = p.partOfSpeech || 'other';
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  const stats = [
    { label: 'Tổng từ', value: phrases.length, icon: BookMarked, color: 'text-blue-600 dark:text-blue-400' },
    { label: 'Danh từ', value: posCount['noun'] || 0, icon: GraduationCap, color: 'text-blue-500 dark:text-blue-300' },
    { label: 'Động từ', value: posCount['verb'] || 0, icon: GraduationCap, color: 'text-green-600 dark:text-green-400' },
    { label: 'Tính từ', value: posCount['adjective'] || 0, icon: GraduationCap, color: 'text-purple-600 dark:text-purple-400' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 px-4 py-3 flex items-center gap-3 shadow-sm">
          <Icon size={18} className={color} />
          <div>
            <p className="text-xl font-extrabold text-gray-800 dark:text-gray-100 leading-none">{value}</p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium mt-0.5">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Sort / Filter Dropdown ────────────────────────────────────────────────
const SortMenu = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const options = [
    { value: 'newest', label: 'Mới nhất' },
    { value: 'oldest', label: 'Cũ nhất' },
    { value: 'az',     label: 'A → Z' },
    { value: 'za',     label: 'Z → A' },
  ];
  const current = options.find(o => o.value === value);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm"
      >
        <Filter size={15} className="text-gray-400" />
        {current?.label}
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl z-20 overflow-hidden">
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                value === opt.value
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main PhrasebookPage ───────────────────────────────────────────────────
const CATEGORIES = ['Tất cả', 'General', 'Business & Meetings', 'Travel', 'Dining', 'Emergencies'];
const POS_FILTERS = ['Tất cả', 'noun', 'verb', 'adjective', 'adverb'];
const POS_LABELS  = { 'Tất cả': 'Tất cả loại từ', noun: 'Danh từ', verb: 'Động từ', adjective: 'Tính từ', adverb: 'Trạng từ' };

const PhrasebookPage = () => {
  const [phrases, setPhrases]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [activePOS, setActivePOS]       = useState('Tất cả');
  const [sortOrder, setSortOrder]       = useState('newest');
  const [showPOSMenu, setShowPOSMenu]   = useState(false);

  const fetchPhrasebook = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/phrasebook/all');
      const formatted = res.data.map(item => ({
        id:           item._id,
        category:     item.category || 'General',
        en:           item.en,
        vi:           item.vi,
        phonetic:     item.phonetic || '',
        partOfSpeech: item.partOfSpeech || '',
        note:         item.note || '',
        createdAt:    item.createdAt,
      }));
      setPhrases(formatted);
    } catch (err) {
      console.error('Không thể tải kho từ vựng:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPhrasebook(); }, [fetchPhrasebook]);

  const handleDelete = (id) => setPhrases(prev => prev.filter(p => p.id !== id));

  // ── Lọc + Sắp xếp ──
  const processed = phrases
    .filter(p => {
      const q = searchQuery.toLowerCase();
      const matchSearch  = !q || p.en.toLowerCase().includes(q) || p.vi.toLowerCase().includes(q)
                                || (p.phonetic && p.phonetic.toLowerCase().includes(q));
      const matchCat     = activeCategory === 'Tất cả' || p.category === activeCategory;
      const matchPOS     = activePOS === 'Tất cả' || p.partOfSpeech.toLowerCase() === activePOS;
      return matchSearch && matchCat && matchPOS;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortOrder === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortOrder === 'az')     return a.en.localeCompare(b.en);
      if (sortOrder === 'za')     return b.en.localeCompare(a.en);
      return 0;
    });

  const isFiltered = !!searchQuery || activeCategory !== 'Tất cả' || activePOS !== 'Tất cả';

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 duration-500 max-w-6xl mx-auto">

      {/* ── Header ── */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 dark:bg-blue-700 flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-blue-900/40">
              <BookOpen size={20} className="text-white" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Kho Từ Vựng</h2>
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium ml-13 pl-0.5">
            {phrases.length > 0 ? `${phrases.length} từ vựng đã lưu — phiên âm IPA tự động` : 'Lưu từ vựng từ trang Dịch bằng cách nhấn ⭐'}
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm từ, nghĩa, phiên âm..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all shadow-sm text-gray-800 dark:text-gray-200 placeholder-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            )}
          </div>
          <SortMenu value={sortOrder} onChange={setSortOrder} />
        </div>
      </header>

      {/* ── Stats (chỉ khi có data) ── */}
      {!loading && phrases.length > 0 && <StatsBar phrases={phrases} />}

      {/* ── Category Filter Tags ── */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-blue-700 dark:bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/40'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-300 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            {cat}
          </button>
        ))}

        {/* POS filter dropdown */}
        <div className="relative ml-auto">
          <button
            onClick={() => setShowPOSMenu(o => !o)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
              activePOS !== 'Tất cả'
                ? 'bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            <GraduationCap size={13} />
            {POS_LABELS[activePOS]}
            <ChevronDown size={12} className={`transition-transform ${showPOSMenu ? 'rotate-180' : ''}`} />
          </button>
          {showPOSMenu && (
            <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl z-20 overflow-hidden">
              {POS_FILTERS.map(pos => (
                <button
                  key={pos}
                  onClick={() => { setActivePOS(pos); setShowPOSMenu(false); }}
                  className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                    activePOS === pos
                      ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {POS_LABELS[pos]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Active filter chips ── */}
      {isFiltered && (
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <span className="text-xs text-gray-400 font-medium">Bộ lọc:</span>
          {searchQuery && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-full">
              "{searchQuery}"
              <button onClick={() => setSearchQuery('')}><X size={11} /></button>
            </span>
          )}
          {activeCategory !== 'Tất cả' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-full">
              {activeCategory}
              <button onClick={() => setActiveCategory('Tất cả')}><X size={11} /></button>
            </span>
          )}
          {activePOS !== 'Tất cả' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-full">
              {POS_LABELS[activePOS]}
              <button onClick={() => setActivePOS('Tất cả')}><X size={11} /></button>
            </span>
          )}
          <button
            onClick={() => { setSearchQuery(''); setActiveCategory('Tất cả'); setActivePOS('Tất cả'); }}
            className="text-xs text-gray-400 hover:text-red-500 font-semibold transition-colors ml-1"
          >
            Xóa tất cả
          </button>
          <span className="ml-auto text-xs text-gray-400 font-medium">
            {processed.length} / {phrases.length} kết quả
          </span>
        </div>
      )}

      {/* ── Content ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-28 gap-4 text-gray-400">
          <Loader2 size={36} className="animate-spin text-blue-500" />
          <div className="text-center">
            <p className="font-semibold text-gray-600 dark:text-gray-300">Đang tải kho từ vựng...</p>
            <p className="text-sm mt-1">Đồng bộ từ đám mây</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {processed.length === 0
            ? <EmptyState isFiltered={isFiltered} />
            : processed.map(item => (
                <WordCard key={item.id} item={item} onDelete={handleDelete} />
              ))
          }
        </div>
      )}

    </div>
  );
};

export default PhrasebookPage;