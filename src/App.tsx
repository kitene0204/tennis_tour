/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { AppState, Match, Competition, Player } from './types';
import { initialInitialState } from './data/initialData';
import { calculateGroupStandings, calculatePlayerStats } from './utils/tennisEngine';

import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { LeagueView } from './components/LeagueView';
import { TournamentView } from './components/TournamentView';
import { PlayerStatsView } from './components/PlayerStatsView';
import { ShareNotificationModal } from './components/ShareNotificationModal';
import { MatchScoreModal } from './components/MatchScoreModal';
import { NewCompetitionModal } from './components/NewCompetitionModal';
import { CompetitionSettingsModal } from './components/CompetitionSettingsModal';

export default function App() {
  const [appState, setAppState] = useState<AppState>(initialInitialState);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'competition' | 'score' | 'stats' | 'share'>('dashboard');

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isScoreModalOpen, setIsScoreModalOpen] = useState<boolean>(false);
  const [isNewCompModalOpen, setIsNewCompModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [selectedMatchForScore, setSelectedMatchForScore] = useState<Match | null>(null);

  // Load initial state from server API
  const fetchServerState = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.competitions)) {
          setAppState(data);
        }
      }
    } catch (err) {
      console.warn('Backend server sync error, fallback to local state:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchServerState();
  }, []);

  // Save full state to server
  const saveStateToServer = async (newState: AppState) => {
    setIsSyncing(true);
    setAppState(newState);
    try {
      await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState),
      });
    } catch (err) {
      console.error('Failed to save state to server:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Active competition
  const activeComp = useMemo(() => {
    return appState.competitions.find((c) => c.id === appState.activeCompetitionId) || appState.competitions[0] || null;
  }, [appState.competitions, appState.activeCompetitionId]);

  // Compute overall Standings for active Competition (if league)
  const activeStandings = useMemo(() => {
    if (!activeComp || activeComp.type !== 'league' || !activeComp.groups) return [];
    let allPairs: any[] = [];
    let allMatches: Match[] = [];
    activeComp.groups.forEach((g) => {
      g.pairs.forEach((p) => allPairs.push(p));
      g.matches.forEach((m) => allMatches.push(m));
    });
    return calculateGroupStandings(allPairs, allMatches);
  }, [activeComp]);

  // Compute Player Statistics across all competitions
  const playerStatsList = useMemo(() => {
    return calculatePlayerStats(appState.players, appState.competitions);
  }, [appState.players, appState.competitions]);

  // Handle Match Score Update
  const handleSaveMatchScore = async (
    competitionId: string,
    matchId: string,
    scoreA: number,
    scoreB: number,
    tbScoreA?: number,
    tbScoreB?: number,
    notes?: string
  ) => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/match/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          competitionId,
          matchId,
          scoreA,
          scoreB,
          tbScoreA,
          tbScoreB,
          notes,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.state) {
          setAppState(data.state);
        }
      }
    } catch (err) {
      console.error('Error updating match score:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Create new Competition
  const handleCreateCompetition = (newComp: Competition) => {
    const updated: AppState = {
      ...appState,
      competitions: [newComp, ...appState.competitions],
      activeCompetitionId: newComp.id,
      notifications: [
        {
          id: `notif_${Date.now()}`,
          type: 'comp_start',
          title: '새 대회 생성',
          message: `'${newComp.title}' 대회가 개막했습니다!`,
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...appState.notifications,
      ],
    };
    saveStateToServer(updated);
  };

  // Update existing Competition title or status
  const handleUpdateCompetition = (
    competitionId: string,
    updates: { title: string; status: 'in_progress' | 'completed' }
  ) => {
    const updatedComps = appState.competitions.map((c) => {
      if (c.id === competitionId) {
        return {
          ...c,
          title: updates.title,
          status: updates.status,
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });

    const updatedState: AppState = {
      ...appState,
      competitions: updatedComps,
      notifications: [
        {
          id: `notif_${Date.now()}`,
          type: 'comp_start',
          title: '대회 명칭 변경',
          message: `대회 제목이 '${updates.title}'(으)로 변경되었습니다.`,
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...appState.notifications,
      ],
    };
    saveStateToServer(updatedState);
  };

  // Delete Competition
  const handleDeleteCompetition = (competitionId: string) => {
    const filteredComps = appState.competitions.filter((c) => c.id !== competitionId);
    if (filteredComps.length === 0) return;
    const nextActiveId = filteredComps[0].id;

    const updatedState: AppState = {
      ...appState,
      competitions: filteredComps,
      activeCompetitionId: nextActiveId,
    };
    saveStateToServer(updatedState);
  };

  // Add new Player
  const handleAddPlayer = (newPlayer: Omit<Player, 'id' | 'createdAt'>) => {
    const p: Player = {
      ...newPlayer,
      id: `p_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated: AppState = {
      ...appState,
      players: [...appState.players, p],
    };
    saveStateToServer(updated);
  };

  // Mark notifications read
  const handleMarkNotificationsRead = () => {
    const updated: AppState = {
      ...appState,
      notifications: appState.notifications.map((n) => ({ ...n, read: true })),
    };
    saveStateToServer(updated);
  };

  const openQuickScoreModal = (match?: Match) => {
    if (match) setSelectedMatchForScore(match);
    else setSelectedMatchForScore(null);
    setIsScoreModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        competitions={appState.competitions}
        activeCompetitionId={appState.activeCompetitionId}
        setActiveCompetitionId={(id) => setAppState((prev) => ({ ...prev, activeCompetitionId: id }))}
        notifications={appState.notifications}
        onOpenNewCompModal={() => setIsNewCompModalOpen(true)}
        onOpenQuickScoreModal={() => openQuickScoreModal()}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
        isSyncing={isSyncing}
        onRefreshSync={fetchServerState}
        lastSyncedAt={appState.lastSyncedAt}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            activeComp={activeComp}
            standings={activeStandings}
            playerStats={playerStatsList}
            onOpenQuickScore={openQuickScoreModal}
            onOpenNewCompModal={() => setIsNewCompModalOpen(true)}
            onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
            onSelectTab={setActiveTab}
            onShareMatch={(m) => {
              setSelectedMatchForScore(m);
              setActiveTab('share');
            }}
          />
        )}

        {activeTab === 'competition' && activeComp && (
          <>
            {activeComp.type === 'league' ? (
              <LeagueView
                competition={activeComp}
                onOpenQuickScore={openQuickScoreModal}
                onShareMatch={(m) => {
                  setSelectedMatchForScore(m);
                  setActiveTab('share');
                }}
                onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
              />
            ) : (
              <TournamentView
                competition={activeComp}
                onOpenQuickScore={openQuickScoreModal}
                onShareMatch={(m) => {
                  setSelectedMatchForScore(m);
                  setActiveTab('share');
                }}
                onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
              />
            )}
          </>
        )}

        {activeTab === 'score' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-white">경기 스코어 간편 기록 대시보드</h2>
            <p className="text-sm text-slate-400">
              진행할 경기를 선택하고 점수를 기록하세요.
            </p>
            <button
              onClick={() => openQuickScoreModal()}
              className="bg-lime-400 hover:bg-lime-300 text-slate-950 font-black px-6 py-3 rounded-xl shadow-lg"
            >
              스코어 입력 모달 열기
            </button>
          </div>
        )}

        {activeTab === 'stats' && (
          <PlayerStatsView
            players={appState.players}
            playerStats={playerStatsList}
            onAddPlayer={handleAddPlayer}
          />
        )}

        {activeTab === 'share' && (
          <ShareNotificationModal
            notifications={appState.notifications}
            onMarkNotificationsRead={handleMarkNotificationsRead}
            competitions={appState.competitions}
          />
        )}
      </main>

      {/* Match Score Input Modal */}
      <MatchScoreModal
        isOpen={isScoreModalOpen}
        onClose={() => setIsScoreModalOpen(false)}
        match={selectedMatchForScore}
        competitions={appState.competitions}
        activeCompetitionId={appState.activeCompetitionId}
        onSaveMatchScore={handleSaveMatchScore}
      />

      {/* New Competition Setup Modal */}
      <NewCompetitionModal
        isOpen={isNewCompModalOpen}
        onClose={() => setIsNewCompModalOpen(false)}
        players={appState.players}
        onCreateCompetition={handleCreateCompetition}
      />

      {/* Competition Settings & Title Edit Modal */}
      <CompetitionSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        activeComp={activeComp}
        competitions={appState.competitions}
        onUpdateCompetition={handleUpdateCompetition}
        onDeleteCompetition={handleDeleteCompetition}
      />
    </div>
  );
}
