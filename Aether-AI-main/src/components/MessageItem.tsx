import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Copy, Check, ThumbsUp, ThumbsDown, RotateCcw, Volume2, VolumeX, Edit, MoreVertical, Paperclip, Search, Sparkles, User } from 'lucide-react';
import { Message, Attachment } from '../types';

interface MessageItemProps {
  message: Message;
  onEdit?: (messageId: string, newContent: string) => void;
  onRetry?: (messageId: string) => void;
  onRegenerate?: (messageId: string) => void;
  isGenerating?: boolean;
}

export default function MessageItem({
  message,
  onEdit,
  onRetry,
  onRegenerate,
  isGenerating,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState<boolean | null>(null);
  const [disliked, setDisliked] = useState<boolean | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content);
  const [synth, setSynth] = useState<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      setSynth(window.speechSynthesis);
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReadAloud = () => {
    if (!synth) return;

    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    // Strip markdown formatting for cleaner speech synthesis
    const cleanText = message.content
      .replace(/```[\s\S]*?```/g, '[Code Block]')
      .replace(/[*#_`~>|]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    synth.speak(utterance);
  };

  useEffect(() => {
    return () => {
      if (synth) synth.cancel();
    };
  }, [synth]);

  const handleSaveEdit = () => {
    if (onEdit && editValue.trim() !== message.content) {
      onEdit(message.id, editValue);
    }
    setIsEditing(false);
  };

  // Sub-renderer for Syntax Highlighted Code
  const CodeBlock = ({ code, language }: { code: string; language: string; key?: any }) => {
    const [codeCopied, setCodeCopied] = useState(false);

    const copyCode = () => {
      navigator.clipboard.writeText(code);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    };

    // Lightweight inline highlight logic to style keywords
    const renderHighlightedCode = (rawCode: string) => {
      const keywords = /\b(const|let|var|function|return|import|export|class|extends|if|else|for|while|await|async|default|from|interface|export|type|public|private)\b/g;
      const strings = /(["'`])(.*?)\1/g;
      const comments = /(\/\/.*|\/\*[\s\S]*?\*\/)/g;
      const numbers = /\b(\d+)\b/g;

      let html = rawCode
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      // Apply styling wrappers
      html = html.replace(keywords, '<span class="text-blue-400 font-semibold">$1</span>');
      html = html.replace(strings, '<span class="text-emerald-400">$1$2$1</span>');
      html = html.replace(comments, '<span class="text-zinc-500 italic">$1</span>');
      html = html.replace(numbers, '<span class="text-amber-400">$1</span>');

      return <code dangerouslySetInnerHTML={{ __html: html }} className="block" />;
    };

    return (
      <div className="relative border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden my-4 bg-zinc-950 text-zinc-100 font-mono text-xs shadow-md">
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800 text-zinc-400">
          <span className="text-[11px] font-semibold uppercase tracking-wider">{language || 'code'}</span>
          <button
            onClick={copyCode}
            className="flex items-center gap-1 hover:text-zinc-200 focus:outline-none cursor-pointer text-[11px]"
          >
            {codeCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy code
              </>
            )}
          </button>
        </div>
        <div className="p-4 overflow-x-auto max-w-full leading-relaxed scrollbar-thin">
          {renderHighlightedCode(code)}
        </div>
      </div>
    );
  };

  // Standard Pipe-Table Markdown Parser
  const RenderTable = ({ tableString }: { tableString: string; key?: any }) => {
    const rows = tableString.split('\n').filter((line) => line.trim().startsWith('|'));
    if (rows.length < 2) return <p className="font-mono text-xs text-red-400">Invalid table format</p>;

    const headers = rows[0]
      .split('|')
      .slice(1, -1)
      .map((col) => col.trim());
    const dataRows = rows.slice(2).map((row) =>
      row
        .split('|')
        .slice(1, -1)
        .map((col) => col.trim())
    );

    return (
      <div className="overflow-x-auto my-4 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950/40 border-b border-zinc-200 dark:border-zinc-800">
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-2.5 font-semibold text-gray-700 dark:text-zinc-300">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b last:border-b-0 border-zinc-100 dark:border-zinc-800 hover:bg-gray-50/50 dark:hover:bg-zinc-900/30"
              >
                {row.map((col, colIndex) => (
                  <td key={colIndex} className="px-4 py-2 text-gray-600 dark:text-zinc-400">
                    {col}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Comprehensive custom Markdown renderer
  const renderMarkdown = (text: string) => {
    if (!text) return null;

    // First split by code blocks to extract code sections safely
    const blocks: React.ReactNode[] = [];
    const codeRegex = /```(\w*)\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      const beforeCode = text.slice(lastIndex, match.index);
      if (beforeCode.trim() || lastIndex === 0) {
        blocks.push(renderTextSections(beforeCode, `text-before-${match.index}`));
      }

      const lang = match[1] || 'code';
      const code = match[2];
      blocks.push(<CodeBlock key={`code-${match.index}`} code={code} language={lang} />);
      lastIndex = codeRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      blocks.push(renderTextSections(text.slice(lastIndex), `text-after-${lastIndex}`));
    }

    return <div className="space-y-3">{blocks}</div>;
  };

  // Inline formatting helper
  const renderInlineStyles = (lineText: string) => {
    // Regex matches bold (**bold**), code (`code`), math ($math$)
    const parts: React.ReactNode[] = [];
    let currentText = lineText;

    // Quick regex inline substitution
    const inlineRegex = /(\*\*.*?\*\*|`.*?`|\$.*?\$)/g;
    const splitParts = currentText.split(inlineRegex);

    return splitParts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-semibold text-gray-900 dark:text-zinc-50">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-zinc-800 font-mono text-[11px] text-pink-600 dark:text-pink-400">{part.slice(1, -1)}</code>;
      }
      if (part.startsWith('$') && part.endsWith('$')) {
        // Simple LaTeX look
        return <span key={index} className="font-serif italic text-blue-600 dark:text-blue-400 bg-blue-50/40 dark:bg-blue-950/20 px-1 py-0.5 rounded">{part.slice(1, -1)}</span>;
      }
      return part;
    });
  };

  // Helper parsing non-code block sections (headings, lists, blockquotes, tables, paras)
  const renderTextSections = (sectionText: string, sectionKey?: string) => {
    const lines = sectionText.split('\n');
    const nodes: React.ReactNode[] = [];
    let listItems: React.ReactNode[] = [];
    let listType: 'ul' | 'ol' | null = null;
    let tableLines: string[] = [];
    let insideTable = false;

    const flushList = () => {
      if (listItems.length > 0) {
        const key = `list-${nodes.length}`;
        if (listType === 'ul') {
          nodes.push(<ul key={key} className="list-disc pl-6 space-y-1.5 my-2.5 text-gray-700 dark:text-zinc-300">{...listItems}</ul>);
        } else {
          nodes.push(<ol key={key} className="list-decimal pl-6 space-y-1.5 my-2.5 text-gray-700 dark:text-zinc-300">{...listItems}</ol>);
        }
        listItems = [];
        listType = null;
      }
    };

    const flushTable = () => {
      if (tableLines.length > 0) {
        nodes.push(<RenderTable key={`table-${nodes.length}`} tableString={tableLines.join('\n')} />);
        tableLines = [];
        insideTable = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Handle table logic
      if (line.trim().startsWith('|')) {
        flushList();
        insideTable = true;
        tableLines.push(line);
        continue;
      } else if (insideTable) {
        flushTable();
      }

      // Handle Headings
      if (line.startsWith('### ')) {
        flushList();
        nodes.push(<h4 key={i} className="text-sm font-semibold tracking-tight text-gray-900 dark:text-zinc-100 mt-4 mb-2">{renderInlineStyles(line.slice(4))}</h4>);
      } else if (line.startsWith('## ')) {
        flushList();
        nodes.push(<h3 key={i} className="text-base font-semibold tracking-tight text-gray-900 dark:text-zinc-50 mt-5 mb-2 border-b border-gray-100 dark:border-zinc-800 pb-1">{renderInlineStyles(line.slice(3))}</h3>);
      } else if (line.startsWith('# ')) {
        flushList();
        nodes.push(<h2 key={i} className="text-lg font-bold tracking-tight text-gray-900 dark:text-zinc-50 mt-6 mb-3">{renderInlineStyles(line.slice(2))}</h2>);
      }
      // Handle Blockquotes
      else if (line.startsWith('> ')) {
        flushList();
        nodes.push(
          <blockquote key={i} className="border-l-4 border-gray-200 dark:border-zinc-700 pl-4 py-1 my-3 text-gray-500 dark:text-zinc-400 italic bg-gray-50/50 dark:bg-zinc-950/20 pr-3 rounded-r-xl">
            {renderInlineStyles(line.slice(2))}
          </blockquote>
        );
      }
      // Handle Unordered Lists
      else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const text = line.trim().substring(2);
        if (listType !== 'ul') {
          flushList();
          listType = 'ul';
        }
        listItems.push(<li key={`li-${i}`}>{renderInlineStyles(text)}</li>);
      }
      // Handle Ordered Lists
      else if (/^\d+\.\s/.test(line.trim())) {
        const match = line.trim().match(/^(\d+)\.\s(.*)/);
        const text = match ? match[2] : line;
        if (listType !== 'ol') {
          flushList();
          listType = 'ol';
        }
        listItems.push(<li key={`li-${i}`}>{renderInlineStyles(text)}</li>);
      }
      // Standard Paragraph
      else if (line.trim() !== '') {
        flushList();
        nodes.push(<p key={i} className="text-sm leading-relaxed text-gray-700 dark:text-zinc-300">{renderInlineStyles(line)}</p>);
      } else {
        flushList();
      }
    }

    flushList();
    flushTable();

    return <div key={sectionKey || "text-sec"} className="space-y-2">{nodes}</div>;
  };

  return (
    <motion.div
      id={`chat-msg-${message.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`flex w-full gap-4 py-5 ${
        message.role === 'user' ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Bot Icon */}
      {message.role === 'assistant' && (
        <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/10 shrink-0 shadow-xs">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      {/* Message Bubble container */}
      <div className={`max-w-[82%] flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
        
        {/* Attachments preview */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {message.attachments.map((attach) => (
              <div
                key={attach.id}
                className="flex items-center gap-2 p-2 border border-gray-100 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-950/40 rounded-xl max-w-[240px] text-xs shadow-xs"
              >
                {attach.fileType.startsWith('image/') ? (
                  <img
                    src={attach.fileUrl}
                    alt={attach.fileName}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover border border-gray-100 dark:border-zinc-800 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-gray-500 dark:text-zinc-400 shrink-0">
                    <Paperclip className="w-4 h-4" />
                  </div>
                )}
                <div className="overflow-hidden min-w-0">
                  <p className="font-medium text-gray-700 dark:text-zinc-300 truncate">{attach.fileName}</p>
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase">{attach.fileType.split('/')[1]}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Text Area */}
        <div
          className={`px-5 py-3.5 rounded-2xl ${
            message.role === 'user'
              ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 rounded-tr-xs'
              : 'text-gray-800 dark:text-zinc-200 rounded-tl-xs'
          } w-full`}
        >
          {isEditing ? (
            <div className="space-y-3 w-full">
              <textarea
                id={`edit-msg-input-${message.id}`}
                rows={3}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-xs font-semibold border border-gray-200 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1.5 text-xs font-semibold bg-gray-900 text-white dark:bg-zinc-50 dark:text-zinc-950 rounded-lg hover:bg-black cursor-pointer"
                >
                  Save & Submit
                </button>
              </div>
            </div>
          ) : (
            renderMarkdown(message.content)
          )}
        </div>

        {/* Search Grounding Sources */}
        {message.role === 'assistant' && message.webSearchSources && message.webSearchSources.length > 0 && (
          <div className="mt-3.5 w-full border-t border-gray-50 dark:border-zinc-800/40 pt-3 flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
              <Search className="w-3.5 h-3.5" /> Searched Sources
            </span>
            <div className="flex flex-wrap gap-2">
              {message.webSearchSources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] border border-gray-100 dark:border-zinc-800 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-950/20 dark:hover:bg-zinc-950/50 text-blue-600 dark:text-blue-400 hover:underline rounded-lg transition-colors shadow-2xs font-medium"
                >
                  {src.title}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Bubble Actions bar */}
        {!isEditing && (
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity text-gray-400 dark:text-zinc-500">
            {/* Common copy */}
            <button
              onClick={handleCopy}
              className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
              title="Copy"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {message.role === 'user' ? (
              <>
                {onEdit && (
                  <button
                    onClick={() => {
                      setEditValue(message.content);
                      setIsEditing(true);
                    }}
                    className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                    title="Edit message"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                )}
                {onRetry && (
                  <button
                    onClick={() => onRetry(message.id)}
                    className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                    title="Retry from here"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            ) : (
              <>
                {/* Assistant actions */}
                <button
                  onClick={() => {
                    setLiked(true);
                    setDisliked(false);
                  }}
                  className={`p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                    liked ? 'text-emerald-500 hover:text-emerald-500' : 'hover:text-gray-700 dark:hover:text-zinc-300'
                  }`}
                  title="Good response"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setDisliked(true);
                    setLiked(false);
                  }}
                  className={`p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                    disliked ? 'text-rose-500 hover:text-rose-500' : 'hover:text-gray-700 dark:hover:text-zinc-300'
                  }`}
                  title="Bad response"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
                {onRegenerate && (
                  <button
                    onClick={() => onRegenerate(message.id)}
                    disabled={isGenerating}
                    className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors cursor-pointer disabled:opacity-50"
                    title="Regenerate response"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={handleReadAloud}
                  className={`p-1 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                    isSpeaking ? 'text-blue-500 hover:text-blue-500 animate-pulse' : 'hover:text-gray-700 dark:hover:text-zinc-300'
                  }`}
                  title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {message.role === 'user' && (
        <div className="w-8 h-8 rounded-xl bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 flex items-center justify-center border border-gray-300/10 shrink-0 shadow-xs">
          <User className="w-4 h-4" />
        </div>
      )}
    </motion.div>
  );
}
