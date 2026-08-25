import React, { useState } from 'react';
import { X, Trophy, Plus, Users, Zap } from 'lucide-react';
import { Competition, Player, DoublesPair } from '../types';
import { generateTournamentBracket } from '../utils/tennisEngine';

interface NewCompetitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  onCreateCompetition: (competition: Competition) => void;
}

export const NewCompetitionModal: React.FC<NewCompetitionModalProps> = ({
  isOpen,
  onClose,
  players,
  onCreateCompetition,
}) => {
  const [title, setTitle] = useState<string>('2026 테니스 복식 조별 리그 & 토너먼트');
  const [type, setType] = useState<'tournament' | 'league'>('league');
  const [bracketSize, setBracketSize] = useState<32 | 16 | 8 | 4>(16);
  const [numberOfGroups, setNumberOfGroups] = useState<number>(4);
  const [pairsPerGroup, setPairsPerGroup] = useState<number>(5);
  const [topAdvancePerGroup, setTopAdvancePerGroup] = useState<number>(2);

  const [gameType, setGameType] = useState<'one_set_6_games' | 'one_set_4_games' | 'three_sets'>('one_set_6_games');
  const [noAd, setNoAd] = useState<boolean>(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Create automatic pair combinations from available players
    const autoPairs: DoublesPair[] = [];
    for (let i = 0; i < players.length - 1; i += 2) {
      const p1 = players[i];
      const p2 = players[i + 1];
      if (p1 && p2) {
        autoPairs.push({
          id: `pair_auto_${p1.id}_${p2.id}`,
          player1Id: p1.id,
          player2Id: p2.id,
          player1Name: p1.name,
          player2Name: p2.name,
          pairName: `${p1.name} & ${p2.name}`,
        });
      }
    }

    const compId = `comp_${Date.now()}`;

    if (type === 'tournament') {
      const tournamentMatches = generateTournamentBracket(compId, autoPairs, bracketSize);
      const newComp: Competition = {
        id: compId,
        title,
        type: 'tournament',
        status: 'in_progress',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        bracketSize,
        matchRules: {
          gameType,
          noAd,
          tiebreakAt: gameType === 'one_set_6_games' ? 6 : 4,
          maxGames: gameType === 'one_set_6_games' ? 6 : 4,
        },
        tournamentMatches,
      };

      onCreateCompetition(newComp);
    } else {
      // League: Divide pairs into N groups (A조, B조, C조, D조) with up to 5 pairs each
      const groupNames = ['A조', 'B조', 'C조', 'D조'];
      const groups = groupNames.slice(0, numberOfGroups).map((gName, gIdx) => {
        // Distribute pairs to groups
        const existingGPairs = autoPairs.filter((_, idx) => idx % numberOfGroups === gIdx);
        const gPairs = [...existingGPairs];

        // Ensure each group has target pairs count (default 5)
        while (gPairs.length < pairsPerGroup) {
          const pNum = gPairs.length + 1;
          gPairs.push({
            id: `pair_${compId}_${gName}_${pNum}`,
            player1Id: `p_${gName}_${pNum}_1`,
            player2Id: `p_${gName}_${pNum}_2`,
            player1Name: `${gName} ${pNum}팀 A`,
            player2Name: `${gName} ${pNum}팀 B`,
            pairName: `${gName} ${pNum}팀`,
          });
        }

        // Generate round robin matches within group
        const gMatches = [];
        let matchCount = 1;
        for (let i = 0; i < gPairs.length; i++) {
          for (let j = i + 1; j < gPairs.length; j++) {
            gMatches.push({
              id: `match_${compId}_${gName}_${matchCount}`,
              competitionId: compId,
              stage: 'group' as const,
              groupName: gName,
              matchNumber: matchCount++,
              pairA: gPairs[i],
              pairB: gPairs[j],
              scoreA: 0,
              scoreB: 0,
              status: 'scheduled' as const,
            });
          }
        }

        return {
          id: `group_${compId}_${gIdx}`,
          name: gName,
          pairs: gPairs,
          matches: gMatches,
        };
      });

      const newComp: Competition = {
        id: compId,
        title,
        type: 'league',
        status: 'in_progress',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        numberOfGroups,
        topAdvancePerGroup,
        matchRules: {
          gameType,
          noAd,
          tiebreakAt: gameType === 'one_set_6_games' ? 6 : 4,
          maxGames: gameType === 'one_set_6_games' ? 6 : 4,
        },
        groups,
      };

      onCreateCompetition(newComp);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-850 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-lime-400" />
            <h3 className="font-black text-white text-base tracking-tight uppercase">NEW COMPETITION CREATOR</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">대회 / 리그 명칭 *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-lime-400"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">경기 방식 선택 *</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('league')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  type === 'league'
                    ? 'bg-lime-400/20 border-lime-400 text-lime-300 font-bold'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="text-sm font-black">조별 리그전 (Group League)</div>
                <div className="text-[10px] text-slate-400 mt-1">3개 조 풀리그 + 실시간 순위</div>
              </button>

              <button
                type="button"
                onClick={() => setType('tournament')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  type === 'tournament'
                    ? 'bg-lime-400/20 border-lime-400 text-lime-300 font-bold'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="text-sm font-black">토너먼트 (Tournament)</div>
                <div className="text-[10px] text-slate-400 mt-1">32강/16강/8강 대진표</div>
              </button>
            </div>
          </div>

          {type === 'league' ? (
            <div className="space-y-3 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">조 구성 개수</label>
                  <select
                    value={numberOfGroups}
                    onChange={(e) => setNumberOfGroups(Number(e.target.value))}
                    className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value={4}>4개 조 (A, B, C, D조)</option>
                    <option value={3}>3개 조 (A, B, C조)</option>
                    <option value={2}>2개 조 (A, B조)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">조별 팀 수 (페어 수)</label>
                  <select
                    value={pairsPerGroup}
                    onChange={(e) => setPairsPerGroup(Number(e.target.value))}
                    className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value={5}>조별 5페어 (5팀 / 10경기)</option>
                    <option value={4}>조별 4페어 (4팀 / 6경기)</option>
                    <option value={3}>조별 3페어 (3팀 / 3경기)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">조별 본선 진출 팀 수</label>
                <select
                  value={topAdvancePerGroup}
                  onChange={(e) => setTopAdvancePerGroup(Number(e.target.value))}
                  className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg p-2 text-xs font-semibold"
                >
                  <option value={2}>상위 2팀 본선 진출</option>
                  <option value={1}>상위 1팀 본선 진출</option>
                  <option value={3}>상위 3팀 본선 진출</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">토너먼트 규모</label>
              <select
                value={bracketSize}
                onChange={(e) => setBracketSize(Number(e.target.value) as 32 | 16 | 8 | 4)}
                className="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg p-2 text-xs font-semibold"
              >
                <option value={32}>32강 대진표 (32팀 / 16경기)</option>
                <option value={16}>16강 대진표 (16팀 / 8경기)</option>
                <option value={8}>8강 대진표 (8팀 / 4경기)</option>
                <option value={4}>4강 대진표 (4팀 / 2경기)</option>
              </select>
            </div>
          )}

          {/* Rules */}
          <div className="space-y-2 bg-slate-850 p-3 rounded-xl border border-slate-800">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">세트 경기 규칙 설정</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={gameType}
                onChange={(e) => setGameType(e.target.value as any)}
                className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg p-2 text-xs font-semibold"
              >
                <option value="one_set_6_games">1세트 (6게임 선승)</option>
                <option value="one_set_4_games">1세트 (4게임 선승)</option>
                <option value="three_sets">3세트 매치</option>
              </select>

              <label className="flex items-center gap-2 bg-slate-800 p-2 rounded-lg text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noAd}
                  onChange={(e) => setNoAd(e.target.checked)}
                  className="rounded text-lime-400 bg-slate-900 border-slate-700 focus:ring-lime-400"
                />
                <span>노에드 (No-Ad) 수건 적용</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl transition-all shadow-lg shadow-lime-900/30"
          >
            대회 생성 및 선수 자동 매칭
          </button>
        </form>
      </div>
    </div>
  );
};
