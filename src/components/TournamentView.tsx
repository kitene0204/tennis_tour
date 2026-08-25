import React, { useState, useEffect } from 'react';
import { Trophy, Award, Zap, Share2, Sparkles, Edit3, Grid, Layers, ChevronRight, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Competition, Match } from '../types';

interface TournamentViewProps {
  competition: Competition;
  onOpenQuickScore: (match: Match) => void;
  onShareMatch: (match: Match) => void;
  onOpenSettingsModal?: () => void;
}

export const TournamentView: React.FC<TournamentViewProps> = ({
  competition,
  onOpenQuickScore,
  onShareMatch,
  onOpenSettingsModal,
}) => {
  const matches: Match[] = competition.tournamentMatches || [];
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'ladder' | 'cards'>('ladder');

  // Identify final match and check if champion exists
  const finalMatch = matches.find((m) => m.stage === 'final');
  const championPair =
    finalMatch?.status === 'completed' && finalMatch.winnerPairId
      ? finalMatch.scoreA > finalMatch.scoreB
        ? finalMatch.pairA
        : finalMatch.pairB
      : null;

  useEffect(() => {
    if (championPair) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [championPair?.id]);

  if (matches.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        등록된 토너먼트 대진표 데이터가 없습니다.
      </div>
    );
  }

  // Group matches by stage
  const stagesOrder: Match['stage'][] = ['t32', 't16', 't8', 't4', 'final'];
  const stageLabels: Record<Match['stage'], string> = {
    t32: '32강',
    t16: '16강',
    t8: '8강 (준준결승)',
    t4: '4강 (준결승)',
    final: '🏆 결승전',
    group: '조별 리그',
    '3rd_place': '3·4위전',
  };

  const existingStages = stagesOrder.filter((st) => matches.some((m) => m.stage === st));

  const filteredMatches =
    selectedStage === 'all'
      ? matches
      : matches.filter((m) => m.stage === selectedStage);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2 flex-wrap">
              <Trophy className="w-5 h-5 text-lime-400" />
              <span>{competition.title}</span>
              {onOpenSettingsModal && (
                <button
                  onClick={onOpenSettingsModal}
                  title="대회 제목 및 설정 변경"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-lime-400 border border-slate-700 transition-colors flex items-center gap-1 text-xs font-bold"
                >
                  <Edit3 className="w-3.5 h-3.5 text-lime-400" />
                  <span className="text-[11px]">제목 수정</span>
                </button>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {competition.bracketSize || 16}강 토너먼트 사다리 대진표 | 경기 승리 시 다음 라운드 자동 진출 및 라인 하이라이트
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setViewMode('ladder')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'ladder'
                    ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>대진표 그래픽</span>
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'cards'
                    ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>카드 목록</span>
              </button>
            </div>

            <span className="text-[11px] bg-lime-400/10 text-lime-400 border border-lime-400/30 px-3 py-1 rounded-md font-bold uppercase tracking-wider">
              {competition.status === 'completed' ? '종료' : 'LIVE'}
            </span>
          </div>
        </div>

        {/* Stage Filter Tabs */}
        <div className="flex items-center gap-2 border-t border-slate-800 pt-3 overflow-x-auto">
          <button
            onClick={() => setSelectedStage('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedStage === 'all'
                ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            전체 대진표 라운드
          </button>
          {existingStages.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStage(st)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
                selectedStage === st
                  ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {stageLabels[st]}
            </button>
          ))}
        </div>
      </div>

      {/* Champion Banner Celebration if final match complete */}
      {championPair && (
        <div className="bg-gradient-to-r from-lime-400 via-lime-300 to-amber-400 rounded-2xl p-6 text-slate-950 shadow-2xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-lime-300 animate-in fade-in zoom-in-95">
          <div className="space-y-1 text-center sm:text-left z-10">
            <div className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center justify-center sm:justify-start gap-1">
              <Sparkles className="w-4 h-4 fill-slate-900" />
              <span>TOURNAMENT CHAMPION</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black">{championPair.pairName} 우승! 🎉</h3>
            <p className="text-xs font-bold text-slate-800">
              선수: {championPair.player1Name} & {championPair.player2Name}
            </p>
          </div>

          <div className="flex items-center gap-2 z-10">
            <div className="w-16 h-16 rounded-2xl bg-slate-950 text-lime-400 flex items-center justify-center shadow-lg font-black text-3xl border-2 border-slate-900">
              🏆
            </div>
          </div>
        </div>
      )}

      {/* Visual Bracket View (Ladder Graphic or Card Grid) */}
      {viewMode === 'ladder' && selectedStage === 'all' ? (
        /* Full Bracket Columns View (Horizontal Scroll with Ladder Lines) */
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl overflow-x-auto">
          <div className="inline-flex items-stretch min-w-max gap-4 sm:gap-6 py-2">
            {existingStages.map((st, stageIdx) => {
              const stageMatches = matches.filter((m) => m.stage === st);
              const nextStage = existingStages[stageIdx + 1];
              const isLastStage = stageIdx === existingStages.length - 1;

              return (
                <React.Fragment key={st}>
                  {/* Round Column */}
                  <div className="w-[240px] sm:w-[260px] flex flex-col shrink-0 space-y-4">
                    <div className="bg-slate-900 border border-slate-800 text-lime-400 text-xs font-black uppercase tracking-wider px-3 py-2.5 rounded-xl text-center shadow-md flex items-center justify-center gap-2">
                      <Trophy className="w-3.5 h-3.5 text-lime-400" />
                      <span>{stageLabels[st]}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-md font-mono">
                        {stageMatches.length}경기
                      </span>
                    </div>

                    <div className="flex-1 flex flex-col justify-around gap-6 py-2">
                      {stageMatches.map((m) => {
                        const isCompleted = m.status === 'completed';
                        const isInProgress = m.status === 'in_progress';
                        const isAWinner = isCompleted && m.scoreA > m.scoreB;
                        const isBWinner = isCompleted && m.scoreB > m.scoreA;

                        return (
                          <div
                            key={m.id}
                            className={`rounded-2xl p-3 border transition-all relative group shadow-lg ${
                              isCompleted
                                ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                                : isInProgress
                                ? 'bg-slate-900 border-lime-400/60 shadow-lime-950/40 ring-2 ring-lime-400/20'
                                : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700'
                            }`}
                          >
                            {/* Match Header */}
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 font-mono">
                              <span className="font-bold text-slate-300">MATCH #{m.matchNumber}</span>
                              <span
                                className={`px-2 py-0.5 rounded-md font-black uppercase ${
                                  isCompleted
                                    ? 'bg-lime-400/10 text-lime-400 border border-lime-400/20'
                                    : isInProgress
                                    ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {isCompleted ? '완료' : isInProgress ? 'LIVE' : '예정'}
                              </span>
                            </div>

                            {/* Team A Slot */}
                            <div
                              className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold mb-1.5 transition-all ${
                                isAWinner
                                  ? 'bg-lime-400/20 border border-lime-400/50 text-lime-300 shadow-md shadow-lime-950/30'
                                  : 'bg-slate-800/80 border border-slate-700/60 text-slate-200'
                              }`}
                            >
                              <div className="truncate flex items-center gap-1.5">
                                {isAWinner && <span className="text-xs">👑</span>}
                                <span className={m.pairA.id.startsWith('tbd_') ? 'text-slate-500 italic' : ''}>
                                  {m.pairA.pairName}
                                </span>
                              </div>
                              <span
                                className={`font-black text-xs px-2 py-0.5 rounded-lg border font-mono ${
                                  isAWinner
                                    ? 'bg-lime-400 text-slate-950 border-lime-400'
                                    : 'bg-slate-950 text-slate-300 border-slate-800'
                                }`}
                              >
                                {m.scoreA}
                              </span>
                            </div>

                            {/* Team B Slot */}
                            <div
                              className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                isBWinner
                                  ? 'bg-lime-400/20 border border-lime-400/50 text-lime-300 shadow-md shadow-lime-950/30'
                                  : 'bg-slate-800/80 border border-slate-700/60 text-slate-200'
                              }`}
                            >
                              <div className="truncate flex items-center gap-1.5">
                                {isBWinner && <span className="text-xs">👑</span>}
                                <span className={m.pairB.id.startsWith('tbd_') ? 'text-slate-500 italic' : ''}>
                                  {m.pairB.pairName}
                                </span>
                              </div>
                              <span
                                className={`font-black text-xs px-2 py-0.5 rounded-lg border font-mono ${
                                  isBWinner
                                    ? 'bg-lime-400 text-slate-950 border-lime-400'
                                    : 'bg-slate-950 text-slate-300 border-slate-800'
                                }`}
                              >
                                {m.scoreB}
                              </span>
                            </div>

                            {/* Quick Action Button */}
                            <div className="mt-2.5 flex items-center justify-between">
                              {m.notes ? (
                                <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                                  {m.notes}
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-500">
                                  {m.completedAt ? '점수 반영됨' : '대기 중'}
                                </span>
                              )}

                              <button
                                onClick={() => onOpenQuickScore(m)}
                                className="bg-lime-400 hover:bg-lime-300 active:bg-lime-500 text-slate-950 font-black text-[11px] px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 shadow-sm shadow-lime-950/30"
                              >
                                <Zap className="w-3 h-3 fill-slate-950 stroke-[2.5]" />
                                <span>{isCompleted ? '수정' : '기록'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bracket Ladder Connectors (SVG visual paths between rounds) */}
                  {!isLastStage && (
                    <div className="w-8 sm:w-12 flex flex-col justify-around shrink-0 py-12">
                      {Array.from({ length: Math.ceil(stageMatches.length / 2) }).map((_, pairIdx) => {
                        const topMatch = stageMatches[pairIdx * 2];
                        const bottomMatch = stageMatches[pairIdx * 2 + 1];

                        const isTopWon = topMatch?.status === 'completed' && Boolean(topMatch.winnerPairId);
                        const isBottomWon = bottomMatch?.status === 'completed' && Boolean(bottomMatch.winnerPairId);
                        const isAnyWon = isTopWon || isBottomWon;

                        return (
                          <div key={pairIdx} className="flex-1 flex items-center justify-center my-auto min-h-[140px]">
                            <svg className="w-full h-full min-h-[120px]" viewBox="0 0 40 100" preserveAspectRatio="none">
                              {/* Top feeder path */}
                              <path
                                d="M 0 15 H 20 V 50"
                                fill="none"
                                stroke={isTopWon ? '#a3e635' : '#334155'}
                                strokeWidth={isTopWon ? '3' : '2'}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={isTopWon ? 'drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}
                              />
                              {/* Bottom feeder path */}
                              <path
                                d="M 0 85 H 20 V 50"
                                fill="none"
                                stroke={isBottomWon ? '#a3e635' : '#334155'}
                                strokeWidth={isBottomWon ? '3' : '2'}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={isBottomWon ? 'drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}
                              />
                              {/* Outgoing path to next match */}
                              <path
                                d="M 20 50 H 40"
                                fill="none"
                                stroke={isAnyWon ? '#a3e635' : '#334155'}
                                strokeWidth={isAnyWon ? '3' : '2'}
                                strokeLinecap="round"
                                className={isAnyWon ? 'drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]' : ''}
                              />
                            </svg>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            {/* Final Winner Champion Card */}
            <div className="w-[200px] flex flex-col shrink-0 space-y-4 justify-center">
              <div className="bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 border border-amber-400/40 rounded-2xl p-5 text-center shadow-2xl space-y-3 relative">
                <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 font-black text-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-950/40">
                  🏆
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">FINAL CHAMPION</div>
                  <h4 className="text-sm font-black text-white mt-1">
                    {championPair ? championPair.pairName : '최종 우승팀 TBD'}
                  </h4>
                  {championPair && (
                    <p className="text-[11px] font-bold text-slate-300 mt-0.5">
                      {championPair.player1Name} & {championPair.player2Name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Single Stage List / Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMatches.map((m) => {
            const isCompleted = m.status === 'completed';
            const isInProgress = m.status === 'in_progress';
            const isAWinner = isCompleted && m.scoreA > m.scoreB;
            const isBWinner = isCompleted && m.scoreB > m.scoreA;

            return (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                  <span className="font-bold text-lime-400 uppercase tracking-wider">{stageLabels[m.stage]}</span>
                  <div className="flex items-center gap-2">
                    {isCompleted && (
                      <button
                        onClick={() => onShareMatch(m)}
                        className="text-slate-400 hover:text-lime-400 flex items-center gap-1 text-[11px]"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>공유</span>
                      </button>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        isCompleted
                          ? 'bg-lime-400/20 text-lime-400 border border-lime-400/30'
                          : isInProgress
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isCompleted ? '완료' : isInProgress ? 'LIVE' : '대기 중'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border text-sm font-bold ${
                      isAWinner
                        ? 'bg-lime-400/20 border-lime-400/40 text-lime-300 shadow-md shadow-lime-950/20'
                        : 'bg-slate-800/80 border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="truncate">
                      {m.pairA.pairName}
                      {isAWinner && ' 👑'}
                    </div>
                    <span className="font-black text-lg px-2 py-0.5 bg-slate-950 rounded-lg border border-slate-800 font-mono">
                      {m.scoreA}
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border text-sm font-bold ${
                      isBWinner
                        ? 'bg-lime-400/20 border-lime-400/40 text-lime-300 shadow-md shadow-lime-950/20'
                        : 'bg-slate-800/80 border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="truncate">
                      {m.pairB.pairName}
                      {isBWinner && ' 👑'}
                    </div>
                    <span className="font-black text-lg px-2 py-0.5 bg-slate-950 rounded-lg border border-slate-800 font-mono">
                      {m.scoreB}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onOpenQuickScore(m)}
                  className="w-full bg-lime-400 hover:bg-lime-300 active:bg-lime-500 text-slate-950 font-black text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-lime-950/20"
                >
                  <Zap className="w-3.5 h-3.5 fill-slate-950 stroke-[2.5]" />
                  <span>{isCompleted ? '경기 스코어 수정' : '스코어 입력 및 전송'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
