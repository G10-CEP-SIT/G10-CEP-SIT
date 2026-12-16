export type Locale = "en" | "ja";

export interface LocalizedText {
  en: string;
  ja: string;
}

export interface NasuFarm {
  id: string;
  pinShape: "disc" | "diamond" | "triangle";
  mapX: number; // 0..1 normalized position on generated Nasu survey map
  mapY: number;
  elevationM: number;
  name: LocalizedText;
  area: LocalizedText;
  role: LocalizedText;
  summary: LocalizedText;
}

export interface QuickRecipe {
  id: string;
  title: LocalizedText;
  minutes: number;
  kidTip: LocalizedText;
  steps: LocalizedText[];
}

export interface NasuProduce {
  slug: string;
  farmId: string;
  code: string; // e.g. "NS-01"
  name: LocalizedText;
  subtitle: LocalizedText;
  unit: LocalizedText;
  priceJpy: number;
  seasonTag: LocalizedText;
  harvestNote: LocalizedText;
  cookingBarrier: LocalizedText;
  image: string;
  producerStory: {
    farmerName: LocalizedText;
    headline: LocalizedText;
    body: LocalizedText;
    dinnerTalkPrompt: LocalizedText;
  };
  quickRecipes: QuickRecipe[];
  relatedKitIds: string[];
}

export interface NasuMealKit {
  id: string;
  code: string; // e.g. "KIT-01"
  name: LocalizedText;
  shortPitch: LocalizedText;
  priceJpy: number;
  prepMinutes: number;
  servings: number;
  kidScore: number; // 1..5
  tags: string[]; // e.g. "quick", "dairy-free", "picky-eater", "cook-with-kids"
  allergens: LocalizedText[];
  produceSlugs: string[];
  farmIds: string[];
  image: string;
  ingredientsIncluded: {
    item: LocalizedText;
    amount: string;
    origin?: LocalizedText;
  }[];
  steps: LocalizedText[];
  dinnerTalk: {
    storyTitle: LocalizedText;
    storyBody: LocalizedText;
    questionForKids: LocalizedText;
  };
}

export const NASU_FARMS: NasuFarm[] = [
  {
    id: "kuroiso-growers",
    pinShape: "triangle",
    mapX: 0.5,
    mapY: 0.5,
    elevationM: 14,
    name: {
      en: "SIT Omiya Campus · Shared Prep Hub",
      ja: "芝浦工業大学 大宮キャンパス・調理拠点",
    },
    area: {
      en: "Fukasaku 307, Minuma-ku, Saitama",
      ja: "埼玉県さいたま市見沼区深作307",
    },
    role: {
      en: "Central B2B2C ready-to-cook prep & campus pickup hub",
      ja: "ミールキット小分け調理・キャンパス受取拠点",
    },
    summary: {
      en: "Central hub at Shibaura Institute of Technology (Omiya Campus). Aggregates near-expiry supermarket/konbini stock and Minuma surplus produce into same-day ready-to-cook packs.",
      ja: "芝浦工大・大宮キャンパスを中心拠点とし、周辺スーパー・コンビニの期限間近品と見沼の余剰野菜を当日中に半調理パックへ加工します。",
    },
  },
  {
    id: "yuai-no-mori",
    pinShape: "disc",
    mapX: 0.25,
    mapY: 0.64,
    elevationM: 12,
    name: {
      en: "Minuma Tanbo Farmers' Co-op",
      ja: "見沼田んぼ 地元農家直売ハブ",
    },
    area: {
      en: "Minuma / Shimin-no-Mori, Saitama",
      ja: "さいたま市見沼区・市民の森周辺",
    },
    role: {
      en: "Morning harvest & imperfect local produce partner",
      ja: "朝採れ野菜・規格外農産物パートナー",
    },
    summary: {
      en: "Local growers across Minuma Tanbo greenbelt supply freshly picked imperfect vegetables directly to the SIT Omiya prep hub with zero long-haul waste.",
      ja: "大宮キャンパスに隣接する見沼田んぼ周辺の生産者が、味はそのままで形が不揃いな朝採れ野菜を毎日直送します。",
    },
  },
  {
    id: "minamigaoka-farm",
    pinShape: "diamond",
    mapX: 0.72,
    mapY: 0.36,
    elevationM: 16,
    name: {
      en: "Higashi-Omiya & Fukasaku Chilled Partners",
      ja: "東大宮・深作 スーパー＆乳製品パートナー",
    },
    area: {
      en: "Higashi-Omiya / Haruoka, Minuma-ku",
      ja: "さいたま市見沼区東大宮・春岡エリア",
    },
    role: {
      en: "Near-expiry (≤2–3 days) dairy, meat & konbini surplus",
      ja: "期限2〜3日以内の乳製品・精肉・コンビニ余剰連携",
    },
    summary: {
      en: "Supermarkets and convenience stores around Higashi-Omiya and Fukasaku share near-expiry dairy and chilled proteins so we rescue them into tonight's ready-to-cook packs.",
      ja: "東大宮駅・深作周辺のスーパーやコンビニから賞味・消費期限が近い乳製品・精肉を回収し、その日の夕食キットとして消費します。",
    },
  },
];

