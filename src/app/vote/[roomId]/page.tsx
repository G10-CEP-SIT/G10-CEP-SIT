"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Heart, RefreshCw, Share2, ShoppingBag } from "lucide-react";
import { getKitById, type NasuMealKit } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { VoteRoom } from "@/lib/store";

const VOTER_ROLES = [
  { id: "Mom", en: "Mom", ja: "ママ" },
  { id: "Dad", en: "Dad", ja: "パパ" },
  { id: "Kid 1", en: "Kid 1", ja: "子ども1" },
  { id: "Kid 2", en: "Kid 2", ja: "子ども2" },
  { id: "Guest", en: "Guest", ja: "ゲスト" },
];

export default function FamilyVoteRoomPage() {
  const params = useParams<{ roomId: string }>();
  const router = useRouter();
  const { locale } = useApp();

  const [room, setRoom] = useState<VoteRoom | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("Kid 1");
  const [votingKitId, setVotingKitId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/vote/${params.roomId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && data.room) {
        setRoom(data.room);
      }
    } finally {
      setLoading(false);
    }
  }, [params.roomId]);

  useEffect(() => {
    fetchRoom();
    const timer = setInterval(fetchRoom, 2000);
    return () => clearInterval(timer);
  }, [fetchRoom]);

  const handleVote = async (kitId: string) => {
    setVotingKitId(kitId);
    try {
      const res = await fetch(`/api/vote/${params.roomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kitId, role }),
      });
      const data = await res.json();
      if (data.ok && data.room) {
        setRoom(data.room);
      }
    } finally {
      setVotingKitId(null);
    }
  };

  const kits: NasuMealKit[] = useMemo(() => {
    if (!room) return [];
    return room.kitIds
      .map((id) => getKitById(id))
      .filter((k): k is NasuMealKit => Boolean(k));
  }, [room]);

  const totalVotes = useMemo(() => {
    if (!room) return 0;
    return Object.values(room.votes).reduce((sum, list) => sum + list.length, 0);
  }, [room]);

  const rankedKits = useMemo(() => {
    if (!room) return [];
    return [...kits].sort(
      (a, b) => (room.votes[b.id]?.length ?? 0) - (room.votes[a.id]?.length ?? 0)
    );
  }, [kits, room]);

  const topKit = rankedKits[0];

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const lineShareHref = useMemo(() => {
    if (!shareUrl) return "#";
    const text =
      locale === "ja"
        ? `今週の大宮ミールキットを1タップ投票で決めよう！ ${shareUrl}`
        : `Let's vote on this week's Omiya Ready-to-Cook Pack (1 tap)! ${shareUrl}`;
    return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
      shareUrl
    )}&text=${encodeURIComponent(text)}`;
  }, [shareUrl, locale]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--color-muted)]">
        {locale === "ja" ? "投票ルームを読み込み中..." : "Loading family voting room..."}
      </div>
    );
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="furrow-sheet p-8 space-y-4">
          <h1 className="text-2xl">
            {locale === "ja" ? "投票ルームが見つかりません" : "Voting room not found"}
          </h1>
          <Link href="/planner" className="furrow-btn furrow-btn--primary">
            {locale === "ja" ? "AIプランナーから作成する" : "Create a room in AI Planner"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Role Picker */}
      <div className="furrow-sheet p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="furrow-chip furrow-chip--accent">
                {t(UI_COPY.vote.title, locale)}
              </span>
              <span className="furrow-chip furrow-chip--green">
                <RefreshCw className="w-3 h-3" />
                {t(UI_COPY.vote.liveSync, locale)}
              </span>
              <span className="furrow-num text-xs text-[var(--color-muted)]">
                Room: {room.id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl mt-3">{room.title}</h1>
          </div>

          {topKit && (
            <button
              type="button"
              onClick={() =>
                router.push(`/checkout?kits=${topKit.id}&room=${room.id}`)
              }
              className="furrow-btn furrow-btn--primary"
            >
              <ShoppingBag className="w-4 h-4" />
              {t(UI_COPY.vote.orderWinner, locale)}
            </button>
          )}
        </div>

        {/* Zero-Login Family Role Selector */}
        <div className="pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-[var(--color-muted)] mr-1">
            {t(UI_COPY.vote.pickRole, locale)}
          </span>
          {VOTER_ROLES.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`px-3.5 py-1.5 rounded-[6px] text-sm font-medium border cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--color-ink)] text-[var(--color-paper-2)] border-[var(--color-ink)]"
                    : "bg-[var(--color-paper)] text-[var(--color-ink)] border-[var(--color-rule)] hover:border-[var(--color-ink)]"
                }`}
              >
                {locale === "ja" ? r.ja : r.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Visual Dish Voting Grid + Invite / Live QR Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {rankedKits.map((kit, idx) => {
            const votes = room.votes[kit.id] ?? [];
            const myVoted = votes.some((v) => v.role === role);
            const pct =
              totalVotes > 0 ? Math.round((votes.length / totalVotes) * 100) : 0;
            const isLeader = idx === 0 && votes.length > 0;

            return (
              <article
                key={kit.id}
                className={`furrow-entry flex flex-col justify-between transition-transform ${
                  isLeader ? "ring-2 ring-[var(--color-accent)]" : ""
                }`}
              >
                <div>
                  <div className="px-4 py-2.5 bg-[var(--color-ink)] text-[var(--color-paper-2)] flex items-center justify-between">
                    <span className="furrow-num text-xs">
                      {kit.code} · {kit.prepMinutes} min · ¥{kit.priceJpy.toLocaleString()}
                    </span>
                    {isLeader && (
                      <span className="furrow-chip furrow-chip--accent !py-0.5 text-xs">
                        {locale === "ja" ? "現在1位" : "Leading"}
                      </span>
                    )}
                  </div>

                  <img
                    src={kit.image}
                    alt={t(kit.name, locale)}
                    className="w-full h-40 object-cover border-b border-[var(--color-rule)]"
                  />

                  <div className="p-4 space-y-3 bg-[var(--color-sheet)]">
                    <h2 className="text-lg leading-snug">{t(kit.name, locale)}</h2>
                    <p className="text-xs text-[var(--color-muted)]">
                      {t(kit.shortPitch, locale)}
                    </p>

                    {/* Live vote progress bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="furrow-num font-medium text-[var(--color-ink)]">
                          {votes.length} {t(UI_COPY.vote.votesUnit, locale)} ({pct}%)
                        </span>
                        <span className="text-[var(--color-muted)] truncate max-w-[60%]">
                          {votes.map((v) => v.role).join(", ") ||
                            (locale === "ja" ? "まだ投票なし" : "No votes yet")}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-[4px] bg-[var(--color-paper-3)] border border-[var(--color-rule)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--color-accent)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--color-paper-2)] border-t border-[var(--color-ink)] flex gap-2">
                  <button
                    type="button"
                    disabled={votingKitId === kit.id}
                    onClick={() => handleVote(kit.id)}
                    className={`furrow-btn flex-1 ${
                      myVoted ? "furrow-btn--primary" : ""
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${myVoted ? "fill-current" : ""}`}
                    />
                    {myVoted
                      ? t(UI_COPY.vote.voted, locale)
                      : t(UI_COPY.vote.tapToVote, locale)}
                  </button>
                  <Link
                    href={`/checkout?kits=${kit.id}&room=${room.id}`}
                    className="furrow-btn furrow-btn--sm !min-h-[48px]"
                  >
                    {locale === "ja" ? "注文" : "Order"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Sticky Panel: Live QR + Share to LINE */}
        <aside className="lg:col-span-4 furrow-entry lg:sticky lg:top-24">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-medium">
              {t(UI_COPY.vote.shareTitle, locale)}
            </span>
            <span className="furrow-num text-xs">
              {totalVotes} {t(UI_COPY.vote.votesUnit, locale)}
            </span>
          </div>

          <div className="furrow-notebook p-5 flex flex-col items-center text-center gap-4">
            <div className="bg-[var(--color-sheet)] p-4 rounded-[10px] border border-[var(--color-ink)]">
              {shareUrl && (
                <QRCodeSVG
                  value={shareUrl}
                  size={172}
                  bgColor="#fdfcf9"
                  fgColor="#26221e"
                  level="M"
                />
              )}
            </div>

            <p className="text-xs text-[var(--color-ink-2)]">
              {locale === "ja"
                ? "家族のスマホや会場の審査員がこのQRを読み取ると、ログイン不要で1タップ投票でき、結果がリアルタイムに反映されます。"
                : "Scan from any phone to join this room with zero login—every 1-tap vote syncs live across screens."}
            </p>

            <div className="w-full space-y-2.5">
              <a
                href={lineShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="furrow-btn furrow-btn--primary w-full"
              >
                <Share2 className="w-4 h-4" />
                {t(UI_COPY.vote.shareLine, locale)}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="furrow-btn w-full"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied
                  ? t(UI_COPY.vote.copied, locale)
                  : t(UI_COPY.vote.copyLink, locale)}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
