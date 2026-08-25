import { Match, DoublesPair, LeagueStanding, PlayerStats, Player, Competition, PartnerStats } from '../types';

/**
 * Calculate League Standings for a given list of pairs and matches
 */
export function calculateGroupStandings(pairs: DoublesPair[], matches: Match[]): LeagueStanding[] {
  const standingsMap: Record<string, LeagueStanding> = {};

  // Initialize standings for all pairs
  pairs.forEach((pair) => {
    standingsMap[pair.id] = {
      pairId: pair.id,
      player1Name: pair.player1Name,
      player2Name: pair.player2Name,
      pairName: pair.pairName || `${pair.player1Name} & ${pair.player2Name}`,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      gamesWon: 0,
      gamesLost: 0,
      gameDiff: 0,
      points: 0,
      rank: 1,
    };
  });

  // Process completed matches
  matches.forEach((m) => {
    if (m.status !== 'completed') return;

    const pairAId = m.pairA.id;
    const pairBId = m.pairB.id;

    if (!standingsMap[pairAId]) {
      standingsMap[pairAId] = {
        pairId: pairAId,
        player1Name: m.pairA.player1Name,
        player2Name: m.pairA.player2Name,
        pairName: m.pairA.pairName || `${m.pairA.player1Name} & ${m.pairA.player2Name}`,
        played: 0, wins: 0, losses: 0, draws: 0, gamesWon: 0, gamesLost: 0, gameDiff: 0, points: 0, rank: 1,
      };
    }
    if (!standingsMap[pairBId]) {
      standingsMap[pairBId] = {
        pairId: pairBId,
        player1Name: m.pairB.player1Name,
        player2Name: m.pairB.player2Name,
        pairName: m.pairB.pairName || `${m.pairB.player1Name} & ${m.pairB.player2Name}`,
        played: 0, wins: 0, losses: 0, draws: 0, gamesWon: 0, gamesLost: 0, gameDiff: 0, points: 0, rank: 1,
      };
    }

    const stA = standingsMap[pairAId];
    const stB = standingsMap[pairBId];

    stA.played += 1;
    stB.played += 1;

    stA.gamesWon += m.scoreA;
    stA.gamesLost += m.scoreB;

    stB.gamesWon += m.scoreB;
    stB.gamesLost += m.scoreA;

    if (m.scoreA > m.scoreB) {
      stA.wins += 1;
      stA.points += 3;
      stB.losses += 1;
    } else if (m.scoreB > m.scoreA) {
      stB.wins += 1;
      stB.points += 3;
      stA.losses += 1;
    } else {
      stA.draws += 1;
      stB.draws += 1;
      stA.points += 1;
      stB.points += 1;
    }
  });

  // Calculate gameDiff
  Object.values(standingsMap).forEach((st) => {
    st.gameDiff = st.gamesWon - st.gamesLost;
  });

  // Convert to array and sort
  const standings = Object.values(standingsMap);

  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gameDiff !== a.gameDiff) return b.gameDiff - a.gameDiff;
    if (b.gamesWon !== a.gamesWon) return b.gamesWon - a.gamesWon;
    return a.played - b.played;
  });

  // Assign rank numbers
  standings.forEach((st, idx) => {
    st.rank = idx + 1;
  });

  return standings;
}

/**
 * Compute Player Statistics across all completed matches in all competitions
 */