export const NASU_PRODUCE: NasuProduce[] = [
  {
    slug: "nasu-white-leek",
    farmId: "yuai-no-mori",
    code: "OM-01",
    name: {
      en: "Minuma White Leek (Shirobijin)",
      ja: "見沼 白美人ねぎ",
    },
    subtitle: {
      en: "Sweet Saitama leek with crisp snow-white stalks from Minuma Tanbo",
      ja: "見沼田んぼの土で育つ肉厚で甘い白ねぎ",
    },
    unit: {
      en: "3 stalks · 320 g",
      ja: "3本 · 320 g",
    },
    priceJpy: 320,
    seasonTag: {
      en: "Local surplus",
      ja: "見沼の朝採れ",
    },
    harvestNote: {
      en: "Picked 06:00 · Minuma-ku",
      ja: "朝6時収穫 · 見沼区深作",
    },
    cookingBarrier: {
      en: "Busy families worry curved or thick leeks take too long to prep or taste spicy for kids.",
      ja: "「太くて辛そう」「下処理が面倒」と平日の夕食では敬遠されがちです。",
    },
    image: "/images/produce-leek.jpg",
    producerStory: {
      farmerName: {
        en: "Kenji Takahashi · Minuma Field #4 (Fukasaku)",
        ja: "高橋 健司さん・見沼区深作 第4圃場",
      },
      headline: {
        en: "Winter morning frost in Minuma turns starch into natural sugar",
        ja: "見沼の朝の冷え込みが、ねぎの甘みを引き出します",
      },
      body: {
        en: "We mound dark Minuma loam high around each stalk four times a season so the white stem stays tender and sweet—already washed and pre-cut at the SIT Omiya prep hub.",
        ja: "見沼の肥沃な土を4回に分けて丁寧に土寄せし、芯まで柔らかく甘く育てています。大宮キャンパスの拠点でカット済みだから手間なく使えます。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: How close is Minuma Tanbo Farm to SIT Omiya Campus?",
        ja: "食卓の話題：「このねぎを育てた見沼の畑、芝浦工大のすぐ近くにあるんだよ！」",
      },
    },
    quickRecipes: [
      {
        id: "leek-butter-steak",
        title: {
          en: "Melty Butter-Soy Leek Coins",
          ja: "とろとろバター醤油のねぎステーキ",
        },
        minutes: 10,
        kidTip: {
          en: "Cut into 3 cm rounds and cover the pan for 4 min—zero spicy bite, super sweet.",
          ja: "3cm幅に切ってフタをして4分蒸し焼きにすると辛みが消えてとろ甘に。",
        },
        steps: [
          {
            en: "Slice white stalks into 3 cm coins; score lightly on one side.",
            ja: "白い部分を3cm幅に切り、片面に浅く切り込みを入れます。",
          },
          {
            en: "Sear in 10 g butter over medium-low heat, covered for 4 min until golden.",
            ja: "バター10gで中弱火にかけ、フタをして4分じっくり焼き色をつけます。",
          },
          {
            en: "Glaze with 1 tbsp soy sauce and 1 tsp mirin for 30 sec.",
            ja: "醤油大さじ1・みりん小さじ1を絡めて30秒照り焼きにして完成。",
          },
        ],
      },
      {
        id: "leek-milk-soup",
        title: {
          en: "10-Min Sweet Leek & Milk Potage",
          ja: "10分でできる白ねぎミルクポタージュ",
        },
        minutes: 10,
        kidTip: {
          en: "Simmering in milk softens the aroma completely—great for veggie-shy kids.",
          ja: "牛乳で煮込むと香りがまろやかになり、ねぎ嫌いの子も完食します。",
        },
        steps: [
          {
            en: "Thinly slice 1 leek and sauté gently in 10 g butter for 3 min.",
            ja: "ねぎ1本を薄切りにし、バター10gで3分しんなり炒めます。",
          },
          {
            en: "Add 300 ml milk, 100 ml water, and 1 tsp consommé; simmer 5 min.",
            ja: "牛乳300ml・水100ml・コンソメ小さじ1を加え5分煮ます。",
          },
          {
            en: "Top with corn or croutons and serve warm.",
            ja: "仕上げにコーンやクルトンを添えて温かくどうぞ。",
          },
        ],
      },
    ],
    relatedKitIds: ["leek-milk-gratin", "leek-teriyaki-bowl"],
  },
  {
    slug: "minamigaoka-ganjii-milk",
    farmId: "minamigaoka-farm",
    code: "OM-02",
    name: {
      en: "Saitama Rich Pasture Milk",
      ja: "埼玉県産 リッチミルク",
    },
    subtitle: {
      en: "Creamy local milk rescued within 2 days of store best-by date",
      ja: "スーパーの期限2日以内在庫を活用した濃厚ミルク",
    },
    unit: {
      en: "1 bottle · 500 ml",
      ja: "1本 · 500 ml",
    },
    priceJpy: 480,
    seasonTag: {
      en: "Near-expiry rescue",
      ja: "期限間近レスキュー",
    },
    harvestNote: {
      en: "Seiyu Higashi-Omiya · ≤2d date",
      ja: "西友 東大宮店連携 · 期限2日以内",
    },
    cookingBarrier: {
      en: "Near-expiry cartons are often left on shelves, yet cooking them into evening gratin or soup uses every drop safely.",
      ja: "賞味期限が近い牛乳は売れ残りがちですが、その日のグラタンやスープに使えば無駄なく美味しく消費できます。",
    },
    image: "/images/produce-milk.jpg",
    producerStory: {
      farmerName: {
        en: "Higashi-Omiya Supermarket & Saitama Dairy Co-op",
        ja: "東大宮パートナー店舗・埼玉酪農組合",
      },
      headline: {
        en: "Turning 2-day store surplus into creamy 15-minute sauces",
        ja: "賞味期限2日前の牛乳が、15分で濃厚な夕食ソースに",
      },
      body: {
        en: "Collected each morning from Seiyu Higashi-Omiya and partner chilled shelves, this fresh Saitama milk is portioned for tonight's dinner so zero cartons expire unsold.",
        ja: "西友 東大宮店などの冷蔵棚から毎朝回収し、今夜の夕食分だけ小分けにして配送するため、店舗での廃棄ロスをゼロにします。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: How does cooking near-expiry milk into soup help local Omiya stores?",
        ja: "食卓の話題：「賞味期限が近い牛乳を今夜スープにすると、どうしてお店が助かるのかな？」",
      },
    },
    quickRecipes: [
      {
        id: "milk-quick-chowder",
        title: {
          en: "No-Roux Rich Milk Corn Soup",
          ja: "ルーいらずの濃厚ミルクコーンチャウダー",
        },
        minutes: 12,
        kidTip: {
          en: "Naturally sweet—kids love dipping toasted bread straight in.",
          ja: "ミルク本来の甘みが強く、トーストを浸して食べると子どもに大好評。",
        },
        steps: [
          {
            en: "Sauté diced onion and bacon in a pot for 3 min.",
            ja: "玉ねぎとベーコンを鍋で3分炒めます。",
          },
          {
            en: "Pour in 350 ml Saitama milk and 150 g sweet corn; simmer gently 7 min.",
            ja: "ミルク350mlとコーン150gを加え、弱火で7分温めます。",
          },
          {
            en: "Season lightly with salt and a pinch of butter.",
            ja: "塩と少量のバターで味を整えて完成です。",
          },
        ],
      },
    ],
    relatedKitIds: ["leek-milk-gratin", "golden-milk-chowder"],
  },
  {
    slug: "nasu-highland-asparagus",
    farmId: "yuai-no-mori",
    code: "OM-03",
    name: {
      en: "Saitama Minuma Asparagus",
      ja: "さいたま・見沼アスパラガス",
    },
    subtitle: {
      en: "Crisp green spears (mixed lengths) from Haruoka & Minuma",
      ja: "春岡・見沼産のみずみずしいサイズ不揃いアスパラ",
    },
    unit: {
      en: "1 bunch · 180 g",
      ja: "1束 · 180 g",
    },
    priceJpy: 380,
    seasonTag: {
      en: "Imperfect size",
      ja: "サイズ不揃い活用",
    },
    harvestNote: {
      en: "Picked 05:45 · Haruoka",
      ja: "朝5時45分収穫 · 見沼区春岡",
    },
    cookingBarrier: {
      en: "Odd-length stalks don't fit standard supermarket trays, even though they cook just as crisp and sweet.",
      ja: "長さが不揃いだとスーパーの規格パックに入らず余りがちですが、味も食感も変わりません。",
    },
    image: "/images/produce-asparagus.jpg",
    producerStory: {
      farmerName: {
        en: "Yumi Sato · Haruoka Greenhouse (Minuma-ku)",
        ja: "佐藤 由美さん・春岡ハウス農園",
      },
      headline: {
        en: "Pre-trimmed at our Omiya hub—pan-roast in 3 minutes",
        ja: "大宮拠点で下処理済みだから、茹でずに3分焼くだけ",
      },
      body: {
        en: "Harvested before sunrise just 10 minutes from SIT Omiya Campus, mixed-length spears are trimmed to uniform ready-to-cook bites.",
        ja: "芝浦工大 大宮キャンパスから車で10分の春岡ハウスで朝採れ。不揃いな穂先も工場で食べやすく揃えてお届けします。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: Did you know asparagus can grow 5 cm in a single warm day?",
        ja: "食卓の話題：「アスパラは暖かい日だと1日で5cmも伸びるんだよ！」",
      },
    },
    quickRecipes: [
      {
        id: "asparagus-cheese-wrap",
        title: {
          en: "Pan-Crisped Asparagus Cheese Wraps",
          ja: "アスパラとチーズのカリカリ肉巻き",
        },
        minutes: 15,
        kidTip: {
          en: "Cut into bite-size pinwheels so kids can see the bright green swirl.",
          ja: "一口大に切ると緑とチーズの断面がかわいく、お弁当にも人気です。",
        },
        steps: [
          {
            en: "Snap off bottom 2 cm of stalks; halve crosswise.",
            ja: "根元2cmを折り、長さを半分に切ります。",
          },
          {
            en: "Wrap each spear with thin pork loin and a strip of cheddar.",
            ja: "薄切り豚肉とチーズでクルクル巻きます。",
          },
          {
            en: "Pan-fry seam-side down for 5 min with a splash of teriyaki glaze.",
            ja: "巻き終わりを下にして5分焼き、甘辛ダレを絡めます。",
          },
        ],
      },
    ],
    relatedKitIds: ["asparagus-pork-rolls", "nasu-rainbow-gyoza"],
  },
  {
    slug: "nasu-forest-shiitake",
    farmId: "kuroiso-growers",
    code: "OM-04",
    name: {
      en: "Iwatsuki Log-Grown Shiitake",
      ja: "岩槻・深作 原木しいたけ",
    },
    subtitle: {
      en: "Thick-capped oak-log mushrooms packed with natural umami",
      ja: "さいたま市岩槻・深作で育つ肉厚・旨みたっぷりのしいたけ",
    },
    unit: {
      en: "1 tray · 200 g",
      ja: "1パック · 200 g",
    },
    priceJpy: 360,
    seasonTag: {
      en: "Cosmetic surplus",
      ja: "傘欠けレスキュー",
    },
    harvestNote: {
      en: "Fukasaku & Iwatsuki Woods",
      ja: "深作・岩槻エリア林間栽培",
    },
    cookingBarrier: {
      en: "Caps with small cosmetic chips are rejected by retail shelves, even though they're ideal diced for curry or gyoza.",
      ja: "傘が少し欠けただけで売場に出にくいですが、カレーや餃子に刻めば極上の出汁になります。",
    },
    image: "/images/produce-shiitake.jpg",
    producerStory: {
      farmerName: {
        en: "Hideo Watanabe · Iwatsuki & Fukasaku Woods",
        ja: "渡辺 秀雄さん・岩槻・深作原木農園",
      },
      headline: {
        en: "Oak-log umami grown right beside Omiya's greenbelt",
        ja: "大宮の緑地帯そばで育てた、濃厚な原木しいたけの旨み",
      },
      body: {
        en: "We pre-dice chipped caps at our SIT Omiya Campus prep kitchen so kids enjoy deep savory flavor in curries and gyoza with zero prep hassle.",
        ja: "大宮キャンパスのキッチンで傘欠けしいたけを細かく下処理するため、ご家庭での包丁いらずで旨みたっぷりに仕上がります。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: Mushrooms don't need sunlight like veggies—what do they grow on?",
        ja: "食卓の話題：「しいたけは太陽の代わりに、何の木から栄養をもらって育つかな？」",
      },
    },
    quickRecipes: [
      {
        id: "shiitake-cheese-boats",
        title: {
          en: "8-Min Toaster Shiitake Pizza Cups",
          ja: "トースター8分のしいたけピザカップ",
        },
        minutes: 8,
        kidTip: {
          en: "Fill the upside-down cap with ketchup, corn, and cheese—tastes like mini pizza!",
          ja: "傘の裏にケチャップ・コーン・チーズをのせて焼くとミニピザ感覚で食べられます。",
        },
        steps: [
          {
            en: "Trim stems and place caps gill-side up on foil.",
            ja: "軸を取り、傘の内側を上にしてホイルに並べます。",
          },
          {
            en: "Spoon 1 tsp tomato sauce, corn, and shredded cheese into each cap.",
            ja: "ケチャップ小さじ1・コーン・チーズをのせます。",
          },
          {
            en: "Toast 6–8 min until bubbly and golden.",
            ja: "トースターで6〜8分、チーズがこんがりするまで焼きます。",
          },
        ],
      },
    ],
    relatedKitIds: ["tomato-shiitake-curry", "nasu-rainbow-gyoza"],
  },
  {
    slug: "nasu-sweet-tomato",
    farmId: "yuai-no-mori",
    code: "OM-05",
    name: {
      en: "Minuma Vine-Ripened Tomato",
      ja: "見沼 完熟トマト",
    },
    subtitle: {
      en: "Fully ripe red tomatoes ideal for same-day simmering",
      ja: "加熱調理にぴったりな樹上完熟のさいたまトマト",
    },
    unit: {
      en: "4 pieces · 400 g",
      ja: "4個 · 400 g",
    },
    priceJpy: 420,
    seasonTag: {
      en: "Same-day ripe",
      ja: "当日完熟レスキュー",
    },
    harvestNote: {
      en: "Shimin-no-Mori · Minuma",
      ja: "市民の森・見沼直売所",
    },
    cookingBarrier: {
      en: "Slightly soft vine-ripened tomatoes don't last days on store shelves, yet melt into sweet curry or soup in minutes.",
      ja: "完熟で少し柔らかいトマトは日持ちしにくいですが、煮込むと砂糖いらずの甘いソースになります。",
    },
    image: "/images/produce-tomato.jpg",
    producerStory: {
      farmerName: {
        en: "Aoi Nakamura · Minuma Greenhouse",
        ja: "中村 葵さん・見沼ハウス",
      },
      headline: {
        en: "Picked at peak ripeness for tonight's curry & chowder",
        ja: "一番甘い完熟のタイミングで、その日の食卓へ",
      },
      body: {
        en: "Because our ready-to-cook packs are prepped the very same day near SIT Omiya, we can rescue fully ripe tomatoes that retail chains normally skip.",
        ja: "大宮キャンパス周辺で当日中に調理パック化するため、流通に乗りにくい完熟トマトの甘みをそのまま活かせます。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: Does heating a tomato make it sweeter or more sour?",
        ja: "食卓の話題：「トマトは火を通すと甘くなるかな？すっぱくなるかな？」",
      },
    },
    quickRecipes: [
      {
        id: "tomato-egg-stir",
        title: {
          en: "Fluffy Tomato & Egg Skillet",
          ja: "ふわとろ完熟トマトの卵炒め",
        },
        minutes: 8,
        kidTip: {
          en: "Soft scrambled eggs mellow the tomato wedges into a mild sweet glaze.",
          ja: "ふわふわ卵がトマトを包むので、生トマトが苦手な子にも人気です。",
        },
        steps: [
          {
            en: "Scramble 3 eggs softly with a splash of milk; set aside.",
            ja: "卵3個に少しの牛乳を混ぜて半熟に炒め、一度取り出します。",
          },
          {
            en: "Cook wedged tomatoes 2 min with a pinch of salt and butter.",
            ja: "くし切りトマトをバターと塩少々で2分炒めます。",
          },
          {
            en: "Fold eggs back in for 20 sec and serve over warm rice.",
            ja: "卵を戻し入れて20秒さっと合わせ、温かいごはんに添えます。",
          },
        ],
      },
    ],
    relatedKitIds: ["tomato-shiitake-curry", "golden-milk-chowder"],
  },
  {
    slug: "minamigaoka-farm-butter",
    farmId: "minamigaoka-farm",
    code: "OM-06",
    name: {
      en: "Saitama Cultured Butter",
      ja: "埼玉フレッシュバター",
    },
    subtitle: {
      en: "Portioned chilled butter from Higashi-Omiya dairy partners",
      ja: "東大宮パートナー店舗と連携した使い切りバター",
    },
    unit: {
      en: "1 tub · 120 g",
      ja: "1個 · 120 g",
    },
    priceJpy: 760,
    seasonTag: {
      en: "Pre-portioned",
      ja: "使い切り小分け",
    },
    harvestNote: {
      en: "Higashi-Omiya Chilled Hub",
      ja: "東大宮チルド連携",
    },
    cookingBarrier: {
      en: "Buying a full block often goes half-unused; 20 g pre-portioned packs finish weeknight veggies effortlessly.",
      ja: "1箱買うと余らせがちなバターも、20g小分けなら平日の野菜炒めにちょうどよく使い切れます。",
    },
    image: "/images/produce-butter.jpg",
    producerStory: {
      farmerName: {
        en: "Higashi-Omiya Chilled & Dairy Team",
        ja: "東大宮 チルド＆乳製品パートナー",
      },
      headline: {
        en: "Exact 20 g portions—zero leftover butter in the fridge",
        ja: "1回分の20g小分けで、冷蔵庫に余らせない",
      },
      body: {
        en: "Paired with Minuma leeks or sweet corn, pre-measured butter packs let families finish dinner in 15 minutes with zero wasted dairy.",
        ja: "見沼ねぎやコーンチャウダーに必要な20gだけをパックに同梱。計量の手間も使い残しもありません。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: How do you think liquid milk turns into solid butter?",
        ja: "食卓の話題：「サラサラの牛乳はどうやって固いバターになると思う？」",
      },
    },
    quickRecipes: [
      {
        id: "butter-veggie-skillet",
        title: {
          en: "10-Min Saitama Veggie Butter Toss",
          ja: "見沼野菜のバター蒸し焼き",
        },
        minutes: 10,
        kidTip: {
          en: "Let kids sprinkle sweet corn and melted butter right before serving.",
          ja: "仕上げのバターのせを子どもに任せると、野菜を進んで食べてくれます。",
        },
        steps: [
          {
            en: "Cut seasonal Saitama veggies into bite-size pieces.",
            ja: "旬の見沼野菜を一口大に切ります。",
          },
          {
            en: "Steam-sauté with 2 tbsp water in a covered pan for 5 min.",
            ja: "水大さじ2を加えてフタをし、5分蒸し焼きにします。",
          },
          {
            en: "Turn off heat and toss with 10 g butter and a pinch of salt.",
            ja: "火を止めてバター10gと塩少々を絡めて完成。",
          },
        ],
      },
    ],
    relatedKitIds: ["leek-milk-gratin", "golden-milk-chowder"],
  },
];

