import React from 'react';
import { Rows2, Columns2 } from 'lucide-react';
import { useAppStore, setWorkspaceLayout } from '../../core/appStore';
import { useTranslation } from '../../i18n';

/**
 * Reusable segmented pill toggle for switching between:
 * - 'single': Normal 1-column practice layout (top-to-bottom scroll)
 * - 'split': 2-column Computer-Delivered IELTS exam split layout
 */
export default function WorkspaceLayoutToggle({ className = '' }) {
  const { isEn } = useTranslation();
  const workspaceLayout = useAppStore((s) => s.workspaceLayout);

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/90 text-xs shrink-0 shadow-2xs ${className}`}
      role="group"
      aria-label={isEn ? 'Workspace layout mode' : 'Chế độ bố cục không gian làm bài'}
    >
      <button
        type="button"
        onClick={() => setWorkspaceLayout('single')}
        aria-pressed={workspaceLayout === 'single'}
        className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          workspaceLayout === 'single'
            ? 'bg-white text-indigo-700 shadow-xs border border-indigo-100'
            : 'text-slate-500 hover:text-slate-800 border border-transparent'
        }`}
        title={
          isEn
            ? 'Normal single-column practice layout (top-to-bottom scroll)'
            : 'Giao diện luyện tập 1 cột bình thường (cuộn từ trên xuống dưới, đỡ rối mắt)'
        }
      >
        <Rows2 className="w-3.5 h-3.5 shrink-0" />
        <span>{isEn ? '1-Column' : '1 Cột'}</span>
      </button>

      <button
        type="button"
        onClick={() => setWorkspaceLayout('split')}
        aria-pressed={workspaceLayout === 'split'}
        className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
          workspaceLayout === 'split'
            ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
            : 'text-slate-500 hover:text-slate-800 border border-transparent'
        }`}
        title={
          isEn
            ? '2-column Computer-Delivered IELTS split exam layout'
            : 'Giao diện chia 2 cột chuẩn phòng thi máy tính CDI'
        }
      >
        <Columns2 className="w-3.5 h-3.5 shrink-0" />
        <span>{isEn ? '2-Column' : '2 Cột'}</span>
      </button>
    </div>
  );
}