export function calculatePlayerStats(players: Player[], competitions: Competition[]): PlayerStats[] {
  const statsMap: Record<string, PlayerStats> = {};

  players.forEach((p) => {
    statsMap[p.id] = {
      playerId: p.id,
      name: p.name,
      avatarColor: p.avatarColor,
      ntrp: p.ntrp,
      matchesPlayed: 0,
      matchesWon: 0,
      matchesLost: 0,
      winRate: 0,
      gamesWonTotal: 0,
      gamesLostTotal: 0,
      netGameDiff: 0,
      recentForm: [],
    };
  });

  // Track partner performance per player
  const partnerTracker: Record<string, Record<string, { matches: number; wins: number; partnerName: string }>> = {};

  const allMatches: Match[] = [];

  competitions.forEach((c) => {
    if (c.type === 'league' && c.groups) {
      c.groups.forEach((g) => {
        g.matches.forEach((m) => allMatches.push(m));
      });
    } else if (c.type === 'tournament' && c.tournamentMatches) {
      c.tournamentMatches.forEach((m) => allMatches.push(m));
    }
  });

  // Sort matches by completion time for form calculation
  allMatches.sort((a, b) => (a.completedAt || '').localeCompare(b.completedAt || ''));

  allMatches.forEach((m) => {
    if (m.status !== 'completed') return;

    const pairs = [
      { pair: m.pairA, scoreSelf: m.scoreA, scoreOpp: m.scoreB, isWinner: m.scoreA > m.scoreB },
      { pair: m.pairB, scoreSelf: m.scoreB, scoreOpp: m.scoreA, isWinner: m.scoreB > m.scoreA },
    ];

    pairs.forEach(({ pair, scoreSelf, scoreOpp, isWinner }) => {
      const p1 = pair.player1Id;
      const p2 = pair.player2Id;

      [p1, p2].forEach((pid) => {
        if (!pid) return;
        if (!statsMap[pid]) {
          statsMap[pid] = {
            playerId: pid,
            name: (pid === p1 ? pair.player1Name : pair.player2Name) || '선수',
            avatarColor: '#3B82F6',
            matchesPlayed: 0,
            matchesWon: 0,
            matchesLost: 0,
            winRate: 0,
            gamesWonTotal: 0,
            gamesLostTotal: 0,
            netGameDiff: 0,
            recentForm: [],
          };
        }

        const st = statsMap[pid];
        st.matchesPlayed += 1;
        st.gamesWonTotal += scoreSelf;
        st.gamesLostTotal += scoreOpp;

        if (isWinner) {
          st.matchesWon += 1;
          st.recentForm.push('W');
        } else {
          st.matchesLost += 1;
          st.recentForm.push('L');
        }

        // Limit recent form to last 5
        if (st.recentForm.length > 5) {
          st.recentForm.shift();
        }
      });

      // Track partner chemistry
      if (p1 && p2 && p1 !== p2) {
        const trackPartners = (selfId: string, partnerId: string, partnerName: string) => {
          if (!partnerTracker[selfId]) partnerTracker[selfId] = {};
          if (!partnerTracker[selfId][partnerId]) {
            partnerTracker[selfId][partnerId] = { matches: 0, wins: 0, partnerName };
          }
          partnerTracker[selfId][partnerId].matches += 1;
          if (isWinner) partnerTracker[selfId][partnerId].wins += 1;
        };

        trackPartners(p1, p2, pair.player2Name);
        trackPartners(p2, p1, pair.player1Name);
      }
    });
  });

  // Calculate final percentage and best partner
  Object.values(statsMap).forEach((st) => {
    st.winRate = st.matchesPlayed > 0 ? Math.round((st.matchesWon / st.matchesPlayed) * 100) : 0;
    st.netGameDiff = st.gamesWonTotal - st.gamesLostTotal;

    const pData = partnerTracker[st.playerId];
    if (pData) {
      let bestP: PartnerStats | null = null;
      Object.entries(pData).forEach(([pId, info]) => {
        const rate = Math.round((info.wins / info.matches) * 100);
        if (!bestP || rate > bestP.winRate || (rate === bestP.winRate && info.matches > bestP.matchesTogether)) {
          bestP = {
            partnerId: pId,
            partnerName: info.partnerName,
            matchesTogether: info.matches,
            winsTogether: info.wins,
            winRate: rate,
          };
        }
      });
      if (bestP) st.bestPartner = bestP;
    }
  });

  return Object.values(statsMap).sort((a, b) => b.winRate - a.winRate || b.matchesWon - a.matchesWon);
}

/**
 * Format a match result into a clean copyable share string for KakaoTalk/SMS
 */