export const NASU_MEAL_KITS: NasuMealKit[] = [
  {
    id: "leek-milk-gratin",
    code: "KIT-01",
    name: {
      en: "Creamy Minuma Leek & Saitama Milk Gratin Pack",
      ja: "見沼白美人ねぎと埼玉ミルクのグラタンキット",
    },
    shortPitch: {
      en: "Sweet seared Minuma leeks baked in rescued Seiyu Higashi-Omiya milk sauce.",
      ja: "見沼の白美人ねぎと東大宮連携ミルクの濃厚ホワイトソースで焼く人気No.1パック。",
    },
    priceJpy: 1980,
    prepMinutes: 20,
    servings: 4,
    kidScore: 5,
    tags: ["creamy", "oven", "picky-eater-friendly", "popular"],
    allergens: [
      { en: "Dairy", ja: "乳" },
      { en: "Wheat", ja: "小麦" },
    ],
    produceSlugs: ["nasu-white-leek", "minamigaoka-ganjii-milk", "minamigaoka-farm-butter"],
    farmIds: ["yuai-no-mori", "minamigaoka-farm"],
    image: "/images/kit-gratin.jpg",
    ingredientsIncluded: [
      { item: { en: "Minuma White Leek (washed & sliced)", ja: "見沼白美人ねぎ（カット済）" }, amount: "240 g", origin: { en: "Minuma Farms", ja: "見沼田んぼ農家" } },
      { item: { en: "Saitama Rich Milk (2-day store rescue)", ja: "埼玉県産リッチミルク（期限間近）" }, amount: "300 ml", origin: { en: "Seiyu Higashi-Omiya", ja: "西友 東大宮店" } },
      { item: { en: "Saitama Cultured Butter", ja: "埼玉フレッシュバター" }, amount: "20 g", origin: { en: "Higashi-Omiya Hub", ja: "東大宮チルド" } },
      { item: { en: "Chicken thigh cubes & macaroni", ja: "鶏もも肉・早ゆでマカロニ" }, amount: "320 g" },
      { item: { en: "Mild shredded gouda cheese", ja: "まろやかチーズ" }, amount: "80 g" },
    ],
    steps: [
      { en: "Sauté pre-cut Minuma white leeks and chicken in butter for 5 min.", ja: "付属バターで白美人ねぎと鶏肉を5分炒めます。" },
      { en: "Sprinkle included flour, stir 1 min, then pour in 300 ml Saitama milk and macaroni.", ja: "付属の小麦粉を絡め、ミルク300mlとマカロニを加えます。" },
      { en: "Simmer gently 6 min until thick and creamy—no separate boiling pot needed.", ja: "弱中火で6分煮てとろみをつけます（別茹で不要）。" },
      { en: "Top with cheese and bake or broil 7 min until golden brown.", ja: "チーズをのせてトースターまたはオーブンで7分焼いて完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Minuma fields meet Higashi-Omiya supermarkets in one dish",
        ja: "見沼の畑と東大宮のスーパーがつながった一皿",
      },
      storyBody: {
        en: "Kenji Takahashi's curved white leeks from Fukasaku meet 2-day near-expiry milk rescued from Seiyu Higashi-Omiya—prepped same day at our SIT Omiya hub.",
        ja: "深作の高橋さんの規格外ねぎと、西友 東大宮店の期限間近ミルクを芝浦工大・大宮拠点で当日パック化しました。",
      },
      questionForKids: {
        en: "Did the Minuma leek taste sweet or spicy? Notice how rescuing near-expiry milk made it extra creamy!",
        ja: "「見沼のねぎ、甘かった？お家の近くのスーパーから救ったミルクのお味はどう？」",
      },
    },
  },
  {
    id: "asparagus-pork-rolls",
    code: "KIT-02",
    name: {
      en: "Crispy Minuma Asparagus & Cheese Pork Rolls",
      ja: "見沼アスパラのチーズ肉巻きパック",
    },
    shortPitch: {
      en: "Odd-length Haruoka asparagus wrapped in near-expiry Maruetsu pork with sweet glaze.",
      ja: "春岡の不揃いアスパラを提携スーパーの豚肉＆チーズで巻いて焼く15分パック。",
    },
    priceJpy: 1880,
    prepMinutes: 15,
    servings: 4,
    kidScore: 5,
    tags: ["quick", "pan-fry", "cook-with-kids", "finger-food"],
    allergens: [
      { en: "Dairy", ja: "乳" },
      { en: "Soy", ja: "大豆" },
    ],
    produceSlugs: ["nasu-highland-asparagus"],
    farmIds: ["yuai-no-mori", "kuroiso-growers"],
    image: "/images/kit-asparagus.jpg",
    ingredientsIncluded: [
      { item: { en: "Minuma Asparagus (pre-trimmed)", ja: "見沼・春岡アスパラガス（下処理済）" }, amount: "180 g", origin: { en: "Haruoka Farm", ja: "春岡農園" } },
      { item: { en: "Saitama thin-sliced pork loin (2-day rescue)", ja: "埼玉県産 豚ロース薄切り（店舗余剰）" }, amount: "280 g", origin: { en: "Maruetsu Higashi-Omiya", ja: "マルエツ東大宮" } },
      { item: { en: "Mild cheddar strips", ja: "チェダーチーズスティック" }, amount: "80 g" },
      { item: { en: "Sweet soy-apple glaze pouch", ja: "特製りんご甘辛ダレ" }, amount: "60 ml" },
    ],
    steps: [
      { en: "Lay pork slices flat; kids place 2 asparagus halves and 1 cheese strip on top.", ja: "豚肉を広げ、アスパラとチーズをのせてお子さまと一緒に巻きます。" },
      { en: "Roll snugly and dust lightly with the included potato starch.", ja: "しっかり巻いて付属の片栗粉を薄くまぶします。" },
      { en: "Pan-sear seam-side down 4 min, turn, cover and steam 3 min.", ja: "巻き終わりを下にして4分焼き、裏返してフタをし3分蒸し焼き。" },
      { en: "Pour in sweet soy-apple glaze and toss 30 sec until glossy.", ja: "甘辛ダレを回し入れて30秒絡め、食べやすく切って完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Picked 10 minutes from SIT Omiya Campus",
        ja: "芝浦工大・大宮キャンパスから車で10分の朝採れ",
      },
      storyBody: {
        en: "Farmer Yumi Sato picks odd-length spears at 5:45 AM in Haruoka, paired with same-day pork from Maruetsu Higashi-Omiya.",
        ja: "春岡の佐藤さんが朝5時45分に収穫した不揃いアスパラと、マルエツ東大宮の当日精肉を組み合わせました。",
      },
      questionForKids: {
        en: "Count the green rings when we slice your roll—how tall can asparagus grow in one day?",
        ja: "「切った断面を見てみよう！アスパラは1日で何cm伸びると思う？」",
      },
    },
  },
  {
    id: "tomato-shiitake-curry",
    code: "KIT-03",
    name: {
      en: "Minuma Tomato & Iwatsuki Shiitake Mild Curry Pack",
      ja: "見沼トマトと岩槻しいたけのまろやかカレー",
    },
    shortPitch: {
      en: "Dairy-free, gentle vegetable curry sweetened by same-day ripe Minuma tomatoes.",
      ja: "乳製品不使用。見沼の完熟トマトと岩槻しいたけの旨みだけで仕上げる時短カレー。",
    },
    priceJpy: 1780,
    prepMinutes: 20,
    servings: 4,
    kidScore: 5,
    tags: ["dairy-free", "one-pot", "mild", "picky-eater-friendly"],
    allergens: [{ en: "Wheat", ja: "小麦" }],
    produceSlugs: ["nasu-sweet-tomato", "nasu-forest-shiitake"],
    farmIds: ["yuai-no-mori", "kuroiso-growers"],
    image: "/images/kit-curry.jpg",
    ingredientsIncluded: [
      { item: { en: "Minuma Ripe Tomatoes (pre-diced)", ja: "見沼完熟トマト（ダイス済）" }, amount: "350 g", origin: { en: "Shimin-no-Mori Hub", ja: "市民の森直売" } },
      { item: { en: "Iwatsuki Log Shiitake (finely minced)", ja: "岩槻・深作 原木しいたけ（みじん切）" }, amount: "140 g", origin: { en: "Fukasaku Woods", ja: "深作農園" } },
      { item: { en: "Ground pork & diced sweet carrot", ja: "豚ひき肉・甘み人参" }, amount: "300 g" },
      { item: { en: "Mild dairy-free spice & apple roux", ja: "乳不使用・甘口りんごカレールー" }, amount: "90 g" },
    ],
    steps: [
      { en: "Brown minced pork, carrot, and finely diced shiitake in one pot for 4 min.", ja: "鍋で豚ひき肉・人参・みじん切りしいたけを4分炒めます。" },
      { en: "Add juicy Minuma tomatoes and 250 ml water; simmer 10 min until tomatoes melt.", ja: "完熟トマトと水250mlを加え、トマトがとろけるまで10分煮込みます。" },
      { en: "Turn heat low, stir in mild apple curry roux until smooth (5 min).", ja: "弱火にして甘口ルーを溶かし、5分とろみをつけます。" },
      { en: "Serve over warm rice—zero spicy heat, full local umami.", ja: "温かいごはんにかけて完成。きのこが苦手な子も気付きません。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Hidden forest umami from Fukasaku & Iwatsuki oak logs",
        ja: "深作・岩槻の原木しいたけが隠れたおいしさの秘密",
      },
      storyBody: {
        en: "Hideo Watanabe's odd-cap shiitake melt right into Aoi Nakamura's same-day ripe tomatoes—rescuing 520 g of local food in one pot.",
        ja: "渡辺さんの傘欠けしいたけと中村さんの完熟トマトが溶け合い、ひと鍋で520gの食品ロスを削減します。",
      },
      questionForKids: {
        en: "Can you spot the secret mushroom umami hiding inside tonight's sweet curry?",
        ja: "「今日の甘いカレーの中に、森で育ったひみつの食材が隠れているよ。どれかな？」",
      },
    },
  },
  {
    id: "leek-teriyaki-bowl",
    code: "KIT-04",
    name: {
      en: "Seared Minuma Leek Teriyaki Chicken Bowl",
      ja: "見沼ねぎの甘辛照り焼きチキン丼パック",
    },
    shortPitch: {
      en: "15-minute weeknight hero: seared Minuma leeks & rescued konbini/market chicken over rice.",
      ja: "平日15分の味方。見沼の白美人ねぎと提携店チキンのボリューム丼。",
    },
    priceJpy: 1680,
    prepMinutes: 15,
    servings: 4,
    kidScore: 5,
    tags: ["quick", "dairy-free", "rice-bowl", "weeknight"],
    allergens: [
      { en: "Soy", ja: "大豆" },
      { en: "Wheat", ja: "小麦" },
    ],
    produceSlugs: ["nasu-white-leek"],
    farmIds: ["yuai-no-mori", "kuroiso-growers"],
    image: "/images/kit-teriyaki.jpg",
    ingredientsIncluded: [
      { item: { en: "Minuma White Leek (3 cm coins)", ja: "見沼白美人ねぎ（3cmカット）" }, amount: "260 g", origin: { en: "Minuma Farms", ja: "見沼田んぼ農家" } },
      { item: { en: "Pre-cut chicken thigh (near-expiry rescue)", ja: "ひと口大 鶏もも肉（店舗期限間近）" }, amount: "340 g", origin: { en: "7-Eleven & Maruetsu", ja: "深作・東大宮店舗" } },
      { item: { en: "Honey-teriyaki glaze pouch", ja: "特製はちみつ照り焼きダレ" }, amount: "80 ml" },
      { item: { en: "Toasted sesame & nori topping", ja: "煎りごま・刻みのり" }, amount: "15 g" },
    ],
    steps: [
      { en: "Sear chicken skin-side down in a skillet for 4 min until golden.", ja: "フライパンで鶏肉を皮目から4分こんがり焼きます。" },
      { en: "Add Minuma white leek coins beside the chicken; cover and cook 4 min.", ja: "空いたところに白美人ねぎを並べ、フタをして4分蒸し焼きにします。" },
      { en: "Pour in honey-teriyaki sauce and bubble 2 min until glossy.", ja: "はちみつ照り焼きダレを加え、照りが出るまで2分絡めます。" },
      { en: "Pile onto bowls of rice and let kids sprinkle sesame and nori.", ja: "ごはんにのせ、ごまとのりを散らして完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Zero-chop 15-minute dinner prepped at SIT Omiya",
        ja: "包丁いらず15分！大宮キャンパス拠点でカット済み",
      },
      storyBody: {
        en: "Curved leeks from Fukasaku caramelize quickly in the skillet while saving busy parents 25 minutes of shopping and chopping.",
        ja: "深作の曲がりねぎは焼くだけでとろ甘に。買い物と下ごしらえの時間を丸ごと節約します。",
      },
      questionForKids: {
        en: "Which piece got sweeter in the pan—the chicken or the caramelized Minuma leek?",
        ja: "「フライパンで焼いたねぎとお肉、どっちが甘くなったかな？」",
      },
    },
  },
  {
    id: "golden-milk-chowder",
    code: "KIT-05",
    name: {
      en: "Saitama Milk Corn & Veggie Chowder Pack",
      ja: "埼玉ミルクの濃厚コーンチャウダーパック",
    },
    shortPitch: {
      en: "Velvety chowder turning 2-day near-expiry milk & ripe Minuma tomatoes into a cozy meal.",
      ja: "期限2日以内の店舗ミルクと完熟トマトを濃厚チャウダーに変える温活パック。",
    },
    priceJpy: 1620,
    prepMinutes: 15,
    servings: 4,
    kidScore: 5,
    tags: ["quick", "soup", "warm", "picky-eater-friendly"],
    allergens: [
      { en: "Dairy", ja: "乳" },
      { en: "Wheat", ja: "小麦" },
    ],
    produceSlugs: ["minamigaoka-ganjii-milk", "minamigaoka-farm-butter", "nasu-sweet-tomato"],
    farmIds: ["minamigaoka-farm", "yuai-no-mori"],
    image: "/images/kit-chowder.jpg",
    ingredientsIncluded: [
      { item: { en: "Saitama Rich Milk (2-day store rescue)", ja: "埼玉県産ミルク（期限間近）" }, amount: "400 ml", origin: { en: "Seiyu Higashi-Omiya", ja: "西友 東大宮店" } },
      { item: { en: "Saitama Cultured Butter", ja: "埼玉フレッシュバター" }, amount: "20 g", origin: { en: "Higashi-Omiya Hub", ja: "東大宮チルド" } },
      { item: { en: "Sweet corn, diced potato & Minuma tomato", ja: "スイートコーン・じゃがいも・見沼トマト" }, amount: "320 g", origin: { en: "Minuma Farms", ja: "見沼田んぼ農家" } },
      { item: { en: "4 soft bakery milk rolls", ja: "ふんわりミルクパン（4個）" }, amount: "180 g" },
    ],
    steps: [
      { en: "Melt half the butter; sauté diced potato, onion, and corn 4 min.", ja: "バター半量でじゃがいも・玉ねぎ・コーンを4分炒めます。" },
      { en: "Add 150 ml water and simmer 5 min until potatoes are tender.", ja: "水150mlを加えて5分煮てじゃがいもを柔らかくします。" },
      { en: "Pour in 400 ml Saitama milk and diced tomato; warm gently 4 min (do not boil).", ja: "ミルク400mlとトマトを加え、沸騰させずに4分温めます。" },
      { en: "Warm the rolls with remaining butter and serve together.", ja: "残りのバターで温めたミルクパンを添えて完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Rescued from Higashi-Omiya shelves before expiration",
        ja: "東大宮のスーパー棚から無駄なく救出したミルクの一杯",
      },
      storyBody: {
        en: "By matching near-expiry milk from Seiyu Higashi-Omiya with same-day orders, families save money while cutting neighborhood store waste.",
        ja: "西友 東大宮店の期限間近ミルクを注文分だけその日に届けることで、家計にも地域にもやさしい夕食になります。",
      },
      questionForKids: {
        en: "How much food waste did our family save tonight by choosing this chowder?",
        ja: "「このチャウダーを選んで、今夜は何グラムの食品ロスを減らせたかな？」",
      },
    },
  },
  {
    id: "nasu-rainbow-gyoza",
    code: "KIT-06",
    name: {
      en: "Omiya Veggie Rainbow Gyoza Pack",
      ja: "大宮・見沼野菜の彩りぎょうざパック",
    },
    shortPitch: {
      en: "Pre-chopped Minuma leek, Iwatsuki shiitake & Haruoka asparagus—fold together in 15 min.",
      ja: "刻み済みの見沼ねぎ・岩槻しいたけ・春岡アスパラを家族で楽しく包む餃子パック。",
    },
    priceJpy: 1920,
    prepMinutes: 25,
    servings: 4,
    kidScore: 4,
    tags: ["dairy-free", "cook-with-kids", "weekend", "fun"],
    allergens: [
      { en: "Wheat", ja: "小麦" },
      { en: "Soy", ja: "大豆" },
    ],
    produceSlugs: ["nasu-white-leek", "nasu-forest-shiitake", "nasu-highland-asparagus"],
    farmIds: ["yuai-no-mori", "kuroiso-growers"],
    image: "/images/kit-gyoza.jpg",
    ingredientsIncluded: [
      { item: { en: "Finely chopped Minuma leek, shiitake & asparagus", ja: "刻み見沼野菜ミックス（ねぎ・しいたけ・アスパラ）" }, amount: "260 g", origin: { en: "Minuma Farms", ja: "見沼田んぼ農家" } },
      { item: { en: "Seasoned Saitama pork filling base", ja: "味付け済み埼玉県産豚あん" }, amount: "260 g", origin: { en: "Higashi-Omiya Market", ja: "東大宮提携店" } },
      { item: { en: "32 crisp gyoza wrappers", ja: "パリッと餃子の皮（32枚）" }, amount: "200 g" },
      { item: { en: "Mild citrus-soy dipping sauce", ja: "まろやか柚子ぽん酢" }, amount: "60 ml" },
    ],
    steps: [
      { en: "Knead the pre-chopped Minuma veggies into the seasoned pork in one bowl (2 min).", ja: "ボウルで刻み見沼野菜と味付け豚あんを2分よく混ぜます。" },
      { en: "Gather the family at the table to fold 32 gyoza together (10 min).", ja: "家族みんなで食卓を囲み、32個の皮に包みます（約10分）。" },
      { en: "Arrange in an oiled skillet, brown 2 min, add 80 ml water, cover and steam 5 min.", ja: "フライパンに並べて2分焼き、水80mlを加えてフタをし5分蒸し焼き。" },
      { en: "Uncover 2 min until bottoms turn crispy golden brown.", ja: "フタを外して2分水分を飛ばし、羽根パリパリで完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Three Minuma-ku neighbors folded into every bite",
        ja: "見沼区・東大宮の3つの恵みをひと包みに",
      },
      storyBody: {
        en: "Imperfect leeks, odd-cap shiitake, and mixed-length asparagus all find a delicious home when chopped together at our SIT Omiya hub.",
        ja: "曲がりねぎ・傘欠けしいたけ・不揃いアスパラも、大宮キャンパス拠点で刻んで混ぜれば家族みんなで楽しめる餃子になります。",
      },
      questionForKids: {
        en: "Whose folded gyoza has the funniest shape? Can you taste the crunchy green asparagus inside?",
        ja: "「誰が包んだ餃子が一番おもしろい形？中のアスパラの食感わかるかな？」",
      },
    },
  },
];

