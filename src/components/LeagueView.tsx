import React, { useState } from 'react';
import { Trophy, CheckCircle2, Play, Users, Share2, Award, Zap, Edit3, Grid, Table } from 'lucide-react';
import { Competition, Match, LeagueGroup } from '../types';
import { calculateGroupStandings } from '../utils/tennisEngine';

interface LeagueViewProps {
  competition: Competition;
  onOpenQuickScore: (match: Match) => void;
  onShareMatch: (match: Match) => void;
  onOpenSettingsModal?: () => void;
}

export const LeagueView: React.FC<LeagueViewProps> = ({
  competition,
  onOpenQuickScore,
  onShareMatch,
  onOpenSettingsModal,
}) => {
  const groups: LeagueGroup[] = competition.groups || [];
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || 'all');
  const [viewMode, setViewMode] = useState<'matrix' | 'cards'>('matrix');

  if (groups.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        등록된 조별 리그 데이터가 없습니다.
      </div>
    );
  }

  const activeGroups =
    selectedGroupId === 'all'
      ? groups
      : groups.filter((g) => g.id === selectedGroupId);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Controls */}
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
              {groups.length}개 조 리그전 (A, B, C, D조 / 각 조 최대 5페어 교차 대진표)
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setViewMode('matrix')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'matrix'
                    ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                <span>교차 매트릭스 표</span>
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
                <span>경기 카드 / 목록</span>
              </button>
            </div>

            <span className="text-[11px] bg-lime-400/10 text-lime-400 border border-lime-400/30 px-3 py-1 rounded-md font-bold uppercase tracking-wider">
              상위 {competition.topAdvancePerGroup || 2}팀 본선 진출
            </span>
          </div>
        </div>

        {/* Group Filter Tabs */}
        <div className="flex items-center gap-2 border-t border-slate-800 pt-3 overflow-x-auto">
          <button
            onClick={() => setSelectedGroupId('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              selectedGroupId === 'all'
                ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            전체 조 ({groups.length}개 조)
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroupId(g.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
                selectedGroupId === g.id
                  ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Render Each Group */}
      <div className="space-y-8">
        {activeGroups.map((grp) => {
          const standings = calculateGroupStandings(grp.pairs, grp.matches);
          const advanceCut = competition.topAdvancePerGroup || 2;
          const standingsMap = new Map(standings.map((st) => [st.pairId, st]));

          return (
            <div
              key={grp.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-5"
            >
              {/* Group Title Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-lime-400/10 border border-lime-400/30 text-lime-400 font-black text-sm flex items-center justify-center">
                    {grp.name}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">{grp.name} 풀리그 대진표</h3>
                    <p className="text-[11px] text-slate-400">
                      {grp.pairs.length}개 팀 (최대 5페어) | 총 {grp.matches.length}경기
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 font-mono">
                  진행: {grp.matches.filter((m) => m.status === 'completed').length}/{grp.matches.length}
                </span>
              </div>

              {/* Cross Matrix Table View (Matches the uploaded reference image!) */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 shadow-2xl">
                <table className="w-full text-center text-xs text-slate-200 border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-300 font-bold text-[11px]">
                      {/* Left Header */}
                      <th className="py-3 px-3 text-left border-r border-slate-800 w-[160px] sm:w-[180px]">
                        선수 이름 / 팀
                      </th>
                      {/* Top Pair Columns */}
                      {grp.pairs.map((p, pIdx) => (
                        <th
                          key={p.id}
                          className="py-3 px-2 border-r border-slate-800 min-w-[75px] sm:min-w-[90px] text-center"
                        >
                          <div className="font-black text-lime-400 text-xs">팀 {pIdx + 1}</div>
                          <div className="text-[10px] text-slate-400 font-normal truncate max-w-[85px] mx-auto">
                            {p.pairName}
                          </div>
                        </th>
                      ))}
                      {/* Right Stats Headers */}
                      <th colSpan={2} className="py-2 px-2 border-r border-slate-800 bg-slate-900/90 text-center">
                        <div>전적</div>
                        <div className="flex justify-around text-[10px] text-slate-400 border-t border-slate-800/80 pt-1 mt-1 font-mono">
                          <span className="w-1/2 text-lime-400">승</span>
                          <span className="w-1/2 text-rose-400">패</span>
                        </div>
                      </th>
                      <th className="py-3 px-2 border-r border-slate-800 bg-slate-900/90 text-center min-w-[50px]">
                        득실
                      </th>
                      <th className="py-3 px-2 bg-slate-900/90 text-center min-w-[55px]">
                        순위
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800/80">
                    {grp.pairs.map((pairRow, rowIdx) => {
                      const st = standingsMap.get(pairRow.id);
                      const isAdvancing = st && st.rank <= advanceCut;

                      return (
                        <tr
                          key={pairRow.id}
                          className={`hover:bg-slate-800/40 transition-colors ${
                            isAdvancing ? 'bg-lime-400/[0.03]' : ''
                          }`}
                        >
                          {/* Left Team Label */}
                          <td className="py-3 px-3 text-left border-r border-slate-800 font-bold bg-slate-900/50">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-mono shrink-0">
                                {rowIdx + 1}
                              </span>
                              <div className="truncate max-w-[130px]">
                                <div className="text-slate-100 text-xs font-black truncate">
                                  {pairRow.pairName}
                                </div>
                                <div className="text-[10px] font-normal text-slate-400 truncate">
                                  {pairRow.player1Name} & {pairRow.player2Name}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Matrix Cells */}
                          {grp.pairs.map((pairCol, colIdx) => {
                            if (rowIdx === colIdx) {
                              {/* Diagonal slash cell matching uploaded image */}
                              return (
                                <td
                                  key={pairCol.id}
                                  className="border-r border-slate-800 bg-slate-900/90 p-0 relative min-w-[75px]"
                                >
                                  <svg className="w-full h-12 block" preserveAspectRatio="none">
                                    <line
                                      x1="0"
                                      y1="0"
                                      x2="100%"
                                      y2="100%"
                                      stroke="#475569"
                                      strokeWidth="1.5"
                                    />
                                  </svg>
                                </td>
                              );
                            }

                            // Find match between pairRow and pairCol
                            const match = grp.matches.find(
                              (m) =>
                                (m.pairA.id === pairRow.id && m.pairB.id === pairCol.id) ||
                                (m.pairA.id === pairCol.id && m.pairB.id === pairRow.id)
                            );

                            if (!match) {
                              return (
                                <td key={pairCol.id} className="border-r border-slate-800 text-slate-600 text-[10px]">
                                  -
                                </td>
                              );
                            }

                            const isRowTeamA = match.pairA.id === pairRow.id;
                            const scoreForRow = isRowTeamA ? match.scoreA : match.scoreB;
                            const scoreForCol = isRowTeamA ? match.scoreB : match.scoreA;
                            const isRowWinner = match.status === 'completed' && scoreForRow > scoreForCol;
                            const isRowLoser = match.status === 'completed' && scoreForRow < scoreForCol;

                            return (
                              <td
                                key={pairCol.id}
                                className={`border-r border-slate-800 p-2 text-center transition-all ${
                                  isRowWinner
                                    ? 'bg-lime-400/10 font-black text-lime-300'
                                    : isRowLoser
                                    ? 'text-slate-400 font-semibold'
                                    : 'hover:bg-slate-800/80'
                                }`}
                              >
                                {match.status === 'completed' ? (
                                  <div
                                    onClick={() => onOpenQuickScore(match)}
                                    className="cursor-pointer group flex flex-col items-center justify-center"
                                    title="클릭 시 스코어 수정"
                                  >
                                    <span
                                      className={`text-xs font-mono font-black ${
                                        isRowWinner ? 'text-lime-400 text-sm' : 'text-slate-300'
                                      }`}
                                    >
                                      {scoreForRow} : {scoreForCol}
                                    </span>
                                    <span className="text-[9px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                      수정
                                    </span>
                                  </div>
                                ) : match.status === 'in_progress' ? (
                                  <button
                                    onClick={() => onOpenQuickScore(match)}
                                    className="bg-red-500/20 text-red-400 border border-red-500/40 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse"
                                  >
                                    {scoreForRow}:{scoreForCol} LIVE
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => onOpenQuickScore(match)}
                                    className="bg-slate-800 hover:bg-lime-400 hover:text-slate-950 text-slate-300 border border-slate-700 px-2 py-1 rounded text-[10px] font-bold transition-all"
                                  >
                                    + 입력
                                  </button>
                                )}
                              </td>
                            );
                          })}

                          {/* Stats: Wins & Losses */}
                          <td className="py-3 px-2 border-r border-slate-800 font-bold font-mono text-lime-400 bg-slate-900/40 text-center">
                            {st?.wins || 0}
                          </td>
                          <td className="py-3 px-2 border-r border-slate-800 font-semibold font-mono text-rose-400 bg-slate-900/40 text-center">
                            {st?.losses || 0}
                          </td>

                          {/* Stats: Game Difference */}
                          <td className="py-3 px-2 border-r border-slate-800 font-mono font-bold text-center bg-slate-900/40">
                            <span
                              className={
                                (st?.gameDiff || 0) > 0
                                  ? 'text-lime-400'
                                  : (st?.gameDiff || 0) < 0
                                  ? 'text-rose-400'
                                  : 'text-slate-400'
                              }
                            >
                              {(st?.gameDiff || 0) > 0 ? `+${st?.gameDiff}` : st?.gameDiff || 0}
                            </span>
                          </td>

                          {/* Stats: Rank */}
                          <td className="py-3 px-2 font-black text-center bg-slate-900/60">
                            {st ? (
                              <span
                                className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-black ${
                                  st.rank === 1
                                    ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-950/40'
                                    : st.rank === 2
                                    ? 'bg-slate-300 text-slate-950'
                                    : st.rank === 3
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {st.rank}위
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* In Card View or Secondary Section */}
              {viewMode === 'cards' && (
                <div className="space-y-3 pt-2">
                  <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-lime-400" />
                    <span>{grp.name} 경기 카드 목록</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {grp.matches.map((m) => {
                      const isCompleted = m.status === 'completed';
                      const isInProgress = m.status === 'in_progress';

                      return (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3.5 border transition-all ${
                            isCompleted
                              ? 'bg-slate-800/80 border-slate-700/80'
                              : isInProgress
                              ? 'bg-slate-800 border-lime-400/60 shadow-md shadow-lime-900/10'
                              : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2">
                            <span className="font-semibold text-slate-300">MATCH #{m.matchNumber || 1}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                isCompleted
                                  ? 'bg-lime-400/10 text-lime-400 border border-lime-400/20'
                                  : isInProgress
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                                  : 'bg-slate-700/60 text-slate-400'
                              }`}
                            >
                              {isCompleted ? '완료' : isInProgress ? 'LIVE' : '예정'}
                            </span>
                          </div>

                          <div className="space-y-1.5 my-2">
                            <div className="flex items-center justify-between text-xs">
                              <span
                                className={`truncate font-bold ${
                                  isCompleted && m.scoreA > m.scoreB ? 'text-lime-400' : 'text-slate-200'
                                }`}
                              >
                                {m.pairA.pairName} {isCompleted && m.scoreA > m.scoreB && '👑'}
                              </span>
                              <span
                                className={`font-black text-sm px-2 rounded bg-slate-950 border border-slate-800 ${
                                  isCompleted && m.scoreA > m.scoreB ? 'text-lime-400' : 'text-slate-300'
                                }`}
                              >
                                {m.scoreA}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-xs">
                              <span
                                className={`truncate font-bold ${
                                  isCompleted && m.scoreB > m.scoreA ? 'text-lime-400' : 'text-slate-200'
                                }`}
                              >
                                {m.pairB.pairName} {isCompleted && m.scoreB > m.scoreA && '👑'}
                              </span>
                              <span
                                className={`font-black text-sm px-2 rounded bg-slate-950 border border-slate-800 ${
                                  isCompleted && m.scoreB > m.scoreA ? 'text-lime-400' : 'text-slate-300'
                                }`}
                              >
                                {m.scoreB}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 mt-2">
                            {isCompleted ? (
                              <button
                                onClick={() => onShareMatch(m)}
                                className="text-xs text-slate-400 hover:text-lime-400 flex items-center gap-1"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>결과 공유</span>
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-500 uppercase font-mono">대기 중</span>
                            )}

                            <button
                              onClick={() => onOpenQuickScore(m)}
                              className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                            >
                              <Zap className="w-3 h-3 fill-slate-950 stroke-[2.5]" />
                              <span>{isCompleted ? '점수 수정' : '스코어 입력'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
