"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Timeframe = "5m" | "1h" | "6h" | "24h";
type ViewMode = "flow" | "volume" | "gainers" | "liquidity";

type SwapStats = {
  priceChange?: number;
  holderChange?: number;
  liquidityChange?: number;
  volumeChange?: number;
  buyVolume?: number;
  sellVolume?: number;
  buyOrganicVolume?: number;
  sellOrganicVolume?: number;
  numBuys?: number;
  numSells?: number;
  numTraders?: number;
  numOrganicBuyers?: number;
  numNetBuyers?: number;
};

type Token = {
  id: string;
  name: string;
  symbol: string;
  icon?: string | null;
  usdPrice?: number | null;
  liquidity?: number | null;
  mcap?: number | null;
  holderCount?: number | null;
  organicScore?: number;
  organicScoreLabel?: "high" | "medium" | "low";
  isVerified?: boolean | null;
  stats5m?: SwapStats | null;
  stats1h?: SwapStats | null;
  stats6h?: SwapStats | null;
  stats24h?: SwapStats | null;
  audit?: {
    isSus?: boolean;
    mintAuthorityDisabled?: boolean;
    freezeAuthorityDisabled?: boolean;
    topHoldersPercentage?: number;
    devBalancePercentage?: number;
  } | null;
};

type ApiPayload = {
  tokens: Token[];
  fetchedAt: string;
  stale?: boolean;
};

const REFRESH_MS = 60_000;

