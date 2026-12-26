import React, { useState, useMemo } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Search, X, ArrowRight, Stethoscope } from 'lucide-react';
import { GRAMMAR_VOCAB_THEORY_ARTICLES } from '../../data/theoryHandbook/grammarVocabTheoryData';
import { GRAMMAR_VOCAB_THEORY_ARTICLES_EN } from '../../data/theoryHandbook/grammarVocabTheoryDataEn';

const HANDBOOK_RELATED_UNITS = {
  'grammar-sentence-structures': [
    { id: 'gr-b5-2', labelEn: 'Compound & Comma Splices', labelVi: 'Câu ghép & Phẩy ghép câu' },
    { id: 'gr-b6-1', labelEn: 'Contrast & Concession', labelVi: 'Mệnh đề nhượng bộ' },
    { id: 'gr-b6-2', labelEn: 'Relative Clauses', labelVi: 'Mệnh đề quan hệ' },
    { id: 'gr-exp-3', labelEn: 'Parallelism', labelVi: 'Cấu trúc song song' }
  ],
  'grammar-tenses-by-task': [
    { id: 'gr-col-u1', labelEn: 'Simple Tenses', labelVi: 'Các thì đơn' },
    { id: 'gr-col-u2', labelEn: 'Continuous Tenses', labelVi: 'Các thì tiếp diễn' },
    { id: 'gr-col-u3', labelEn: 'Narrative Past', labelVi: 'Quá khứ tường thuật' },
    { id: 'gr-col-u5', labelEn: 'Future Projections', labelVi: 'Dự báo tương lai Task 1' }
  ],
  'grammar-passive-voice': [
    { id: 'gr-b6-3', labelEn: 'Academic Passive', labelVi: 'Bị động học thuật' },
    { id: 'gr-col-u18', labelEn: 'Impersonal Passive & Process', labelVi: 'Bị động khách quan & Process' },
    { id: 'gr-exp-9', labelEn: 'Causative (Have sth done)', labelVi: 'Cấu trúc nhờ vả' }
  ],
  'grammar-conditionals': [
    { id: 'gr-col-u14', labelEn: 'Conditionals & Inversion', labelVi: 'Điều kiện & Đảo ngữ' },
    { id: 'gr-exp-6', labelEn: 'Subjunctive & Wish', labelVi: 'Thức giả định & Câu ước' }
  ],
  'grammar-comparison-structures': [
    { id: 'gr-col-u11', labelEn: 'Advanced Comparatives', labelVi: 'So sánh đa tầng' },
    { id: 'gr-exp-8', labelEn: 'That of / Those of', labelVi: 'Phép thay thế That of' },
    { id: 'gr-exp-4', labelEn: 'Word Forms & Modifiers', labelVi: 'Loại từ & Bổ nghĩa' }
  ],
  'grammar-advanced-structures': [
    { id: 'gr-b7-1', labelEn: 'Participle Clauses', labelVi: 'Mệnh đề phân từ V-ing' },
    { id: 'gr-exp-5', labelEn: 'Past Participles & Dangling', labelVi: 'Rút gọn V3/ed & Phân từ treo' },
    { id: 'gr-b7-2', labelEn: 'Cleft Sentences', labelVi: 'Câu chẻ nhấn mạnh' },
    { id: 'gr-b7-3', labelEn: 'Not Only Inversion', labelVi: 'Đảo ngữ Not only' },
    { id: 'gr-b7-4', labelEn: 'Nominalization', labelVi: 'Danh từ hóa' }
  ],
  'grammar-common-errors-vietnamese': [
    { id: 'gr-b5-1', labelEn: 'Subject–Verb Agreement', labelVi: 'Hòa hợp Chủ – Vị' },
    { id: 'gr-b5-3', labelEn: 'Cause & Effect', labelVi: 'Tránh Because... so' },
    { id: 'gr-exp-1', labelEn: 'Gerunds vs Infinitives', labelVi: 'V-ing vs To-V' },
    { id: 'gr-exp-2', labelEn: 'Academic Prepositions', labelVi: 'Giới từ số liệu & Task 2' }
  ]
};

