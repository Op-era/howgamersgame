import { notFound } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db/pg";
import { getSessionUser } from "@/lib/auth/session";
import { getActiveGameBySlug } from "@/lib/games/list";
import type { Game } from "@/types/game";
import PlayClient from "./PlayClient";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const r = await query("SELECT title, description FROM games WHERE slug = $1", [slug]);
    const data = r.rows[0] as { title: string; description: string | null } | undefined;
    if (!data) return {};
    return {
      title: `${data.title} — HowGamersGame`,
      description: data.description ?? undefined,
    };
  } catch {
    return {};
  }
}

function PlayUnavailable() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      color: "var(--text-primary)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      textAlign: "center",
    }}>
      <div style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.2em", marginBottom: 12 }}>
        {"// GAME UNAVAILABLE"}
      </div>
      <h1 style={{ fontSize: 22, letterSpacing: "0.12em", color: "var(--accent-green)", margin: "0 0 12px" }}>
        THIS CARTRIDGE CANNOT LOAD RIGHT NOW
      </h1>
      <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7, maxWidth: 420, margin: "0 0 24px" }}>
        The game library is temporarily unavailable. Please try again in a few minutes.
      </p>
      <Link
        href="/"
        style={{
          background: "var(--accent-green)",
          color: "#000",
          fontWeight: "bold",
          fontSize: 12,
          padding: "10px 24px",
          borderRadius: 6,
          textDecoration: "none",
          letterSpacing: "0.1em",
        }}
      >
        BACK TO CONSOLE
      </Link>
    </div>
  );
}

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let game: Game | null = null;
  try {
    game = await getActiveGameBySlug(slug);
  } catch (err) {
    console.error("[play] failed to load game", err instanceof Error ? err.message : err);
    return <PlayUnavailable />;
  }
  if (!game) notFound();

  const user = await getSessionUser().catch(() => null);
  let coinBalance = 0;
  if (user) {
    try {
      const p = await query("SELECT coin_balance FROM profiles WHERE id = $1", [user.id]);
      const profile = p.rows[0] as { coin_balance: number } | undefined;
      coinBalance = profile?.coin_balance ?? 0;
    } catch {
      coinBalance = 0;
    }
  }

  return <PlayClient game={game} userId={user?.id ?? null} initialCoins={coinBalance} />;
}
