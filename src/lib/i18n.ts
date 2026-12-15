import type { Locale, LocalizedText } from "@/data/nasu-catalog";

export function t(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

export const UI_COPY = {
  brandTitle: {
    en: "Nasu Family Tables",
    ja: "那須の食卓テーブル",
  },
  brandSub: {
    en: "Field record & home meal kits",
    ja: "現地レシピ案内と家庭ミールキット",
  },
  banner: {
    en: "CEP@SIT Group 10 Prototype · Yuai no Mori & Minamigaoka Farm connected pipeline",
    ja: "CEP@SIT 10班 プロトタイプ・友愛の森＆南ヶ丘牧場 連携サービス",
  },
  nav: {
    home: { en: "Field map", ja: "産地マップ" },
    planner: { en: "AI planner", ja: "AI献立相談" },
    qrHub: { en: "QR tags", ja: "現地QRタグ" },
    kitchen: { en: "Kitchen", ja: "キッチン通知" },
  },
  hero: {
    eyebrow: { en: "Nasu Highland · Problem #4 Agriculture", ja: "那須高原・課題#4 農業" },
    title: {
      en: "From Nasu farm stands to weeknight family tables.",
      ja: "那須の農産物直売所から、毎日の家族の食卓へ。",
    },
    lead: {
      en: "Scan a QR tag beside local produce for 10-minute kid-friendly recipes, plan weekly boxes with AI, vote together as a family, and order chilled kits direct from Nasu.",
      ja: "売場のQRタグから10分レシピを確認し、自宅ではAIと献立相談。家族1タップ投票で選んだ那須ミールキットをチルドでお届けします。",
    },
    ctaPrimary: { en: "Plan a family kit with AI", ja: "AIと家族キットを計画" },
    ctaSecondary: { en: "Open on-site QR tags", ja: "売場QRタグを見る" },
    ctaVote: { en: "Instant demo vote room", ja: "投票ルームをすぐ試す" },
  },
  journey: {
    heading: { en: "Four-step connected service", ja: "4ステップ連携フロー" },
    steps: [
      {
        num: "01",
        title: { en: "Discover on site", ja: "現地で発見" },
        desc: {
          en: "Scan QR beside fresh veggies at Yuai no Mori for instant cooking tips & AI Q&A.",
          ja: "友愛の森などの売場QRをスキャン。調理のコツとAI相談をその場で。",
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
        title: { en: "Order chilled kit", ja: "チルドキット注文" },
        desc: {
          en: "Pay-per-order single box packed at Nasu Shared Kitchen; live alert sent to staff.",
          ja: "都度注文で那須シェアキッチンへ即時通知。冷蔵便で自宅へ配送。",
        },
        href: "/checkout",
      },
      {
        num: "04",
        title: { en: "Cook & dinner stories", ja: "食卓ストーリー＆再注文" },
        desc: {
          en: "Track kit status, cook in 15–20 min, and share farm stories at dinner.",
          ja: "配送状況を確認し15〜20分で調理。生産者ストーリーが食卓の話題に。",
        },
        href: "/kitchen",
      },
    ],
  },
  produceSection: {
    heading: { en: "On-site produce index", ja: "現地QR対応・那須の旬食材" },
    sub: {
      en: "Select any item to preview the exact screen visitors see after scanning a market QR tag.",
      ja: "各食材を選ぶと、直売所のQRタグをスキャンした際の案内画面を体験できます。",
    },
    openGuide: { en: "Open QR guide", ja: "QR案内を開く" },
  },
  kitsSection: {
    heading: { en: "Nasu family meal kits", ja: "那須ファミリーミールキット" },
    sub: {
      en: "Pay-per-order single boxes combining Yuai no Mori vegetables and Minamigaoka Farm dairy.",
      ja: "友愛の森の朝採れ野菜と南ヶ丘牧場の乳製品を組み合わせた都度注文キット。",
    },
  },
  chat: {
    onSiteTitle: { en: "On-site cooking assistant", ja: "現地調理AIアシスタント" },
    plannerTitle: { en: "At-home AI meal kit planner", ja: "自宅用 AIミールキット相談" },
    placeholder: {
      en: "Ask about picky kids, allergies, prep time, or Nasu produce...",
      ja: "子どもの好み、アレルギー、調理時間、那須野菜のコツを相談...",
    },
    send: { en: "Send", ja: "送信" },
    thinking: { en: "Checking Nasu recipes...", ja: "那須レシピを確認中..." },
    launchVote: { en: "Launch family voting mode", ja: "家族投票モードを開始" },
    launching: { en: "Creating room...", ja: "投票ルーム作成中..." },
    suggestedKits: { en: "Suggested Nasu kits", ja: "おすすめの那須キット" },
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
    title: { en: "Pay-per-order chilled kit", ja: "都度注文・チルド配送手続き" },
    demoNotice: {
      en: "Prototype mode · Simulated checkout (no card charged). Confirming sends a live alert to the Nasu Kitchen board.",
      ja: "プロトタイプモード・模擬決済（課金なし）。確定すると那須キッチン通知ボードへ即時送信されます。",
    },
    confirm: { en: "Confirm chilled kit order", ja: "ミールキット注文を確定する" },
    submitting: { en: "Sending to kitchen...", ja: "キッチンへ送信中..." },
    total: { en: "Total (incl. chilled courier)", ja: "合計（チルド送料込）" },
    chilledFee: { en: "Chilled courier fee", ja: "クール冷蔵便送料" },
  },
  kitchen: {
    title: { en: "Nasu shared kitchen & system alerts", ja: "那須シェアキッチン・システム通知" },
    sub: {
      en: "Live order queue replacing email for the MVP. Updating a status immediately reflects on the family's tracker.",
      ja: "MVP用のシステム通知＆注文ボード。ステータス更新は家族側の追跡画面に即時反映されます。",
    },
    empty: {
      en: "No orders yet. Place a test order from Voting or Checkout to trigger a live system alert.",
      ja: "まだ注文がありません。投票または注文画面からテスト注文すると即時通知が届きます。",
    },
    quotaTitle: { en: "Strict LLM quota guard", ja: "LLM利用上限ガード（厳格制限）" },
  },
} as const;