export function getProduceBySlug(slug: string): NasuProduce | undefined {
  return NASU_PRODUCE.find((p) => p.slug === slug);
}

export function getKitById(id: string): NasuMealKit | undefined {
  return NASU_MEAL_KITS.find((k) => k.id === id);
}

export function getFarmById(id: string): NasuFarm | undefined {
  return NASU_FARMS.find((f) => f.id === id);
}

// ============================================================================
// v2 Shared Contracts: Family Profiles, Live Surplus Supply & Refrigerated Lockers
// ============================================================================

export type AllergyId = "dairy" | "egg" | "wheat" | "soy" | "peanut";

export const ALLERGY_OPTIONS: { id: AllergyId; label: LocalizedText }[] = [
  { id: "dairy", label: { en: "Dairy", ja: "乳製品" } },
  { id: "egg", label: { en: "Egg", ja: "卵" } },
  { id: "wheat", label: { en: "Wheat", ja: "小麦" } },
  { id: "soy", label: { en: "Soy", ja: "大豆" } },
  { id: "peanut", label: { en: "Peanut", ja: "落花生" } },
];

export const TASTE_PREFERENCE_OPTIONS: { id: string; label: LocalizedText }[] = [
  { id: "creamy", label: { en: "Creamy & Gratin", ja: "クリーミー・グラタン" } },
  { id: "curry", label: { en: "Mild Curry", ja: "まろやかカレー" } },
  { id: "teriyaki", label: { en: "Teriyaki & Rice Bowls", ja: "照り焼き・丼もの" } },
  { id: "soup", label: { en: "Warm Soup & Chowder", ja: "あったかスープ" } },
  { id: "finger-food", label: { en: "Crispy & Finger Food", ja: "カリッと手づかみ系" } },
  { id: "cook-with-kids", label: { en: "Fun to Cook With Kids", ja: "親子で楽しく調理" } },
];

