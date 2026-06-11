import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RawPlayer = {
  id: number;
  first_name: string;
  last_name: string;
  position?: string;
  height?: string;
  weight?: string;
  jersey_number?: string;
  college?: string | null;
  country?: string | null;
  draft_year?: number | null;
  draft_round?: number | null;
  draft_number?: number | null;
  team?: {
    full_name?: string;
    abbreviation?: string;
    city?: string;
    conference?: string;
    division?: string;
  };
};

type RawStats = {
  player_id?: number;
  season: number;
  games_played?: number;
  min?: string;
  pts?: number;
  reb?: number;
  ast?: number;
  stl?: number;
  blk?: number;
  fg_pct?: number;
  fg3_pct?: number;
  ft_pct?: number;
  turnover?: number;
};

const samplePlayers = [
  {
    id: 115,
    first_name: "Stephen",
    last_name: "Curry",
    position: "G",
    height: "6-2",
    weight: "185",
    jersey_number: "30",
    college: "Davidson",
    country: "USA",
    draft_year: 2009,
    draft_round: 1,
    draft_number: 7,
    team: {
      full_name: "Golden State Warriors",
      abbreviation: "GSW",
      city: "Golden State",
      conference: "West",
      division: "Pacific"
    },
    stats: {
      season: 2024,
      games_played: 70,
      min: "32:01",
      pts: 24.5,
      reb: 4.4,
      ast: 6.0,
      stl: 1.1,
      blk: 0.4,
      fg_pct: 0.448,
      fg3_pct: 0.397,
      ft_pct: 0.933,
      turnover: 3.0
    }
  },
  {
    id: 237,
    first_name: "LeBron",
    last_name: "James",
    position: "F",
    height: "6-9",
    weight: "250",
    jersey_number: "23",
    college: "St. Vincent-St. Mary HS",
    country: "USA",
    draft_year: 2003,
    draft_round: 1,
    draft_number: 1,
    team: {
      full_name: "Los Angeles Lakers",
      abbreviation: "LAL",
      city: "Los Angeles",
      conference: "West",
      division: "Pacific"
    },
    stats: {
      season: 2024,
      games_played: 70,
      min: "34:55",
      pts: 24.4,
      reb: 7.8,
      ast: 8.2,
      stl: 1.0,
      blk: 0.6,
      fg_pct: 0.513,
      fg3_pct: 0.376,
      ft_pct: 0.782,
      turnover: 3.7
    }
  },
  {
    id: 246,
    first_name: "Nikola",
    last_name: "Jokic",
    position: "C",
    height: "6-11",
    weight: "284",
    jersey_number: "15",
    college: null,
    country: "Serbia",
    draft_year: 2014,
    draft_round: 2,
    draft_number: 41,
    team: {
      full_name: "Denver Nuggets",
      abbreviation: "DEN",
      city: "Denver",
      conference: "West",
      division: "Northwest"
    },
    stats: {
      season: 2024,
      games_played: 70,
      min: "36:42",
      pts: 29.6,
      reb: 12.7,
      ast: 10.2,
      stl: 1.8,
      blk: 0.6,
      fg_pct: 0.576,
      fg3_pct: 0.417,
      ft_pct: 0.800,
      turnover: 3.7
    }
  },
  {
    id: 140,
    first_name: "Kevin",
    last_name: "Durant",
    position: "F",
    height: "6-11",
    weight: "240",
    jersey_number: "35",
    college: "Texas",
    country: "USA",
    draft_year: 2007,
    draft_round: 1,
    draft_number: 2,
    team: {
      full_name: "Phoenix Suns",
      abbreviation: "PHX",
      city: "Phoenix",
      conference: "West",
      division: "Pacific"
    },
    stats: {
      season: 2024,
      games_played: 75,
      min: "36:31",
      pts: 26.6,
      reb: 6.0,
      ast: 4.2,
      stl: 0.8,
      blk: 1.2,
      fg_pct: 0.527,
      fg3_pct: 0.430,
      ft_pct: 0.839,
      turnover: 3.1
    }
  },
  {
    id: 434,
    first_name: "Jayson",
    last_name: "Tatum",
    position: "F",
    height: "6-8",
    weight: "210",
    jersey_number: "0",
    college: "Duke",
    country: "USA",
    draft_year: 2017,
    draft_round: 1,
    draft_number: 3,
    team: {
      full_name: "Boston Celtics",
      abbreviation: "BOS",
      city: "Boston",
      conference: "East",
      division: "Atlantic"
    },
    stats: {
      season: 2024,
      games_played: 72,
      min: "36:23",
      pts: 26.8,
      reb: 8.7,
      ast: 6.0,
      stl: 1.1,
      blk: 0.5,
      fg_pct: 0.452,
      fg3_pct: 0.343,
      ft_pct: 0.814,
      turnover: 3.0
    }
  }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim() ?? "";
  const season = Number(searchParams.get("season") ?? "2025");

  if (!query) {
    return NextResponse.json({ error: "Missing query parameter." }, { status: 400 });
  }

  const apiKey = process.env.BALLDONTLIE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      players: searchSamplePlayers(query, season),
      source: "sample",
      message:
        "未設定 BALLDONTLIE_API_KEY，因此目前使用內建範例資料。部署到 Vercel 後可新增環境變數啟用即時資料。"
    });
  }

  try {
    const playerResponse = await fetch(
      `https://api.balldontlie.io/v1/players?search=${encodeURIComponent(query)}&per_page=8`,
      {
        headers: {
          Authorization: apiKey
        },
        next: { revalidate: 900 }
      }
    );

    if (!playerResponse.ok) {
      throw new Error("Player API request failed.");
    }

    const playerPayload = (await playerResponse.json()) as { data: RawPlayer[] };
    const players = playerPayload.data ?? [];
    const ids = players.map((player) => player.id);
    const statsByPlayerId = await getSeasonStats(ids, season, apiKey);

    return NextResponse.json({
      players: players.map((player) => normalizePlayer(player, statsByPlayerId.get(player.id))),
      source: "api"
    });
  } catch {
    return NextResponse.json({
      players: searchSamplePlayers(query, season),
      source: "sample",
      message:
        "即時資料暫時無法取得，已改用內建範例資料。請確認 API Key、額度或資料來源狀態。"
    });
  }
}

