import type { Locale, LocalizedText } from "@/data/nasu-catalog";

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export const UI_COPY = {
  brandTitle: {
    en: "Omiya Family Tables",
    ja: "大宮ファミリーテーブル",
  },
  brandSub: {
    en: "SIT Omiya B2B2C ready-to-cook kits",
    ja: "芝浦工大・大宮周辺 半調理ミールキット",
  },
  nav: {
    home: { en: "Area map", ja: "大宮マップ" },
    planner: { en: "AI planner", ja: "AI献立相談" },
    qrHub: { en: "QR tags", ja: "店舗QRタグ" },
    kitchen: { en: "Kitchen", ja: "キッチン通知" },
  },
  hero: {
    eyebrow: { en: "SIT Omiya Campus · Minuma-ku, Saitama", ja: "芝浦工大 大宮キャンパス・見沼区" },
    title: {
      en: "From Omiya stores & Minuma farms to tonight's family table.",
      ja: "東大宮のお店と見沼の畑から、今夜の家族の食卓へ。",
    },
    lead: {
      en: "Rescue near-expiry supermarket/konbini goods and local surplus produce into 15-minute ready-to-cook packs, voted by your family and picked up at evening lockers.",
      ja: "周辺スーパー・コンビニの期限間近品と見沼の余剰野菜を15分半調理パックに加工。家族の1タップ投票で決め、夕方の駅ロッカーで受け取れます。",
    },
    ctaPrimary: { en: "Plan a family kit with AI", ja: "AIと家族キットを計画" },
    ctaSecondary: { en: "Open store QR tags", ja: "店舗QRタグを見る" },
    ctaVote: { en: "Instant demo vote room", ja: "投票ルームをすぐ試す" },
  },
  journey: {
    heading: { en: "Four-step connected service", ja: "4ステップ連携フロー" },
    steps: [
      {
        num: "01",
        title: { en: "Discover on site", ja: "店舗・直売所で発見" },
        desc: {
          en: "Scan QR beside near-expiry & Minuma produce for instant 10-min cooking tips.",
          ja: "店頭や直売所のQRをスキャン。調理のコツとAI相談をその場で。",
        },
        href: "/produce/nasu-white-leek",
      },
      {
        num: "02",
        title: { en: "Plan & vote together", ja: "家族で1タップ投票" },
        desc: {
          en: "Chat with AI at home, share the poll to LINE or QR, and let kids pick weekly dishes.",
          ja: "自宅でAIに献立相談。LINE共有やQRで子どもも一緒に1タップ投票。",
        },
        href: "/planner",
      },
      {
        num: "03",
        title: { en: "Order ready-to-cook pack", ja: "当日パック予約" },
        desc: {
          en: "Prepped same day at our SIT Omiya hub; live alert sent to factory & pickup locker.",
          ja: "大宮拠点で当日小分け調理。工場ボードへ即時通知し、冷蔵ロッカーへ配送。",
        },
        href: "/checkout",
      },
      {
        num: "04",
        title: { en: "Pick up & cook in 15 min", ja: "受取＆15分調理" },
        desc: {
          en: "Unlock your station/store locker, cook in 15–20 min, and check recipe stories.",
          ja: "駅やスーパーのロッカーで受け取り15〜20分で調理。食材の背景も食卓に。",
        },
        href: "/kitchen",
      },
    ],
  },
  produceSection: {
    heading: { en: "Omiya & Minuma local ingredient index", ja: "大宮・見沼エリア対応食材" },
    sub: {
      en: "Select any item to preview the exact screen shoppers see after scanning an in-store QR tag.",
      ja: "各食材を選ぶと、提携店舗や直売所のQRタグをスキャンした際の案内画面を体験できます。",
    },
    openGuide: { en: "Open QR guide", ja: "QR案内を開く" },
  },
  kitsSection: {
    heading: { en: "Omiya family ready-to-cook packs", ja: "大宮ファミリー半調理パック" },
    sub: {
      en: "Same-day packs combining near-expiry supermarket/konbini stock and Minuma surplus produce.",
      ja: "スーパー・コンビニの期限間近品と見沼の余剰野菜を当日パック化したミールキット。",
    },
  },
  chat: {
    onSiteTitle: { en: "In-store cooking assistant", ja: "店舗・売場 調理AIアシスタント" },
    plannerTitle: { en: "At-home AI meal kit planner", ja: "自宅用 AIミールキット相談" },
    placeholder: {
      en: "Ask about picky kids, allergies, prep time, or Omiya surplus...",
      ja: "子どもの好み、アレルギー、調理時間、大宮エリア食材を相談...",
    },
    send: { en: "Send", ja: "送信" },
    thinking: { en: "Checking Omiya recipes...", ja: "大宮レシピを確認中..." },
    launchVote: { en: "Launch family voting mode", ja: "家族投票モードを開始" },
    launching: { en: "Creating room...", ja: "投票ルーム作成中..." },
    suggestedKits: { en: "Suggested Omiya packs", ja: "おすすめの大宮パック" },
  },
  vote: {
    title: { en: "Family dish voting", ja: "家族の献立 1タップ投票" },
    pickRole: { en: "Who is voting?", ja: "だれが投票する？" },
    shareTitle: { en: "Invite family or demo audience", ja: "家族や会場メンバーを招待" },
    shareLine: { en: "Share to LINE", ja: "LINEで家族に送る" },
    copyLink: { en: "Copy link", ja: "リンクをコピー" },
    copied: { en: "Copied", ja: "コピー済み" },
    tapToVote: { en: "Tap to vote", ja: "1タップ投票" },
    voted: { en: "Voted", ja: "投票済み" },
    orderWinner: { en: "Order top-voted kit", ja: "1位のキットを注文する" },
    liveSync: { en: "Live sync · 2 s", ja: "リアルタイム同期・2秒" },
    votesUnit: { en: "votes", ja: "票" },
  },
  checkout: {
    title: { en: "Reserve refrigerated locker pickup", ja: "冷蔵ロッカー受取予約" },
    demoNotice: {
      en: "Prototype mode · Simulated checkout (no card charged). Confirming sends a live alert to the Omiya Kitchen board.",
      ja: "プロトタイプモード・模擬決済（課金なし）。確定すると大宮キッチン通知ボードへ即時送信されます。",
    },
    confirm: { en: "Confirm locker pickup order", ja: "ロッカー受取を確定する" },
    submitting: { en: "Sending to Omiya hub...", ja: "大宮拠点へ送信中..." },
    total: { en: "Total (¥0 locker pickup)", ja: "合計（ロッカー受取 ¥0）" },
    chilledFee: { en: "Refrigerated locker fee", ja: "冷蔵ロッカー受取料" },
  },
  kitchen: {
    title: { en: "Omiya shared kitchen & locker ops", ja: "大宮シェアキッチン・ロッカー配送" },
    sub: {
      en: "Live order queue for SIT Omiya Campus hub. Updating a status immediately reflects on the family's locker pass.",
      ja: "芝浦工大 大宮拠点用の注文・ロッカー配送ボード。ステータス更新は家族側の受取画面に即時反映されます。",
    },
    empty: {
      en: "No orders yet. Place a test order from Voting or Checkout to trigger a live system alert.",
      ja: "まだ注文がありません。投票または注文画面からテスト注文すると即時通知が届きます。",
    },
    quotaTitle: { en: "Strict LLM quota guard", ja: "LLM利用上限ガード（厳格制限）" },
  },
} as const;
