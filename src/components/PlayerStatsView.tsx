import React, { useState } from 'react';
import { Award, Users, PlusCircle, TrendingUp, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Player, PlayerStats } from '../types';

interface PlayerStatsViewProps {
  players: Player[];
  playerStats: PlayerStats[];
  onAddPlayer: (player: Omit<Player, 'id' | 'createdAt'>) => void;
}

export const PlayerStatsView: React.FC<PlayerStatsViewProps> = ({
  players,
  playerStats,
  onAddPlayer,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerStats | null>(null);

  // New Player Form State
  const [name, setName] = useState<string>('');
  const [ntrp, setNtrp] = useState<string>('3.5');
  const [hand, setHand] = useState<'Right' | 'Left'>('Right');
  const [avatarColor, setAvatarColor] = useState<string>('#a3e635');

  const colorOptions = ['#a3e635', '#38bdf8', '#fbbf24', '#f43f5e', '#a855f7', '#2dd4bf', '#f97316', '#6366f1'];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddPlayer({
      name: name.trim(),
      ntrp,
      hand,
      avatarColor,
    });

    setName('');
    setIsAddModalOpen(false);
  };

  // Data for Recharts Bar Chart
  const chartData = playerStats.map((p) => ({
    name: p.name,
    winRate: p.winRate,
    wins: p.matchesWon,
    losses: p.matchesLost,
    gamesWon: p.gamesWonTotal,
    gamesLost: p.gamesLostTotal,
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-lime-400" />
            <span>선수별 통계 및 승률 시각화</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            복식 매치 기록 기반 실시간 승률, 파트너 시너지 분석 및 리더보드
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-lime-950/20 flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>신규 선수 등록</span>
        </button>
      </div>

      {/* Visual Recharts Bar Chart Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-lime-400" />
            <span>선수별 승률 (%) 차트</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">총 {players.length}명 등록됨</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} interval={0} angle={-25} textAnchor="end" />
              <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                formatter={(value: any) => [`${value}%`, '승률']}
              />
              <Bar dataKey="winRate" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.winRate >= 60 ? '#a3e635' : entry.winRate >= 40 ? '#38bdf8' : '#64748b'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Player Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {playerStats.map((p, idx) => (
          <div
            key={p.playerId}
            onClick={() => setSelectedPlayer(p)}
            className="bg-slate-900 border border-slate-800 hover:border-lime-400/50 rounded-2xl p-4 shadow-lg transition-all cursor-pointer group space-y-3"
          >
            {/* Player Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-slate-950 shadow-md text-sm"
                  style={{ backgroundColor: p.avatarColor || '#a3e635' }}
                >
                  {p.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-white text-sm flex items-center gap-1.5">
                    <span>{p.name}</span>
                    {idx === 0 && (
                      <span className="text-[10px] bg-lime-400/20 text-lime-300 border border-lime-400/30 px-1.5 py-0.2 rounded font-black uppercase">
                        RANK 1
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    NTRP {p.ntrp || '3.5'}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xl font-black text-lime-400 font-mono">{p.winRate}%</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">WIN RATE</div>
              </div>
            </div>

            {/* Match Stats Summary */}
            <div className="grid grid-cols-3 gap-2 bg-slate-800/60 p-2.5 rounded-xl text-center text-xs border border-slate-800">
              <div>
                <div className="text-slate-400 text-[10px]">경기수</div>
                <div className="font-bold text-slate-200">{p.matchesPlayed}전</div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">전적</div>
                <div className="font-bold text-lime-400">
                  {p.matchesWon}승 {p.matchesLost}패
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">게임 득실</div>
                <div
                  className={`font-bold ${
                    p.netGameDiff > 0 ? 'text-lime-400' : p.netGameDiff < 0 ? 'text-rose-400' : 'text-slate-300'
                  }`}
                >
                  {p.netGameDiff > 0 ? `+${p.netGameDiff}` : p.netGameDiff}
                </div>
              </div>
            </div>

            {/* Best Partner Synergy Badge */}
            {p.bestPartner && (
              <div className="bg-lime-950/20 border border-lime-400/20 rounded-xl p-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-lime-300 font-medium text-[11px]">
                  <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                  <span>최고 파트너: {p.bestPartner.partnerName}</span>
                </div>
                <span className="font-black text-lime-400 text-xs font-mono">
                  {p.bestPartner.winRate}% ({p.bestPartner.winsTogether}승)
                </span>
              </div>
            )}

            {/* Recent Form Badges */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[11px] text-slate-400">최근 5경기:</span>
              <div className="flex items-center gap-1">
                {p.recentForm.length === 0 && <span className="text-[10px] text-slate-500">기록 없음</span>}
                {p.recentForm.map((res, i) => (
                  <span
                    key={i}
                    className={`w-5 h-5 rounded-md font-black text-[10px] flex items-center justify-center ${
                      res === 'W' ? 'bg-lime-400 text-slate-950' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Player Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">신규 선수 등록</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">선수 이름 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 홍길동"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs focus:outline-none focus:border-lime-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">NTRP 등급</label>
                  <select
                    value={ntrp}
                    onChange={(e) => setNtrp(e.target.value)}
                    className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs"
                  >
                    {['2.5', '3.0', '3.5', '4.0', '4.5', '5.0'].map((level) => (
                      <option key={level} value={level}>
                        NTRP {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">주사용 손</label>
                  <select
                    value={hand}
                    onChange={(e) => setHand(e.target.value as 'Right' | 'Left')}
                    className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs"
                  >
                    <option value="Right">오른손 잡이</option>
                    <option value="Left">왼손 잡이</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">프로필 색상</label>
                <div className="flex items-center gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatarColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        avatarColor === c ? 'scale-125 ring-2 ring-white' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-colors shadow-lg shadow-lime-950/20"
              >
                선수 추가 완료
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Player Detail Deep-Dive Modal */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-slate-950 text-base"
                  style={{ backgroundColor: selectedPlayer.avatarColor || '#a3e635' }}
                >
                  {selectedPlayer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">{selectedPlayer.name} 상세 리포트</h3>
                  <p className="text-xs text-slate-400">NTRP {selectedPlayer.ntrp || '3.5'}</p>
                </div>
              </div>
              <button onClick={() => setSelectedPlayer(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-800 p-3 rounded-xl border border-slate-700">
                <div>
                  <div className="text-slate-400">통산 승률</div>
                  <div className="text-lg font-black text-lime-400 font-mono">{selectedPlayer.winRate}%</div>
                </div>
                <div>
                  <div className="text-slate-400">총 득실차</div>
                  <div className="text-lg font-black text-lime-400 font-mono">
                    {selectedPlayer.netGameDiff > 0 ? `+${selectedPlayer.netGameDiff}` : selectedPlayer.netGameDiff}
                  </div>
                </div>
              </div>

              {selectedPlayer.bestPartner && (
                <div className="bg-lime-950/30 border border-lime-400/30 p-3 rounded-xl space-y-1">
                  <div className="font-bold text-lime-300">최고의 파트너 콤비</div>
                  <div className="text-slate-200">
                    {selectedPlayer.bestPartner.partnerName} 선수와 함께{' '}
                    <span className="text-lime-400 font-bold">{selectedPlayer.bestPartner.winRate}%</span> 승률 (
                    {selectedPlayer.bestPartner.winsTogether}승 / {selectedPlayer.bestPartner.matchesTogether}경기)
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedPlayer(null)}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-2.5 rounded-xl transition-colors"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
