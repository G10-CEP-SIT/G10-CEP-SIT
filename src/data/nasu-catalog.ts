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
    id: "yuai-no-mori",
    pinShape: "disc",
    mapX: 0.34,
    mapY: 0.56,
    elevationM: 480,
    name: {
      en: "Yuai no Mori Farmers' Market",
      ja: "道の駅 那須高原友愛の森",
    },
    area: {
      en: "Takaku-Otsu, Nasu Town",
      ja: "栃木県那須町高久乙",
    },
    role: {
      en: "On-site QR produce hub & morning harvest collection",
      ja: "現地QRレシピ案内・朝採れ野菜集荷ハブ",
    },
    summary: {
      en: "Over 90 local Nasu growers deliver morning-picked highland vegetables here daily. QR field tags beside each crate remove cooking hesitation on site.",
      ja: "90軒以上の那須生産者が朝採れ高原野菜を毎日出荷。売場のQRタグで調理の迷いをその場で解消します。",
    },
  },
  {
    id: "minamigaoka-farm",
    pinShape: "diamond",
    mapX: 0.67,
    mapY: 0.31,
    elevationM: 850,
    name: {
      en: "Minamigaoka Farm",
      ja: "那須高原 南ヶ丘牧場",
    },
    area: {
      en: "Yumoto Highland, Nasu Town",
      ja: "栃木県那須町湯本",
    },
    role: {
      en: "Rare Guernsey dairy & chilled specialty partner",
      ja: "希少ガーンジィ乳製品・チルド食材パートナー",
    },
    summary: {
      en: "Home to Japan's rarest Guernsey dairy herd (~200 cows nationwide). Rich golden milk and cultured butter turn everyday vegetables into kid-favorite dinners.",
      ja: "国内わずか約200頭の希少なガーンジィ牛を飼育。濃厚なミルクとバターが野菜料理を子ども好みの味に変えます。",
    },
  },
  {
    id: "kuroiso-growers",
    pinShape: "triangle",
    mapX: 0.54,
    mapY: 0.72,
    elevationM: 560,
    name: {
      en: "Nasu Shared Kitchen & Growers",
      ja: "那須シェアキッチン・生産者組合",
    },
    area: {
      en: "Nasu Foothills, Tochigi",
      ja: "栃木県那須山麓エリア",
    },
    role: {
      en: "Pre-portioned chilled meal kit packing & dispatch",
      ja: "ミールキット小分け梱包・チルド発送拠点",
    },
    summary: {
      en: "Pairs fresh market vegetables with Minamigaoka dairy, pre-washed and portioned with printed dinner story cards for nationwide chilled delivery.",
      ja: "友愛の森の野菜と南ヶ丘牧場の乳製品を組み合わせ、下ごしらえ済みで生産者ストーリーカードと共に冷蔵発送します。",
    },
  },
];