export const DISLIKE_OPTIONS: { id: string; label: LocalizedText }[] = [
  { id: "spicy", label: { en: "Spicy food", ja: "辛いもの" } },
  { id: "large-mushrooms", label: { en: "Large mushrooms", ja: "大きいきのこ" } },
  { id: "bitter-veggies", label: { en: "Bitter veggies", ja: "苦い野菜" } },
  { id: "heavy-fried", label: { en: "Heavy fried food", ja: "脂っこい揚げ物" } },
];

export const PREP_TIME_OPTIONS = [15, 20, 25] as const;

export type TasteFeedbackTag =
  | "too_sweet"
  | "sweet"
  | "just_right"
  | "salty"
  | "too_salty"
  | "mild"
  | "kid_loved";

export const TASTE_FEEDBACK_OPTIONS: {
  id: TasteFeedbackTag;
  label: LocalizedText;
}[] = [
  { id: "just_right", label: { en: "Just right", ja: "ちょうどいい味" } },
  { id: "sweet", label: { en: "Sweet", ja: "甘め" } },
  { id: "too_sweet", label: { en: "Too sweet", ja: "甘すぎた" } },
  { id: "salty", label: { en: "Salty", ja: "塩気しっかり" } },
  { id: "too_salty", label: { en: "Too salty", ja: "しょっぱすぎた" } },
  { id: "mild", label: { en: "Mild & gentle", ja: "やさしい薄味" } },
  { id: "kid_loved", label: { en: "Kids loved it", ja: "子どもが完食" } },
];

