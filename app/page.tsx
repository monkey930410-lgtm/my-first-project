"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity,
  Calendar,
  Gauge,
  Loader2,
  Search,
  Shield,
  Trophy,
  UserRound
} from "lucide-react";

type PlayerResult = {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  position: string;
  height: string;
  weight: string;
  jerseyNumber?: string;
  college?: string;
  country?: string;
  draftYear?: number | null;
  draftRound?: number | null;
  draftNumber?: number | null;
  team: {
    fullName: string;
    abbreviation: string;
    city: string;
    conference: string;
    division: string;
  };
  stats?: {
    season: number;
    gamesPlayed: number;
    minutes: string;
    points: number;
    rebounds: number;
    assists: number;
    steals: number;
    blocks: number;
    fieldGoalPct: number;
    threePointPct: number;
    freeThrowPct: number;
    turnovers: number;
  };
};

type ApiResponse = {
  players: PlayerResult[];
  source: "api" | "sample";
  message?: string;
};

const seasons = [2025, 2024, 2023, 2022, 2021, 2020];

const statLabels = [
  ["PTS", "points"],
  ["REB", "rebounds"],
  ["AST", "assists"],
  ["STL", "steals"],
  ["BLK", "blocks"],
  ["FG%", "fieldGoalPct"]
] as const;