export const NASU_PRODUCE: NasuProduce[] = [
  {
    slug: "nasu-white-leek",
    farmId: "yuai-no-mori",
    code: "NS-01",
    name: {
      en: "Nasu White Leek (Shirobijin)",
      ja: "那須白美人ねぎ",
    },
    subtitle: {
      en: "Sweet highland leek with crisp snow-white stalks",
      ja: "寒暖差で甘みが増す肉厚な白ねぎ",
    },
    unit: {
      en: "3 stalks · 320 g",
      ja: "3本 · 320 g",
    },
    priceJpy: 380,
    seasonTag: {
      en: "In season",
      ja: "旬の朝採れ",
    },
    harvestNote: {
      en: "Picked 06:00 · 480 m",
      ja: "朝6時収穫 · 標高480 m",
    },
    cookingBarrier: {
      en: "Tourists often worry thick leeks taste spicy or stringy for young children.",
      ja: "「太くて辛そう」「子どもが噛みにくいかも」と買い控えられがちです。",
    },
    image: "/images/produce-leek.jpg",
    producerStory: {
      farmerName: {
        en: "Kenji Takahashi · Takaku Field #4",
        ja: "高橋 健司さん・高久第4圃場",
      },
      headline: {
        en: "Cold Nasu mornings turn starch into natural sugar",
        ja: "那須の冷え込みが、ねぎの甘みを引き出します",
      },
      body: {
        en: "We mound volcanic Nasu soil high around each stalk four times a season so the white stem stays tender and sweet—like warm corn when pan-seared gently.",
        ja: "那須の火山灰土を4回に分けて丁寧に土寄せし、光を遮ることで芯まで柔らかく甘く育てています。弱火でじっくり焼くと、とうもろこしのように甘くなります。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: Why do farmers bury the bottom of the leek under soil?",
        ja: "食卓の話題：「どうして農家さんはねぎに土をかぶせるのかな？」",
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
    code: "NS-02",
    name: {
      en: "Ganjii Golden Milk",
      ja: "ガーンジィゴールデンミルク",
    },
    subtitle: {
      en: "Golden-hued milk from rare highland Guernsey cows",
      ja: "希少なガーンジィ牛の濃厚ゴールデンミルク",
    },
    unit: {
      en: "1 bottle · 500 ml",
      ja: "1本 · 500 ml",
    },
    priceJpy: 680,
    seasonTag: {
      en: "Fresh chilled",
      ja: "牧場直送チルド",
    },
    harvestNote: {
      en: "Pasteurized 07:30 · 850 m",
      ja: "朝7時半殺菌 · 標高850 m",
    },
    cookingBarrier: {
      en: "Visitors enjoy it as a drink on site, rarely realizing it makes instant restaurant-grade family sauces.",
      ja: "現地で飲むお土産として人気ですが、家庭料理のソースに使うと格別なことはあまり知られていません。",
    },
    image: "/images/produce-milk.jpg",
    producerStory: {
      farmerName: {
        en: "Minamigaoka Dairy Team · Pasture North",
        ja: "南ヶ丘牧場 酪農チーム・北牧草地",
      },
      headline: {
        en: "Naturally rich beta-carotene gives a golden creaminess",
        ja: "自然なβカロテンが生む、やさしい黄金色のコク",
      },
      body: {
        en: "Guernsey cows produce less volume than Holsteins, but their milk carries higher protein and natural golden cream—so a simple gratin or chowder needs no heavy roux.",
        ja: "ホルスタインより搾乳量は少ないものの、乳脂肪とたんぱく質が豊富。市販のルーに頼らず野菜と煮るだけで、深いコクのあるシチューやグラタンに仕上がります。",
      },
      dinnerTalkPrompt: {
        en: "Ask at dinner: How many Guernsey cows live in all of Japan? (About 200!)",
        ja: "食卓の話題：「日本にガーンジィ牛は何頭いるか知ってる？（約200頭なんだよ！）」",
      },
    },
    quickRecipes: [
      {
        id: "milk-quick-chowder",
        title: {
          en: "No-Roux Golden Milk Corn Soup",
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
            en: "Pour in 350 ml Ganjii milk and 150 g sweet corn; simmer gently 7 min.",
            ja: "ガーンジィミルク350mlとコーン150gを加え、弱火で7分温めます。",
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
    code: "NS-03",
    name: {
      en: "Nasu Highland Asparagus",
      ja: "那須高原アスパラガス",
    },
    subtitle: {
      en: "Juicy, crisp green spears grown in cool mountain air",
      ja: "みずみずしく歯切れの良い高原アスパラ",
    },
    unit: {
      en: "1 bunch · 180 g",
      ja: "1束 · 180 g",
    },
    priceJpy: 460,
    seasonTag: {
      en: "In season",
      ja: "旬の朝採れ",
    },
    harvestNote: {
      en: "Picked 05:45 · 520 m",
      ja: "朝5時45分収穫 · 標高520 m",
    },
    cookingBarrier: {
      en: "Shoppers hesitate over peeling woody ends or overcooking it mushy.",
      ja: "「根元が硬そう」「茹ですぎて水っぽくなりそう」と迷われやすい野菜です。",
    },
    image: "/images/produce-asparagus.jpg",
    producerStory: {
      farmerName: {
        en: "Yumi Sato · Nasu Spring Ridge",
        ja: "佐藤 由美さん・那須高原ハウス",
      },
      headline: {
        en: "Snap once, cook 3 minutes—no boiling pot needed",
        ja: "根元をポキッと折って3分焼くだけ。茹でなくて大丈夫",
      },
      body: {
        en: "Because we harvest before sunrise while sugar sits in the tip, pan-roasting in a little oil keeps every drop of juice inside.",
        ja: "日の出前の糖度が高いうちに収穫しています。茹でずに少量の油で蒸し焼きにすれば、旨みが逃げず甘く仕上がります。",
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
    code: "NS-04",
    name: {
      en: "Nasu Log-Grown Shiitake",
      ja: "那須原木しいたけ",
    },
    subtitle: {
      en: "Thick-capped oak-log mushrooms packed with natural umami",
      ja: "ナラ原木で育つ肉厚・旨みたっぷりのしいたけ",
    },
    unit: {
      en: "1 tray · 200 g",
      ja: "1パック · 200 g",
    },
    priceJpy: 420,
    seasonTag: {
      en: "In season",
      ja: "旬の朝採れ",
    },
    harvestNote: {
      en: "Forest shade · 560 m",
      ja: "林間栽培 · 標高560 m",
    },
    cookingBarrier: {
      en: "Kids often pick mushrooms out when sliced large; finely dicing unlocks savory sweetness.",
      ja: "大きく切ると子どもが避けがちですが、細かく刻むと極上の出汁になります。",
    },
    image: "/images/produce-shiitake.jpg",
    producerStory: {
      farmerName: {
        en: "Hideo Watanabe · Nasu Oak Woods",
        ja: "渡辺 秀雄さん・那須ナラ林",
      },
      headline: {
        en: "Two winters on local oak logs build real forest aroma",
        ja: "那須のナラ原木で2冬じっくり育てた森の旨み",
      },
      body: {
        en: "We never wash log-grown shiitake under running water—just brush the cap gently so the deep aroma stays intact for curries and gyoza.",
        ja: "原木しいたけは水洗いせず軽く拭くだけ。カレーや餃子に刻んで入れると、お肉が少なくても満足感のある旨みが出ます。",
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
    code: "NS-05",
    name: {
      en: "Nasu Highland Sweet Tomato",
      ja: "那須高原完熟トマト",
    },
    subtitle: {
      en: "Vine-ripened red tomatoes with balanced acidity and juice",
      ja: "樹上完熟で甘みと酸味のバランスが良い高原トマト",
    },
    unit: {
      en: "4 pieces · 400 g",
      ja: "4個 · 400 g",
    },
    priceJpy: 520,
    seasonTag: {
      en: "In season",
      ja: "旬の朝採れ",
    },
    harvestNote: {
      en: "Vine-ripened · 490 m",
      ja: "樹上完熟 · 標高490 m",
    },
    cookingBarrier: {
      en: "Great raw, yet simmering them whole melts into a gentle curry base with zero sourness.",
      ja: "生食だけでなく、加熱すると酸味が抜けて子ども向けのまろやかカレーに最適です。",
    },
    image: "/images/produce-tomato.jpg",
    producerStory: {
      farmerName: {
        en: "Aoi Nakamura · Takaku Greenhouse",
        ja: "中村 葵さん・高久ハウス",
      },
      headline: {
        en: "Nasu spring water keeps every fruit dense and sweet",
        ja: "那須の湧き水と太陽がぎゅっと詰まった完熟トマト",
      },
      body: {
        en: "We wait until the shoulders blush crimson on the vine before picking, giving natural sweetness that replaces sugar in kids' sauces.",
        ja: "ヘタの近くまで真っ赤になるのを待ってから収穫。砂糖を足さなくても自然な甘みで料理がまとまります。",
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
          en: "Fluffy Nasu Tomato & Egg Skillet",
          ja: "ふわとろ那須トマトの卵炒め",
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
            en: "Cook wedged Nasu tomatoes 2 min with a pinch of salt and butter.",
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
    code: "NS-06",
    name: {
      en: "Minamigaoka Cultured Butter",
      ja: "南ヶ丘 牧場手作りバター",
    },
    subtitle: {
      en: "Small-batch golden butter churned from Guernsey cream",
      ja: "ガーンジィ生クリームから少量ずつ練り上げたバター",
    },
    unit: {
      en: "1 tub · 120 g",
      ja: "1個 · 120 g",
    },
    priceJpy: 940,
    seasonTag: {
      en: "Small batch",
      ja: "少量手作り",
    },
    harvestNote: {
      en: "Churned daily · 850 m",
      ja: "毎日仕込み · 標高850 m",
    },
    cookingBarrier: {
      en: "Often saved only for toast, though 10 g finishes any stir-fried Nasu veggie effortlessly.",
      ja: "パン専用と思われがちですが、10g加えるだけで那須野菜炒めが一気にごちそうになります。",
    },
    image: "/images/produce-butter.jpg",
    producerStory: {
      farmerName: {
        en: "Minamigaoka Creamery · Nasu Highland",
        ja: "南ヶ丘牧場 バター工房",
      },
      headline: {
        en: "Clean highland aroma that melts lightly on vegetables",
        ja: "重くならず野菜の香りを引き立てる高原バター",
      },
      body: {
        en: "Slow-churned cream leaves a bright, clean finish—just one teaspoon over roasted Nasu leek or corn chowder brings the ranch straight to your dining table.",
        ja: "ゆっくり練り上げたクリームは後味が軽やか。焼きねぎやチャウダーにひとさじ落とすだけで、那須の牧場の風味が広がります。",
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
          en: "10-Min Nasu Veggie Butter Toss",
          ja: "那須野菜の牧場バター蒸し焼き",
        },
        minutes: 10,
        kidTip: {
          en: "Let kids sprinkle sweet corn and melted butter right before serving.",
          ja: "仕上げのバターのせを子どもに任せると、野菜を進んで食べてくれます。",
        },
        steps: [
          {
            en: "Cut seasonal Nasu veggies into bite-size pieces.",
            ja: "旬の那須野菜を一口大に切ります。",
          },
          {
            en: "Steam-sauté with 2 tbsp water in a covered pan for 5 min.",
            ja: "水大さじ2を加えてフタをし、5分蒸し焼きにします。",
          },
          {
            en: "Turn off heat and toss with 10 g Minamigaoka butter and a pinch of salt.",
            ja: "火を止めて牧場バター10gと塩少々を絡めて完成。",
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
      en: "Creamy Nasu Leek & Ganjii Milk Gratin",
      ja: "那須白美人ねぎとガーンジィミルクのグラタン",
    },
    shortPitch: {
      en: "Sweet seared white leeks baked in velvety Minamigaoka golden milk sauce.",
      ja: "甘く焼いた白美人ねぎを南ヶ丘の濃厚ミルクソースで焼き上げる人気No.1キット。",
    },
    priceJpy: 2480,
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
      { item: { en: "Nasu White Leek (washed & sliced)", ja: "那須白美人ねぎ（カット済）" }, amount: "240 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "Ganjii Golden Milk", ja: "ガーンジィゴールデンミルク" }, amount: "300 ml", origin: { en: "Minamigaoka Farm", ja: "南ヶ丘牧場" } },
      { item: { en: "Minamigaoka Cultured Butter", ja: "牧場手作りバター" }, amount: "20 g", origin: { en: "Minamigaoka Farm", ja: "南ヶ丘牧場" } },
      { item: { en: "Chicken thigh cubes & macaroni", ja: "鶏もも肉・早ゆでマカロニ" }, amount: "320 g" },
      { item: { en: "Mild shredded gouda cheese", ja: "まろやかチーズ" }, amount: "80 g" },
    ],
    steps: [
      { en: "Sauté pre-cut Nasu white leeks and chicken in Minamigaoka butter for 5 min.", ja: "牧場バターで白美人ねぎと鶏肉を5分炒めます。" },
      { en: "Sprinkle included flour, stir 1 min, then pour in 300 ml Ganjii milk and macaroni.", ja: "付属の小麦粉を絡め、ガーンジィミルク300mlとマカロニを加えます。" },
      { en: "Simmer gently 6 min until thick and creamy—no separate boiling pot needed.", ja: "弱中火で6分煮てとろみをつけます（別茹で不要）。" },
      { en: "Top with cheese and bake or broil 7 min until golden brown.", ja: "チーズをのせてトースターまたはオーブンで7分焼いて完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Two Nasu neighbors in one warm dish",
        ja: "友愛の森と南ヶ丘牧場が出会った一皿",
      },
      storyBody: {
        en: "Kenji Takahashi's frost-sweetened white leeks from 480 m meet Minamigaoka's rare Guernsey milk from 850 m up the mountain.",
        ja: "標高480mの高橋さんの白美人ねぎと、標高850mの南ヶ丘牧場のガーンジィミルクが食卓で出会います。",
      },
      questionForKids: {
        en: "Did the Nasu leek taste sweet or spicy? Guess why the milk looks slightly golden!",
        ja: "「白美人ねぎ、甘かった？ミルクがほんのり金色なのはなぜだと思う？」",
      },
    },
  },
  {
    id: "asparagus-pork-rolls",
    code: "KIT-02",
    name: {
      en: "Crispy Nasu Asparagus & Cheese Pork Rolls",
      ja: "那須アスパラのチーズ肉巻きキット",
    },
    shortPitch: {
      en: "Juicy highland asparagus wrapped in tender pork with sweet-savory glaze—kids help roll.",
      ja: "みずみずしい高原アスパラを豚肉とチーズで巻いて焼くだけ。親子で巻く楽しさも。",
    },
    priceJpy: 2280,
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
      { item: { en: "Nasu Highland Asparagus (trimmed)", ja: "那須高原アスパラガス（下処理済）" }, amount: "180 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "Tochigi thin-sliced pork loin", ja: "栃木県産 豚ロース薄切り" }, amount: "280 g", origin: { en: "Nasu Growers", ja: "那須生産者" } },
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
        en: "Picked before sunrise on Nasu Spring Ridge",
        ja: "日の出前に収穫されるアスパラのひみつ",
      },
      storyBody: {
        en: "Farmer Yumi Sato picks every spear at 5:45 AM when morning dew locks sweetness inside the stalks.",
        ja: "佐藤さんは毎朝5時45分に収穫。朝露をまとったアスパラは穂先まで甘みが詰まっています。",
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
      en: "Sweet Nasu Tomato & Shiitake Mild Kid Curry",
      ja: "那須トマトとしいたけのまろやかキッズカレー",
    },
    shortPitch: {
      en: "Dairy-free, gentle vegetable curry naturally sweetened by vine-ripened Nasu tomatoes.",
      ja: "乳製品不使用。完熟トマトの甘みと原木しいたけの旨みだけで仕上げるやさしいカレー。",
    },
    priceJpy: 2180,
    prepMinutes: 20,
    servings: 4,
    kidScore: 5,
    tags: ["dairy-free", "one-pot", "mild", "picky-eater-friendly"],
    allergens: [{ en: "Wheat", ja: "小麦" }],
    produceSlugs: ["nasu-sweet-tomato", "nasu-forest-shiitake"],
    farmIds: ["yuai-no-mori", "kuroiso-growers"],
    image: "/images/kit-curry.jpg",
    ingredientsIncluded: [
      { item: { en: "Nasu Highland Sweet Tomatoes (diced)", ja: "那須高原完熟トマト（ダイス）" }, amount: "350 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "Nasu Log-Grown Shiitake (finely minced)", ja: "那須原木しいたけ（みじん切）" }, amount: "140 g", origin: { en: "Nasu Growers", ja: "那須生産者" } },
      { item: { en: "Ground pork & diced sweet carrot", ja: "豚ひき肉・甘み人参" }, amount: "300 g" },
      { item: { en: "Mild dairy-free spice & apple roux", ja: "乳不使用・甘口りんごカレールー" }, amount: "90 g" },
    ],
    steps: [
      { en: "Brown minced pork, carrot, and finely diced shiitake in one pot for 4 min.", ja: "鍋で豚ひき肉・人参・みじん切りしいたけを4分炒めます。" },
      { en: "Add juicy Nasu tomatoes and 250 ml water; simmer 10 min until tomatoes melt.", ja: "完熟トマトと水250mlを加え、トマトがとろけるまで10分煮込みます。" },
      { en: "Turn heat low, stir in mild apple curry roux until smooth (5 min).", ja: "弱火にして甘口ルーを溶かし、5分とろみをつけます。" },
      { en: "Serve over warm rice—zero spicy heat, full forest umami.", ja: "温かいごはんにかけて完成。きのこが苦手な子も気付きません。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Hidden forest umami from Nasu oak logs",
        ja: "森の原木しいたけが隠れたおいしさの秘密",
      },
      storyBody: {
        en: "Hideo Watanabe's log-grown shiitake melt right into Aoi Nakamura's ripe tomatoes for natural savory richness.",
        ja: "渡辺さんの原木しいたけと中村さんの完熟トマトが溶け合い、砂糖なしでも深いコクが生まれます。",
      },
      questionForKids: {
        en: "Can you spot the secret forest ingredient hiding inside tonight's sweet curry?",
        ja: "「今日の甘いカレーの中に、森で育ったひみつの食材が隠れているよ。どれかな？」",
      },
    },
  },
  {
    id: "leek-teriyaki-bowl",
    code: "KIT-04",
    name: {
      en: "Sweet Nasu Leek Teriyaki Chicken Bowl",
      ja: "白美人ねぎの甘辛照り焼きチキン丼キット",
    },
    shortPitch: {
      en: "15-minute weeknight hero: seared golden Nasu leeks & tender glazed chicken over rice.",
      ja: "平日15分の味方。とろ甘に焼いた白美人ねぎと照り焼きチキンのボリューム丼。",
    },
    priceJpy: 2080,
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
      { item: { en: "Nasu White Leek (3 cm coins)", ja: "那須白美人ねぎ（3cmカット）" }, amount: "260 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "Bite-size chicken thigh", ja: "ひと口大 鶏もも肉" }, amount: "340 g" },
      { item: { en: "Nasu honey-teriyaki sauce", ja: "那須はちみつ照り焼きダレ" }, amount: "80 ml" },
      { item: { en: "Toasted sesame & nori topping", ja: "煎りごま・刻みのり" }, amount: "15 g" },
    ],
    steps: [
      { en: "Sear chicken skin-side down in a skillet for 4 min until golden.", ja: "フライパンで鶏肉を皮目から4分こんがり焼きます。" },
      { en: "Add Nasu white leek coins beside the chicken; cover and cook 4 min.", ja: "空いたところに白美人ねぎを並べ、フタをして4分蒸し焼きにします。" },
      { en: "Pour in honey-teriyaki sauce and bubble 2 min until glossy.", ja: "はちみつ照り焼きダレを加え、照りが出るまで2分絡めます。" },
      { en: "Pile onto bowls of rice and let kids sprinkle sesame and nori.", ja: "ごはんにのせ、ごまとのりを散らして完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Why Nasu leeks sear like sweet marshmallows",
        ja: "焼くととろける白美人ねぎの秘密",
      },
      storyBody: {
        en: "Grown in soft volcanic soil at Takaku Field #4, these stalks caramelize quickly without turning tough.",
        ja: "高久第4圃場のふかふか火山灰土で育った白美人ねぎは、焼くだけで中がとろとろになります。",
      },
      questionForKids: {
        en: "Which piece got sweeter in the pan—the chicken or the caramelized Nasu leek?",
        ja: "「フライパンで焼いたねぎとお肉、どっちが甘くなったかな？」",
      },
    },
  },
  {
    id: "golden-milk-chowder",
    code: "KIT-05",
    name: {
      en: "Minamigaoka Milk Corn & Veggie Chowder Kit",
      ja: "南ヶ丘ミルクの濃厚コーンチャウダーキット",
    },
    shortPitch: {
      en: "Velvety ranch milk chowder with sweet Nasu tomatoes, corn, and warm buttered rolls.",
      ja: "ガーンジィミルクと牧場バターで煮込む濃厚チャウダー。焼きたて風ロールパン付き。",
    },
    priceJpy: 1980,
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
      { item: { en: "Ganjii Golden Milk", ja: "ガーンジィゴールデンミルク" }, amount: "400 ml", origin: { en: "Minamigaoka Farm", ja: "南ヶ丘牧場" } },
      { item: { en: "Minamigaoka Cultured Butter", ja: "牧場手作りバター" }, amount: "20 g", origin: { en: "Minamigaoka Farm", ja: "南ヶ丘牧場" } },
      { item: { en: "Sweet corn, diced potato & Nasu tomato", ja: "スイートコーン・じゃがいも・那須トマト" }, amount: "320 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "4 soft highland milk rolls", ja: "高原ミルクパン（4個）" }, amount: "180 g" },
    ],
    steps: [
      { en: "Melt half the Minamigaoka butter; sauté diced potato, onion, and corn 4 min.", ja: "牧場バター半量でじゃがいも・玉ねぎ・コーンを4分炒めます。" },
      { en: "Add 150 ml water and simmer 5 min until potatoes are tender.", ja: "水150mlを加えて5分煮てじゃがいもを柔らかくします。" },
      { en: "Pour in 400 ml Ganjii Golden Milk and diced tomato; warm gently 4 min (do not boil).", ja: "ガーンジィミルク400mlとトマトを加え、沸騰させずに4分温めます。" },
      { en: "Warm the rolls with remaining butter and serve together.", ja: "残りのバターで温めたミルクパンを添えて完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Direct from 850 m up the Nasu mountain pasture",
        ja: "標高850m・南ヶ丘牧場の朝の味",
      },
      storyBody: {
        en: "The same golden milk families sip after visiting Minamigaoka Farm arrives chilled to anchor a cozy weeknight soup.",
        ja: "旅行先で飲んだあの濃厚ミルクが、平日の夜に家族を温めるスープとして自宅に届きます。",
      },
      questionForKids: {
        en: "Remember the cows at Nasu? What color are Guernsey cows compared to black-and-white cows?",
        ja: "「南ヶ丘牧場のガーンジィ牛は、白黒じゃなくて何色の牛さんだったかな？」",
      },
    },
  },
  {
    id: "nasu-rainbow-gyoza",
    code: "KIT-06",
    name: {
      en: "Nasu Veggie Rainbow Gyoza Kit",
      ja: "那須野菜の彩りぎょうざキット",
    },
    shortPitch: {
      en: "Interactive weekend family cooking: pre-chopped Nasu leek, shiitake, asparagus & crispy wrappers.",
      ja: "週末に家族で包む体験型キット。刻み済みの那須野菜3種で手軽にパリパリ餃子。",
    },
    priceJpy: 2380,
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
      { item: { en: "Finely chopped Nasu leek, shiitake & asparagus", ja: "刻み那須野菜ミックス（ねぎ・しいたけ・アスパラ）" }, amount: "260 g", origin: { en: "Yuai no Mori", ja: "友愛の森" } },
      { item: { en: "Seasoned Tochigi pork filling base", ja: "味付け済み栃木豚あん" }, amount: "260 g", origin: { en: "Nasu Growers", ja: "那須生産者" } },
      { item: { en: "32 crisp gyoza wrappers", ja: "パリッと餃子の皮（32枚）" }, amount: "200 g" },
      { item: { en: "Mild citrus-soy dipping sauce", ja: "まろやか柚子ぽん酢" }, amount: "60 ml" },
    ],
    steps: [
      { en: "Knead the pre-chopped Nasu veggies into the seasoned pork in one bowl (2 min).", ja: "ボウルで刻み那須野菜と味付け豚あんを2分よく混ぜます。" },
      { en: "Gather the family at the table to fold 32 gyoza together (10 min).", ja: "家族みんなで食卓を囲み、32個の皮に包みます（約10分）。" },
      { en: "Arrange in an oiled skillet, brown 2 min, add 80 ml water, cover and steam 5 min.", ja: "フライパンに並べて2分焼き、水80mlを加えてフタをし5分蒸し焼き。" },
      { en: "Uncover 2 min until bottoms turn crispy golden brown.", ja: "フタを外して2分水分を飛ばし、羽根パリパリで完成。" },
    ],
    dinnerTalk: {
      storyTitle: {
        en: "Three Tochigi farms folded into every bite",
        ja: "3つの那須生産者の野菜をひと包みに",
      },
      storyBody: {
        en: "Tochigi is famous for gyoza—this kit fills every wrapper with Nasu highland veggies so kids taste the harvest they folded themselves.",
        ja: "餃子どころ栃木ならではの体験キット。自分で包んだ那須野菜なら、いつもより美味しく感じられます。",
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
    sourceName: { en: "Takaku Local Farm", ja: "高久 地元農家" },
    name: { en: "Curved Nasu White Leeks", ja: "曲がり那須白美人ねぎ（規格外）" },
    unit: "240 g",
    reasonTag: { en: "Imperfect shape", ja: "規格外・曲がり" },
    discountPct: 30,
    wasteSavedG: 240,
    stock: "in_stock",
    mapX: 0.28,
    mapY: 0.52,
  },
  {
    id: "sup-asparagus",
    sourceType: "farmer_surplus",
    sourceName: { en: "Spring Ridge Grower", ja: "那須高原ハウス農家" },
    name: { en: "Mixed-Length Highland Asparagus", ja: "サイズ不揃いアスパラガス" },
    unit: "180 g",
    reasonTag: { en: "Mixed size surplus", ja: "サイズ不揃い" },
    discountPct: 25,
    wasteSavedG: 180,
    stock: "in_stock",
    mapX: 0.38,
    mapY: 0.36,
  },
  {
    id: "sup-tomato",
    sourceType: "farmer_surplus",
    sourceName: { en: "Yuai no Mori Co-op", ja: "友愛の森 生産者直売" },
    name: { en: "Ripe Vine Tomatoes (Slightly Soft)", ja: "完熟トマト（加熱調理向け）" },
    unit: "350 g",
    reasonTag: { en: "Same-day ripe surplus", ja: "当日完熟ロス削減" },
    discountPct: 35,
    wasteSavedG: 350,
    stock: "in_stock",
    mapX: 0.34,
    mapY: 0.62,
  },
  {
    id: "sup-shiitake",
    sourceType: "farmer_surplus",
    sourceName: { en: "Nasu Oak Woods Farm", ja: "那須原木しいたけ農園" },
    name: { en: "Odd-Cap Log Shiitake", ja: "傘欠け原木しいたけ" },
    unit: "140 g",
    reasonTag: { en: "Cosmetic cap chip", ja: "傘の欠け（味同等）" },
    discountPct: 30,
    wasteSavedG: 140,
    stock: "in_stock",
    mapX: 0.52,
    mapY: 0.72,
  },
  {
    id: "sup-milk",
    sourceType: "supermarket",
    sourceName: { en: "Green Mart Supermarket", ja: "グリーンマート スーパー" },
    name: { en: "Ganjii Golden Milk (2-Day Date)", ja: "ガーンジィミルク（賞味期限間近）" },
    unit: "400 ml",
    reasonTag: { en: "Supermarket surplus", ja: "スーパー在庫活用" },
    discountPct: 25,
    wasteSavedG: 400,
    stock: "in_stock",
    mapX: 0.66,
    mapY: 0.34,
  },
  {
    id: "sup-pork",
    sourceType: "supermarket",
    sourceName: { en: "Station Fresh Mart", ja: "駅前フレッシュマート" },
    name: { en: "Tochigi Pork & Chicken Packs", ja: "栃木県産 豚・鶏肉（当日余剰）" },
    unit: "300 g",
    reasonTag: { en: "Same-day inventory", ja: "当日スーパー在庫" },
    discountPct: 20,
    wasteSavedG: 300,
    stock: "in_stock",
    mapX: 0.74,
    mapY: 0.58,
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
      en: "Central Station North Exit Refrigerated Locker",
      ja: "中央駅 北口 冷蔵セルフピックアップロッカー",
    },
    area: { en: "Beside Ticket Gate B · 1 min walk", ja: "北口改札すぐ横・徒歩1分" },
    hours: "17:00–23:00",
    availableLockers: 14,
    mapX: 0.78,
    mapY: 0.44,
  },
  {
    id: "locker-west-station",
    type: "station",
    name: {
      en: "West Gate Commuter Station Locker",
      ja: "西口 駅前通勤ロッカー（冷蔵）",
    },
    area: { en: "Bus Rotary Entrance · 2 min walk", ja: "バスロータリー入口・徒歩2分" },
    hours: "17:00–22:30",
    availableLockers: 9,
    mapX: 0.22,
    mapY: 0.38,
  },
  {
    id: "locker-green-mart",
    type: "supermarket",
    name: {
      en: "Green Mart Supermarket Pickup Locker",
      ja: "グリーンマート 店頭冷蔵ロッカー",
    },
    area: { en: "Parking Lot Side · Drive-by pickup", ja: "駐車場側入口・車でも受取可" },
    hours: "16:30–22:00",
    availableLockers: 18,
    mapX: 0.66,
    mapY: 0.34,
  },
];

export type FulfillmentType = "delivery" | "locker" | "takeaway";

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
    feeJpy: 650,
  },
  {
    id: "locker",
    label: { en: "Locker pickup service", ja: "冷蔵ロッカー受取" },
    subLabel: {
      en: "Self-pickup at a nearby station or supermarket locker (¥0 fee)",
      ja: "駅やスーパーの冷蔵ロッカーで帰り道に受取（送料¥0）",
    },
    feeJpy: 0,
  },
  {
    id: "takeaway",
    label: { en: "Take away from supermarket", ja: "スーパー店頭受取（セルフ）" },
    subLabel: {
      en: "Pick up yourself from a nearby supermarket fresh counter (¥0 fee)",
      ja: "お近くのスーパー店頭カウンターで直接お受け取り（送料¥0）",
    },
    feeJpy: 0,
  },
];

export function calcFulfillmentFeeJpy(type: FulfillmentType): number {
  return FULFILLMENT_MODES.find((m) => m.id === type)?.feeJpy ?? 0;
}

export function resolveFulfillmentType(input: {
  fulfillmentType?: FulfillmentType;
  lockerId?: string;
  supermarketId?: string;
}): FulfillmentType {
  if (input.fulfillmentType) return input.fulfillmentType;
  if (input.supermarketId) return "takeaway";
  if (input.lockerId) return "locker";
  return "delivery";
}

export function getOrderDestinationLabel(
  order: {
    lockerId?: string;
    supermarketId?: string;
    lockerName?: string;
    supermarketName?: string;
    address: string;
  },
  locale: Locale
): string {
  const locker = order.lockerId ? getLockerById(order.lockerId) : undefined;
  if (locker) return locker.name[locale];
  const supermarket = order.supermarketId
    ? getSupermarketById(order.supermarketId)
    : undefined;
  if (supermarket) return supermarket.name[locale];
  return order.lockerName ?? order.supermarketName ?? order.address;
}

export interface SupermarketCounter {
  id: string;
  name: LocalizedText;
  area: LocalizedText;
  hours: string;
  surplusPartnerTag: LocalizedText;
  mapX: number;
  mapY: number;
}

export const SUPERMARKET_COUNTERS: SupermarketCounter[] = [
  {
    id: "sm-green-mart",
    name: { en: "Green Mart Supermarket", ja: "グリーンマート スーパー" },
    area: {
      en: "0.4 km · 5 min walk · Fresh Service Desk",
      ja: "0.4 km・徒歩5分・生鮮サービスカウンター",
    },
    hours: "16:00–22:00",
    surplusPartnerTag: {
      en: "Supplies Ganjii milk & chilled produce",
      ja: "牛乳・生鮮余剰食材の連携店舗",
    },
    mapX: 0.66,
    mapY: 0.34,
  },
  {
    id: "sm-station-fresh",
    name: { en: "Station Fresh Mart", ja: "駅前フレッシュマート" },
    area: {
      en: "0.2 km · 2 min from Station Exit · Chilled Shelf B",
      ja: "0.2 km・駅改札から2分・冷蔵棚B",
    },
    hours: "16:30–23:00",
    surplusPartnerTag: {
      en: "Supplies Tochigi pork & evening packs",
      ja: "精肉・夕方の余剰在庫の連携店舗",
    },
    mapX: 0.74,
    mapY: 0.58,
  },
];

export const EVENING_LOCKER_SLOTS = [
  "17:30–19:00",
  "19:00–20:30",
  "20:30–22:00",
] as const;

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

export function getSupermarketById(id: string): SupermarketCounter | undefined {
  return SUPERMARKET_COUNTERS.find((s) => s.id === id);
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