export interface MealFeedback {
  id: string;
  familyId: string;
  memberName: string;
  kitId: string;
  orderId?: string;
  tags: TasteFeedbackTag[];
  cookAgain: boolean;
  note: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  roleLabel: LocalizedText;
  ageGroup: "adult" | "kid";
  hasPhone?: boolean;
  maxPrepMinutes?: number;
  allergies: AllergyId[];
  likes: string;
  dislikes: string;
}

export interface FamilyProfile {
  id: string;
  inviteCode: string;
  familyName: string;
  budgetJpy: number;
  members: FamilyMember[];
  updatedAt: string;
}

export const DEFAULT_FAMILY_PROFILE: FamilyProfile = {
  id: "fam-tanaka",
  inviteCode: "TANAKA-42",
  familyName: "Tanaka Family / 田中ファミリー",
  budgetJpy: 2400,
  updatedAt: "2026-12-15T00:00:00.000Z",
  members: [
    {
      id: "mem-mom",
      name: "Mom",
      roleLabel: { en: "Mom", ja: "ママ" },
      ageGroup: "adult",
      hasPhone: true,
      maxPrepMinutes: 15,
      allergies: [],
      likes: "Creamy & Gratin, Warm Soup & Chowder",
      dislikes: "Heavy fried food",
    },
    {
      id: "mem-dad",
      name: "Dad",
      roleLabel: { en: "Dad", ja: "パパ" },
      ageGroup: "adult",
      hasPhone: true,
      maxPrepMinutes: 20,
      allergies: [],
      likes: "Teriyaki & Rice Bowls, Fun to Cook With Kids",
      dislikes: "",
    },
    {
      id: "mem-kid1",
      name: "Kid 1",
      roleLabel: { en: "Kid 1 (6y)", ja: "子ども1 (6歳)" },
      ageGroup: "kid",
      hasPhone: false,
      maxPrepMinutes: 20,
      allergies: [],
      likes: "Mild Curry, Warm Soup & Chowder",
      dislikes: "Spicy food, Large mushrooms",
    },
    {
      id: "mem-kid2",
      name: "Kid 2",
      roleLabel: { en: "Kid 2 (9y)", ja: "子ども2 (9歳)" },
      ageGroup: "kid",
      hasPhone: false,
      maxPrepMinutes: 20,
      allergies: [],
      likes: "Crispy & Finger Food, Creamy & Gratin",
      dislikes: "Bitter veggies",
    },
  ],
};

