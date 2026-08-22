import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Plus,
  Search,
  Pin,
  Archive,
  Trash2,
  Edit2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  MessageSquare,
  Menu,
} from 'lucide-react';
import { Conversation, User } from '../types';

interface SidebarProps {
  conversations: Conversation[];
  activeConvId: string | null;
  user: User | null;
  onSelectConv: (id: string) => void;
  onNewChat: () => void;
  onRenameConv: (id: string, title: string) => void;
  onPinConv: (id: string, isPinned: boolean) => void;
  onArchiveConv: (id: string, isArchived: boolean) => void;
  onDeleteConv: (id: string) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({
  conversations,
  activeConvId,
  user,
  onSelectConv,
  onNewChat,
  onRenameConv,
  onPinConv,
  onArchiveConv,
  onDeleteConv,
  onOpenSettings,
  onLogout,
  isMobileOpen,
  onMobileClose,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Filtering conversations based on search
  const filteredConvs = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedConvs = filteredConvs.filter((c) => c.isPinned && !c.isArchived);
  const unpinnedConvs = filteredConvs.filter((c) => !c.isPinned && !c.isArchived);

  // Time grouping logic
  const groupConversations = (convs: Conversation[]) => {
    const now = new Date();
    const today: Conversation[] = [];
    const yesterday: Conversation[] = [];
    const last7Days: Conversation[] = [];
    const last30Days: Conversation[] = [];
    const older: Conversation[] = [];

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;

    for (const c of convs) {
      const time = new Date(c.updatedAt).getTime();
      if (time >= startOfToday) {
        today.push(c);
      } else if (time >= startOfToday - oneDayMs) {
        yesterday.push(c);
      } else if (time >= startOfToday - 7 * oneDayMs) {
        last7Days.push(c);
      } else if (time >= startOfToday - 30 * oneDayMs) {
        last30Days.push(c);
      } else {
        older.push(c);
      }
    }

    return { today, yesterday, last7Days, last30Days, older };
  };

  const { today, yesterday, last7Days, last30Days, older } = groupConversations(unpinnedConvs);

  const startRename = (c: Conversation) => {
    setRenamingId(c.id);
    setRenameValue(c.title);
  };

  const handleSaveRename = (id: string) => {
    if (renameValue.trim() && renameValue !== conversations.find((c) => c.id === id)?.title) {
      onRenameConv(id, renameValue.trim());
    }
    setRenamingId(null);
  };

  const renderConvItem = (c: Conversation) => {
    const isActive = c.id === activeConvId;
    const isRenaming = c.id === renamingId;

    return (
      <div
        key={c.id}
        id={`sidebar-conv-item-${c.id}`}
        className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
          isActive
            ? 'bg-zinc-800 text-zinc-100'
            : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
        }`}
      >
        <button
          onClick={() => {
            if (!isRenaming) {
              onSelectConv(c.id);
              onMobileClose();
            }
          }}
          className="flex-1 flex items-center gap-2.5 min-w-0 text-left focus:outline-none cursor-pointer"
        >
          <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
          
          {isRenaming ? (
            <input
              id={`sidebar-rename-input-${c.id}`}
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveRename(c.id);
                if (e.key === 'Escape') setRenamingId(null);
              }}
              onBlur={() => handleSaveRename(c.id)}
              className="w-full bg-zinc-950 border border-zinc-700 text-zinc-100 rounded px-1 py-0.5 focus:outline-none focus:border-blue-500 text-xs font-medium"
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="truncate pr-8">{c.title}</span>
          )}
        </button>

        {/* Inline Actions Menu - Visible on Hover */}
        {!isRenaming && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l from-zinc-900 group-hover:from-zinc-900 pl-3 py-1.5 rounded-r-xl">
            <button
              onClick={() => onPinConv(c.id, !c.isPinned)}
              className={`p-1 rounded-md text-zinc-400 hover:text-blue-400 hover:bg-zinc-800 transition-all cursor-pointer ${c.isPinned ? 'text-blue-400' : ''}`}
              title={c.isPinned ? 'Unpin Chat' : 'Pin Chat'}
            >
              <Pin className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => startRename(c)}
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-all cursor-pointer"
              title="Rename Chat"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onArchiveConv(c.id, !c.isArchived)}
              className="p-1 rounded-md text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 transition-all cursor-pointer"
              title="Archive Chat"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this conversation?')) {
                  onDeleteConv(c.id);
                }
              }}
              className="p-1 rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-all cursor-pointer"
              title="Delete Chat"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderSection = (title: string, items: Conversation[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1 mb-5">
        <h3 className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-3 mb-1.5">
          {title}
        </h3>
        {items.map((c) => renderConvItem(c))}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-900 text-zinc-300 w-64">
      {/* Brand Header */}
      <div className="p-4 flex items-center justify-between border-b border-zinc-900">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/15 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <span className="text-base font-semibold tracking-tight text-white">
              Aether AI
            </span>
          )}
        </div>
        {/* Toggle Collapse on Desktop only */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 cursor-pointer"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Primary Navigation Actions */}
      <div className="p-3.5 space-y-2">
        <button
          id="sidebar-new-chat-btn"
          onClick={() => {
            onNewChat();
            onMobileClose();
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-100 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
        >
          <Plus className="w-4.5 h-4.5" />
          New Chat
        </button>

        {/* Search Toggle */}
        {showSearchInput ? (
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 pointer-events-none" />
            <input
              id="sidebar-search-input"
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all"
              autoFocus
            />
            <button
              onClick={() => {
                setShowSearchInput(false);
                setSearchQuery('');
              }}
              className="p-1 rounded absolute right-2 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowSearchInput(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition-colors text-left cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search chats
          </button>
        )}
      </div>

      {/* Main Conversation History List */}
      <div className="flex-1 overflow-y-auto px-3.5 select-none scrollbar-thin">
        {conversations.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 text-xs">
            No chats recorded yet
          </div>
        ) : (
          <>
            {/* Pinned section first */}
            {renderSection('Pinned', pinnedConvs)}

            {/* Timelined unpinned section */}
            {renderSection('Today', today)}
            {renderSection('Yesterday', yesterday)}
            {renderSection('Previous 7 Days', last7Days)}
            {renderSection('Previous 30 Days', last30Days)}
            {renderSection('Older', older)}
          </>
        )}
      </div>

      {/* User profile & Settings deck */}
      <div className="p-3.5 border-t border-zinc-900 space-y-2">
        {user && (
          <div className="flex items-center gap-3 p-2 bg-zinc-900/40 rounded-xl">
            <img
              src={user.profileImage}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-8.5 h-8.5 rounded-lg border border-zinc-800 object-cover"
            />
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-semibold text-zinc-200 truncate">{user.name}</p>
              <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          id="sidebar-settings-btn"
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition-all text-left cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          Settings
        </button>

        <button
          id="sidebar-logout-btn"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-all text-left cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div
        id="desktop-sidebar"
        className={`hidden md:flex shrink-0 h-full relative transition-all duration-300 ${
          isCollapsed ? 'w-0 overflow-hidden' : 'w-64'
        }`}
      >
        {sidebarContent}
      </div>

      {/* Desktop expand floating trigger */}
      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="hidden md:flex fixed left-4 top-16 z-30 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white shadow-lg cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Mobile Slide-Over drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Drawer body */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="relative z-50 flex flex-col h-full w-64 shadow-2xl"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
