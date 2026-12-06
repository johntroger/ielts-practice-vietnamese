import React, { useState, useEffect } from 'react';
import {
  X,
  Youtube,
  Send,
  CheckCircle2,
  Loader2,
  Mic,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useTranslation } from '../../i18n/index.js';
import { extractYouTubeId } from '../music/MusicCustomSongModal.jsx';
import { safeGet, safeSet } from '../../utils/storageService.js';

const SUGGESTIONS_STORAGE_KEY = 'ielts_speech_suggestions_v1';
const WEB3FORMS_ACCESS_KEY = '4d259276-713e-43c0-aef6-d19e1ec2a714';

export default function SpeechSuggestModal({
  isOpen,
  onClose,
  currentUser = null
}) {
  const { isEn } = useTranslation();
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [speakerName, setSpeakerName] = useState('');
  const [note, setNote] = useState('');
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedList, setSubmittedList] = useState(() =>
    safeGet(SUGGESTIONS_STORAGE_KEY, [])
  );
  const [justSubmitted, setJustSubmitted] = useState(false);

  const detectedYoutubeId = extractYouTubeId(youtubeUrl);

  useEffect(() => {
    if (!isOpen || !detectedYoutubeId) return;
    let cancelled = false;
    setIsFetchingMeta(true);
    const watchUrl = `https://www.youtube.com/watch?v=${detectedYoutubeId}`;
    fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setVideoTitle((prev) => prev.trim() || data.title || '');
        setSpeakerName((prev) => prev.trim() || data.author_name || '');
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsFetchingMeta(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, detectedYoutubeId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setJustSubmitted(false);

    if (!detectedYoutubeId) {
      setErrorMsg(
        isEn
          ? 'Please paste a valid YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...).'
          : 'Vui lòng dán đường dẫn YouTube hợp lệ (VD: https://www.youtube.com/watch?v=... hoặc https://youtu.be/...).'
      );
      return;
    }

    setIsSubmitting(true);
    const canonicalUrl = `https://www.youtube.com/watch?v=${detectedYoutubeId}`;
    const cleanTitle = videoTitle.trim() || `YouTube Speech (${detectedYoutubeId})`;
    const cleanSpeaker = speakerName.trim() || 'Unknown Speaker';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: currentUser?.email || 'IELTS Studio Learner',
          email: currentUser?.email || 'no-reply@ielts-studio.com',
          subject: `[IELTS Web] [Speech Request] ${cleanTitle}`,
          category: 'Speech Oratory YouTube Request',
          message: [
            `YouTube Link: ${canonicalUrl}`,
            `Video ID: ${detectedYoutubeId}`,
            `Detected Title: ${cleanTitle}`,
            `Channel / Speaker: ${cleanSpeaker}`,
            `Requested By: ${currentUser?.email || 'Guest'}`,
            `Learner Notes: ${note.trim() || 'None'}`
          ].join('\n'),
          from_name: 'Speech Oratory Studio (/speech)'
        })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) {
        throw new Error('Submission service returned an error.');
      }

      const newEntry = {
        id: `req-${Date.now()}`,
        youtubeId: detectedYoutubeId,
        url: canonicalUrl,
        title: cleanTitle,
        speaker: cleanSpeaker,
        note: note.trim(),
        createdAt: new Date().toISOString()
      };
      const updated = [newEntry, ...submittedList].slice(0, 12);
      setSubmittedList(updated);
      safeSet(SUGGESTIONS_STORAGE_KEY, updated);

      setJustSubmitted(true);
      setYoutubeUrl('');
      setVideoTitle('');
      setSpeakerName('');
      setNote('');
    } catch (err) {
      setErrorMsg(
        isEn
          ? 'Could not send suggestion right now. Please check your connection and try again.'
          : 'Không thể gửi đề xuất lúc này. Vui lòng kiểm tra kết nối và thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl max-h-[90dvh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-xs">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                {isEn ? 'Suggest a YouTube Speech' : 'Đề Xuất Video Diễn Thuyết YouTube'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Send a link — Admin will curate full prosody pauses & intonation'
                  : 'Gửi link video — Admin sẽ biên tập chuẩn ngắt nghỉ & ngữ điệu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {justSubmitted && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>
                {isEn
                  ? 'Suggestion sent to Admin! Once curated with pause & intonation guides, it will appear in the Speech Library.'
                  : 'Đã gửi đề xuất thành công tới Admin! Sau khi biên tập chuẩn ngắt nghỉ & lên xuống giọng, bài sẽ được thêm vào kho.'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {isEn ? '1. YouTube Video Link *' : '1. Đường dẫn Video YouTube *'}
            </label>
            <div className="relative">
              <Youtube
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
                  detectedYoutubeId ? 'text-rose-500' : 'text-slate-400'
                }`}
              />
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => {
                  setYoutubeUrl(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            {detectedYoutubeId && (
              <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-2 min-w-0">
                  {isFetchingMeta ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  )}
                  <span className="font-bold text-amber-900 dark:text-amber-200 truncate">
                    {isFetchingMeta
                      ? isEn
                        ? 'Fetching video info...'
                        : 'Đang lấy thông tin video...'
                      : videoTitle || `YouTube ID: ${detectedYoutubeId}`}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
                  {detectedYoutubeId}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {isEn ? 'Speech Title' : 'Tên bài diễn thuyết'}
              </label>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder={isEn ? 'Auto-filled from YouTube...' : 'Tự động điền từ YouTube...'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {isEn ? 'Speaker / Channel' : 'Diễn giả / Kênh'}
              </label>
              <input
                type="text"
                value={speakerName}
                onChange={(e) => setSpeakerName(e.target.value)}
                placeholder={isEn ? 'e.g. TED, Barack Obama...' : 'VD: TED, Barack Obama...'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {isEn ? 'Optional Notes (Timestamp / Focus)' : 'Ghi chú thêm (Đoạn phút nào / Trọng tâm)'}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isEn
                  ? 'e.g. I love the 02:15 - 04:30 segment on resilience and pacing...'
                  : 'VD: Mình muốn luyện đoạn 02:15 - 04:30 về cách ngắt nghỉ và nhấn giọng...'
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
            >
              {isEn ? 'Close' : 'Đóng'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !detectedYoutubeId}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:opacity-50 text-white text-xs font-black inline-flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>
                {isSubmitting
                  ? isEn
                    ? 'Sending...'
                    : 'Đang gửi...'
                  : isEn
                  ? 'Send Suggestion'
                  : 'Gửi Đề Xuất'}
              </span>
            </button>
          </div>

          {submittedList.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                {isEn ? 'Your Recent Suggestions' : 'Đề Xuất Bạn Đã Gửi Gần Đây'}
              </div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {submittedList.map((item) => (
                  <div
                    key={item.id}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-slate-200 truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {item.speaker} {item.note ? `• ${item.note}` : ''}
                      </div>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 shrink-0"
                      title="YouTube"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