export type SupplySourceType = "farmer_surplus" | "supermarket";
export type SupplyStockLevel = "in_stock" | "low" | "sold_out";

export interface SupplyItem {
  id: string;
  sourceType: SupplySourceType;
  sourceName: LocalizedText;
  name: LocalizedText;
  unit: string;
  reasonTag: LocalizedText;
  discountPct: number;
  wasteSavedG: number;
  stock: SupplyStockLevel;
  mapX: number;
  mapY: number;
}

export const DEFAULT_SUPPLY_ITEMS: SupplyItem[] = [
  {
    id: "sup-leek",
    sourceType: "farmer_surplus",
    sourceName: { en: "Minuma Tanbo Growers (Fukasaku)", ja: "見沼田んぼ 地元農家（深作）" },
    name: { en: "Curved Saitama White Leeks", ja: "見沼産 曲がり白ねぎ（規格外）" },
    unit: "240 g",
    reasonTag: { en: "Imperfect shape", ja: "規格外・曲がり" },
    discountPct: 30,
    wasteSavedG: 240,
    stock: "in_stock",
    mapX: 0.25,
    mapY: 0.64,
  },
  {
    id: "sup-asparagus",
    sourceType: "farmer_surplus",
    sourceName: { en: "Haruoka Greenhouse Co-op", ja: "春岡 ハウス農園" },
    name: { en: "Mixed-Length Saitama Asparagus", ja: "さいたま産 サイズ不揃いアスパラ" },
    unit: "180 g",
    reasonTag: { en: "Mixed size surplus", ja: "サイズ不揃い" },
    discountPct: 25,
    wasteSavedG: 180,
    stock: "in_stock",
    mapX: 0.36,
    mapY: 0.3,
  },
  {
    id: "sup-tomato",
    sourceType: "farmer_surplus",
    sourceName: { en: "Shimin no Mori Agri-Hub", ja: "市民の森・見沼直売所" },
    name: { en: "Ripe Vine Tomatoes (Same-Day Surplus)", ja: "見沼 完熟トマト（当日余剰）" },
    unit: "350 g",
    reasonTag: { en: "Same-day ripe surplus", ja: "当日完熟ロス削減" },
    discountPct: 35,
    wasteSavedG: 350,
    stock: "in_stock",
    mapX: 0.29,
    mapY: 0.76,
  },
  {
    id: "sup-shiitake",
    sourceType: "farmer_surplus",
    sourceName: { en: "Iwatsuki Woods Mushroom Farm", ja: "岩槻・深作 原木しいたけ園" },
    name: { en: "Odd-Cap Log Shiitake", ja: "傘欠け原木しいたけ" },
    unit: "140 g",
    reasonTag: { en: "Cosmetic cap chip", ja: "傘の欠け（味同等）" },
    discountPct: 30,
    wasteSavedG: 140,
    stock: "in_stock",
    mapX: 0.79,
    mapY: 0.68,
  },
  {
    id: "sup-milk",
    sourceType: "supermarket",
    sourceName: { en: "Seiyu Higashi-Omiya (24h)", ja: "西友 東大宮店（24時間）" },
    name: { en: "Saitama Fresh Milk (2-Day Near-Expiry)", ja: "埼玉県産ミルク（賞味期限2日以内）" },
    unit: "400 ml",
    reasonTag: { en: "Near-expiry ≤2 days", ja: "期限2日以内の店舗在庫" },
    discountPct: 25,
    wasteSavedG: 400,
    stock: "in_stock",
    mapX: 0.66,
    mapY: 0.28,
  },
  {
    id: "sup-pork",
    sourceType: "supermarket",
    sourceName: {
      en: "7-Eleven Fukasaku & Maruetsu Higashi-Omiya",
      ja: "セブン-イレブン深作・マルエツ東大宮",
    },
    name: {
      en: "Chilled Pork & Chicken Packs (2–3 Day Expiry)",
      ja: "豚・鶏肉パック（消費期限2〜3日以内）",
    },
    unit: "300 g",
    reasonTag: { en: "Konbini & market near-expiry", ja: "コンビニ・スーパー期限間近" },
    discountPct: 20,
    wasteSavedG: 300,
    stock: "in_stock",
    mapX: 0.58,
    mapY: 0.68,
  },
];

export interface LockerLocation {
  id: string;
  type: "station" | "supermarket";
  name: LocalizedText;
  area: LocalizedText;
  hours: string;
  availableLockers: number;
  mapX: number;
  mapY: number;
}

export const LOCKER_LOCATIONS: LockerLocation[] = [
  {
    id: "locker-central-north",
    type: "station",
    name: {
      en: "Higashi-Omiya Station East Exit Refrigerated Locker",
      ja: "東大宮駅 東口 冷蔵セルフピックアップロッカー",
    },
    area: {
      en: "JR Utsunomiya Line · SIT Shuttle Stop",
      ja: "JR宇都宮線・芝浦工大スクールバス乗場横",
    },
    hours: "17:00–23:00",
    availableLockers: 14,
    mapX: 0.68,
    mapY: 0.2,
  },
  {
    id: "locker-west-station",
    type: "station",
    name: {
      en: "Omiya Station Concourse Refrigerated Locker",
      ja: "大宮駅 コンコース 冷蔵ロッカー",
    },
    area: {
      en: "JR Omiya Hub · Commuter Transfer Gate",
      ja: "JR大宮駅 乗換改札付近・帰宅動線",
    },
    hours: "17:00–22:30",
    availableLockers: 9,
    mapX: 0.15,
    mapY: 0.44,
  },
  {
    id: "locker-green-mart",
    type: "supermarket",
    name: {
      en: "Seiyu Higashi-Omiya & SIT Omiya Gate Locker",
      ja: "西友 東大宮店・芝浦工大キャンパス受取",
    },
    area: {
      en: "Higashi-Omiya 5-44-2 / Fukasaku 307 · Bike & Car OK",
      ja: "東大宮5-44-2／深作307・自転車・車受取可",
    },
    hours: "16:30–22:30",
    availableLockers: 18,
    mapX: 0.54,
    mapY: 0.36,
  },
];