function renderInline(text) {
  if (!text) return null;
  // Handle inline code, bold, italic
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 text-[#004646] font-mono text-[0.9em] border border-slate-200">
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return <strong key={i} className="font-extrabold text-slate-900">{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return <em key={i} className="italic text-slate-700">{tok.slice(1, -1)}</em>;
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function CollapsibleAnswer({ summary, body }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="my-4 rounded-2xl border border-[#27c4b5]/50 bg-[#e6f5f3]/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-[#004646] cursor-pointer hover:bg-[#e6f5f3]"
      >
        <span>{summary}</span>
        {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
      {open && (
        <div className="px-4 pb-3 pt-1 border-t border-[#27c4b5]/30 text-xs sm:text-sm text-slate-800 space-y-1.5">
          {body.map((line, idx) => (
            <p key={idx} className="leading-relaxed">{renderInline(line.replace(/^\d+\.\s*/, (m) => `${m} `))}</p>
          ))}
        </div>
      )}
    </div>
  );
}

function MarkdownReader({ content, isEn }) {
  const blocks = useMemo(() => {
    if (!content) return [];
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const result = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();

      if (!line || line === '---') {
        i += 1;
        continue;
      }

      // Details / collapsible answer block
      if (line.startsWith('<details>')) {
        let summary = isEn ? 'Show Answer Key' : 'Xem đáp án';
        const body = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('</details>')) {
          const inner = lines[i].trim();
          const sumMatch = inner.match(/<summary>(.*?)<\/summary>/i);
          if (sumMatch) {
            summary = sumMatch[1];
          } else if (inner) {
            body.push(inner);
          }
          i += 1;
        }
        result.push({ type: 'details', summary, body });
        i += 1;
        continue;
      }

      // Markdown table
      if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
        const tableLines = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          tableLines.push(lines[i].trim());
          i += 1;
        }
        const parseRow = (row) => row.split('|').slice(1, -1).map(c => c.trim());
        const headers = parseRow(tableLines[0]);
        const rows = tableLines
          .slice(1)
          .filter(r => !/^\|[\s:-]+\|/.test(r))
          .map(parseRow);
        result.push({ type: 'table', headers, rows });
        continue;
      }

      // Headings
      if (line.startsWith('### ')) {
        result.push({ type: 'h3', text: line.slice(4) });
        i += 1;
        continue;
      }
      if (line.startsWith('## ')) {
        result.push({ type: 'h2', text: line.slice(3) });
        i += 1;
        continue;
      }

      // Blockquote
      if (line.startsWith('> ')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(lines[i].trim().slice(2));
          i += 1;
        }
        result.push({ type: 'quote', lines: quoteLines });
        continue;
      }

      // Bullet / numbered list
      if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        const listItems = [];
        while (i < lines.length && (/^[-*]\s+/.test(lines[i].trim()) || /^\d+\.\s+/.test(lines[i].trim()))) {
          listItems.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ''));
          i += 1;
        }
        result.push({ type: 'list', items: listItems });
        continue;
      }

      // Skip raw footer attribution links with broken relative paths
      if (line.startsWith('*Thuộc hệ thống')) {
        i += 1;
        continue;
      }

      result.push({ type: 'p', text: line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') });
      i += 1;
    }

    return result;
  }, [content, isEn]);

  return (
    <div className="space-y-4 text-slate-700">
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2 key={idx} className="text-lg sm:text-xl font-black text-[#004646] pt-4 pb-1 border-b border-[#e5e9ea]">
              {renderInline(block.text)}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="text-sm sm:text-base font-extrabold text-slate-900 pt-2">
              {renderInline(block.text)}
            </h3>
          );
        }
        if (block.type === 'quote') {
          return (
            <div key={idx} className="p-4 rounded-2xl bg-amber-50/80 border-l-4 border-amber-400 text-xs sm:text-sm text-amber-950 space-y-1.5">
              {block.lines.map((l, li) => (
                <p key={li} className="leading-relaxed">{renderInline(l)}</p>
              ))}
            </div>
          );
        }
        if (block.type === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-2xl border border-[#e5e9ea] bg-white shadow-2xs my-2">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#f7f5ef] border-b border-[#e5e9ea]">
                  <tr>
                    {block.headers.map((h, hi) => (
                      <th key={hi} className="px-3.5 py-2.5 font-extrabold text-[#004646] whitespace-nowrap">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-slate-50/60">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3.5 py-2.5 text-slate-700 leading-relaxed align-top">
                          {renderInline(cell.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-1.5 pl-4 list-disc marker:text-[#27c4b5] text-xs sm:text-sm leading-relaxed">
              {block.items.map((item, ii) => (
                <li key={ii}>{renderInline(item.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'details') {
          return <CollapsibleAnswer key={idx} summary={block.summary} body={block.body} />;
        }
        return (
          <p key={idx} className="text-xs sm:text-sm leading-relaxed">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export default function GrammarHandbookView({ isEn, onJumpToUnit, onOpenClinic }) {
  const [searchQuery, setSearchQuery] = useState('');

  const articles = useMemo(() => {
    const all = GRAMMAR_VOCAB_THEORY_ARTICLES
      .filter(a => a.id === 'README' || a.id.startsWith('grammar-'))
      .map(a => {
        const enEntry = GRAMMAR_VOCAB_THEORY_ARTICLES_EN[a.id];
        return {
          id: a.id,
          title: isEn ? (enEntry?.title || a.title) : a.title,
          summary: isEn ? (enEntry?.summary || a.summary) : a.summary,
          content: isEn ? (enEntry?.content || a.content) : a.content,
          badge: a.id === 'README' ? (isEn ? 'Roadmap' : 'Tổng quan') : a.title.split('.')[0]
        };
      });
    if (!searchQuery.trim()) return all;
    const q = searchQuery.trim().toLowerCase();
    return all.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q)
    );
  }, [isEn, searchQuery]);

  const [activeArticleId, setActiveArticleId] = useState('README');
  const activeArticle = articles.find(a => a.id === activeArticleId) || articles[0];
  const relatedUnits = activeArticle ? (HANDBOOK_RELATED_UNITS[activeArticle.id] || []) : [];

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#f7f5ef]">
      {/* Article Rail */}
      <aside className="lg:w-[300px] shrink-0 bg-[#fffdfa] border-b lg:border-b-0 lg:border-r border-[#e5e9ea] flex flex-col max-h-[180px] lg:max-h-none overflow-y-auto p-3 sm:p-4 space-y-1.5">
        <div className="px-2 pb-1 flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-[#004646]">
          <BookOpen className="w-3.5 h-3.5 text-[#27c4b5]" />
          <span>{isEn ? 'CAMBRIDGE GRA HANDBOOK (A1–A7)' : 'CẨM NANG NGỮ PHÁP A1–A7'}</span>
        </div>
        <div className="relative px-1 pb-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? 'Search handbook topics...' : 'Tìm trong cẩm nang...'}
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-white rounded-xl border border-[#d9e3e4] text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-[#27c4b5]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
          {articles.map((art, idx) => {
            const isActive = art.id === activeArticle?.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setActiveArticleId(art.id)}
                className={`shrink-0 lg:w-full text-left p-2.5 sm:p-3 rounded-xl border transition cursor-pointer flex items-center space-x-2.5 ${
                  isActive
                    ? 'bg-[#e6f5f3] border-[#27c4b5] text-[#004646] shadow-2xs'
                    : 'bg-white border-[#e5e9ea] hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 ${
                  isActive ? 'bg-[#004646] text-[#27c4b5]' : 'bg-slate-100 text-slate-600'
                }`}>
                  {idx === 0 ? '★' : `A${idx}`}
                </span>
                <span className="text-xs font-bold truncate max-w-[200px] lg:max-w-none">{art.title}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Editorial Reader Pane */}
      <article className="flex-1 overflow-y-auto p-4 sm:p-8 lg:p-10">
        {activeArticle && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#e5e9ea] p-5 sm:p-9 shadow-xs space-y-5">
            <div className="space-y-2 border-b border-[#e5e9ea] pb-4">
              <span className="inline-block text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#e6f5f3] text-[#004646] border border-[#27c4b5]/40">
                {isEn ? 'Reference Guide' : 'Tài liệu tra cứu chuẩn Cambridge'}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#004646] leading-snug">
                {activeArticle.title}
              </h1>
              {activeArticle.summary && (
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {renderInline(activeArticle.summary)}
                </p>
              )}
            </div>

            <MarkdownReader content={activeArticle.content} isEn={isEn} />

            {/* 2-Way Practice Bridge: Jump straight from Handbook Theory to Interactive Units */}
            {(relatedUnits.length > 0 || activeArticle.id === 'grammar-common-errors-vietnamese') && onJumpToUnit && (
              <div className="pt-5 mt-6 border-t border-[#e5e9ea] space-y-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#004646] block">
                  {isEn ? 'PRACTICE RELATED INTERACTIVE UNITS' : 'LUYỆN NGAY CÁC BÀI THỰC HÀNH LIÊN QUAN'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {relatedUnits.map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => onJumpToUnit(u.id)}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#e6f5f3] hover:bg-[#004646] text-[#004646] hover:text-white border border-[#27c4b5] text-xs font-extrabold transition cursor-pointer shadow-2xs"
                    >
                      <span>{isEn ? u.labelEn : u.labelVi}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                  {activeArticle.id === 'grammar-common-errors-vietnamese' && onOpenClinic && (
                    <button
                      type="button"
                      onClick={onOpenClinic}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-800 hover:text-white border border-rose-200 text-xs font-extrabold transition cursor-pointer shadow-2xs"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Open Error Clinic (26 Traps) →' : 'Mở Phòng khám 26 Lỗi sai →'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
