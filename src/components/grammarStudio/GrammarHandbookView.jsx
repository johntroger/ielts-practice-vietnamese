import React, { useState, useMemo } from 'react';
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { GRAMMAR_VOCAB_THEORY_ARTICLES } from '../../data/theoryHandbook/grammarVocabTheoryData';
import { GRAMMAR_VOCAB_THEORY_ARTICLES_EN } from '../../data/theoryHandbook/grammarVocabTheoryDataEn';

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

export default function GrammarHandbookView({ isEn }) {
  const articles = useMemo(() => {
    return GRAMMAR_VOCAB_THEORY_ARTICLES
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
  }, [isEn]);

  const [activeArticleId, setActiveArticleId] = useState(articles[0]?.id || 'README');
  const activeArticle = articles.find(a => a.id === activeArticleId) || articles[0];

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#f7f5ef]">
      {/* Article Rail */}
      <aside className="lg:w-[300px] shrink-0 bg-[#fffdfa] border-b lg:border-b-0 lg:border-r border-[#e5e9ea] flex flex-col max-h-[180px] lg:max-h-none overflow-y-auto p-3 sm:p-4 space-y-1.5">
        <div className="px-2 pb-1.5 flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-[#004646]">
          <BookOpen className="w-3.5 h-3.5 text-[#27c4b5]" />
          <span>{isEn ? 'CAMBRIDGE GRA HANDBOOK (A1–A7)' : 'CẨM NANG NGỮ PHÁP A1–A7'}</span>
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
          </div>
        )}
      </article>
    </div>
  );
}