export type FulfillmentType = "delivery" | "locker" | "takeaway";
export type FulfillmentMethod = FulfillmentType;

export const LOCAL_DELIVERY_FEE_JPY = 380;

export const EVENING_LOCKER_SLOTS = [
  "17:30–19:00",
  "19:00–20:30",
  "20:30–22:00",
] as const;

export const TAKEAWAY_SLOTS = [
  "16:30–18:00",
  "17:30–19:00",
  "19:00–20:30",
] as const;

export const DELIVERY_INSTRUCTIONS = [
  { id: "drop_door", en: "Leave at door (Oki-hai)", ja: "置き配（玄関前）" },
  { id: "hand_to_me", en: "Hand directly to me", ja: "対面で受け取る" },
  { id: "call_arrival", en: "Call / intercom on arrival", ja: "到着時にインターホン・電話" },
] as const;

export const FULFILLMENT_MODES: ReadonlyArray<{
  id: FulfillmentType;
  label: LocalizedText;
  subLabel: LocalizedText;
  feeJpy: number;
}> = [
  {
    id: "delivery",
    label: { en: "Delivery service", ja: "宅配サービス（クール便）" },
    subLabel: {
      en: "Chilled home delivery straight to your door",
      ja: "ご自宅の玄関先まで冷蔵配送でお届け",
    },
    feeJpy: LOCAL_DELIVERY_FEE_JPY,
  },
  {
    id: "locker",
    label: { en: "Locker pickup service", ja: "冷蔵ロッカー受取" },
    subLabel: {
      en: "Self-pickup at a nearby station or campus locker (¥0 fee)",
      ja: "駅やキャンパス・店舗の冷蔵ロッカーで受取（送料¥0）",
    },
    feeJpy: 0,
  },
  {
    id: "takeaway",
    label: { en: "Take away from supermarket", ja: "スーパー・店頭受取（セルフ）" },
    subLabel: {
      en: "Pick up yourself from a nearby partner supermarket or hub counter (¥0 fee)",
      ja: "提携スーパーや農産直売・拠点カウンターで直接受取（送料¥0）",
    },
    feeJpy: 0,
  },
];

export function calcFulfillmentFeeJpy(type: FulfillmentType): number {
  return FULFILLMENT_MODES.find((m) => m.id === type)?.feeJpy ?? 0;
}

export function resolveFulfillmentType(input: {
  fulfillmentType?: FulfillmentType;
  fulfillmentMethod?: FulfillmentType;
  lockerId?: string;
  takeawayCounterId?: string;
  supermarketId?: string;
}): FulfillmentType {
  if (input.fulfillmentType) return input.fulfillmentType;
  if (input.fulfillmentMethod) return input.fulfillmentMethod;
  if (input.takeawayCounterId || input.supermarketId) return "takeaway";
  if (input.lockerId) return "locker";
  return "delivery";
}

export function getOrderDestinationLabel(
  order: {
    lockerId?: string;
    takeawayCounterId?: string;
    supermarketId?: string;
    lockerName?: string;
    takeawayCounterName?: string;
    supermarketName?: string;
    address: string;
  },
  locale: Locale
): string {
  const locker = order.lockerId ? getLockerById(order.lockerId) : undefined;
  if (locker) return locker.name[locale];
  const counterId = order.takeawayCounterId ?? order.supermarketId;
  const counter = counterId ? getTakeawayCounterById(counterId) : undefined;
  if (counter) return counter.name[locale];
  return (
    order.lockerName ??
    order.takeawayCounterName ??
    order.supermarketName ??
    order.address
  );
}

export interface TakeawayCounter {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  hours: string;
}

export const TAKEAWAY_COUNTERS: TakeawayCounter[] = [
  {
    id: "counter-seiyu-omiya",
    name: {
      en: "Seiyu Higashi-Omiya · Supermarket Counter",
      ja: "西友 東大宮店・スーパー提携カウンター",
    },
    area: {
      en: "Higashi-Omiya 5-44-2 · 3 min from East Exit",
      ja: "見沼区東大宮5-44-2・東口徒歩3分",
    },
    hours: "16:30–22:00",
  },
  {
    id: "counter-sit-hub",
    name: {
      en: "SIT Omiya Campus · Shared Prep Hub",
      ja: "芝浦工大 大宮キャンパス・調理拠点カウンター",
    },
    area: {
      en: "Fukasaku 307, Minuma-ku · Central Gate",
      ja: "見沼区深作307・正門受取窓口",
    },
    hours: "16:30–21:00",
  },
  {
    id: "counter-minuma-stand",
    name: {
      en: "Minuma Tanbo Farmers' Direct Stand",
      ja: "見沼田んぼ 地元農家直売スタンド",
    },
    area: {
      en: "Shimin-no-Mori / Minuma Greenbelt",
      ja: "見沼区・市民の森直売コーナー",
    },
    hours: "16:00–19:30",
  },
];

export const KIT_SUPPLY_META: Record<
  string,
  { supplyIds: string[]; wasteSavedG: number; allergenIds: AllergyId[] }
> = {
  "leek-milk-gratin": {
    supplyIds: ["sup-leek", "sup-milk", "sup-pork"],
    wasteSavedG: 480,
    allergenIds: ["dairy", "wheat"],
  },
  "asparagus-pork-rolls": {
    supplyIds: ["sup-asparagus", "sup-pork"],
    wasteSavedG: 390,
    allergenIds: ["dairy", "soy"],
  },
  "tomato-shiitake-curry": {
    supplyIds: ["sup-tomato", "sup-shiitake", "sup-pork"],
    wasteSavedG: 520,
    allergenIds: ["wheat"],
  },
  "leek-teriyaki-bowl": {
    supplyIds: ["sup-leek", "sup-pork"],
    wasteSavedG: 410,
    allergenIds: ["soy", "wheat"],
  },
  "golden-milk-chowder": {
    supplyIds: ["sup-milk", "sup-tomato"],
    wasteSavedG: 460,
    allergenIds: ["dairy", "wheat"],
  },
  "nasu-rainbow-gyoza": {
    supplyIds: ["sup-leek", "sup-shiitake", "sup-asparagus", "sup-pork"],
    wasteSavedG: 540,
    allergenIds: ["wheat", "soy"],
  },
};

export function getKitSupplyMeta(kitId: string) {
  return (
    KIT_SUPPLY_META[kitId] ?? {
      supplyIds: [],
      wasteSavedG: 350,
      allergenIds: [],
    }
  );
}

export function getKitSuppliers(kitId: string): SupplyItem[] {
  const { supplyIds } = getKitSupplyMeta(kitId);
  return supplyIds
    .map((id) => DEFAULT_SUPPLY_ITEMS.find((s) => s.id === id))
    .filter((s): s is SupplyItem => Boolean(s));
}

export function getLockerById(id: string): LockerLocation | undefined {
  return LOCKER_LOCATIONS.find((l) => l.id === id);
}

export function getTakeawayCounterById(id: string): TakeawayCounter | undefined {
  return TAKEAWAY_COUNTERS.find((c) => c.id === id);
}

/**
 * Compact catalog string (<450 tokens) to ground Gemma without wasting TPM quota.
 */
export function buildCompactCatalogContext(locale: Locale): string {
  const produceLines = NASU_PRODUCE.map(
    (p) =>
      `- ${p.slug}: ${p.name[locale]} (${p.unit[locale]}, ¥${p.priceJpy}, farm=${p.farmId})`
  ).join("\n");

  const kitLines = NASU_MEAL_KITS.map(
    (k) =>
      `- ${k.id}: ${k.name[locale]} | ¥${k.priceJpy} | ${k.prepMinutes}min | ${k.servings}serv | tags:${k.tags.join(",")} | allergens:${k.allergens.map((a) => a.en).join(",") || "none"}`
  ).join("\n");

  return `PRODUCE:\n${produceLines}\n\nMEAL_KITS:\n${kitLines}`;
}
