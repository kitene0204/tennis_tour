import React, { useState, useEffect } from 'react';
import { Settings, X, Check, Edit3, Trophy, AlertCircle } from 'lucide-react';
import { Competition } from '../types';

interface CompetitionSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeComp: Competition | null;
  competitions: Competition[];
  onUpdateCompetition: (
    competitionId: string,
    updates: { title: string; status: 'in_progress' | 'completed' }
  ) => void;
  onDeleteCompetition?: (competitionId: string) => void;
}

export const CompetitionSettingsModal: React.FC<CompetitionSettingsModalProps> = ({
  isOpen,
  onClose,
  activeComp,
  competitions,
  onUpdateCompetition,
  onDeleteCompetition,
}) => {
  const [selectedCompId, setSelectedCompId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [status, setStatus] = useState<'in_progress' | 'completed'>('in_progress');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  useEffect(() => {
    if (activeComp) {
      setSelectedCompId(activeComp.id);
      setTitle(activeComp.title);
      setStatus(activeComp.status);
    }
  }, [activeComp, isOpen]);

  useEffect(() => {
    const target = competitions.find((c) => c.id === selectedCompId);
    if (target) {
      setTitle(target.title);
      setStatus(target.status);
      setConfirmDelete(false);
    }
  }, [selectedCompId, competitions]);

  if (!isOpen) return null;

  const currentComp = competitions.find((c) => c.id === selectedCompId) || activeComp;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentComp) return;
    if (!title.trim()) return;

    onUpdateCompetition(currentComp.id, {
      title: title.trim(),
      status,
    });

    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  const handleDelete = () => {
    if (!currentComp || !onDeleteCompetition) return;
    onDeleteCompetition(currentComp.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-850 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-lime-400/10 text-lime-400 font-bold flex items-center justify-center border border-lime-400/30">
              <Settings className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-white text-base tracking-tight uppercase">대회 설정 및 제목 변경</h3>
              <p className="text-[11px] text-slate-400">선택된 대회/리그의 명칭과 진행 상태를 수정합니다</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Competition Select if multiple */}
          {competitions.length > 1 && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Target Competition
              </label>
              <select
                value={selectedCompId}
                onChange={(e) => setSelectedCompId(e.target.value)}
                className="w-full bg-slate-800 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-lime-400"
              >
                {competitions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.type === 'league' ? '[리그] ' : '[토너먼트] '}
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Title Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block flex items-center gap-1">
              <Edit3 className="w-3 h-3 text-lime-400" />
              <span>대회 / 리그 명칭 (제목) *</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 2026 주말 클럽 3개 조 리그전"
              className="w-full bg-slate-800 text-slate-100 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-lime-400 shadow-inner"
            />
          </div>

          {/* Status Selection */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              대회 상태
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus('in_progress')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  status === 'in_progress'
                    ? 'bg-lime-400/20 border-lime-400 text-lime-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
                <span>진행 중 (LIVE)</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('completed')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  status === 'completed'
                    ? 'bg-slate-700 border-slate-500 text-slate-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>종료됨 (FINAL)</span>
              </button>
            </div>
          </div>

          {/* Competition Meta Readonly Info */}
          {currentComp && (
            <div className="bg-slate-800/60 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>경기 방식:</span>
                <span className="text-slate-200 font-bold uppercase">
                  {currentComp.type === 'league' ? '조별 리그전' : '토너먼트 대진표'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>등록 생성일:</span>
                <span className="text-slate-300 font-mono">
                  {currentComp.createdAt ? new Date(currentComp.createdAt).toLocaleDateString() : '최근'}
                </span>
              </div>
            </div>
          )}

          {/* Delete Option */}
          {onDeleteCompetition && competitions.length > 1 && (
            <div className="pt-2 border-t border-slate-800">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5 transition-colors"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>이 대회 삭제하기</span>
                </button>
              ) : (
                <div className="bg-rose-950/40 border border-rose-500/30 p-3 rounded-xl space-y-2">
                  <p className="text-[11px] text-rose-300 font-bold">
                    정말 이 대회를 삭제하시겠습니까? (삭제 후 복구 불가)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors"
                    >
                      확인 및 삭제
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="bg-slate-800 text-slate-300 font-bold text-xs px-3 py-1.5 rounded-lg hover:bg-slate-700"
                    >
                      취소
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Save Action */}
          <button
            type="submit"
            className="w-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg shadow-lime-950/30 transition-all flex items-center justify-center gap-2"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>저장 완료!</span>
              </>
            ) : (
              <>
                <Settings className="w-4 h-4 stroke-[2.5]" />
                <span>대회 설정 및 제목 저장</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