const sampleTokens: Token[] = [
  {
    id: "So11111111111111111111111111111111111111112",
    name: "Solana",
    symbol: "SOL",
    usdPrice: 76.74,
    liquidity: 710_000_000,
    mcap: 44_700_000_000,
    organicScore: 98.9,
    isVerified: true,
    stats5m: { priceChange: 0.42, volumeChange: 18.6, buyVolume: 2_860_000, sellVolume: 2_120_000, buyOrganicVolume: 2_520_000, sellOrganicVolume: 1_880_000, liquidityChange: 0.08, numTraders: 8390, numNetBuyers: 1220 },
    stats1h: { priceChange: 1.18, volumeChange: 12.4, buyVolume: 34_800_000, sellVolume: 29_100_000, liquidityChange: 0.32, numTraders: 48200, numNetBuyers: 3840 },
    stats6h: { priceChange: 2.8, volumeChange: 24.1, buyVolume: 201_000_000, sellVolume: 181_000_000, liquidityChange: 1.1, numTraders: 188000, numNetBuyers: 11900 },
    stats24h: { priceChange: 4.7, volumeChange: 31.4, buyVolume: 2_520_000_000, sellVolume: 2_350_000_000, liquidityChange: 2.2, numTraders: 612000, numNetBuyers: 23800 },
  },
  {
    id: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    name: "Jupiter",
    symbol: "JUP",
    usdPrice: 0.214,
    liquidity: 3_820_000,
    mcap: 663_900_000,
    organicScore: 93.6,
    isVerified: true,
    stats5m: { priceChange: 1.84, volumeChange: 64.2, buyVolume: 264_000, sellVolume: 116_000, buyOrganicVolume: 188_000, sellOrganicVolume: 82_000, liquidityChange: 1.26, numTraders: 1220, numNetBuyers: 420 },
    stats1h: { priceChange: 3.42, volumeChange: 41.8, buyVolume: 1_860_000, sellVolume: 1_110_000, liquidityChange: 2.9, numTraders: 6840, numNetBuyers: 1310 },
    stats6h: { priceChange: 5.1, volumeChange: 37.2, buyVolume: 5_180_000, sellVolume: 3_920_000, liquidityChange: 4.1, numTraders: 18600, numNetBuyers: 2800 },
    stats24h: { priceChange: 7.8, volumeChange: 29.1, buyVolume: 12_400_000, sellVolume: 10_100_000, liquidityChange: 6.2, numTraders: 52100, numNetBuyers: 4100 },
  },
  {
    id: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6o1pPB263hfuTa8j",
    name: "Bonk",
    symbol: "BONK",
    usdPrice: 0.0000128,
    liquidity: 8_640_000,
    mcap: 1_010_000_000,
    organicScore: 91.4,
    isVerified: true,
    stats5m: { priceChange: 3.12, volumeChange: 88.4, buyVolume: 412_000, sellVolume: 166_000, buyOrganicVolume: 310_000, sellOrganicVolume: 121_000, liquidityChange: 2.82, numTraders: 2810, numNetBuyers: 1040 },
    stats1h: { priceChange: 6.4, volumeChange: 72.1, buyVolume: 2_780_000, sellVolume: 1_460_000, liquidityChange: 5.8, numTraders: 12700, numNetBuyers: 3900 },
    stats6h: { priceChange: 8.1, volumeChange: 51.2, buyVolume: 7_400_000, sellVolume: 5_300_000, liquidityChange: 7.2, numTraders: 34800, numNetBuyers: 7200 },
    stats24h: { priceChange: 11.8, volumeChange: 44.2, buyVolume: 31_800_000, sellVolume: 25_100_000, liquidityChange: 9.1, numTraders: 114000, numNetBuyers: 14200 },
  },
  {
    id: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzL4VT9BzDpump",
    name: "dogwifhat",
    symbol: "WIF",
    usdPrice: 0.482,
    liquidity: 12_200_000,
    mcap: 481_000_000,
    organicScore: 89.8,
    isVerified: true,
    stats5m: { priceChange: 2.31, volumeChange: 56.9, buyVolume: 368_000, sellVolume: 224_000, buyOrganicVolume: 282_000, sellOrganicVolume: 176_000, liquidityChange: 1.72, numTraders: 2450, numNetBuyers: 710 },
    stats1h: { priceChange: 4.1, volumeChange: 38.7, buyVolume: 2_130_000, sellVolume: 1_620_000, liquidityChange: 3.2, numTraders: 9800, numNetBuyers: 1900 },
    stats6h: { priceChange: 7.2, volumeChange: 43.1, buyVolume: 8_200_000, sellVolume: 6_800_000, liquidityChange: 4.8, numTraders: 29200, numNetBuyers: 3400 },
    stats24h: { priceChange: 9.6, volumeChange: 36.5, buyVolume: 28_300_000, sellVolume: 24_500_000, liquidityChange: 6.4, numTraders: 97000, numNetBuyers: 6800 },
  },
  {
    id: "KMNo3nJsBXSwLTSQm5KpQvN9wKZ7ryM7J6pVjDpJpump",
    name: "Kamino",
    symbol: "KMNO",
    usdPrice: 0.0412,
    liquidity: 2_480_000,
    mcap: 214_000_000,
    organicScore: 86.2,
    isVerified: true,
    stats5m: { priceChange: 0.92, volumeChange: 31.4, buyVolume: 184_000, sellVolume: 121_000, buyOrganicVolume: 142_000, sellOrganicVolume: 92_000, liquidityChange: 3.12, numTraders: 720, numNetBuyers: 188 },
    stats1h: { priceChange: 2.2, volumeChange: 29.6, buyVolume: 870_000, sellVolume: 620_000, liquidityChange: 5.1, numTraders: 3300, numNetBuyers: 640 },
    stats6h: { priceChange: 3.8, volumeChange: 33.8, buyVolume: 2_420_000, sellVolume: 1_980_000, liquidityChange: 8.6, numTraders: 8700, numNetBuyers: 1210 },
    stats24h: { priceChange: 5.4, volumeChange: 21.9, buyVolume: 8_100_000, sellVolume: 7_500_000, liquidityChange: 12.4, numTraders: 24100, numNetBuyers: 1800 },
  },
  {
    id: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL",
    name: "Jito",
    symbol: "JTO",
    usdPrice: 0.634,
    liquidity: 5_920_000,
    mcap: 247_000_000,
    organicScore: 92.1,
    isVerified: true,
    stats5m: { priceChange: -0.18, volumeChange: 14.2, buyVolume: 142_000, sellVolume: 166_000, buyOrganicVolume: 112_000, sellOrganicVolume: 128_000, liquidityChange: 0.44, numTraders: 610, numNetBuyers: -72 },
    stats1h: { priceChange: 1.1, volumeChange: 18.1, buyVolume: 760_000, sellVolume: 680_000, liquidityChange: 1.2, numTraders: 2900, numNetBuyers: 310 },
    stats6h: { priceChange: 2.8, volumeChange: 22.8, buyVolume: 2_610_000, sellVolume: 2_240_000, liquidityChange: 2.7, numTraders: 8900, numNetBuyers: 820 },
    stats24h: { priceChange: 4.2, volumeChange: 19.6, buyVolume: 9_800_000, sellVolume: 8_900_000, liquidityChange: 4.1, numTraders: 26200, numNetBuyers: 1400 },
  },
];

