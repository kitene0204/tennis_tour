import React, { useState } from 'react';
import { Share2, Bell, Copy, Check, Sparkles, MessageSquare, ExternalLink } from 'lucide-react';
import { ActivityNotification, Match, Competition } from '../types';
import { formatMatchShareText } from '../utils/tennisEngine';

interface ShareNotificationModalProps {
  notifications: ActivityNotification[];
  onMarkNotificationsRead: () => void;
  competitions: Competition[];
}

export const ShareNotificationModal: React.FC<ShareNotificationModalProps> = ({
  notifications,
  onMarkNotificationsRead,
  competitions,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedCompId, setSelectedCompId] = useState<string>(competitions[0]?.id || '');
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');

  const currentComp = competitions.find((c) => c.id === selectedCompId) || competitions[0];

  // Get completed matches for sharing
  const completedMatches: Match[] = [];
  if (currentComp?.type === 'league' && currentComp.groups) {
    currentComp.groups.forEach((g) =>
      g.matches.filter((m) => m.status === 'completed').forEach((m) => completedMatches.push(m))
    );
  } else if (currentComp?.type === 'tournament' && currentComp.tournamentMatches) {
    currentComp.tournamentMatches
      .filter((m) => m.status === 'completed')
      .forEach((m) => completedMatches.push(m));
  }

  const activeMatch =
    completedMatches.find((m) => m.id === selectedMatchId) || completedMatches[completedMatches.length - 1];

  const shareText = activeMatch && currentComp
    ? formatMatchShareText(activeMatch, currentComp.title)
    : '🎾 [테니스 복식 매니저] 경기 결과를 공유합니다.';

  const handleCopyText = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '테니스 복식 경기 결과',
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share canceled or error:', err);
      }
    } else {
      handleCopyText();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Share Card Generator Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Share2 className="w-5 h-5 text-lime-400" />
            <span>경기 결과 공유 카드 생성기</span>
          </h2>
          <span className="text-[10px] bg-lime-400/20 text-lime-400 border border-lime-400/30 px-2.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
            카카오톡 · SMS
          </span>
        </div>

        {/* Select Match to share */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">대회 / 리그 선택</label>
            <select
              value={selectedCompId}
              onChange={(e) => {
                setSelectedCompId(e.target.value);
                setSelectedMatchId('');
              }}
              className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-lime-400"
            >
              {competitions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">완료된 경기 선택</label>
            <select
              value={selectedMatchId}
              onChange={(e) => setSelectedMatchId(e.target.value)}
              className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-lime-400"
            >
              {completedMatches.length === 0 && <option value="">완료된 경기 없음</option>}
              {completedMatches.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.groupName ? `[${m.groupName}] ` : ''}
                  {m.pairA.pairName} ({m.scoreA}) vs {m.pairB.pairName} ({m.scoreB})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Card Preview */}
        {activeMatch ? (
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-lime-400/40 rounded-2xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎾</span>
                <span className="font-black text-lime-400 text-xs tracking-wider uppercase">MATCH RESULT</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {activeMatch.completedAt ? new Date(activeMatch.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </span>
            </div>

            <div className="text-center space-y-2 py-2">
              <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">{currentComp.title}</div>

              <div className="flex items-center justify-center gap-4 text-white">
                <div className="text-right flex-1">
                  <div className={`font-black text-lg ${activeMatch.scoreA > activeMatch.scoreB ? 'text-lime-400' : 'text-slate-300'}`}>
                    {activeMatch.pairA.pairName}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    ({activeMatch.pairA.player1Name}, {activeMatch.pairA.player2Name})
                  </div>
                </div>

                <div className="bg-slate-950 border border-lime-400/50 px-4 py-2 rounded-2xl text-2xl font-black text-lime-400 font-mono shadow-lg shadow-lime-950/40">
                  {activeMatch.scoreA} : {activeMatch.scoreB}
                </div>

                <div className="text-left flex-1">
                  <div className={`font-black text-lg ${activeMatch.scoreB > activeMatch.scoreA ? 'text-lime-400' : 'text-slate-300'}`}>
                    {activeMatch.pairB.pairName}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    ({activeMatch.pairB.player1Name}, {activeMatch.pairB.player2Name})
                  </div>
                </div>
              </div>

              {activeMatch.tbScoreA !== undefined && activeMatch.tbScoreB !== undefined && activeMatch.tbScoreA > 0 && (
                <div className="text-xs text-lime-400 font-bold font-mono">
                  타이브레이크 ({activeMatch.tbScoreA} - {activeMatch.tbScoreB})
                </div>
              )}
            </div>

            {/* Share Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleCopyText}
                className="flex-1 bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs uppercase tracking-wider py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-lime-900/30"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? '결과 텍스트 복사 완료! 🎉' : '카카오톡 공유 텍스트 복사'}</span>
              </button>

              <button
                onClick={handleNativeShare}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-5 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 border border-slate-700"
              >
                <MessageSquare className="w-4 h-4 text-lime-400" />
                <span>스마트폰 직접 공유</span>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-6 text-center">
            공유할 완료된 경기 기록이 없습니다. 먼저 경기 스코어를 입력하세요.
          </p>
        )}
      </div>

      {/* Notifications History Feed */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-lime-400" />
            <h3 className="font-black text-white text-base">실시간 알림 히스토리</h3>
          </div>

          <button
            onClick={onMarkNotificationsRead}
            className="text-xs font-bold text-slate-400 hover:text-lime-400 transition-colors uppercase tracking-wider"
          >
            모두 읽음
          </button>
        </div>

        {notifications.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">알림 내역이 없습니다.</p>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                  n.read ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-800 border-lime-400/30'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-lime-400/10 text-lime-400 border border-lime-400/20 flex items-center justify-center font-bold text-sm shrink-0">
                  🔔
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{n.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
