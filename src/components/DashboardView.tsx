import React from 'react';
import { Trophy, PlayCircle, PlusCircle, Share2, Users, ArrowRight, Zap, CheckCircle2, TrendingUp, Settings, Edit3 } from 'lucide-react';
import { Competition, Match, LeagueStanding, PlayerStats } from '../types';

interface DashboardViewProps {
  activeComp: Competition | null;
  standings: LeagueStanding[];
  playerStats: PlayerStats[];
  onOpenQuickScore: (match?: Match) => void;
  onOpenNewCompModal: () => void;
  onOpenSettingsModal: () => void;
  onSelectTab: (tab: 'dashboard' | 'competition' | 'score' | 'stats' | 'share') => void;
  onShareMatch: (match: Match) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeComp,
  standings,
  playerStats,
  onOpenQuickScore,
  onOpenNewCompModal,
  onOpenSettingsModal,
  onSelectTab,
  onShareMatch,
}) => {
  if (!activeComp) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl my-8 shadow-xl space-y-4">
        <div className="w-16 h-16 mx-auto bg-lime-400/10 border border-lime-400/30 rounded-2xl flex items-center justify-center text-lime-400 mb-2">
          <Trophy className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-white">진행 중인 테니스 대회나 리그가 없습니다</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          새로운 32강/16강 토너먼트나 조별 리그를 생성하여 실시간 매치와 순위표를 구동하세요.
        </p>
        <button
          onClick={onOpenNewCompModal}
          className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black px-6 py-3 rounded-xl shadow-lg shadow-lime-900/30 transition-all hover:scale-105 inline-flex items-center gap-2 text-xs uppercase tracking-wider"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>새 토너먼트 / 리그 만들기</span>
        </button>
      </div>
    );
  }

  // Get all matches for activeComp
  const allCompMatches: Match[] = [];
  if (activeComp.type === 'league' && activeComp.groups) {
    activeComp.groups.forEach((g) => g.matches.forEach((m) => allCompMatches.push(m)));
  } else if (activeComp.type === 'tournament' && activeComp.tournamentMatches) {
    activeComp.tournamentMatches.forEach((m) => allCompMatches.push(m));
  }

  const completedMatches = allCompMatches.filter((m) => m.status === 'completed');
  const inProgressMatches = allCompMatches.filter((m) => m.status === 'in_progress');
  const scheduledMatches = allCompMatches.filter((m) => m.status === 'scheduled');

  const progressPercent =
    allCompMatches.length > 0 ? Math.round((completedMatches.length / allCompMatches.length) * 100) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Active Competition Hero Banner */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-lime-400/5 rounded-full blur-3xl -z-0 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-lime-400/10 text-lime-400 border border-lime-400/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                {activeComp.type === 'league' ? 'League Mode' : 'Tournament Mode'}
              </span>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-slate-700 uppercase">
                {activeComp.status === 'in_progress' ? 'Status: Live' : 'Completed'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 flex-wrap">
              <span>{activeComp.title}</span>
              <button
                onClick={onOpenSettingsModal}
                title="대회 제목 및 설정 변경"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-lime-400 border border-slate-700 transition-colors flex items-center gap-1 text-xs font-bold"
              >
                <Edit3 className="w-3.5 h-3.5 text-lime-400" />
                <span className="text-[11px]">제목 수정</span>
              </button>
            </h2>

            <p className="text-xs text-slate-400">
              {activeComp.type === 'league'
                ? `${activeComp.numberOfGroups || 3}개 조별 리그 | 상위 ${activeComp.topAdvancePerGroup || 2}팀 본선 진출`
                : `${activeComp.bracketSize || 16}강 대진표 복식 토너먼트`}
            </p>
          </div>

          {/* Progress & Quick Entry Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 text-center sm:text-right min-w-[150px]">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                Overall Progress
              </div>
              <div className="flex items-center justify-center sm:justify-end gap-2">
                <span className="text-xl font-black text-lime-400">{progressPercent}%</span>
                <span className="text-xs text-slate-400">
                  ({completedMatches.length}/{allCompMatches.length})
                </span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-lime-400 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <button
              onClick={() => onOpenQuickScore()}
              className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black px-5 py-3 rounded-xl shadow-lg shadow-lime-900/30 transition-all hover:scale-105 flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              <Zap className="w-4 h-4 fill-slate-950 stroke-[2.5]" />
              <span>LIVE MATCH ENTRY</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => onOpenQuickScore()}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-lime-400/50 p-4 rounded-xl text-left transition-all group shadow-md"
        >
          <div className="w-9 h-9 rounded-lg bg-lime-400/10 text-lime-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform border border-lime-400/20">
            <Zap className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-100 uppercase tracking-wide">Live Match Entry</div>
          <div className="text-[11px] text-slate-400 mt-0.5">게임 스코어 즉시 입력</div>
        </button>

        <button
          onClick={() => onSelectTab('competition')}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-lime-400/50 p-4 rounded-xl text-left transition-all group shadow-md"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform border border-blue-500/20">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-100 uppercase tracking-wide">
            {activeComp.type === 'league' ? 'League Standings' : 'Bracket View'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">실시간 순위 / 대진표</div>
        </button>

        <button
          onClick={() => onSelectTab('stats')}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-lime-400/50 p-4 rounded-xl text-left transition-all group shadow-md"
        >
          <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform border border-purple-500/20">
            <Users className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-100 uppercase tracking-wide">Player Analytics</div>
          <div className="text-[11px] text-slate-400 mt-0.5">선수 승률 & 케미스트리</div>
        </button>

        <button
          onClick={onOpenNewCompModal}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-lime-400/50 p-4 rounded-xl text-left transition-all group shadow-md"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform border border-amber-500/20">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div className="font-bold text-xs text-slate-100 uppercase tracking-wide">New Tournament</div>
          <div className="text-[11px] text-slate-400 mt-0.5">대회 / 조별리그 개막</div>
        </button>
      </div>

      {/* Live In-Progress Matches Banner */}
      {inProgressMatches.length > 0 && (
        <div className="bg-slate-900 border border-lime-400/40 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-red-500 animate-pulse" />
              <span>RECORDING IN PROGRESS ({inProgressMatches.length})</span>
            </h3>
            <span className="text-[10px] font-black text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/30 uppercase">
              LIVE RECORDING
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {inProgressMatches.map((match) => (
              <div
                key={match.id}
                className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 flex items-center justify-between gap-3 hover:border-lime-400/50 transition-colors"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-2">
                    {match.groupName && <span className="text-lime-400 font-bold">{match.groupName}</span>}
                    {match.courtNumber && <span>Court {match.courtNumber}</span>}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-slate-100 truncate">{match.pairA.pairName}</span>
                    <span className="text-lime-400 font-black text-lg px-2 bg-slate-950 rounded border border-slate-800">
                      {match.scoreA}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-slate-100 truncate">{match.pairB.pairName}</span>
                    <span className="text-lime-400 font-black text-lg px-2 bg-slate-950 rounded border border-slate-800">
                      {match.scoreB}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenQuickScore(match)}
                  className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs px-3 py-2 rounded-lg shrink-0 transition-colors"
                >
                  점수 입력
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main High Density Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Scheduled & Recent Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Matches */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-lime-400" />
                <span>Scheduled Matches ({scheduledMatches.length})</span>
              </h3>
              <button
                onClick={() => onSelectTab('competition')}
                className="text-[11px] text-lime-400 hover:underline font-bold flex items-center gap-1"
              >
                <span>대진표 전체보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {scheduledMatches.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                예정된 경기가 없거나 모든 경기가 완료되었습니다.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {scheduledMatches.slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    className="bg-slate-800/60 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 hover:bg-slate-800 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-slate-400 mb-0.5 flex items-center gap-2">
                        {m.groupName && (
                          <span className="text-lime-400 font-bold bg-lime-400/10 px-1.5 py-0.2 rounded border border-lime-400/20">
                            {m.groupName}
                          </span>
                        )}
                        <span>MATCH #{m.matchNumber || 1}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-200 truncate">
                        {m.pairA.pairName} vs {m.pairB.pairName}
                      </div>
                    </div>

                    <button
                      onClick={() => onOpenQuickScore(m)}
                      className="bg-slate-700 hover:bg-lime-400 hover:text-slate-950 text-slate-200 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors shrink-0"
                    >
                      점수 기록
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Completed Results */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-lime-400" />
                <span>Recent Results ({completedMatches.length})</span>
              </h3>
            </div>

            {completedMatches.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                아직 기록된 경기 결과가 없습니다. 스코어를 기록해 보세요.
              </p>
            ) : (
              <div className="space-y-2.5">
                {completedMatches.slice(-4).reverse().map((m) => {
                  const isAWinner = m.scoreA > m.scoreB;
                  return (
                    <div
                      key={m.id}
                      className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="text-[10px] text-slate-400 flex items-center gap-2">
                          {m.groupName && <span className="text-lime-400 font-semibold">{m.groupName}</span>}
                          <span className="text-lime-400 font-bold uppercase">Complete</span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className={`font-bold ${isAWinner ? 'text-lime-400' : 'text-slate-300'}`}>
                            {m.pairA.pairName} {isAWinner && '👑'}
                          </span>
                          <span className={`font-black text-sm px-2 ${isAWinner ? 'text-lime-400' : 'text-slate-400'}`}>
                            {m.scoreA}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className={`font-bold ${!isAWinner ? 'text-lime-400' : 'text-slate-300'}`}>
                            {m.pairB.pairName} {!isAWinner && '👑'}
                          </span>
                          <span className={`font-black text-sm px-2 ${!isAWinner ? 'text-lime-400' : 'text-slate-400'}`}>
                            {m.scoreB}
                          </span>
                        </div>

                        {m.tbScoreA !== undefined && m.tbScoreB !== undefined && m.tbScoreA > 0 && (
                          <div className="text-[10px] text-amber-400 font-medium">
                            타이브레이크 ({m.tbScoreA} - {m.tbScoreB})
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => onShareMatch(m)}
                        title="결과 공유"
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-lg transition-colors shrink-0 flex items-center gap-1 text-xs border border-slate-700"
                      >
                        <Share2 className="w-3.5 h-3.5 text-lime-400" />
                        <span className="hidden sm:inline text-[11px]">공유</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): High Density Standings & Player Metrics */}
        <div className="space-y-6">
          {/* Top Standings */}
          {activeComp.type === 'league' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-lime-400" />
                  <span>League Standings Top 3</span>
                </h3>
                <button
                  onClick={() => onSelectTab('competition')}
                  className="text-[11px] text-lime-400 hover:underline font-bold"
                >
                  전체 순위
                </button>
              </div>

              {standings.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">순위 정보가 없습니다.</p>
              ) : (
                <div className="space-y-2">
                  {standings.slice(0, 3).map((st, i) => (
                    <div
                      key={st.pairId}
                      className="bg-slate-800/60 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md font-black text-[11px] flex items-center justify-center shrink-0 italic ${
                            i === 0
                              ? 'bg-lime-400 text-slate-950'
                              : i === 1
                              ? 'bg-slate-300 text-slate-950'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          0{i + 1}
                        </span>
                        <div className="truncate font-bold text-slate-200">{st.pairName}</div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-lime-400 font-black">{st.points} PTS</div>
                        <div className="text-[10px] text-slate-400">
                          {st.wins}-{st.losses} (득실 {st.gameDiff > 0 ? `+${st.gameDiff}` : st.gameDiff})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Player of the Week / Leaderboard */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-400" />
                <span>Player of the Week</span>
              </h3>
              <button onClick={() => onSelectTab('stats')} className="text-[11px] text-purple-400 hover:underline font-bold">
                상세 통계
              </button>
            </div>

            {playerStats.length > 0 && (
              <div className="flex items-center gap-3 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white shadow-md text-base shrink-0"
                  style={{ backgroundColor: playerStats[0].avatarColor }}
                >
                  {playerStats[0].name.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    <span>{playerStats[0].name}</span>
                    <span className="text-[10px] bg-lime-400/20 text-lime-400 px-1.5 py-0.2 rounded font-black">RANK 1</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Win Rate: <span className="text-lime-400 font-bold">{playerStats[0].winRate}%</span> ({playerStats[0].matchesWon}승)
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              {playerStats.slice(0, 5).map((p, idx) => (
                <div
                  key={p.playerId}
                  className="bg-slate-800/40 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black text-white shrink-0"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-200 text-xs">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {p.matchesWon}W {p.matchesLost}L
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lime-400 font-black text-sm">{p.winRate}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