const timeframeLabels: Record<Timeframe, string> = {
  "5m": "5 DK",
  "1h": "1 SA",
  "6h": "6 SA",
  "24h": "24 SA",
};

const viewLabels: Array<{ id: ViewMode; label: string; short: string }> = [
  { id: "flow", label: "Para Girişi", short: "Net akış" },
  { id: "volume", label: "Hacim Patlaması", short: "Hacim" },
  { id: "gainers", label: "En Çok Yükselenler", short: "Yükselen" },
  { id: "liquidity", label: "Likidite Artışı", short: "Likidite" },
];

function statsFor(token: Token, timeframe: Timeframe): SwapStats | null {
  return token[`stats${timeframe}` as keyof Token] as SwapStats | null;
}

function netFlow(stats?: SwapStats | null) {
  return (stats?.buyVolume ?? 0) - (stats?.sellVolume ?? 0);
}

function organicFlow(stats?: SwapStats | null) {
  return (stats?.buyOrganicVolume ?? 0) - (stats?.sellOrganicVolume ?? 0);
}

function totalVolume(stats?: SwapStats | null) {
  return (stats?.buyVolume ?? 0) + (stats?.sellVolume ?? 0);
}

function organicRatio(stats?: SwapStats | null) {
  const total = totalVolume(stats);
  if (!total) return 0;
  return (((stats?.buyOrganicVolume ?? 0) + (stats?.sellOrganicVolume ?? 0)) / total) * 100;
}

function formatMoney(value: number, compact = true) {
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) < 1_000 ? 0 : 2,
  }).format(value);
}

