export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  hand?: 'Right' | 'Left';
  ntrp?: string;
  notes?: string;
  createdAt: string;
}

export interface DoublesPair {
  id: string;
  player1Id: string;
  player2Id: string;
  player1Name: string;
  player2Name: string;
  pairName?: string;
}

export type StageType = 'group' | 't32' | 't16' | 't8' | 't4' | 'final' | '3rd_place';

export interface Match {
  id: string;
  competitionId: string;
  stage: StageType;
  groupName?: string; // e.g. "A조", "B조", "C조"
  roundNumber?: number;
  matchNumber?: number;
  pairA: DoublesPair;
  pairB: DoublesPair;
  scoreA: number;
  scoreB: number;
  tbScoreA?: number;
  tbScoreB?: number;
  status: 'scheduled' | 'in_progress' | 'completed';
  winnerPairId?: string;
  startedAt?: string;
  completedAt?: string;
  courtNumber?: number;
  notes?: string;
}

export interface LeagueGroup {
  id: string;
  name: string; // e.g., "A조", "B조", "C조"
  pairs: DoublesPair[];
  matches: Match[];
}

export interface MatchRules {
  gameType: 'one_set_6_games' | 'one_set_4_games' | 'three_sets';
  noAd: boolean;
  tiebreakAt: number; // e.g., 5 or 6
  maxGames: number; // e.g. 6 or 4
}

export type CompetitionType = 'tournament' | 'league';

export interface Competition {
  id: string;
  title: string;
  type: CompetitionType;
  status: 'setup' | 'in_progress' | 'completed';
  createdAt: string;
  updatedAt: string;
  matchRules: MatchRules;
  // Tournament attributes
  bracketSize?: 32 | 16 | 8 | 4;
  tournamentMatches?: Match[];
  // League attributes
  numberOfGroups?: number;
  groups?: LeagueGroup[];
  topAdvancePerGroup?: number;
}

export interface LeagueStanding {
  pairId: string;
  player1Name: string;
  player2Name: string;
  pairName: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  gamesWon: number;
  gamesLost: number;
  gameDiff: number;
  points: number;
  rank: number;
}

export interface PartnerStats {
  partnerId: string;
  partnerName: string;
  matchesTogether: number;
  winsTogether: number;
  winRate: number;
}

export interface PlayerStats {
  playerId: string;
  name: string;
  avatarColor: string;
  ntrp?: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  winRate: number;
  gamesWonTotal: number;
  gamesLostTotal: number;
  netGameDiff: number;
  bestPartner?: PartnerStats;
  recentForm: ('W' | 'L')[];
}

export interface ActivityNotification {
  id: string;
  type: 'match_finish' | 'comp_start' | 'rank_change' | 'announcement';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AppState {
  players: Player[];
  competitions: Competition[];
  activeCompetitionId: string | null;
  notifications: ActivityNotification[];
  lastSyncedAt: string;
}
