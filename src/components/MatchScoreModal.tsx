import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Zap, Shield, HelpCircle } from 'lucide-react';
import { Match, Competition } from '../types';

interface MatchScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: Match | null;
  competitions: Competition[];
  activeCompetitionId: string | null;
  onSaveMatchScore: (
    competitionId: string,
    matchId: string,
    scoreA: number,
    scoreB: number,
    tbScoreA?: number,
    tbScoreB?: number,
    notes?: string
  ) => void;
}

export const MatchScoreModal: React.FC<MatchScoreModalProps> = ({
  isOpen,
  onClose,
  match,
  competitions,
  activeCompetitionId,
  onSaveMatchScore,
}) => {
  const [selectedCompId, setSelectedCompId] = useState<string>(activeCompetitionId || '');
  const [selectedMatchId, setSelectedMatchId] = useState<string>(match?.id || '');

  const [scoreA, setScoreA] = useState<number>(0);
  const [scoreB, setScoreB] = useState<number>(0);

  const [tbScoreA, setTbScoreA] = useState<number | undefined>(undefined);
  const [tbScoreB, setTbScoreB] = useState<number | undefined>(undefined);
  const [isTiebreak, setIsTiebreak] = useState<boolean>(false);

  const [courtNumber, setCourtNumber] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  // Synchronize state when match or modal opens
  useEffect(() => {
    if (match) {
      setSelectedCompId(match.competitionId || activeCompetitionId || '');
      setSelectedMatchId(match.id);
      setScoreA(match.scoreA || 0);
      setScoreB(match.scoreB || 0);
      setTbScoreA(match.tbScoreA);
      setTbScoreB(match.tbScoreB);
      setIsTiebreak(match.tbScoreA !== undefined && match.tbScoreA > 0);
      setCourtNumber(match.courtNumber || 1);
      setNotes(match.notes || '');
    } else {
      setScoreA(0);
      setScoreB(0);
      setTbScoreA(undefined);
      setTbScoreB(undefined);
      setIsTiebreak(false);
      setNotes('');
    }
  }, [match, activeCompetitionId]);

  if (!isOpen) return null;

  const currentComp = competitions.find((c) => c.id === selectedCompId) || competitions[0];

  // Get available matches in selected competition
  const availableMatches: Match[] = [];
  if (currentComp?.type === 'league' && currentComp.groups) {
    currentComp.groups.forEach((g) => g.matches.forEach((m) => availableMatches.push(m)));
  } else if (currentComp?.type === 'tournament' && currentComp.tournamentMatches) {
    currentComp.tournamentMatches.forEach((m) => availableMatches.push(m));
  }

  const selectedMatch = availableMatches.find((m) => m.id === selectedMatchId) || match || availableMatches[0];

  const handleQuickPreset = (a: number, b: number) => {
    setScoreA(a);
    setScoreB(b);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompId || !selectedMatch) return;

    onSaveMatchScore(
      selectedCompId,
      selectedMatch.id,
      scoreA,
      scoreB,
      isTiebreak ? tbScoreA || 0 : undefined,
      isTiebreak ? tbScoreB || 0 : undefined,
      notes
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-850 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-lime-400/10 text-lime-400 font-bold flex items-center justify-center border border-lime-400/30">
              <Zap className="w-4 h-4 fill-lime-400 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-white text-base tracking-tight uppercase">Quick Match Score Entry</h3>
              <p className="text-[11px] text-slate-400">실시간 순위표 및 통계 서버에 즉시 전송됩니다</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="p-5 space-y-5 overflow-y-auto">
          {/* Match Selector if multiple */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Match Select</label>
            <select
              value={selectedMatchId}
              onChange={(e) => {
                setSelectedMatchId(e.target.value);
                const found = availableMatches.find((m) => m.id === e.target.value);
                if (found) {
                  setScoreA(found.scoreA || 0);
                  setScoreB(found.scoreB || 0);
                }
              }}
              className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-lime-400"
            >
              {availableMatches.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.groupName ? `[${m.groupName}] ` : ''}
                  {m.pairA.pairName} vs {m.pairB.pairName}
                  {m.status === 'completed' ? ` (${m.scoreA}:${m.scoreB} 완료)` : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedMatch && (
            <>
              {/* Score Entry Dashboard (Touch-Friendly + / - Counters) */}
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-4">
                {/* Team A Counter */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-lime-400 text-sm">{selectedMatch.pairA.pairName}</span>
                    <span className="text-slate-400">
                      ({selectedMatch.pairA.player1Name}, {selectedMatch.pairA.player2Name})
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-900 rounded-xl p-2 border border-slate-700/80">
                    <button
                      type="button"
                      onClick={() => setScoreA(Math.max(0, scoreA - 1))}
                      className="w-12 h-12 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 rounded-xl text-white font-black text-2xl flex items-center justify-center transition-colors border border-slate-700"
                    >
                      -
                    </button>

                    <div className="text-3xl font-black text-lime-400 w-20 text-center font-mono">{scoreA}</div>

                    <button
                      type="button"
                      onClick={() => setScoreA(scoreA + 1)}
                      className="w-12 h-12 bg-lime-400 hover:bg-lime-300 active:bg-lime-500 rounded-xl text-slate-950 font-black text-2xl flex items-center justify-center transition-colors shadow-lg shadow-lime-900/30"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-center font-black text-slate-500 text-xs tracking-widest">VS</div>

                {/* Team B Counter */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-lime-400 text-sm">{selectedMatch.pairB.pairName}</span>
                    <span className="text-slate-400">
                      ({selectedMatch.pairB.player1Name}, {selectedMatch.pairB.player2Name})
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-900 rounded-xl p-2 border border-slate-700/80">
                    <button
                      type="button"
                      onClick={() => setScoreB(Math.max(0, scoreB - 1))}
                      className="w-12 h-12 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 rounded-xl text-white font-black text-2xl flex items-center justify-center transition-colors border border-slate-700"
                    >
                      -
                    </button>

                    <div className="text-3xl font-black text-lime-400 w-20 text-center font-mono">{scoreB}</div>

                    <button
                      type="button"
                      onClick={() => setScoreB(scoreB + 1)}
                      className="w-12 h-12 bg-lime-400 hover:bg-lime-300 active:bg-lime-500 rounded-xl text-slate-950 font-black text-2xl flex items-center justify-center transition-colors shadow-lg shadow-lime-900/30"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Game Preset Buttons */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Game Score Presets</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    [6, 0],
                    [6, 1],
                    [6, 2],
                    [6, 3],
                    [6, 4],
                    [7, 5],
                    [6, 5],
                    [4, 6],
                  ].map(([a, b]) => (
                    <button
                      key={`${a}-${b}`}
                      type="button"
                      onClick={() => handleQuickPreset(a, b)}
                      className={`py-1.5 rounded-lg text-xs font-black border transition-colors ${
                        scoreA === a && scoreB === b
                          ? 'bg-lime-400 border-lime-400 text-slate-950'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {a} : {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tiebreak Points Toggle */}
              <div className="space-y-2 bg-slate-850 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">타이브레이크 점수 입력</span>
                  <input
                    type="checkbox"
                    checked={isTiebreak}
                    onChange={(e) => setIsTiebreak(e.target.checked)}
                    className="w-4 h-4 rounded text-lime-400 bg-slate-800 border-slate-700 focus:ring-lime-400"
                  />
                </div>

                {isTiebreak && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        {selectedMatch.pairA.pairName} TB 점수
                      </label>
                      <input
                        type="number"
                        value={tbScoreA || 0}
                        onChange={(e) => setTbScoreA(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm font-black text-lime-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">
                        {selectedMatch.pairB.pairName} TB 점수
                      </label>
                      <input
                        type="number"
                        value={tbScoreB || 0}
                        onChange={(e) => setTbScoreB(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm font-black text-lime-400"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Notes input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Match Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="예: 발리 득점, 타이브레이크 접전"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-lime-400"
                />
              </div>

              {/* Save Button */}
              <button
                type="submit"
                className="w-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-lime-900/30 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4 fill-slate-950" />
                <span>Save Result & Sync Server</span>
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