function formatPrice(value?: number | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  if (value < 0.0001) return `$${value.toPrecision(3)}`;
  if (value < 1) return `$${value.toLocaleString("en-US", { maximumSignificantDigits: 4 })}`;
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function formatPercent(value?: number) {
  const number = value ?? 0;
  return `${number > 0 ? "+" : ""}${number.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}%`;
}

function metricValue(token: Token, timeframe: Timeframe, mode: ViewMode) {
  const stats = statsFor(token, timeframe);
  if (mode === "flow") return netFlow(stats);
  if (mode === "volume") return stats?.volumeChange ?? 0;
  if (mode === "gainers") return stats?.priceChange ?? 0;
  return stats?.liquidityChange ?? 0;
}

function initials(token: Token) {
  return (token.symbol || token.name).slice(0, 2).toUpperCase();
}

function TokenMark({ token }: { token: Token }) {
  const [broken, setBroken] = useState(false);
  if (!token.icon || broken) return <span className="token-fallback">{initials(token)}</span>;
  return (
    <img
      className="token-icon"
      src={token.icon}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
}

function FlowBars({ positive = true }: { positive?: boolean }) {
  const heights = positive ? [28, 45, 37, 64, 52, 78, 92] : [72, 61, 56, 48, 42, 34, 27];
  return (
    <div className={`flow-bars ${positive ? "up" : "down"}`} aria-hidden="true">
      {heights.map((height, index) => (
        <span key={index} style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

export default function Home() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [timeframe, setTimeframe] = useState<Timeframe>("5m");
  const [view, setView] = useState<ViewMode>("flow");
  const [query, setQuery] = useState("");
  const [minLiquidity, setMinLiquidity] = useState(250_000);
  const [minOrganic, setMinOrganic] = useState(50);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mode, setMode] = useState<"live" | "demo">("live");
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const hasLiveData = useRef(false);

  const loadMarket = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const response = await fetch("/api/market", { cache: "no-store" });
      if (!response.ok) throw new Error("Jupiter verisi alınamadı");
      const payload = (await response.json()) as ApiPayload;
      if (!Array.isArray(payload.tokens) || payload.tokens.length === 0) throw new Error("Boş veri döndü");
      setTokens(payload.tokens);
      hasLiveData.current = true;
      setFetchedAt(payload.fetchedAt);
      setMode("live");
      setError(payload.stale ? "Son başarılı veri gösteriliyor." : null);
    } catch {
      setTokens((current) => (current.length ? current : sampleTokens));
      setFetchedAt((current) => current ?? new Date().toISOString());
      if (!hasLiveData.current) setMode("demo");
      setError("Canlı bağlantı kurulamadı; son mevcut veri gösteriliyor.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      setSecondsLeft(60);
    }
  }, []);

  useEffect(() => {
    void loadMarket();
    const refreshTimer = window.setInterval(() => void loadMarket(), REFRESH_MS);
    const countdownTimer = window.setInterval(() => setSecondsLeft((value) => (value <= 1 ? 60 : value - 1)), 1_000);
    const refreshOnFocus = () => {
      if (document.visibilityState === "visible") void loadMarket();
    };
    document.addEventListener("visibilitychange", refreshOnFocus);
    return () => {
      window.clearInterval(refreshTimer);
      window.clearInterval(countdownTimer);
      document.removeEventListener("visibilitychange", refreshOnFocus);
    };
  }, [loadMarket]);

  const filteredTokens = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tokens.filter((token) => {
      const stats = statsFor(token, timeframe);
      const audit = token.audit;
      const matchesQuery = !normalizedQuery || token.symbol.toLowerCase().includes(normalizedQuery) || token.name.toLowerCase().includes(normalizedQuery) || token.id.toLowerCase().includes(normalizedQuery);
      const liquidityOkay = (token.liquidity ?? 0) >= minLiquidity;
      const organicOkay = (token.organicScore ?? 0) >= minOrganic;
      const activityOkay = totalVolume(stats) > 0;
      const authoritiesOkay = audit?.mintAuthorityDisabled !== false && audit?.freezeAuthorityDisabled !== false;
      const concentrationOkay = (audit?.topHoldersPercentage ?? 0) <= 45 && (audit?.devBalancePercentage ?? 0) <= 20;
      const safe = !audit?.isSus && authoritiesOkay && concentrationOkay;
      return matchesQuery && liquidityOkay && organicOkay && activityOkay && safe && (!verifiedOnly || token.isVerified === true);
    });
  }, [tokens, timeframe, query, minLiquidity, minOrganic, verifiedOnly]);

  const rankedTokens = useMemo(
    () => [...filteredTokens].sort((a, b) => metricValue(b, timeframe, view) - metricValue(a, timeframe, view)).slice(0, 30),
    [filteredTokens, timeframe, view],
  );

  const gainers = useMemo(
    () => [...filteredTokens].sort((a, b) => (statsFor(b, timeframe)?.priceChange ?? 0) - (statsFor(a, timeframe)?.priceChange ?? 0)).slice(0, 3),
    [filteredTokens, timeframe],
  );

  const leaders = useMemo(() => {
    const flow = [...filteredTokens].sort((a, b) => netFlow(statsFor(b, timeframe)) - netFlow(statsFor(a, timeframe)))[0];
    const volume = [...filteredTokens].sort((a, b) => (statsFor(b, timeframe)?.volumeChange ?? 0) - (statsFor(a, timeframe)?.volumeChange ?? 0))[0];
    const liquidity = [...filteredTokens].sort((a, b) => (statsFor(b, timeframe)?.liquidityChange ?? 0) - (statsFor(a, timeframe)?.liquidityChange ?? 0))[0];
    return { flow, volume, liquidity };
  }, [filteredTokens, timeframe]);

  const totals = useMemo(() => {
    const totalLiquidity = filteredTokens.reduce((sum, token) => sum + (token.liquidity ?? 0), 0);
    const totalNetFlow = filteredTokens.reduce((sum, token) => sum + netFlow(statsFor(token, timeframe)), 0);
    const totalVolumeValue = filteredTokens.reduce((sum, token) => sum + totalVolume(statsFor(token, timeframe)), 0);
    return { totalLiquidity, totalNetFlow, totalVolumeValue };
  }, [filteredTokens, timeframe]);

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="SolFlow ana sayfa">
          <span className="brand-mark"><i /><i /><i /></span>
          <span>SOL<span>FLOW</span></span>
        </a>
        <nav className="top-nav" aria-label="Ana navigasyon">
          <a className="active" href="#radar">Radar</a>
          <a href="#gainers">Yükselenler</a>
          <a href="#filters">Filtreler</a>
        </nav>
        <div className="live-state">
          <span className={`live-dot ${mode === "demo" ? "demo" : ""}`} />
          <span>{mode === "live" ? "CANLI" : "DEMO"}</span>
          <small>{timeframeLabels[timeframe]}</small>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> SOLANA PİYASA RADARI</div>
          <h1>Para nereye<br /><em>akıyor?</em></h1>
          <p>Hacim, net alış baskısı ve likidite artışını tek ekranda yakala. Düşük likiditeli ve şüpheli tokenler otomatik olarak dışarıda kalır.</p>
          <div className="hero-actions">
            <a className="primary-action" href="#radar">Canlı radarı aç <span>↘</span></a>
            <div className="refresh-copy">
              <strong>{secondsLeft} sn</strong>
              <span>sonra otomatik yenileme</span>
            </div>
          </div>
        </div>

        <div className="signal-board" aria-label="Canlı piyasa özeti">
          <div className="board-head">
            <span>MARKET PULSE</span>
            <span className="board-status"><i /> LIVE FEED</span>
          </div>
          <div className="pulse-line">
            <div>
              <small>TOPLAM NET AKIŞ</small>
              <strong className={totals.totalNetFlow >= 0 ? "positive" : "negative"}>{formatMoney(totals.totalNetFlow)}</strong>
              <span>{timeframeLabels[timeframe]} güvenli token havuzu</span>
            </div>
            <FlowBars positive={totals.totalNetFlow >= 0} />
          </div>
          <div className="board-grid">
            <div><small>TARANAN</small><strong>{loading ? "—" : filteredTokens.length}</strong><span>güvenli token</span></div>
            <div><small>HACİM</small><strong>{formatMoney(totals.totalVolumeValue)}</strong><span>{timeframeLabels[timeframe]}</span></div>
            <div><small>LİKİDİTE</small><strong>{formatMoney(totals.totalLiquidity)}</strong><span>toplam görünür</span></div>
          </div>
          <div className="ticker-line">
            {[leaders.flow, leaders.volume, leaders.liquidity].filter(Boolean).map((token, index) => (
              <span key={`${token!.id}-${index}`}><b>{token!.symbol}</b> {formatPercent(statsFor(token!, timeframe)?.priceChange)}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="leader-cards" aria-label="Piyasa liderleri">
        <article className="leader-card accent-green">
          <div className="card-index">01</div><span className="card-kicker">EN GÜÇLÜ AKIŞ</span>
          <h2>{leaders.flow?.symbol ?? "—"}</h2>
          <strong>{formatMoney(leaders.flow ? netFlow(statsFor(leaders.flow, timeframe)) : 0)}</strong>
          <p>Net alış hacmi</p>
        </article>
        <article className="leader-card accent-purple">
          <div className="card-index">02</div><span className="card-kicker">HACİM İVMESİ</span>
          <h2>{leaders.volume?.symbol ?? "—"}</h2>
          <strong>{formatPercent(leaders.volume ? statsFor(leaders.volume, timeframe)?.volumeChange : 0)}</strong>
          <p>Önceki periyoda göre</p>
        </article>
        <article className="leader-card accent-blue">
          <div className="card-index">03</div><span className="card-kicker">LİKİDİTE GİRİŞİ</span>
          <h2>{leaders.liquidity?.symbol ?? "—"}</h2>
          <strong>{formatPercent(leaders.liquidity ? statsFor(leaders.liquidity, timeframe)?.liquidityChange : 0)}</strong>
          <p>Likidite büyümesi</p>
        </article>
      </section>

      <section className="gainers-section" id="gainers">
        <div className="section-heading">
          <div><span className="section-number">02</span><h2>En çok yükselenler</h2></div>
          <p>Yalnızca güvenlik ve likidite eşiğini geçen tokenler.</p>
        </div>
        <div className="gainer-grid">
          {gainers.map((token, index) => {
            const stats = statsFor(token, timeframe);
            return (
              <a className="gainer-card" key={token.id} href={`https://jup.ag/tokens/${token.id}`} target="_blank" rel="noreferrer">
                <span className="gainer-rank">0{index + 1}</span>
                <div className="gainer-token"><TokenMark token={token} /><div><strong>{token.symbol}</strong><span>{token.name}</span></div></div>
                <div className="gainer-change"><strong>{formatPercent(stats?.priceChange)}</strong><span>{formatPrice(token.usdPrice)}</span></div>
                <div className="gainer-meter"><i style={{ width: `${Math.min(100, Math.max(12, (stats?.priceChange ?? 0) * 7))}%` }} /></div>
                <div className="gainer-meta"><span>Hacim {formatMoney(totalVolume(stats))}</span><span>Likidite {formatMoney(token.liquidity ?? 0)}</span></div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="radar-section" id="radar">
        <div className="section-heading radar-heading">
          <div><span className="section-number">03</span><h2>Canlı akış radarı</h2></div>
          <div className="updated-at">
            <span className="live-dot" />
            {fetchedAt ? `${new Date(fetchedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} güncellendi` : "Veri yükleniyor"}
          </div>
        </div>

        <div className="control-panel" id="filters">
          <label className="search-box">
            <span>⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Token, sembol veya kontrat ara" aria-label="Token ara" />
            <kbd>⌘ K</kbd>
          </label>
          <div className="timeframe-control" aria-label="Zaman aralığı">
            {(Object.keys(timeframeLabels) as Timeframe[]).map((item) => (
              <button key={item} className={timeframe === item ? "active" : ""} onClick={() => setTimeframe(item)} aria-pressed={timeframe === item}>{timeframeLabels[item]}</button>
            ))}
          </div>
          <button className="refresh-button" onClick={() => void loadMarket(true)} disabled={refreshing} aria-label="Veriyi şimdi yenile">
            <span className={refreshing ? "spinning" : ""}>↻</span> {refreshing ? "Yenileniyor" : "Yenile"}
          </button>
        </div>

        <div className="filter-row">
          <div className="safe-filter-copy"><span className="shield">✓</span><div><strong>Akıllı güvenlik filtresi aktif</strong><p>Şüpheli, açık mint/freeze yetkili ve yoğun dev sahiplikli tokenler gizleniyor.</p></div></div>
          <label>Min. likidite
            <select value={minLiquidity} onChange={(event) => setMinLiquidity(Number(event.target.value))}>
              <option value={50_000}>$50K</option><option value={100_000}>$100K</option><option value={250_000}>$250K</option><option value={1_000_000}>$1M</option>
            </select>
          </label>
          <label>Organik skor
            <select value={minOrganic} onChange={(event) => setMinOrganic(Number(event.target.value))}>
              <option value={20}>20+</option><option value={35}>35+</option><option value={50}>50+</option><option value={70}>70+</option>
            </select>
          </label>
          <label className="check-filter"><input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} /><span /> Sadece doğrulanmış</label>
        </div>

        <div className="view-tabs" role="tablist" aria-label="Radar sıralaması">
          {viewLabels.map((item) => (
            <button key={item.id} role="tab" aria-selected={view === item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}>
              <span>{item.label}</span><small>{item.short}</small>
            </button>
          ))}
        </div>

        {error && <div className="notice"><span>!</span>{error}{mode === "demo" && " Vercel'de JUPITER_API_KEY ekleyerek canlı moda geçebilirsin."}</div>}

        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Token</th><th>Fiyat</th><th>Değişim</th><th>Net akış</th><th>Hacim</th><th>Likidite</th><th>Organik</th><th>Trader</th><th /></tr></thead>
            <tbody>
              {loading && tokens.length === 0 ? Array.from({ length: 6 }).map((_, index) => (
                <tr className="skeleton-row" key={index}><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td><i /></td><td /></tr>
              )) : rankedTokens.map((token, index) => {
                const stats = statsFor(token, timeframe);
                const flow = netFlow(stats);
                const priceChange = stats?.priceChange ?? 0;
                const ratio = organicRatio(stats);
                return (
                  <tr key={token.id}>
                    <td className="rank-cell">{String(index + 1).padStart(2, "0")}</td>
                    <td><div className="token-cell"><TokenMark token={token} /><div><strong>{token.symbol}{token.isVerified && <span className="verified" title="Doğrulanmış">✓</span>}</strong><span>{token.name}</span></div></div></td>
                    <td><strong className="price-cell">{formatPrice(token.usdPrice)}</strong><span className="mcap-label">MC {formatMoney(token.mcap ?? 0)}</span></td>
                    <td><span className={`change-pill ${priceChange >= 0 ? "positive" : "negative"}`}>{priceChange >= 0 ? "↗" : "↘"} {formatPercent(priceChange)}</span></td>
                    <td><strong className={flow >= 0 ? "positive" : "negative"}>{flow >= 0 ? "+" : ""}{formatMoney(flow)}</strong><span className="submetric">Org. {formatMoney(organicFlow(stats))}</span></td>
                    <td><strong>{formatMoney(totalVolume(stats))}</strong><span className={`submetric ${(stats?.volumeChange ?? 0) >= 0 ? "positive" : "negative"}`}>{formatPercent(stats?.volumeChange)}</span></td>
                    <td><strong>{formatMoney(token.liquidity ?? 0)}</strong><span className={`submetric ${(stats?.liquidityChange ?? 0) >= 0 ? "positive" : "negative"}`}>{formatPercent(stats?.liquidityChange)}</span></td>
                    <td><div className="score-cell"><strong>{Math.round(token.organicScore ?? 0)}</strong><div><i style={{ width: `${Math.min(100, token.organicScore ?? 0)}%` }} /></div><span>{Math.round(ratio)}% org.</span></div></td>
                    <td><strong>{(stats?.numTraders ?? 0).toLocaleString("tr-TR")}</strong><span className="submetric">Net {(stats?.numNetBuyers ?? 0).toLocaleString("tr-TR")}</span></td>
                    <td><a className="row-link" href={`https://jup.ag/tokens/${token.id}`} target="_blank" rel="noreferrer" aria-label={`${token.symbol} Jupiter sayfasını aç`}>↗</a></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && rankedTokens.length === 0 && <div className="empty-state"><strong>Bu filtrelerle token bulunamadı.</strong><span>Likidite veya organik skor eşiğini düşürmeyi dene.</span></div>}
        </div>
        <div className="table-foot"><span>{rankedTokens.length} / {filteredTokens.length} güvenli token gösteriliyor</span><span>Kaynak: Jupiter Tokens V2 · 60 sn otomatik yenileme</span></div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top"><span className="brand-mark"><i /><i /><i /></span><span>SOL<span>FLOW</span></span></a>
        <p>Akışı gör. Gürültüyü filtrele.</p>
        <span>Veriler piyasa sinyalidir, yatırım tavsiyesi değildir.</span>
      </footer>
    </main>
  );
}
