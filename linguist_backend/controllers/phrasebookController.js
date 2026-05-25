const Phrasebook = require('../models/Phrasebook');
const https = require('https');

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Gọi Free Dictionary API để lấy phiên âm và loại từ
// https://api.dictionaryapi.dev/api/v2/entries/en/<word>
// ─────────────────────────────────────────────────────────────────────────────
const getDictionaryInfo = (word) => {
  return new Promise((resolve) => {
    const cleanWord = word.toLowerCase().trim();
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`;

    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (!Array.isArray(json) || json.length === 0) {
            return resolve({ phonetic: '', partOfSpeech: '' });
          }
          const entry = json[0];

          // Lấy phiên âm: ưu tiên phonetic có text, sau đó lấy từ phonetics array
          let phonetic = entry.phonetic || '';
          if (!phonetic && entry.phonetics) {
            const found = entry.phonetics.find(p => p.text);
            if (found) phonetic = found.text;
          }

          // Lấy loại từ đầu tiên (noun, verb, adjective...)
          let partOfSpeech = '';
          if (entry.meanings && entry.meanings.length > 0) {
            partOfSpeech = entry.meanings[0].partOfSpeech || '';
          }

          resolve({ phonetic, partOfSpeech });
        } catch {
          resolve({ phonetic: '', partOfSpeech: '' });
        }
      });
    }).on('error', () => resolve({ phonetic: '', partOfSpeech: '' }));
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Gọi Google Translate API (miễn phí) để lấy nghĩa tiếng Việt của từ
// ─────────────────────────────────────────────────────────────────────────────
const translateWord = (word) => {
  return new Promise((resolve) => {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(word)}`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json && json[0] && json[0][0] && json[0][0][0]) {
            resolve(json[0][0][0]);
          } else {
            resolve('');
          }
        } catch {
          resolve('');
        }
      });
    }).on('error', () => resolve(''));
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Tách câu hoặc cụm từ thành các từ đơn có nghĩa
// Loại bỏ stop words, chỉ giữ những từ thực sự có nghĩa (≥ 3 ký tự)
// ─────────────────────────────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','with',
  'by','from','up','about','into','through','during','is','are','was',
  'were','be','been','being','have','has','had','do','does','did','will',
  'would','could','should','may','might','shall','can','this','that',
  'these','those','it','its','i','you','he','she','we','they','my','your',
  'his','her','our','their','what','which','who','when','where','why','how',
  'all','each','every','both','few','more','most','other','some','such',
  'no','not','only','same','so','than','too','very','just','as','if','then',
  'than','there','here','any','also','him','them','me','us','am','get','got'
]);

