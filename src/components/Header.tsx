import React from 'react';
import { Trophy, Users, Award, Share2, PlusCircle, RefreshCw, Bell, ShieldCheck, Activity, Settings } from 'lucide-react';
import { Competition, ActivityNotification } from '../types';

interface HeaderProps {
  activeTab: 'dashboard' | 'competition' | 'score' | 'stats' | 'share';
  setActiveTab: (tab: 'dashboard' | 'competition' | 'score' | 'stats' | 'share') => void;
  competitions: Competition[];
  activeCompetitionId: string | null;
  setActiveCompetitionId: (id: string) => void;
  notifications: ActivityNotification[];
  onOpenNewCompModal: () => void;
  onOpenQuickScoreModal: () => void;
  onOpenSettingsModal: () => void;
  isSyncing: boolean;
  onRefreshSync: () => void;
  lastSyncedAt: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  competitions,
  activeCompetitionId,
  setActiveCompetitionId,
  notifications,
  onOpenNewCompModal,
  onOpenQuickScoreModal,
  onOpenSettingsModal,
  isSyncing,
  onRefreshSync,
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeComp = competitions.find((c) => c.id === activeCompetitionId);

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md text-white shadow-lg border-b border-slate-800">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-lime-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-lime-900/30">
            <div className="w-6 h-6 border-2 border-slate-950 rounded-full flex items-center justify-center">
              <div className="w-4 h-0.5 bg-slate-950 rotate-45"></div>
            </div>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight flex items-center gap-2 text-white">
              ACEMATCH <span className="text-lime-400 italic font-black">PRO</span>
            </h1>
            <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold hidden sm:block">
              High-Density Doubles League & Tournament Engine
            </p>
          </div>
        </div>

        {/* Competition Selector & Mode Toolbar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Comp Dropdown & Settings */}
          <div className="flex items-center gap-1.5 max-w-[170px] sm:max-w-[240px]">
            <select
              value={activeCompetitionId || ''}
              onChange={(e) => setActiveCompetitionId(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-lime-400 truncate cursor-pointer"
            >
              {competitions.length === 0 && <option value="">대회 없음</option>}
              {competitions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.type === 'league' ? '[리그] ' : '[토너먼트] '}
                  {c.title}
                </option>
              ))}
            </select>
            <button
              onClick={onOpenSettingsModal}
              title="대회 제목 및 설정 수정"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-lime-400 border border-slate-700 transition-colors shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* New Competition Button */}
          <button
            onClick={onOpenNewCompModal}
            className="hidden sm:flex items-center gap-1.5 bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black px-3.5 py-1.5 rounded-lg transition-all shadow-md shadow-lime-950/20"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>새 대회</span>
          </button>

          {/* Sync Button Indicator */}
          <button
            onClick={onRefreshSync}
            title="서버 데이터 동기화"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-xs text-slate-300 px-2.5 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-lime-400" />
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-lime-400' : 'text-slate-400'}`} />
            <span className="hidden md:inline text-[10px] uppercase tracking-wider font-bold text-lime-400">Live Sync</span>
          </button>

          {/* Notification Button */}
          <button
            onClick={() => setActiveTab('share')}
            className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60"
            title="알림 및 공유"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-lime-400 text-slate-950 font-black text-[10px] rounded-full flex items-center justify-center animate-pulse shadow-sm">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Active Comp Banner */}
      {activeComp && (
        <div className="sm:hidden px-4 py-1.5 bg-slate-800/90 border-t border-slate-800 text-[11px] text-slate-300 flex justify-between items-center">
          <span className="truncate font-medium">
            Status: <span className="text-lime-400 font-bold">{activeComp.title}</span>
          </span>
          <span className="text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-200 ml-2 font-bold shrink-0 uppercase">
            {activeComp.type === 'league' ? 'League' : 'Tournament'}
          </span>
        </div>
      )}

      {/* Navigation Toolbar */}
      <nav className="bg-slate-900 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-2 flex justify-around sm:justify-start sm:gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 sm:flex-initial py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'dashboard'
                ? 'border-lime-400 text-lime-400 bg-slate-800/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>대시보드</span>
          </button>

          <button
            onClick={() => setActiveTab('competition')}
            className={`flex-1 sm:flex-initial py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'competition'
                ? 'border-lime-400 text-lime-400 bg-slate-800/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>{activeComp?.type === 'tournament' ? '토너먼트 대진표' : '조별 리그 순위'}</span>
          </button>

          <button
            onClick={onOpenQuickScoreModal}
            className={`flex-1 sm:flex-initial py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'score'
                ? 'border-lime-400 text-lime-400 bg-slate-800/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="w-4 h-4 rounded bg-lime-400 text-slate-950 flex items-center justify-center font-black text-xs">
              +
            </div>
            <span className="text-lime-400 font-bold">경기 기록</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 sm:flex-initial py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'stats'
                ? 'border-lime-400 text-lime-400 bg-slate-800/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>선수 통계</span>
          </button>

          <button
            onClick={() => setActiveTab('share')}
            className={`flex-1 sm:flex-initial py-2.5 px-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'share'
                ? 'border-lime-400 text-lime-400 bg-slate-800/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>공유·알림</span>
          </button>
        </div>
      </nav>
    </header>
  );
};
