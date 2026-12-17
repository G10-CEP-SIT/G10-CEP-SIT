"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertTriangle,
  Check,
  Copy,
  Heart,
  Leaf,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  ALLERGY_OPTIONS,
  DEFAULT_FAMILY_PROFILE,
  getKitById,
  getKitSupplyMeta,
  type AllergyId,
  type FamilyProfile,
  type NasuMealKit,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { VoteRoom } from "@/lib/store";

export default function FamilyVoteRoomPage() {
  const params = useParams<{ roomId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, session } = useApp();
  const queryKits = searchParams.get("kits") ?? "";
  const queryTitle = searchParams.get("t") ?? "";

  const [room, setRoom] = useState<VoteRoom | null>(null);
  const [family, setFamily] = useState<FamilyProfile>(DEFAULT_FAMILY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string>("Kid 1");
  const [votingKitId, setVotingKitId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  // Load registered family members & allergies
  useEffect(() => {
    const query = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    fetch(`/api/family${query}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family) {
          setFamily(d.family);
          if (session?.memberName) {
            setRole(session.memberName);
          } else if (d.family.members?.[0]?.name) {
            setRole(d.family.members[0].name);
          }
        }
      })
      .catch(() => { });
  }, [session?.familyId, session?.memberName]);

  const fetchRoom = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (queryKits) qs.set("kits", queryKits);
      if (queryTitle) qs.set("t", queryTitle);
      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      const res = await fetch(`/api/vote/${params.roomId}${suffix}`, {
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
  }, [params.roomId, queryKits, queryTitle]);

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
        body: JSON.stringify({
          kitId,
          role,
          kitIds: room?.kitIds,
          title: room?.title ?? (queryTitle || undefined),
        }),
      });
      const data = await res.json();
      if (data.ok && data.room) {
        setRoom(data.room);
      }
    } finally {
      setVotingKitId(null);
    }
  };

  const familyAllergies = useMemo(() => {
    const set = new Set<AllergyId>();
    family.members.forEach((m) => m.allergies.forEach((a) => set.add(a)));
    return set;
  }, [family]);

  const voterOptions = useMemo(() => {
    const list = family.members.map((m) => ({
      id: m.name,
      label: t(m.roleLabel, locale),
    }));
    if (!list.some((v) => v.id === "Guest")) {
      list.push({
        id: "Guest",
        label: locale === "ja" ? "ゲスト" : "Guest",
      });
    }
    return list;
  }, [family.members, locale]);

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
        ? `Sorotteで今夜の夕食を1タップ投票しよう！ ${shareUrl}`
        : `Vote on tonight's Sorotte family dinner (1 tap)! ${shareUrl}`;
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
            {locale === "ja" ? "AI献立プランナーへ" : "Create a room in Menu AI"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header, Top Invite Family (+ Add), & Registered Family Voter Chips */}
      <div className="furrow-sheet p-5 sm:p-7 space-y-4">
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
                {family.familyName} · ¥{family.budgetJpy.toLocaleString()}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl mt-3">{room.title}</h1>
            <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-1">
              {locale === "ja"
                ? "家族メンバーを選んで料理に投票し、ページ下部のボタンで献立を確定します。"
                : "Select a family member below to vote on dinner, then confirm at the bottom."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setInviteOpen((v) => !v)}
            className="furrow-btn furrow-btn--sm shrink-0"
          >
            {inviteOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {locale === "ja" ? "家族を招待 (+追加)" : "Invite family (+ Add)"}
          </button>
        </div>

        {/* Collapsible Top Invite Panel (QR + Share to LINE + Copy link) */}
        {inviteOpen && (
          <div className="p-4 rounded-2xl border border-[var(--color-rule)] bg-[var(--md-sys-color-surface-container-low)] flex flex-col sm:flex-row items-center gap-4">
            <div className="bg-[var(--color-sheet)] p-2.5 rounded-xl border border-[var(--color-rule)] shrink-0">
              {shareUrl && (
                <QRCodeSVG
                  value={shareUrl}
                  size={104}
                  bgColor="#fdfcf9"
                  fgColor="#26221e"
                  level="M"
                />
              )}
            </div>
            <div className="space-y-2.5 flex-1 min-w-0 text-center sm:text-left">
              <div className="text-xs font-medium text-[var(--color-ink)]">
                {t(UI_COPY.vote.shareTitle, locale)} ·{" "}
                <span className="furrow-num text-[var(--color-muted)]">
                  {totalVotes} {t(UI_COPY.vote.votesUnit, locale)}
                </span>
              </div>
              <p className="text-xs text-[var(--color-muted)]">
                {locale === "ja"
                  ? "家族がスマホで読み取るとログイン不要ですぐ1タップ投票できます。"
                  : "Family members scan this QR on any phone to vote in 1 tap—every vote syncs live."}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={lineShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="furrow-btn furrow-btn--primary furrow-btn--sm flex-1 sm:flex-none"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {t(UI_COPY.vote.shareLine, locale)}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="furrow-btn furrow-btn--sm flex-1 sm:flex-none"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t(UI_COPY.vote.copied, locale) : t(UI_COPY.vote.copyLink, locale)}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Registered Family Member Selector */}
        <div className="pt-3 border-t border-[var(--color-rule)] flex flex-wrap items-center gap-2">
          <span className="text-xs sm:text-sm font-medium text-[var(--color-muted)] mr-1">
            {t(UI_COPY.vote.pickRole, locale)}
          </span>
          {voterOptions.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium border cursor-pointer transition-colors ${active
                  ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] border-[var(--md-sys-color-secondary)]"
                  : "bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--color-ink)] border-[var(--color-rule)] hover:bg-[var(--md-sys-color-surface-container)]"
                  }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Visual Dish Voting Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 items-stretch">
        {rankedKits.map((kit, idx) => {
          const votes = room.votes[kit.id] ?? [];
          const myVoted = votes.some((v) => v.role === role);
          const pct =
            totalVotes > 0 ? Math.round((votes.length / totalVotes) * 100) : 0;
          const isLeader = idx === 0 && votes.length > 0;

          const meta = getKitSupplyMeta(kit.id);
          const conflicts = meta.allergenIds.filter((a) =>
            familyAllergies.has(a)
          );
          const underBudget = kit.priceJpy <= family.budgetJpy;

          return (
            <article
              key={kit.id}
              className={`furrow-entry flex flex-col justify-between transition-transform ${isLeader ? "ring-2 ring-[var(--color-accent)]" : ""
                }`}
            >
              <div>
                <div className="px-3 sm:px-4 py-2.5 bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 flex items-center justify-between gap-1">
                  <span className="furrow-num text-[11px] sm:text-xs truncate">
                    {kit.prepMinutes}m · ¥{kit.priceJpy.toLocaleString()}
                    {underBudget ? "" : " (over)"}
                  </span>
                  {isLeader && (
                    <span className="furrow-chip furrow-chip--accent !py-0 !px-1.5 text-[10px] sm:text-xs shrink-0">
                      {locale === "ja" ? "1位" : "1st"}
                    </span>
                  )}
                </div>

                <img
                  src={kit.image}
                  alt={t(kit.name, locale)}
                  className="w-full h-28 sm:h-40 object-cover border-b border-[var(--color-rule)]"
                />

                <div className="p-2.5 sm:p-4 space-y-2 sm:space-y-3 bg-[var(--color-sheet)]">
                  <div className="flex flex-wrap gap-1">
                    <span className="furrow-chip furrow-chip--green !py-0 !px-1.5 text-[10px] sm:text-[11px]">
                      <Leaf className="w-3 h-3" />
                      {meta.wasteSavedG}g
                    </span>

                    {conflicts.length === 0 ? (
                      <span className="furrow-chip furrow-chip--green !py-0 !px-1.5 text-[10px] sm:text-[11px]">
                        <ShieldCheck className="w-3 h-3" />
                        {locale === "ja" ? "OK" : "Safe"}
                      </span>
                    ) : (
                      <span className="furrow-chip furrow-chip--soft !py-0 !px-1.5 text-[10px] sm:text-[11px]">
                        <AlertTriangle className="w-3 h-3" />
                        {conflicts
                          .map((c) => {
                            const opt = ALLERGY_OPTIONS.find((o) => o.id === c);
                            return opt ? t(opt.label, locale) : c;
                          })
                          .join(", ")}
                      </span>
                    )}
                  </div>

                  <h2 className="text-sm sm:text-lg leading-snug line-clamp-2">
                    {t(kit.name, locale)}
                  </h2>
                  <p className="hidden sm:block text-xs text-[var(--color-muted)]">
                    {t(kit.shortPitch, locale)}
                  </p>

                  {/* Live vote progress bar */}
                  <div className="space-y-1 pt-0.5">
                    <div className="flex items-center justify-between text-[11px] sm:text-xs gap-1">
                      <span className="furrow-num font-medium text-[var(--color-ink)] shrink-0">
                        {votes.length} {t(UI_COPY.vote.votesUnit, locale)} ({pct}%)
                      </span>
                      <span className="text-[var(--color-muted)] truncate">
                        {votes.map((v) => v.role).join(", ") ||
                          (locale === "ja" ? "0票" : "—")}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--md-sys-color-surface-container-highest)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--md-sys-color-primary)] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-2.5 sm:p-3.5 bg-[var(--md-sys-color-surface-container-low)] border-t border-[var(--md-sys-color-outline-variant)]/60 flex flex-col sm:flex-row gap-1.5 sm:gap-2">
                <button
                  type="button"
                  disabled={votingKitId === kit.id}
                  onClick={() => handleVote(kit.id)}
                  className={`furrow-btn furrow-btn--sm flex-1 !min-h-[40px] sm:!min-h-[48px] text-xs sm:text-sm ${myVoted ? "furrow-btn--primary" : ""
                    }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${myVoted ? "fill-current" : ""}`}
                  />
                  {myVoted
                    ? t(UI_COPY.vote.voted, locale)
                    : t(UI_COPY.vote.tapToVote, locale)}
                </button>
                <Link
                  href={`/checkout?kits=${kit.id}&room=${room.id}`}
                  className="furrow-btn furrow-btn--sm !min-h-[36px] sm:!min-h-[48px] text-xs"
                >
                  {locale === "ja" ? "選ぶ" : "Order"}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Next-Step CTA (after family decides tonight's meal) */}
      {topKit && (
        <section className="furrow-entry" aria-label="Next step after voting">
          <div className="p-5 sm:p-6 bg-[var(--color-paper-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="furrow-chip furrow-chip--accent text-xs">
                  {totalVotes > 0
                    ? locale === "ja"
                      ? "現在の1位（投票で決定）"
                      : "Leading dinner choice"
                    : locale === "ja"
                      ? "おすすめの候補"
                      : "Ready to order"}
                </span>
                <span className="furrow-num text-xs text-[var(--color-muted)]">
                  ¥{topKit.priceJpy.toLocaleString()} · {(room.votes[topKit.id] ?? []).length}{" "}
                  {locale === "ja"
                    ? t(UI_COPY.vote.votesUnit, locale)
                    : (room.votes[topKit.id] ?? []).length === 1
                      ? "vote"
                      : "votes"}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl">{t(topKit.name, locale)}</h2>
              <p className="text-xs text-[var(--color-muted)]">
                {locale === "ja"
                  ? "次のステップで「宅配・冷蔵ロッカー・スーパー店頭受取」から受取方法を選べます。"
                  : "Next step: choose Delivery service, Locker pickup, or Supermarket take-away."}
              </p>
            </div>

            <button
              type="button"
              data-testid="vote-next-step-btn"
              onClick={() =>
                router.push(`/checkout?kits=${topKit.id}&room=${room.id}`)
              }
              className="furrow-btn furrow-btn--primary w-full sm:w-auto shrink-0"
            >
              {locale === "ja" ? "献立を確定" : "Confirm dinner"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