export function formatMatchShareText(match: Match, competitionTitle: string): string {
  const winnerName = match.scoreA > match.scoreB ? match.pairA.pairName : match.pairB.pairName;

  let text = `🎾 [테니스 복식 경기 결과]\n`;
  text += `🏆 대회/리그: ${competitionTitle}\n`;
  if (match.groupName) text += `📍 구분: ${match.groupName}\n`;
  text += `---------------------------------\n`;
  text += `🔴 ${match.pairA.pairName}: ${match.scoreA}점\n`;
  text += `🔵 ${match.pairB.pairName}: ${match.scoreB}점\n`;

  if (match.tbScoreA !== undefined && match.tbScoreB !== undefined && match.tbScoreA > 0) {
    text += `⚡ 타이브레이크: ${match.tbScoreA} - ${match.tbScoreB}\n`;
  }

  text += `---------------------------------\n`;
  text += `🥇 승리: ${winnerName}\n`;
  if (match.completedAt) {
    const d = new Date(match.completedAt);
    text += `⏰ 기록 시간: ${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}\n`;
  }
  text += `\n🎾 테니스 복식 매니저 앱에서 확인하세요!`;

  return text;
}

/**
 * Generate a complete 16-team or 8-team tournament bracket pair setup helper
 */
export function generateTournamentBracket(
  competitionId: string,
  pairs: DoublesPair[],
  bracketSize: 32 | 16 | 8 | 4 = 16
): Match[] {
  const matches: Match[] = [];

  let roundCounts: number[];
  let roundStages: Match['stage'][];

  if (bracketSize === 32) {
    roundCounts = [16, 8, 4, 2, 1];
    roundStages = ['t32', 't16', 't8', 't4', 'final'];
  } else if (bracketSize === 16) {
    roundCounts = [8, 4, 2, 1];
    roundStages = ['t16', 't8', 't4', 'final'];
  } else if (bracketSize === 8) {
    roundCounts = [4, 2, 1];
    roundStages = ['t8', 't4', 'final'];
  } else {
    roundCounts = [2, 1];
    roundStages = ['t4', 'final'];
  }

  let matchCounter = 1;

  roundCounts.forEach((count, rIndex) => {
    const stage = roundStages[rIndex];

    for (let i = 0; i < count; i++) {
      let pairA: DoublesPair;
      let pairB: DoublesPair;

      if (rIndex === 0) {
        // First round gets teams assigned
        const pAIndex = i * 2;
        const pBIndex = i * 2 + 1;

        pairA = pairs[pAIndex] || {
          id: `placeholder_p_${pAIndex}`,
          player1Id: '', player2Id: '',
          player1Name: `선수 ${pAIndex + 1}`, player2Name: `선수 ${pAIndex + 2}`,
          pairName: pairs[pAIndex]?.pairName || `팀 ${i + 1}-A`,
        };

        pairB = pairs[pBIndex] || {
          id: `placeholder_p_${pBIndex}`,
          player1Id: '', player2Id: '',
          player1Name: `선수 ${pBIndex + 1}`, player2Name: `선수 ${pBIndex + 2}`,
          pairName: pairs[pBIndex]?.pairName || `팀 ${i + 1}-B`,
        };
      } else {
        // Subsequent rounds start with TBD
        pairA = {
          id: `tbd_${rIndex}_${i}_A`,
          player1Id: '', player2Id: '',
          player1Name: '미정', player2Name: 'TBD',
          pairName: `${stage === 'final' ? '준결승' : '이전라운드'} 승자 A`,
        };
        pairB = {
          id: `tbd_${rIndex}_${i}_B`,
          player1Id: '', player2Id: '',
          player1Name: '미정', player2Name: 'TBD',
          pairName: `${stage === 'final' ? '준결승' : '이전라운드'} 승자 B`,
        };
      }

      matches.push({
        id: `m_${competitionId}_${stage}_${i + 1}`,
        competitionId,
        stage,
        roundNumber: rIndex + 1,
        matchNumber: matchCounter++,
        pairA,
        pairB,
        scoreA: 0,
        scoreB: 0,
        status: 'scheduled',
      });
    }
  });

  return matches;
}
