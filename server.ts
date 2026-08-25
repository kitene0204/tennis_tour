import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { AppState, Match } from './src/types';
import { initialInitialState } from './src/data/initialData';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'tennis_data.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load or initialize state
function loadState(): AppState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(data) as AppState;
    }
  } catch (err) {
    console.error('Error reading state file, initializing defaults:', err);
  }
  // Write default state
  saveState(initialInitialState);
  return initialInitialState;
}

function saveState(state: AppState): AppState {
  state.lastSyncedAt = new Date().toISOString();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving state file:', err);
  }
  return state;
}

let currentState: AppState = loadState();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Get full app state
  app.get('/api/state', (_req, res) => {
    res.json(currentState);
  });

  // Save/sync full app state
  app.post('/api/state', (req, res) => {
    const newState = req.body as AppState;
    if (newState && Array.isArray(newState.players) && Array.isArray(newState.competitions)) {
      currentState = saveState(newState);
      res.json({ success: true, state: currentState });
    } else {
      res.status(400).json({ error: 'Invalid state format' });
    }
  });

  // Update a single match score directly
  app.post('/api/match/update', (req, res) => {
    const { competitionId, matchId, scoreA, scoreB, tbScoreA, tbScoreB, notes } = req.body;

    if (!competitionId || !matchId) {
      res.status(400).json({ error: 'Missing competitionId or matchId' });
      return;
    }

    const comp = currentState.competitions.find((c) => c.id === competitionId);
    if (!comp) {
      res.status(404).json({ error: 'Competition not found' });
      return;
    }

    let updatedMatch: Match | null = null;

    if (comp.type === 'league' && comp.groups) {
      for (const grp of comp.groups) {
        const m = grp.matches.find((item) => item.id === matchId);
        if (m) {
          m.scoreA = Number(scoreA);
          m.scoreB = Number(scoreB);
          if (tbScoreA !== undefined) m.tbScoreA = Number(tbScoreA);
          if (tbScoreB !== undefined) m.tbScoreB = Number(tbScoreB);
          m.status = 'completed';
          m.winnerPairId = scoreA > scoreB ? m.pairA.id : scoreB > scoreA ? m.pairB.id : undefined;
          m.completedAt = new Date().toISOString();
          if (notes) m.notes = notes;
          updatedMatch = m;
          break;
        }
      }
    } else if (comp.type === 'tournament' && comp.tournamentMatches) {
      const matches = comp.tournamentMatches;
      const mIdx = matches.findIndex((item) => item.id === matchId);
      if (mIdx !== -1) {
        const m = matches[mIdx];
        m.scoreA = Number(scoreA);
        m.scoreB = Number(scoreB);
        if (tbScoreA !== undefined) m.tbScoreA = Number(tbScoreA);
        if (tbScoreB !== undefined) m.tbScoreB = Number(tbScoreB);
        m.status = 'completed';
        const winner = scoreA > scoreB ? m.pairA : scoreB > scoreA ? m.pairB : m.pairA;
        m.winnerPairId = winner.id;
        m.completedAt = new Date().toISOString();
        if (notes) m.notes = notes;
        updatedMatch = m;

        // Auto advance to next round in tournament bracket
        const currentRound = m.roundNumber || 1;
        const roundMatches = matches.filter((item) => (item.roundNumber || 1) === currentRound);
        const matchIndexInRound = roundMatches.findIndex((item) => item.id === m.id);

        if (matchIndexInRound !== -1) {
          const nextRound = currentRound + 1;
          const nextRoundMatches = matches.filter((item) => (item.roundNumber || 1) === nextRound);
          const nextMatchIndex = Math.floor(matchIndexInRound / 2);
          const nextMatch = nextRoundMatches[nextMatchIndex];

          if (nextMatch) {
            if (matchIndexInRound % 2 === 0) {
              nextMatch.pairA = { ...winner };
            } else {
              nextMatch.pairB = { ...winner };
            }
          }
        }
      }
    }

    comp.updatedAt = new Date().toISOString();

    // Add activity notification log
    if (updatedMatch) {
      const winnerName = updatedMatch.scoreA > updatedMatch.scoreB ? updatedMatch.pairA.pairName : updatedMatch.pairB.pairName;
      currentState.notifications.unshift({
        id: `notif_${Date.now()}`,
        type: 'match_finish',
        title: '경기 결과 기록',
        message: `${comp.title}: ${updatedMatch.pairA.pairName} vs ${updatedMatch.pairB.pairName} (${updatedMatch.scoreA}:${updatedMatch.scoreB}) -> ${winnerName} 승리!`,
        timestamp: new Date().toISOString(),
        read: false,
      });
    }

    currentState = saveState(currentState);
    res.json({ success: true, state: currentState, match: updatedMatch });
  });

  // Reset to sample state endpoint
  app.post('/api/reset-data', (_req, res) => {
    currentState = saveState(initialInitialState);
    res.json({ success: true, state: currentState });
  });

  // Vite development middleware vs Static Production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎾 Tennis Doubles App running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