async function getSeasonStats(playerIds: number[], season: number, apiKey: string) {
  const statsByPlayerId = new Map<number, RawStats>();

  if (playerIds.length === 0) return statsByPlayerId;

  const params = new URLSearchParams({ season: String(season) });
  playerIds.forEach((id) => params.append("player_ids[]", String(id)));

  const response = await fetch(`https://api.balldontlie.io/v1/season_averages?${params}`, {
    headers: {
      Authorization: apiKey
    },
    next: { revalidate: 900 }
  });

  if (!response.ok) return statsByPlayerId;

  const payload = (await response.json()) as { data: RawStats[] };
  for (const stat of payload.data ?? []) {
    if (typeof stat.player_id === "number") {
      statsByPlayerId.set(stat.player_id, stat);
    }
  }

  return statsByPlayerId;
}

function searchSamplePlayers(query: string, season: number) {
  const normalizedQuery = query.toLowerCase();
  return samplePlayers
    .filter((player) => `${player.first_name} ${player.last_name}`.toLowerCase().includes(normalizedQuery))
    .map((player) =>
      normalizePlayer(
        player,
        player.stats
          ? {
              ...player.stats,
              season
            }
          : undefined
      )
    );
}

function normalizePlayer(player: RawPlayer, stats?: RawStats) {
  return {
    id: player.id,
    firstName: player.first_name,
    lastName: player.last_name,
    fullName: `${player.first_name} ${player.last_name}`,
    position: player.position ?? "",
    height: player.height ?? "",
    weight: player.weight ?? "",
    jerseyNumber: player.jersey_number ?? "",
    college: player.college ?? "",
    country: player.country ?? "",
    draftYear: player.draft_year ?? null,
    draftRound: player.draft_round ?? null,
    draftNumber: player.draft_number ?? null,
    team: {
      fullName: player.team?.full_name ?? "Unknown Team",
      abbreviation: player.team?.abbreviation ?? "NBA",
      city: player.team?.city ?? "",
      conference: player.team?.conference ?? "",
      division: player.team?.division ?? ""
    },
    stats: stats
      ? {
          season: stats.season,
          gamesPlayed: stats.games_played ?? 0,
          minutes: stats.min ?? "",
          points: stats.pts ?? 0,
          rebounds: stats.reb ?? 0,
          assists: stats.ast ?? 0,
          steals: stats.stl ?? 0,
          blocks: stats.blk ?? 0,
          fieldGoalPct: stats.fg_pct ?? 0,
          threePointPct: stats.fg3_pct ?? 0,
          freeThrowPct: stats.ft_pct ?? 0,
          turnovers: stats.turnover ?? 0
        }
      : undefined
  };
}