const extractMeaningfulWords = (text) => {
  // Tách theo khoảng trắng và dấu câu
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')
    .split(/\s+/)
    .map(w => w.replace(/^[-']+|[-']+$/g, '')) // bỏ dấu đầu/cuối
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w));

  // Loại bỏ trùng lặp, giữ nguyên thứ tự xuất hiện
  const seen = new Set();
  return tokens.filter(w => {
    if (seen.has(w)) return false;
    seen.add(w);
    return true;
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Xác định đây là từ đơn hay câu/cụm từ dài
// ─────────────────────────────────────────────────────────────────────────────
const isSentenceOrPhrase = (text) => {
  const wordCount = text.trim().split(/\s+/).length;
  return wordCount > 2; // Hơn 2 từ → coi là câu
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. TOGGLE LƯU VÀO KHO TỪ VỰNG (có tách từ + lấy phiên âm)
// POST /api/phrasebook/toggle
// Body: { en, vi, category? }
// ─────────────────────────────────────────────────────────────────────────────
exports.addToPhrasebook = async (req, res) => {
  try {
    const { en, vi, category } = req.body;

    if (!en || !vi) {
      return res.status(400).json({ message: 'Thiếu dữ liệu en hoặc vi!' });
    }

    const userId = req.user.userId;

    // ── Trường hợp 1: Đây là từ đơn / cụm 1-2 từ ─────────────────────────
    if (!isSentenceOrPhrase(en)) {
      const wordKey = en.trim().toLowerCase();

      // Kiểm tra đã lưu chưa
      const existing = await Phrasebook.findOne({ userId, en: { $regex: new RegExp(`^${wordKey}$`, 'i') } });
      if (existing) {
        await Phrasebook.findByIdAndDelete(existing._id);
        return res.status(200).json({ message: 'Đã xóa khỏi kho từ vựng!', isStarred: false, count: 0 });
      }

      // Lấy phiên âm từ Dictionary API
      const { phonetic, partOfSpeech } = await getDictionaryInfo(en.trim());

      const newPhrase = new Phrasebook({
        userId,
        en: en.trim(),
        vi: vi.trim(),
        phonetic,
        partOfSpeech,
        category: category || 'General'
      });
      await newPhrase.save();
      return res.status(201).json({
        message: 'Đã lưu từ vựng vào kho!',
        isStarred: true,
        count: 1,
        words: [{ en: newPhrase.en, phonetic, partOfSpeech }]
      });
    }

    // ── Trường hợp 2: Đây là câu → tách từ và lưu từng từ ─────────────────
    const words = extractMeaningfulWords(en);

    if (words.length === 0) {
      return res.status(200).json({ message: 'Không tìm thấy từ vựng có nghĩa trong câu.', isStarred: false, count: 0 });
    }

    // Kiểm tra toggle: nếu TẤT CẢ các từ đã được lưu thì xóa hết
    const existingAll = await Phrasebook.find({
      userId,
      en: { $in: words.map(w => new RegExp(`^${w}$`, 'i')) }
    });

    if (existingAll.length === words.length) {
      // Tất cả đã tồn tại → toggle xóa
      const ids = existingAll.map(p => p._id);
      await Phrasebook.deleteMany({ _id: { $in: ids } });
      return res.status(200).json({ message: `Đã xóa ${ids.length} từ khỏi kho từ vựng!`, isStarred: false, count: 0 });
    }

    // Lọc ra những từ chưa được lưu
    const existingWords = new Set(existingAll.map(p => p.en.toLowerCase()));
    const newWords = words.filter(w => !existingWords.has(w.toLowerCase()));

    // Lấy phiên âm (Dictionary API) và Nghĩa tiếng Việt (Google Translate) song song
    const dictResults = await Promise.all(newWords.map(w => getDictionaryInfo(w)));
    const translateResults = await Promise.all(newWords.map(w => translateWord(w)));

    const savedWords = [];
    for (let i = 0; i < newWords.length; i++) {
      const w = newWords[i];
      const { phonetic, partOfSpeech } = dictResults[i];
      let translatedMeaning = translateResults[i];
      
      // Nếu không dịch được thì fallback về câu thông báo
      if (!translatedMeaning) {
        translatedMeaning = `(Từ trích xuất từ: ${vi.substring(0, 30)}...)`;
      }

      const newPhrase = new Phrasebook({
        userId,
        en: w,
        vi: translatedMeaning.toLowerCase(),
        phonetic,
        partOfSpeech,
        category: category || 'General',
        note: `Trích từ câu gốc: "${en}"`
      });
      await newPhrase.save();
      savedWords.push({ en: w, phonetic, partOfSpeech, vi: newPhrase.vi });
    }

    res.status(201).json({
      message: `Đã lưu ${savedWords.length} từ vựng vào kho!`,
      isStarred: true,
      count: savedWords.length,
      words: savedWords
    });

  } catch (error) {
    console.error('Lỗi phrasebook toggle:', error);
    res.status(500).json({ message: 'Lỗi server khi xử lý kho từ vựng!', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. LẤY TOÀN BỘ TỪ VỰNG ĐÃ LƯU
// GET /api/phrasebook/all
// ─────────────────────────────────────────────────────────────────────────────
exports.getPhrasebook = async (req, res) => {
  try {
    const userPhrases = await Phrasebook.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(userPhrases);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách từ vựng!' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. XÓA MỘT TỪ VỰNG THEO ID
// DELETE /api/phrasebook/delete/:id
// ─────────────────────────────────────────────────────────────────────────────
exports.deleteFromPhrasebook = async (req, res) => {
  try {
    const { id } = req.params;
    const phrase = await Phrasebook.findOneAndDelete({ _id: id, userId: req.user.userId });
    if (!phrase) {
      return res.status(404).json({ message: 'Không tìm thấy từ vựng hoặc bạn không có quyền xóa!' });
    }
    res.status(200).json({ message: 'Xóa từ vựng thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa từ vựng!' });
  }
};