export default function Home() {
  const [query, setQuery] = useState("Stephen Curry");
  const [season, setSeason] = useState(2025);
  const [players, setPlayers] = useState<PlayerResult[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [source, setSource] = useState<ApiResponse["source"] | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedPlayer = useMemo(
    () => players.find((player) => player.id === selectedId) ?? players[0],
    [players, selectedId]
  );

  async function searchPlayers(event?: FormEvent) {
    event?.preventDefault();
    if (!query.trim()) {
      setError("請先輸入球員姓名。");
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/player?query=${encodeURIComponent(query.trim())}&season=${season}`
      );
      const data = (await response.json()) as ApiResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "搜尋失敗，請稍後再試。");
      }

      setPlayers(data.players);
      setSelectedId(data.players[0]?.id ?? null);
      setSource(data.source);
      setMessage(data.message ?? "");

      if (data.players.length === 0) {
        setError("找不到符合的球員，請試試英文全名或姓氏。");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生未知錯誤。");
      setPlayers([]);
      setSource(null);
    } finally {
      setIsLoading(false);
    }
  }

  const stats = selectedPlayer?.stats;

  return (
    <main className="site-shell">
      <section className="search-band">
        <div className="brand-mark">
          <Trophy size={22} aria-hidden="true" />
          <span>NBA Player Finder</span>
        </div>

        <div className="search-copy">
          <h1>搜尋 NBA 球員資料與賽季平均數據</h1>
          <p>
            輸入英文姓名，快速查看球隊、位置、身高體重、選秀資訊與每場平均表現。
          </p>
        </div>

        <form className="search-panel" onSubmit={searchPlayers}>
          <label className="field">
            <span>球員名稱</span>
            <div className="input-wrap">
              <Search size={18} aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="例如 LeBron James"
              />
            </div>
          </label>

          <label className="field season-field">
            <span>賽季</span>
            <select
              value={season}
              onChange={(event) => setSeason(Number(event.target.value))}
            >
              {seasons.map((year) => (
                <option key={year} value={year}>
                  {year}-{String(year + 1).slice(2)}
                </option>
              ))}
            </select>
          </label>

          <button className="primary-button" type="submit" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="spin" size={18} aria-hidden="true" />
            ) : (
              <Search size={18} aria-hidden="true" />
            )}
            搜尋
          </button>
        </form>

        {error ? <p className="notice error">{error}</p> : null}
        {source === "sample" && !error ? (
          <p className="notice">
            {message || "目前顯示內建範例資料。部署後可加入 BALLDONTLIE_API_KEY 取得即時資料。"}
          </p>
        ) : null}
      </section>

      <section className="results-layout">
        <aside className="player-list" aria-label="搜尋結果">
          <div className="section-heading">
            <UserRound size={19} aria-hidden="true" />
            <h2>搜尋結果</h2>
          </div>
          {players.length === 0 ? (
            <div className="empty-state">
              <Activity size={28} aria-hidden="true" />
              <p>搜尋後會在這裡顯示球員清單。</p>
            </div>
          ) : (
            players.map((player) => (
              <button
                className={`player-row ${player.id === selectedPlayer?.id ? "active" : ""}`}
                key={player.id}
                onClick={() => setSelectedId(player.id)}
              >
                <span>
                  <strong>{player.fullName}</strong>
                  <small>{player.team.fullName}</small>
                </span>
                <b>{player.position || "NBA"}</b>
              </button>
            ))
          )}
        </aside>

        <section className="detail-zone">
          {selectedPlayer ? (
            <>
              <div className="player-hero">
                <div>
                  <span className="eyebrow">
                    {selectedPlayer.team.abbreviation} · {selectedPlayer.position || "Player"}
                  </span>
                  <h2>{selectedPlayer.fullName}</h2>
                  <p>
                    {selectedPlayer.team.city} {selectedPlayer.team.fullName.replace(selectedPlayer.team.city, "").trim()}
                  </p>
                </div>
                <div className="team-badge">{selectedPlayer.team.abbreviation}</div>
              </div>

              <div className="info-grid">
                <InfoTile icon={<Gauge size={18} />} label="身高" value={selectedPlayer.height || "N/A"} />
                <InfoTile icon={<Shield size={18} />} label="體重" value={selectedPlayer.weight || "N/A"} />
                <InfoTile icon={<UserRound size={18} />} label="背號" value={selectedPlayer.jerseyNumber || "N/A"} />
                <InfoTile icon={<Calendar size={18} />} label="選秀" value={formatDraft(selectedPlayer)} />
              </div>

              <div className="content-split">
                <div className="stats-panel">
                  <div className="section-heading">
                    <Activity size={19} aria-hidden="true" />
                    <h2>賽季平均</h2>
                  </div>
                  {stats ? (
                    <>
                      <div className="main-stat">
                        <span>場均得分</span>
                        <strong>{stats.points.toFixed(1)}</strong>
                        <small>
                          {stats.season}-{String(stats.season + 1).slice(2)} · {stats.gamesPlayed} 場
                        </small>
                      </div>
                      <div className="stat-grid">
                        {statLabels.map(([label, key]) => (
                          <div className="stat-cell" key={key}>
                            <span>{label}</span>
                            <strong>
                              {key.includes("Pct")
                                ? `${(Number(stats[key]) * 100).toFixed(1)}%`
                                : Number(stats[key]).toFixed(1)}
                            </strong>
                          </div>
                        ))}
                        <div className="stat-cell">
                          <span>MIN</span>
                          <strong>{stats.minutes || "N/A"}</strong>
                        </div>
                        <div className="stat-cell">
                          <span>TOV</span>
                          <strong>{stats.turnovers.toFixed(1)}</strong>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="panel-copy">這個賽季暫時沒有平均數據。</p>
                  )}
                </div>

                <div className="bio-panel">
                  <div className="section-heading">
                    <Shield size={19} aria-hidden="true" />
                    <h2>基本資料</h2>
                  </div>
                  <dl>
                    <div>
                      <dt>球隊</dt>
                      <dd>{selectedPlayer.team.fullName}</dd>
                    </div>
                    <div>
                      <dt>聯盟區域</dt>
                      <dd>
                        {selectedPlayer.team.conference || "N/A"} · {selectedPlayer.team.division || "N/A"}
                      </dd>
                    </div>
                    <div>
                      <dt>大學</dt>
                      <dd>{selectedPlayer.college || "N/A"}</dd>
                    </div>
                    <div>
                      <dt>國家</dt>
                      <dd>{selectedPlayer.country || "N/A"}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </>
          ) : (
            <div className="detail-placeholder">
              <Search size={42} aria-hidden="true" />
              <h2>開始搜尋球員</h2>
              <p>建議輸入英文姓名，例如 Kevin Durant、Nikola Jokic 或 Jayson Tatum。</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function InfoTile({
  icon,
  label,
  value
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="info-tile">
      <span aria-hidden="true">{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function formatDraft(player: PlayerResult) {
  if (!player.draftYear) return "N/A";
  if (!player.draftRound || !player.draftNumber) return String(player.draftYear);
  return `${player.draftYear} R${player.draftRound} #${player.draftNumber}`;
}
