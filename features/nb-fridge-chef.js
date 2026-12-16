/* ============================================================================
 * NourishBitfe Organics — USP Showcase: AI Fridge-to-Table Chef (nb-fridge-chef.js)
 * Lazy-loaded on demand (0 KB on initial page load).
 * Features:
 *   - Photo capture/upload with client-side Canvas compression (<= 800px JPEG 0.75)
 *   - 12 1-tap ingredient chips + custom text input + TDEE/Allergen sync
 *   - Real Supabase Edge Function ("nb-ai-nutrition", mode: "fridge_chef", 22s timeout)
 *     + Smart 10-Recipe Eat-Clean Fallback (diacritic-insensitive & allergen-safe)
 *   - Video tutorial (configurable YouTube ID map + safe YouTube search link)
 *   - Hands-free step-by-step cooking mode, per-step MM:SS countdown timer + chime,
 *     Web Speech API voice readout, Shop missing-ingredient upsell & Food Diary log
 *   - 5 languages (vi, en, zh, ko, ja), 0 WebGL contexts, 0px mobile overflow
 * ============================================================================ */
(function () {
  "use strict";

  const M2 = window.NBM2;
  if (!M2 || (M2.modules.fridgeChef && typeof M2.openFridgeChef === "function")) return;
  M2.modules.fridgeChef = true;

  // Cấu hình Video ID YouTube (chỉ cần dán YouTube Video ID 11 ký tự thật vào là tự bật iframe trong modal)
  window.NB_FRIDGE_VIDEO_MAP = Object.assign({
    salmon: "",
    chicken: "",
    shrimp: "",
    avocado: "",
    quinoa: "",
    egg: "",
    smoothie: "",
    veggie: "",
    granola: ""
  }, window.NB_FRIDGE_VIDEO_MAP || {});

  const GUEST_DIARY_KEY = "nb_m2_guest_diary_v1";
  const SPEECH_LOCALE = { vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" };

  const CHIPS = [
    { id: "chicken", kw: "uc ga chicken ga", vi: "Ức gà", en: "Chicken breast", zh: "鸡胸肉", ko: "닭가슴살", ja: "鶏むね肉" },
    { id: "salmon", kw: "ca hoi salmon ca", vi: "Cá hồi", en: "Salmon", zh: "三文鱼", ko: "연어", ja: "サーモン" },
    { id: "shrimp", kw: "tom shrimp hai san", vi: "Tôm tươi", en: "Fresh shrimp", zh: "鲜虾", ko: "생새우", ja: "えび" },
    { id: "egg", kw: "trung egg", vi: "Trứng gà", en: "Eggs", zh: "鸡蛋", ko: "달걀", ja: "卵" },
    { id: "avocado", kw: "bo hass avocado", vi: "Bơ Hass", en: "Hass Avocado", zh: "牛油果", ko: "아보카도", ja: "アボカド" },
    { id: "kale", kw: "cai kale rau xanh xalach salad", vi: "Cải Kale / Rau xanh", en: "Kale / Greens", zh: "羽衣甘蓝/绿叶菜", ko: "케일 / 채소", ja: "ケール・葉野菜" },
    { id: "tomato", kw: "ca chua bi tomato", vi: "Cà chua bi", en: "Cherry tomato", zh: "圣女果", ko: "방울토마토", ja: "ミニトマト" },
    { id: "oats", kw: "gao lut yen mach oats brown rice", vi: "Gạo lứt / Yến mạch", en: "Brown rice / Oats", zh: "糙米/燕麦", ko: "현미 / 귀리", ja: "玄米・オートミール" },
    { id: "quinoa", kw: "hat quinoa diem mach", vi: "Hạt Quinoa", en: "Quinoa", zh: "藜麦", ko: "퀴노아", ja: "キヌア" },
    { id: "tofu", kw: "dau hu non tofu dau nanh", vi: "Đậu hũ non", en: "Silken tofu", zh: "嫩豆腐", ko: "연두부", ja: "絹ごし豆腐" },
    { id: "almonds", kw: "hanh nhan hat almonds nuts", vi: "Hạnh nhân / Hạt", en: "Almonds / Nuts", zh: "巴旦木/坚果", ko: "아몬드 / 견과", ja: "アーモンド・ナッツ" },
    { id: "fruit", kw: "chuoi trai cay tao berry banana", vi: "Chuối / Trái cây", en: "Banana / Fruit", zh: "香蕉/水果", ko: "바나나 / 과일", ja: "バナナ・果物" }
  ];

  // 10 Eat-Clean Fallback Recipes (allergen-tagged for strict filtering)
  const FALLBACK_RECIPES = [
    {
      id: "fc_salmon_avocado",
      video_topic: "salmon",
      youtube_query: "healthy pan seared salmon avocado kale bowl recipe",
      tags: ["ca hoi", "salmon", "bo", "avocado", "kale", "rau", "gao lut", "quinoa", "ca chua"],
      allergens: ["fish", "seafood"],
      shop_keywords: ["ca hoi", "olive", "gao lut", "quinoa"],
      time_min: 15,
      kcal: 495, protein_g: 34, carbs_g: 32, fat_g: 24,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Bowl Cá Hồi Áp Chảo Bơ Hass & Cải Kale",
        en: "Pan-Seared Salmon, Hass Avocado & Kale Bowl",
        zh: "香煎三文鱼牛油果羽衣甘蓝碗",
        ko: "팬 시어드 연어 아보카도 케일 볼",
        ja: "サーモンとアボカド・ケールのグリルボウル"
      },
      ingredients: [
        { k: "salmon", vi: "Phi lê cá hồi (150g)", en: "Salmon fillet (150g)", zh: "三文鱼柳 (150g)", ko: "연어 필렛 (150g)", ja: "サーモン切り身 (150g)" },
        { k: "avocado", vi: "Bơ Hass (1/2 quả)", en: "Hass Avocado (1/2)", zh: "牛油果 (半个)", ko: "아보카도 (1/2개)", ja: "アボカド (1/2個)" },
        { k: "kale", vi: "Cải Kale / Rau xanh (80g)", en: "Kale / Greens (80g)", zh: "羽衣甘蓝 (80g)", ko: "케일 / 채소 (80g)", ja: "ケール・葉野菜 (80g)" },
        { k: "oats", vi: "Gạo lứt hoặc Quinoa chín (100g)", en: "Cooked brown rice / quinoa (100g)", zh: "熟糙米或藜麦 (100g)", ko: "익힌 현미/퀴노아 (100g)", ja: "玄米またはキヌア (100g)" },
        { k: "olive_oil", vi: "Dầu ô-liu nguyên chất & chanh", en: "Extra-virgin olive oil & lemon", zh: "特级初榨橄榄油与柠檬", ko: "엑스트라버진 올리브유 & 레몬", ja: "オリーブオイル＆レモン" }
      ],
      steps: [
        { timer_sec: 120, vi: "Thấm khô cá hồi, ướp nhẹ muối hồng, tiêu đen và 1 thìa dầu ô-liu trong 2 phút.", en: "Pat salmon dry, season with sea salt, black pepper, and 1 tsp olive oil for 2 mins.", zh: "吸干三文鱼水分，用海盐、黑胡椒和1茶匙橄榄油腌制2分钟。", ko: "연어 물기를 닦고 소금, 후추, 올리브유 1작은술로 2분간 밑간합니다.", ja: "サーモンの水気を拭き、塩・黒胡椒・オリーブ油小さじ1で2分下味をつけます。" },
        { timer_sec: 240, vi: "Áp chảo mặt da cá hồi ở lửa vừa 4 phút đến khi giòn vàng, sau đó lật mặt thêm 2 phút.", en: "Sear salmon skin-side down over medium heat for 4 mins until crisp, then flip for 2 mins.", zh: "中火将鱼皮朝下煎4分钟至金黄酥脆，翻面再煎2分钟。", ko: "중불에서 껍질 쪽을 4분간 바삭하게 굽고 뒤집어 2분 더 익힙니다.", ja: "中火で皮目から4分焼き、裏返してさらに2分焼きます。" },
        { timer_sec: 90, vi: "Bóp nhẹ cải Kale với vài giọt chanh và dầu ô-liu trong 90 giây để rau mềm ngọt.", en: "Massage kale with lemon juice and olive oil for 90s until tender and bright.", zh: "用柠檬汁和橄榄油轻揉羽衣甘蓝90秒使其软嫩。", ko: "케일에 레몬즙과 올리브유를 넣고 90초간 부드럽게 버무립니다.", ja: "ケールにレモン汁とオリーブ油を揉み込み90秒ほど馴染ませます。" },
        { timer_sec: 0, vi: "Xếp cơm gạo lứt/quinoa, cải Kale, lát bơ Hass và cá hồi ra tô, rắc mè rang thưởng thức.", en: "Assemble brown rice/quinoa, kale, sliced avocado, and salmon in a bowl. Serve warm.", zh: "将糙米/藜麦、羽衣甘蓝、牛油果片和三文鱼装碗即可享用。", ko: "현미/퀴노아, 케일, 아보카도 슬라이스, 연어를 볼에 담아 완성합니다.", ja: "玄米・ケール・アボカド・サーモンを盛り付けて完成です。" }
      ]
    },
    {
      id: "fc_chicken_kale",
      video_topic: "chicken",
      youtube_query: "high protein grilled chicken breast kale salad eat clean",
      tags: ["uc ga", "chicken", "kale", "rau", "ca chua", "bo", "avocado", "hanh nhan"],
      allergens: [],
      shop_keywords: ["uc ga", "kale", "olive", "mat ong"],
      time_min: 16,
      kcal: 410, protein_g: 38, carbs_g: 22, fat_g: 16,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Ức Gà Áp Chảo Thảo Mộc & Salad Cải Kale",
        en: "Herb-Crusted Chicken Breast & Kale Salad",
        zh: "香草煎鸡胸肉羽衣甘蓝沙拉",
        ko: "허브 닭가슴살 & 케일 샐러드",
        ja: "ハーブグリルチキンとケールのサラダ"
      },
      ingredients: [
        { k: "chicken", vi: "Ức gà phi lê (160g)", en: "Chicken breast (160g)", zh: "鸡胸肉 (160g)", ko: "닭가슴살 (160g)", ja: "鶏むね肉 (160g)" },
        { k: "kale", vi: "Cải Kale / Xà lách (100g)", en: "Kale / Mixed greens (100g)", zh: "羽衣甘蓝/生菜 (100g)", ko: "케일 / 믹스 채소 (100g)", ja: "ケール・ミックスリーフ (100g)" },
        { k: "tomato", vi: "Cà chua bi (8 quả)", en: "Cherry tomatoes (8 pcs)", zh: "圣女果 (8颗)", ko: "방울토마토 (8개)", ja: "ミニトマト (8個)" },
        { k: "avocado", vi: "Bơ Hass (1/3 quả)", en: "Hass Avocado (1/3)", zh: "牛油果 (1/3个)", ko: "아보카도 (1/3개)", ja: "アボカド (1/3個)" },
        { k: "dressing", vi: "Mật ong & mù tạt vàng (1 thìa)", en: "Honey mustard dressing (1 tbsp)", zh: "蜂蜜芥末酱 (1勺)", ko: "허니 머스터드 드레싱 (1큰술)", ja: "ハニーマスタード (大さじ1)" }
      ],
      steps: [
        { timer_sec: 120, vi: "Khứa nhẹ mặt ức gà, ướp lá thơm, tỏi băm và 1 thìa dầu ô-liu trong 2 phút.", en: "Score chicken breast lightly and rub with herbs, garlic, and olive oil for 2 mins.", zh: "鸡胸肉轻划几刀，用香草、蒜末和橄榄油腌制2分钟。", ko: "닭가슴살에 칼집을 내어 허브, 마늘, 올리브유로 2분간 밑간합니다.", ja: "鶏むね肉に切れ目を入れ、ハーブ・にんにく・オリーブ油で2分下味をつけます。" },
        { timer_sec: 300, vi: "Áp chảo ức gà lửa vừa 5 phút mỗi mặt cho chín mọng không bị khô.", en: "Pan-sear chicken 5 mins per side over medium heat until juicy and golden.", zh: "中火每面煎5分钟至金黄多汁。", ko: "중불에서 앞뒤로 각 5분씩 촉촉하게 구워냅니다.", ja: "中火で片面5分ずつ、ジューシーに焼き上げます。" },
        { timer_sec: 120, vi: "Để thịt nghỉ 2 phút trên thớt rồi thái lát xéo giữ trọn nước ngọt.", en: "Rest chicken 2 mins before slicing diagonally to lock in juices.", zh: "静置2分钟锁住肉汁后再斜切。", ko: "2분간 레스팅 후 먹기 좋게 어슷 썰기합니다.", ja: "2分休ませて肉汁を閉じ込めてから削ぎ切りにします。" },
        { timer_sec: 0, vi: "Trộn rau xanh, cà chua bi, bơ Hass với sốt mật ong và xếp ức gà lên trên.", en: "Toss greens, cherry tomatoes, and avocado with dressing, then top with chicken.", zh: "将绿叶菜、圣女果、牛油果拌酱，铺上鸡胸肉即可。", ko: "채소와 토마토, 아보카도를 드레싱에 버무린 뒤 닭가슴살을 올립니다.", ja: "野菜・トマト・アボカドを和えて鶏むね肉をのせて完成です。" }
      ]
    },
    {
      id: "fc_shrimp_quinoa",
      video_topic: "shrimp",
      youtube_query: "garlic butter shrimp quinoa bowl healthy recipe",
      tags: ["tom", "shrimp", "quinoa", "ca chua", "bo", "avocado", "kale"],
      allergens: ["crustaceans", "shellfish", "seafood"],
      shop_keywords: ["tom", "quinoa", "olive"],
      time_min: 12,
      kcal: 430, protein_g: 31, carbs_g: 38, fat_g: 16,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Tôm Áp Chảo Tỏi Chanh & Hạt Quinoa",
        en: "Garlic Lemon Seared Shrimp & Quinoa Bowl",
        zh: "蒜香柠檬煎虾藜麦碗",
        ko: "갈릭 레몬 쉬림프 퀴노아 볼",
        ja: "ガーリックレモンシュリンプ＆キヌアボウル"
      },
      ingredients: [
        { k: "shrimp", vi: "Tôm tươi bóc vỏ (150g)", en: "Peeled fresh shrimp (150g)", zh: "去壳鲜虾 (150g)", ko: "손질 생새우 (150g)", ja: "むきえび (150g)" },
        { k: "quinoa", vi: "Hạt Quinoa nấu chín (110g)", en: "Cooked quinoa (110g)", zh: "熟藜麦 (110g)", ko: "익힌 퀴노아 (110g)", ja: "茹でキヌア (110g)" },
        { k: "tomato", vi: "Cà chua bi bổ đôi (8 quả)", en: "Halved cherry tomatoes (8 pcs)", zh: "对半切圣女果 (8颗)", ko: "방울토마토 (8개)", ja: "ミニトマト (8個)" },
        { k: "avocado", vi: "Bơ Hass cắt khối (1/2 quả)", en: "Diced Hass avocado (1/2)", zh: "牛油果丁 (半个)", ko: "큐브 아보카도 (1/2개)", ja: "角切りアボカド (1/2個)" }
      ],
      steps: [
        { timer_sec: 180, vi: "Áp chảo tôm với tỏi băm và 1 thìa dầu ô-liu trong 3 phút đến khi tôm chuyển hồng cam.", en: "Sear shrimp with minced garlic and olive oil for 3 mins until pink and curled.", zh: "用蒜末和橄榄油煎虾3分钟至卷曲变红。", ko: "다진 마늘과 올리브유에 새우를 3분간 붉어질 때까지 볶습니다.", ja: "にんにくとオリーブ油でえびを3分ほど色よく焼きます。" },
        { timer_sec: 60, vi: "Cho cà chua bi vào đảo nhanh 1 phút cùng nước cốt 1/2 quả chanh tươi.", en: "Add cherry tomatoes and sear 1 min with fresh juice of half a lemon.", zh: "加入圣女果和半个柠檬汁快炒1分钟。", ko: "방울토마토와 레몬즙을 넣고 1분간 가볍게 볶습니다.", ja: "ミニトマトとレモン汁を加え1分さっと炒めます。" },
        { timer_sec: 0, vi: "Xếp Quinoa làm nền, thêm tôm, cà chua, bơ Hass và rau thơm tươi.", en: "Spoon quinoa into a bowl, top with shrimp, tomatoes, avocado, and herbs.", zh: "以藜麦打底，铺上鲜虾、番茄、牛油果和香草即可。", ko: "퀴노아 위에 새우, 토마토, 아보카도를 올려 완성합니다.", ja: "キヌアの上にえび・トマト・アボカドを盛り付けて完成です。" }
      ]
    },
    {
      id: "fc_egg_avocado",
      video_topic: "egg",
      youtube_query: "avocado poached egg kale breakfast bowl",
      tags: ["trung", "egg", "bo", "avocado", "kale", "ca chua", "oats", "gao lut"],
      allergens: ["eggs"],
      shop_keywords: ["quinoa", "granola", "olive"],
      time_min: 10,
      kcal: 380, protein_g: 19, carbs_g: 24, fat_g: 23,
      diff: { vi: "Siêu nhanh", en: "Quick", zh: "快手", ko: "초간단", ja: "時短" },
      title: {
        vi: "Tô Bơ Hass Trứng Lòng Đào & Cà Chua Bi",
        en: "Soft-Boiled Egg, Hass Avocado & Tomato Bowl",
        zh: "溏心蛋牛油果圣女果能量碗",
        ko: "반숙란 아보카도 토마토 볼",
        ja: "半熟卵とアボカドのパワーボウル"
      },
      ingredients: [
        { k: "egg", vi: "Trứng gà hữu cơ (2 quả)", en: "Organic eggs (2)", zh: "有机鸡蛋 (2个)", ko: "유기농 달걀 (2개)", ja: "有機卵 (2個)" },
        { k: "avocado", vi: "Bơ Hass chín (1/2 quả)", en: "Ripe Hass avocado (1/2)", zh: "熟牛油果 (半个)", ko: "아보카도 (1/2개)", ja: "アボカド (1/2個)" },
        { k: "kale", vi: "Rau xanh / Cải Kale (70g)", en: "Kale / Greens (70g)", zh: "绿叶菜 (70g)", ko: "케일 / 채소 (70g)", ja: "葉野菜 (70g)" },
        { k: "tomato", vi: "Cà chua bi (6 quả)", en: "Cherry tomatoes (6 pcs)", zh: "圣女果 (6颗)", ko: "방울토마토 (6개)", ja: "ミニトマト (6個)" }
      ],
      steps: [
        { timer_sec: 390, vi: "Luộc trứng trong nước sôi liu riu đúng 6 phút 30 giây để lòng đào sánh mịn.", en: "Simmer eggs for exactly 6 mins 30 secs for jammy soft-boiled yolks.", zh: "水微沸后煮鸡蛋6分30秒得到流心溏心蛋。", ko: "끓는 물에 달걀을 정확히 6분 30초 삶아 촉촉한 반숙으로 만듭니다.", ja: "沸騰したお湯で卵を6分30秒茹でて半熟にします。" },
        { timer_sec: 60, vi: "Ngâm trứng vào tô nước đá 1 phút để bóc vỏ siêu mịn.", en: "Transfer eggs to an ice bath for 1 min for effortless peeling.", zh: "捞出放入冰水浸泡1分钟更易剥壳。", ko: "찬물에 1분간 담가 껍질을 깔끔하게 깝니다.", ja: "氷水に1分浸して殻をむきやすくします。" },
        { timer_sec: 0, vi: "Xếp rau xanh, cà chua bi, bơ lát và trứng cắt đôi, rắc tiêu đen & dầu ô-liu.", en: "Arrange greens, tomatoes, sliced avocado, and halved eggs; drizzle olive oil.", zh: "铺好蔬菜、番茄、牛油果和切半鸡蛋，淋橄榄油撒黑胡椒。", ko: "채소, 토마토, 아보카도, 반숙란을 담고 올리브유와 후추를 뿌립니다.", ja: "野菜・トマト・アボカド・卵を盛り、オリーブ油と黒胡椒をかけて完成です。" }
      ]
    },
    {
      id: "fc_tofu_quinoa",
      video_topic: "quinoa",
      youtube_query: "crispy tofu quinoa avocado vegan buddha bowl",
      tags: ["dau hu", "tofu", "quinoa", "kale", "rau", "bo", "avocado", "hanh nhan", "ca chua"],
      allergens: ["soy"],
      shop_keywords: ["quinoa", "rau", "olive"],
      time_min: 15,
      kcal: 420, protein_g: 22, carbs_g: 42, fat_g: 18,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Buddha Bowl Đậu Hũ Áp Chảo, Quinoa & Bơ",
        en: "Crispy Tofu, Quinoa & Avocado Buddha Bowl",
        zh: "香煎豆腐藜麦牛油果佛陀碗",
        ko: "크리스피 두부 퀴노아 아보카도 볼",
        ja: "焼き豆腐とキヌア・アボカドのブッダボウル"
      },
      ingredients: [
        { k: "tofu", vi: "Đậu hũ non/chắc cắt khối (150g)", en: "Cubed tofu (150g)", zh: "豆腐块 (150g)", ko: "두부 큐브 (150g)", ja: "豆腐 (150g)" },
        { k: "quinoa", vi: "Hạt Quinoa chín (120g)", en: "Cooked quinoa (120g)", zh: "熟藜麦 (120g)", ko: "익힌 퀴노아 (120g)", ja: "茹でキヌア (120g)" },
        { k: "kale", vi: "Cải Kale / Rau củ (90g)", en: "Kale / Veggies (90g)", zh: "羽衣甘蓝/蔬菜 (90g)", ko: "케일 / 채소 (90g)", ja: "ケール・野菜 (90g)" },
        { k: "almonds", vi: "Hạnh nhân lát rang (15g)", en: "Toasted sliced almonds (15g)", zh: "烤杏仁片 (15g)", ko: "구운 슬라이스 아몬드 (15g)", ja: "ローストアーモンド (15g)" }
      ],
      steps: [
        { timer_sec: 240, vi: "Áp chảo đậu hũ với ít dầu ô-liu 4 phút đến khi vàng giòn các mặt.", en: "Pan-sear tofu cubes with olive oil for 4 mins until golden and crisp.", zh: "用少量橄榄油煎豆腐块4分钟至表面金黄。", ko: "올리브유를 두른 팬에 두부를 4분간 노릇하게 굽습니다.", ja: "オリーブ油で豆腐を4分ほどきつね色に焼きます。" },
        { timer_sec: 90, vi: "Đảo nhanh rau xanh & cà chua bi trong 90 giây với chút nước tương thanh.", en: "Flash-sauté greens and tomatoes for 90s with light tamari/soy splash.", zh: "快速翻炒蔬菜和圣女果90秒，淋少许生抽。", ko: "채소와 토마토를 90초간 가볍게 볶아줍니다.", ja: "野菜とトマトを90秒さっと炒めます。" },
        { timer_sec: 0, vi: "Xếp Quinoa, đậu hũ, rau củ, bơ và rắc hạnh nhân rang giòn.", en: "Combine quinoa, crispy tofu, greens, avocado, and toasted almonds.", zh: "将藜麦、豆腐、蔬菜和牛油果装碗，撒上烤杏仁片。", ko: "퀴노아, 두부, 채소, 아보카도를 담고 구운 아몬드를 뿌립니다.", ja: "キヌア・豆腐・野菜・アボカドを盛り、アーモンドを散らして完成。" }
      ]
    },
    {
      id: "fc_granola_oats",
      video_topic: "granola",
      youtube_query: "overnight oats granola banana almond healthy breakfast",
      tags: ["oats", "yen mach", "granola", "chuoi", "fruit", "hanh nhan", "almonds"],
      allergens: ["nuts", "tree_nuts"],
      shop_keywords: ["granola", "stevia", "mat ong"],
      time_min: 5,
      kcal: 365, protein_g: 14, carbs_g: 46, fat_g: 14,
      diff: { vi: "Không cần bếp", en: "No-cook", zh: "免开火", ko: "노쿡", ja: "火を使わない" },
      title: {
        vi: "Yến Mạch Granola Hạnh Nhân & Trái Cây Tươi",
        en: "Crunchy Granola, Almond & Fresh Fruit Parfait",
        zh: "坚果燕麦脆与鲜果能量杯",
        ko: "그래놀라 아몬드 & 생과일 파르페",
        ja: "グラノーラとアーモンド・フルーツパフェ"
      },
      ingredients: [
        { k: "oats", vi: "Yến mạch / Granola (50g)", en: "Oats / Granola (50g)", zh: "燕麦 / 格兰诺拉 (50g)", ko: "귀리 / 그래놀라 (50g)", ja: "オートミール / グラノーラ (50g)" },
        { k: "fruit", vi: "Chuối / Quả mọng tươi (100g)", en: "Sliced banana / berries (100g)", zh: "香蕉片 / 浆果 (100g)", ko: "바나나 / 베리류 (100g)", ja: "バナナ・ベリー (100g)" },
        { k: "almonds", vi: "Hạnh nhân rang mộc (20g)", en: "Roasted almonds (20g)", zh: "原味烤巴旦木 (20g)", ko: "구운 아몬드 (20g)", ja: "素焼きアーモンド (20g)" }
      ],
      steps: [
        { timer_sec: 120, vi: "Ngâm yến mạch với sữa hạt không đường hoặc sữa chua Hy Lạp 2 phút cho mềm mịn.", en: "Stir oats with unsweetened plant milk or Greek yogurt and rest 2 mins.", zh: "用无糖植物奶或希腊酸奶拌匀燕麦静置2分钟。", ko: "무가당 식물성 우유 또는 그릭요거트에 귀리를 섞어 2분간 불립니다.", ja: "無糖植物性ミルクまたはヨーグルトとオーツを混ぜ2分置きます。" },
        { timer_sec: 0, vi: "Xếp lớp chuối/trái cây cắt lát, rắc hạt hạnh nhân giòn và thưởng thức ngay.", en: "Layer sliced banana/fruit, top with crunchy roasted almonds, and enjoy.", zh: "铺上香蕉片和水果，撒上香脆烤杏仁即可享用。", ko: "슬라이스한 과일과 바삭한 아몬드를 올려 바로 즐깁니다.", ja: "フルーツとローストアーモンドを重ねてすぐにお召し上がりいただけます。" }
      ]
    },
    {
      id: "fc_green_smoothie",
      video_topic: "smoothie",
      youtube_query: "green detox smoothie avocado kale banana recipe",
      tags: ["fruit", "chuoi", "kale", "bo", "avocado", "smoothie"],
      allergens: [],
      shop_keywords: ["sinh to", "stevia", "bot dam"],
      time_min: 5,
      kcal: 290, protein_g: 12, carbs_g: 36, fat_g: 11,
      diff: { vi: "Không cần bếp", en: "No-cook", zh: "免开火", ko: "노쿡", ja: "火を使わない" },
      title: {
        vi: "Sinh Tố Xanh Detox Cải Kale, Bơ & Chuối",
        en: "Green Detox Kale, Avocado & Banana Smoothie",
        zh: "羽衣甘蓝牛油果香蕉排毒绿奶昔",
        ko: "케일 아보카도 바나나 그린 디톡스 스무디",
        ja: "ケールとアボカド・バナナのデトックススムージー"
      },
      ingredients: [
        { k: "kale", vi: "Cải Kale bỏ cọng (40g)", en: "De-stemmed kale (40g)", zh: "去梗羽衣甘蓝 (40g)", ko: "줄기 제거 케일 (40g)", ja: "ケール (40g)" },
        { k: "avocado", vi: "Bơ Hass (1/4 quả)", en: "Hass avocado (1/4)", zh: "牛油果 (1/4个)", ko: "아보카도 (1/4개)", ja: "アボカド (1/4個)" },
        { k: "fruit", vi: "Chuối chín (1 quả)", en: "Ripe banana (1)", zh: "熟香蕉 (1根)", ko: "잘 익은 바나나 (1개)", ja: "バナナ (1本)" }
      ],
      steps: [
        { timer_sec: 45, vi: "Cho cải Kale, bơ, chuối cùng 200ml nước mát/đá viên vào máy xay mịn 45 giây.", en: "Blend kale, avocado, banana, and 200ml cold water/ice for 45 seconds.", zh: "将羽衣甘蓝、牛油果、香蕉和200ml冰水放入料理机高速搅打45秒。", ko: "케일, 아보카도, 바나나와 물 200ml를 45초간 곱게 갈아줍니다.", ja: "ケール・アボカド・バナナ・冷水200mlをミキサーで45秒撹拌します。" },
        { timer_sec: 0, vi: "Rót ra ly thủy tinh, có thể thêm 1 muỗng bột đạm thực vật nếu vừa tập luyện.", en: "Pour into a chilled glass; add plant protein scoop if post-workout.", zh: "倒入杯中即饮，运动后可额外加一勺植物蛋白粉。", ko: "컵에 담아 바로 마시며, 운동 후에는 식물성 프로틴 1스쿱을 추가해도 좋습니다.", ja: "グラスに注いで完成。運動後は植物性プロテインを足すのもおすすめです。" }
      ]
    },
    {
      id: "fc_roasted_veggie",
      video_topic: "veggie",
      youtube_query: "roasted vegetables avocado feta eat clean recipe",
      tags: ["kale", "rau", "ca chua", "bo", "avocado", "veggie", "bong cai", "nam"],
      allergens: [],
      shop_keywords: ["rau", "olive", "quinoa"],
      time_min: 14,
      kcal: 340, protein_g: 13, carbs_g: 28, fat_g: 20,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Rau Củ Áp Chảo Bơ Hass & Cà Chua Bi Nướng",
        en: "Pan-Roasted Veggies, Blistered Tomatoes & Avocado",
        zh: "橄榄油煎烤时蔬牛油果盘",
        ko: "구운 채소 & 아보카도 클린 플레이트",
        ja: "グリル野菜とアボカドのクリーンプレート"
      },
      ingredients: [
        { k: "kale", vi: "Rau xanh / Bông cải / Nấm (150g)", en: "Mixed greens / broccoli / mushrooms (150g)", zh: "绿叶菜/西兰花/蘑菇 (150g)", ko: "모둠 채소 / 버섯 (150g)", ja: "彩り野菜・きのこ (150g)" },
        { k: "tomato", vi: "Cà chua bi (10 quả)", en: "Cherry tomatoes (10 pcs)", zh: "圣女果 (10颗)", ko: "방울토마토 (10개)", ja: "ミニトマト (10個)" },
        { k: "avocado", vi: "Bơ Hass (1/2 quả)", en: "Hass avocado (1/2)", zh: "牛油果 (半个)", ko: "아보카도 (1/2개)", ja: "アボカド (1/2個)" }
      ],
      steps: [
        { timer_sec: 240, vi: "Áp chảo rau củ & nấm trên chảo nóng với 1 thìa dầu ô-liu trong 4 phút.", en: "Roast veggies and mushrooms on a hot skillet with 1 tbsp olive oil for 4 mins.", zh: "热锅加1勺橄榄油煎烤蔬菜和蘑菇4分钟。", ko: "달군 팬에 올리브유를 두르고 채소와 버섯을 4분간 굽습니다.", ja: "熱したフライパンにオリーブ油をひき野菜ときのこを4分焼きます。" },
        { timer_sec: 90, vi: "Thêm cà chua bi & cải Kale đảo nhanh 90 giây giữ độ giòn xanh.", en: "Toss in cherry tomatoes and kale for 90s to keep crisp vibrancy.", zh: "加入圣女果和羽衣甘蓝快炒90秒保持爽脆。", ko: "방울토마토와 케일을 넣고 90초간 아삭하게 볶습니다.", ja: "ミニトマトとケールを加え90秒さっと炒め合わせます。" },
        { timer_sec: 0, vi: "Bày ra đĩa kèm lát bơ Hass và rắc thảo mộc tươi.", en: "Plate with fresh Hass avocado slices and herbs.", zh: "装盘搭配牛油果片和新鲜香草即可。", ko: "접시에 담고 아보카도 슬라이스와 허브를 곁들여 완성합니다.", ja: "お皿に盛り、アボカドとハーブを添えて完成です。" }
      ]
    },
    {
      id: "fc_chicken_quinoa",
      video_topic: "chicken",
      youtube_query: "chicken breast quinoa meal prep bowl",
      tags: ["uc ga", "chicken", "quinoa", "gao lut", "oats", "ca chua"],
      allergens: [],
      shop_keywords: ["uc ga", "quinoa", "olive"],
      time_min: 18,
      kcal: 470, protein_g: 41, carbs_g: 40, fat_g: 14,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Cơm Quinoa Ức Gà Tăng Cơ Ít Mỡ",
        en: "Lean Muscle Chicken & Quinoa Power Bowl",
        zh: "高蛋白低脂鸡胸藜麦增肌碗",
        ko: "고단백 닭가슴살 퀴노아 벌크업 볼",
        ja: "高タンパク鶏むね肉＆キヌアパワーボウル"
      },
      ingredients: [
        { k: "chicken", vi: "Ức gà cắt hạt lựu (170g)", en: "Diced chicken breast (170g)", zh: "鸡胸肉丁 (170g)", ko: "닭가슴살 (170g)", ja: "鶏むね肉 (170g)" },
        { k: "quinoa", vi: "Hạt Quinoa / Gạo lứt (120g)", en: "Quinoa / Brown rice (120g)", zh: "藜麦/糙米 (120g)", ko: "퀴노아 / 현미 (120g)", ja: "キヌア・玄米 (120g)" },
        { k: "tomato", vi: "Cà chua bi & rau củ (80g)", en: "Cherry tomatoes & greens (80g)", zh: "圣女果与蔬菜 (80g)", ko: "방울토마토 & 채소 (80g)", ja: "トマト・野菜 (80g)" }
      ],
      steps: [
        { timer_sec: 270, vi: "Áp chảo ức gà cắt khối trên lửa vừa 4.5 phút cho vàng đều các mặt.", en: "Sear diced chicken over medium heat for 4.5 mins until golden.", zh: "中火煎鸡胸肉丁4分30秒至全熟金黄。", ko: "중불에서 닭가슴살을 4분 30초간 노릇하게 익힙니다.", ja: "中火で鶏むね肉を4分30秒ほどこんがり焼きます。" },
        { timer_sec: 0, vi: "Trộn cùng Quinoa ấm, cà chua bi và rau xanh, nêm nhẹ tiêu chanh.", en: "Toss with warm quinoa, cherry tomatoes, greens, and lemon pepper.", zh: "与温热藜麦、圣女果及绿叶菜拌匀，撒柠檬胡椒调味。", ko: "따뜻한 퀴노아, 토마토, 채소와 섞고 레몬 후추로 마무리합니다.", ja: "温かいキヌア・トマト・野菜と合わせ、レモンペッパーで仕上げます。" }
      ]
    },
    {
      id: "fc_egg_tofu",
      video_topic: "egg",
      youtube_query: "steamed tofu egg healthy clean eating",
      tags: ["trung", "egg", "dau hu", "tofu", "kale", "rau"],
      allergens: ["eggs", "soy"],
      shop_keywords: ["rau", "olive"],
      time_min: 10,
      kcal: 310, protein_g: 24, carbs_g: 12, fat_g: 18,
      diff: { vi: "Dễ", en: "Easy", zh: "简单", ko: "쉬움", ja: "簡単" },
      title: {
        vi: "Đậu Hũ Non Hấp Trứng & Rau Xanh Thanh Đạm",
        en: "Silken Tofu & Egg Steamed Clean Bowl",
        zh: "清蒸嫩豆腐滑蛋配绿蔬",
        ko: "연두부 달걀찜 & 그린 채소",
        ja: "絹豆腐と卵のヘルシー蒸しボウル"
      },
      ingredients: [
        { k: "tofu", vi: "Đậu hũ non (150g)", en: "Silken tofu (150g)", zh: "嫩豆腐 (150g)", ko: "연두부 (150g)", ja: "絹豆腐 (150g)" },
        { k: "egg", vi: "Trứng gà (2 quả)", en: "Eggs (2)", zh: "鸡蛋 (2个)", ko: "달걀 (2개)", ja: "卵 (2個)" },
        { k: "kale", vi: "Rau xanh luộc nhẹ (80g)", en: "Blanched greens (80g)", zh: "焯水绿叶菜 (80g)", ko: "데친 채소 (80g)", ja: "茹で青菜 (80g)" }
      ],
      steps: [
        { timer_sec: 360, vi: "Đánh tan trứng nhẹ tay, đổ lên đậu hũ non và hấp cách thủy 6 phút.", en: "Whisk eggs gently, pour over silken tofu, and steam for 6 mins.", zh: "打散鸡蛋淋在嫩豆腐上，隔水蒸6分钟。", ko: "달걀을 곱게 풀어 연두부 위에 부은 뒤 6분간 찜기에 찝니다.", ja: "溶き卵を絹豆腐にかけて6分間蒸します。" },
        { timer_sec: 0, vi: "Rưới vài giọt dầu mè / dầu ô-liu và dùng kèm rau xanh thanh mát.", en: "Drizzle a touch of olive/sesame oil and serve with steamed greens.", zh: "滴几滴橄榄油或香油，搭配清脆绿蔬即可。", ko: "올리브유나 참기름을 살짝 두르고 데친 채소를 곁들입니다.", ja: "オリーブ油またはごま油を少し垂らし、青菜を添えて完成です。" }
      ]
    }
  ];

  // ---- Runtime Modal State --------------------------------------------------
  const fcState = {
    open: false,
    selectedChips: new Set(),
    customText: "",
    imageBase64: "",
    imageMime: "image/jpeg",
    imageName: "",
    previewUrl: "",
    loading: false,
    result: null,
    activeRecipeIdx: 0,
    handsFree: false,
    activeStepIdx: 0,
    checkedSteps: new Set(),
    timers: {}, // stepIdx -> { remain, total, running, intervalId }
    speaking: false
  };

  function t5(vi, en, zh, ko, ja) {
    return M2.tr5(vi, en, zh, ko, ja);
  }

  function getUserAllergensSafe() {
    if (typeof window.nbUserAllergens === "function") {
      try { return window.nbUserAllergens() || []; } catch (_) {}
    }
    if (typeof M2.getMergedAllergens === "function") {
      return M2.getMergedAllergens() || [];
    }
    return [];
  }

  function normalizeAllergenToken(a) {
    const s = String(a || "").toLowerCase();
    if (s === "fish" || s === "seafood") return ["fish", "seafood"];
    if (s === "crustaceans" || s === "shellfish" || s === "shrimp") return ["crustaceans", "shellfish", "seafood"];
    if (s === "nuts" || s === "tree_nuts" || s === "peanuts") return ["nuts", "tree_nuts", "peanuts"];
    if (s === "eggs" || s === "egg") return ["eggs", "egg"];
    if (s === "soy" || s === "soybeans") return ["soy", "soybeans"];
    if (s === "dairy" || s === "milk") return ["dairy", "milk"];
    return [s];
  }

  function recipeMatchesAllergens(recipe, userAllergens) {
    if (!userAllergens || !userAllergens.length) return false;
    const expandedUser = new Set();
    userAllergens.forEach(a => normalizeAllergenToken(a).forEach(x => expandedUser.add(x)));

    const recAllergens = Array.isArray(recipe.allergens) ? recipe.allergens : [];
    for (let i = 0; i < recAllergens.length; i++) {
      const tokens = normalizeAllergenToken(recAllergens[i]);
      if (tokens.some(t => expandedUser.has(t))) return true;
    }

    const titleAll = M2.stripVN(
      typeof recipe.title === "string"
        ? recipe.title
        : [recipe.title?.vi, recipe.title?.en].filter(Boolean).join(" ")
    );
    const ingAll = M2.stripVN(
      (recipe.ingredients || []).map(x => typeof x === "string" ? x : `${x.vi || ""} ${x.en || ""} ${x.k || ""}`).join(" ")
    );
    const combined = `${titleAll} ${ingAll}`;
    if (expandedUser.has("fish") && /(ca hoi|salmon|ca ngu|tuna|fish)/.test(combined)) return true;
    if ((expandedUser.has("crustaceans") || expandedUser.has("shellfish")) && /(tom|shrimp|cua|crab|shellfish)/.test(combined)) return true;
    if (expandedUser.has("seafood") && /(ca hoi|salmon|tom|shrimp|hai san|seafood|fish)/.test(combined)) return true;
    if ((expandedUser.has("eggs") || expandedUser.has("egg")) && /(trung|egg)/.test(combined)) return true;
    if (expandedUser.has("soy") && /(dau hu|tofu|dau nanh|soy)/.test(combined)) return true;
    if (expandedUser.has("nuts") && /(hanh nhan|almond|hat dieu|oc cho|peanut|nut)/.test(combined)) return true;
    if (expandedUser.has("dairy") && /(sua bo|pho mai|cheese|butter|whey|yogurt|dairy)/.test(combined)) return true;
    return false;
  }

  function stopAllTimers() {
    Object.keys(fcState.timers).forEach(k => {
      const tm = fcState.timers[k];
      if (tm && tm.intervalId) clearInterval(tm.intervalId);
      if (tm) tm.running = false;
    });
  }

  let _speakTimer = null;
  let _speakToken = 0;
  let _activeUtterance = null;

  function stopVoice() {
    _speakToken++;
    if (_speakTimer) {
      clearTimeout(_speakTimer);
      _speakTimer = null;
    }
    _activeUtterance = null;
    fcState.speaking = false;
    if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function playDoneBeep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
      setTimeout(() => { try { ctx.close().catch(() => {}); } catch (_) {} }, 700);
    } catch (_) {}
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function langField(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    const l = M2.lang();
    return obj[l] || obj.en || obj.vi || "";
  }

  // ---- Image Compression via HTML5 Canvas (<= 800px, JPEG 0.75) -----------
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read_failed"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("img_decode_failed"));
        img.onload = () => {
          const maxSide = 800;
          let w = img.width || 800;
          let h = img.height || 600;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
          const base64 = dataUrl.split(",")[1] || "";
          resolve({ dataUrl, base64, mimeType: "image/jpeg" });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---- Smart Fallback Engine -----------------------------------------------
  function runLocalFallback(ingredientsText, imageName) {
    const userAllergens = getUserAllergensSafe();
    const chipIds = Array.from(fcState.selectedChips);
    const combinedNorm = M2.stripVN(`${ingredientsText} ${imageName} ${chipIds.map(id => (CHIPS.find(c => c.id === id) || {}).kw || id).join(" ")}`);
    const tokens = combinedNorm.split(/\s+/).filter(w => w.length >= 2);

    const detected = [];
    CHIPS.forEach(c => {
      if (fcState.selectedChips.has(c.id)) {
        detected.push(t5(c.vi, c.en, c.zh, c.ko, c.ja));
      } else if (c.kw.split(" ").some(k => {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|\\s)" + escaped + "(\\s|$)").test(combinedNorm);
      })) {
        detected.push(t5(c.vi, c.en, c.zh, c.ko, c.ja));
      }
    });
    if (ingredientsText.trim() && detected.length < 3) {
      ingredientsText.split(/[,;]+/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach(s => {
        if (!detected.includes(s)) detected.push(s);
      });
    }
    if (!detected.length) {
      detected.push(t5("Rau xanh hữu cơ", "Organic greens", "有机绿叶菜", "유기농 채소", "有機野菜"));
    }

    const safePool = FALLBACK_RECIPES.filter(r => !recipeMatchesAllergens(r, userAllergens));
    const scored = safePool.map(r => {
      let score = 0;
      r.tags.forEach(tag => {
        if (combinedNorm.includes(tag)) score += 12;
      });
      r.ingredients.forEach(ing => {
        if (fcState.selectedChips.has(ing.k)) score += 20;
        else if (tokens.some(t => M2.stripVN(ing.vi + " " + ing.en).includes(t))) score += 8;
      });
      return { r, score };
    }).sort((a, b) => b.score - a.score);

    const hasAnyUserInput = !!(ingredientsText.trim() || fcState.selectedChips.size > 0);
    if (!hasAnyUserInput && imageName) {
      // Only check explicit ingredient keywords in filename if user didn't type/select anything
      const cleanName = M2.stripVN(imageName.replace(/\.[a-z0-9]+$/i, "").replace(/^(img|dsc|pxl|photo|image|screenshot)[_-]?\d*/i, ""));
      if (!cleanName || cleanName.length < 3) {
        return {
          source: "fallback",
          detected_ingredients: [t5("Ảnh nguyên liệu đã tải lên", "Uploaded ingredient photo", "已上传食材照片", "업로드된 식재료 사진", "アップロードされた食材写真")],
          chef_note: t5(
            "AI nhận diện ảnh trực tuyến tạm gián đoạn. Vui lòng chạm chọn 1–2 nguyên liệu bên trên (hoặc gõ tên món/hạt/rau) rồi bấm Phân tích lại để nhận công thức chính xác.",
            "Online Vision AI is temporarily unavailable. Please tap 1–2 ingredient chips above (or type your ingredients) and analyze again for accurate recipes.",
            "在线识图 AI 暂时不可用，请点击上方 1–2 个食材标签或输入食材名称后重新分析。",
            "온라인 이미지 AI가 일시 중단되었습니다. 위 식재료 칩을 1~2개 선택하거나 직접 입력 후 다시 분석해 주세요.",
            "オンライン画像AIが一時利用できません。上の食材チップを1〜2個選ぶか入力して再度お試しください。"
          ),
          recipes: []
        };
      }
    }

    const picked = scored.slice(0, 3).map(x => {
      const rec = x.r;
      const haveList = [];
      const missingList = [];
      rec.ingredients.forEach(ing => {
        const hasChip = fcState.selectedChips.has(ing.k);
        const hasText = tokens.some(t => M2.stripVN(ing.vi + " " + ing.en).includes(t));
        const lbl = langField(ing);
        if (hasChip || hasText) haveList.push(lbl);
        else missingList.push(lbl);
      });
      return {
        id: rec.id,
        title: langField(rec.title),
        time_min: rec.time_min,
        difficulty: langField(rec.diff),
        kcal: rec.kcal,
        protein_g: rec.protein_g,
        carbs_g: rec.carbs_g,
        fat_g: rec.fat_g,
        have_ingredients: haveList,
        missing_ingredients: missingList,
        shop_product_ids: matchShopProducts(rec.shop_keywords, userAllergens).map(p => p.id),
        video_topic: rec.video_topic,
        youtube_query: rec.youtube_query,
        steps: rec.steps.map(st => ({ timer_sec: st.timer_sec || 0, text: langField(st) }))
      };
    });

    const hm = M2.getHealthMetrics();
    return {
      source: "fallback",
      detected_ingredients: detected,
      chef_note: t5(
        `Đã tối ưu ${picked.length} món Eat Clean phù hợp mục tiêu ${hm.target || 1800} kcal/ngày${userAllergens.length ? ` (đã loại trừ: ${userAllergens.join(", ")})` : ""}.`,
        `Curated ${picked.length} Eat Clean recipes matched to ${hm.target || 1800} kcal/day${userAllergens.length ? ` (excluded: ${userAllergens.join(", ")})` : ""}.`,
        `已按每日 ${hm.target || 1800} 千卡目标为您优选 ${picked.length} 道健康轻食${userAllergens.length ? `（已避开：${userAllergens.join(", ")}）` : ""}。`,
        `일일 ${hm.target || 1800} kcal 목표에 맞춰 ${picked.length}가지 클린 레시피를 추천합니다${userAllergens.length ? ` (제외: ${userAllergens.join(", ")})` : ""}.`,
        `1日${hm.target || 1800} kcal目標に合わせて${picked.length}品のヘルシーレシピを選出しました${userAllergens.length ? `（除外：${userAllergens.join(", ")}）` : ""}。`
      ),
      recipes: picked
    };
  }

  function matchShopProducts(keywords, userAllergens) {
    const st = M2.getState();
    const products = (st && st.products) || [];
    const safe = products.filter(p => {
      if (!p || !p.is_active) return false;
      if (Number(p.stock_quantity || 0) <= 0) return false;
      if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
      if (typeof M2.productHasUserAllergen === "function") {
        if (M2.productHasUserAllergen(p, userAllergens)) return false;
      } else if (typeof window.nbAllergens === "function" && userAllergens.length) {
        try {
          const pAl = window.nbAllergens(p) || [];
          if (pAl.some(a => userAllergens.includes(a))) return false;
        } catch (_) {}
      }
      return true;
    });
    const kws = Array.isArray(keywords) ? keywords : [];
    const matched = safe.filter(p => {
      const hay = M2.stripVN(`${p.name_vi || ""} ${p.name_en || ""} ${p.ingredients_vi || ""}`);
      return kws.some(k => hay.includes(M2.stripVN(k)));
    });
    return (matched.length ? matched : safe).slice(0, 2);
  }

  function resolveMissingProducts(recipe) {
    const userAllergens = getUserAllergensSafe();
    const st = M2.getState();
    const products = (st && st.products) || [];
    const ids = Array.isArray(recipe.shop_product_ids) ? recipe.shop_product_ids.map(Number) : [];
    const resolved = ids
      .map(id => products.find(p => Number(p.id) === id))
      .filter(p => {
        if (!p || !p.is_active || Number(p.stock_quantity || 0) <= 0) return false;
        if (typeof window.nbExpiryInfo === "function" && window.nbExpiryInfo(p).status === "expired") return false;
        if (typeof M2.productHasUserAllergen === "function") {
          if (M2.productHasUserAllergen(p, userAllergens)) return false;
        } else if (typeof window.nbAllergens === "function" && userAllergens.length) {
          try { if ((window.nbAllergens(p) || []).some(a => userAllergens.includes(a))) return false; } catch (_) {}
        }
        return true;
      });
    if (resolved.length) return resolved.slice(0, 2);
    return matchShopProducts((recipe.missing_ingredients || []).map(x => M2.stripVN(x)), userAllergens);
  }

  // ---- Real Supabase Edge Function Invocation ------------------------------
  async function analyzeFridgeIngredients() {
    const chipTexts = Array.from(fcState.selectedChips).map(id => {
      const c = CHIPS.find(x => x.id === id);
      return c ? t5(c.vi, c.en, c.zh, c.ko, c.ja) : id;
    });
    const combinedText = [chipTexts.join(", "), fcState.customText.trim()].filter(Boolean).join(", ");
    if (!fcState.imageBase64 && !combinedText) {
      if (typeof window.showToast === "function") {
        window.showToast(
          t5("Hãy chụp ảnh hoặc chọn ít nhất 1 nguyên liệu!", "Please upload a photo or pick at least 1 ingredient!", "请拍照或至少选择1种食材！", "사진을 올리거나 재료를 1개 이상 선택해 주세요!", "写真をアップロードするか食材を1つ以上選んでください！"),
          "error"
        );
      }
      return;
    }

    fcState.loading = true;
    stopAllTimers();
    stopVoice();
    renderModal();

    const userAllergens = getUserAllergensSafe();
    const hm = M2.getHealthMetrics();
    const st = M2.getState();
    const catalog = ((st && st.products) || []).filter(p => p && p.is_active).slice(0, 24).map(p => ({
      id: p.id,
      name: M2.prodName(p),
      kcal: Number(p.calories_kcal) || 0,
      protein_g: Number(p.protein_g) || 0,
      price_vnd: M2.effectivePrice(p),
      allergens: typeof window.nbAllergens === "function"
        ? window.nbAllergens(p)
        : (Array.isArray(p.allergens_declared) ? p.allergens_declared : [])
    }));

    let aiResult = null;
    if (window.NB_SUPABASE && window.NB_SUPABASE.functions && typeof window.NB_SUPABASE.functions.invoke === "function") {
      try {
        const invokePromise = window.NB_SUPABASE.functions.invoke("nb-ai-nutrition", {
          body: {
            mode: "fridge_chef",
            imageBase64: fcState.imageBase64 || null,
            mimeType: fcState.imageMime || "image/jpeg",
            ingredientsText: combinedText,
            language: M2.lang(),
            health: { target_kcal: hm.target || 1800, goal: hm.goal || "keep", allergens: userAllergens },
            catalog
          }
        });
        const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout_22s")), 22000));
        const res = await Promise.race([invokePromise, timeoutPromise]);
        if (res && !res.error && res.data) {
          let parsed = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
          if (parsed && typeof parsed.result === "string") parsed = JSON.parse(parsed.result);
          if (parsed && Array.isArray(parsed.recipes) && parsed.recipes.length) {
            const safeRecipes = parsed.recipes.filter(r => !recipeMatchesAllergens(r, userAllergens));
            if (safeRecipes.length) {
              aiResult = {
                source: "ai",
                detected_ingredients: Array.isArray(parsed.detected_ingredients) ? parsed.detected_ingredients : chipTexts,
                chef_note: parsed.chef_note || "",
                recipes: safeRecipes.slice(0, 3).map((r, idx) => ({
                  id: r.id || ("ai_rec_" + idx),
                  title: langField(r.title) || String(r.title || "Eat Clean Meal"),
                  time_min: Number(r.cook_time_min ?? r.time_min) || 15,
                  difficulty: langField(r.difficulty) || t5("Dễ", "Easy", "简单", "쉬움", "簡単"),
                  kcal: Number(r.calories_kcal ?? r.kcal) || 400,
                  protein_g: Number(r.protein_g) || 25,
                  carbs_g: Number(r.carb_g ?? r.carbs_g) || 35,
                  fat_g: Number(r.fat_g) || 14,
                  have_ingredients: Array.isArray(r.have_ingredients) ? r.have_ingredients : [],
                  missing_ingredients: Array.isArray(r.missing_ingredients) ? r.missing_ingredients : [],
                  shop_product_ids: Array.isArray(r.shop_product_ids) ? r.shop_product_ids : [],
                  video_topic: r.video_topic || "veggie",
                  youtube_query: r.youtube_query || `${r.title || "eat clean"} healthy recipe`,
                  steps: Array.isArray(r.steps)
                    ? r.steps.map(s => typeof s === "string"
                      ? { timer_sec: 0, text: s }
                      : { timer_sec: Number(s.timer_sec) || 0, text: langField(s.instruction || s.text || s) })
                    : []
                }))
              };
            }
          }
        }
      } catch (_) {
        aiResult = null;
      }
    }

    fcState.loading = false;
    fcState.result = aiResult || runLocalFallback(combinedText, fcState.imageName);
    fcState.activeRecipeIdx = 0;
    fcState.activeStepIdx = 0;
    fcState.checkedSteps = new Set();
    fcState.timers = {};
    M2.emit3DEvent("nb:fridge-chef:analyzed", {
      source: fcState.result.source,
      recipeCount: fcState.result.recipes.length,
      allergens: userAllergens
    });
    renderModal();
  }

  // ---- Interactive Controls ------------------------------------------------
  function getActiveRecipe() {
    if (!fcState.result || !Array.isArray(fcState.result.recipes)) return null;
    return fcState.result.recipes[fcState.activeRecipeIdx] || fcState.result.recipes[0] || null;
  }

  function toggleTimer(stepIdx, totalSec) {
    let tm = fcState.timers[stepIdx];
    if (!tm) {
      tm = { remain: totalSec, total: totalSec, running: false, intervalId: null };
      fcState.timers[stepIdx] = tm;
    }
    if (tm.running) {
      clearInterval(tm.intervalId);
      tm.intervalId = null;
      tm.running = false;
      updateStepsSectionOnly();
      return;
    }
    if (tm.remain <= 0) tm.remain = tm.total;
    tm.running = true;
    tm.intervalId = setInterval(() => {
      tm.remain = Math.max(0, tm.remain - 1);
      const lbl = document.getElementById(`nbFcTimerLbl_${stepIdx}`);
      if (lbl) lbl.textContent = fmtMMSS(tm.remain);
      if (tm.remain <= 0) {
        clearInterval(tm.intervalId);
        tm.intervalId = null;
        tm.running = false;
        playDoneBeep();
        if (typeof window.showToast === "function") {
          window.showToast(
            t5(`⏱ Hết giờ bước ${stepIdx + 1}! Sẵn sàng chuyển bước tiếp theo.`, `⏱ Step ${stepIdx + 1} timer done!`, `⏱ 第 ${stepIdx + 1} 步计时完成！`, `⏱ ${stepIdx + 1}단계 타이머 완료!`, `⏱ ステップ${stepIdx + 1}のタイマー完了！`),
            "success"
          );
        }
        updateStepsSectionOnly();
      }
    }, 1000);
    updateStepsSectionOnly();
  }

  function resetTimer(stepIdx, totalSec) {
    const tm = fcState.timers[stepIdx];
    if (tm && tm.intervalId) clearInterval(tm.intervalId);
    fcState.timers[stepIdx] = { remain: totalSec, total: totalSec, running: false, intervalId: null };
    updateStepsSectionOnly();
  }

  function getVoicesSafe() {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth || typeof synth.getVoices !== "function") {
        resolve([]);
        return;
      }
      const initial = synth.getVoices();
      if (initial && initial.length > 0) {
        resolve(initial);
        return;
      }
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        try { synth.removeEventListener("voiceschanged", done); } catch (_) {}
        resolve(synth.getVoices() || []);
      };
      try { synth.addEventListener("voiceschanged", done, { once: true }); } catch (_) {}
      setTimeout(done, 450);
    });
  }

  function pickBestVoice(voices, langCode, locale) {
    if (!Array.isArray(voices) || !voices.length) return { voice: null, matched: false };
    const locLower = String(locale || "vi-VN").toLowerCase();
    const prefix = String(langCode || "vi").toLowerCase();
    const exact = voices.find((v) => String(v.lang || "").toLowerCase() === locLower);
    if (exact) return { voice: exact, matched: true };
    const byPrefix = voices.find((v) => String(v.lang || "").toLowerCase().startsWith(prefix));
    if (byPrefix) return { voice: byPrefix, matched: true };
    const fallback = voices.find((v) => v.default) || voices[0] || null;
    return { voice: fallback, matched: false };
  }

  function speakCurrentStep() {
    const rec = getActiveRecipe();
    if (!rec || !rec.steps || !rec.steps.length) return;
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
      if (typeof window.showToast === "function") {
        window.showToast(t5("Trình duyệt chưa hỗ trợ đọc giọng nói.", "Speech synthesis not supported in this browser.", "当前浏览器不支持语音朗读。", "이 브라우저는 음성 읽기를 지원하지 않습니다.", "このブラウザは音声読み上げに対応していません。"), "error");
      }
      return;
    }
    if (fcState.speaking) {
      stopVoice();
      updateStepsSectionOnly();
      return;
    }
    const step = rec.steps[fcState.activeStepIdx] || rec.steps[0];
    const stepText = String(step.text || "").trim();
    if (!stepText) return;

    const langCode = M2.lang() || "vi";
    const locale = SPEECH_LOCALE[langCode] || "vi-VN";
    const token = ++_speakToken;
    fcState.speaking = true;
    updateStepsSectionOnly();

    try {
      window.speechSynthesis.cancel();
    } catch (_) {}

    _speakTimer = setTimeout(async () => {
      _speakTimer = null;
      if (token !== _speakToken || !fcState.speaking) return;

      const voices = await getVoicesSafe();
      if (token !== _speakToken || !fcState.speaking) return;

      if (!voices.length) {
        fcState.speaking = false;
        updateStepsSectionOnly();
        if (typeof window.showToast === "function") {
          window.showToast(
            t5(
              "Thiết bị chưa cài gói giọng nói cho trình duyệt. Hãy bật Text-to-Speech trong cài đặt máy.",
              "No speech voices found on this device. Please enable system Text-to-Speech voices.",
              "当前设备未安装浏览器语音包，请在系统设置中启用语音朗读。",
              "기기에 음성 패키지가 없습니다. 시스템 설정에서 TTS 음성을 활성화해 주세요.",
              "端末に音声パックが見つかりません。システム設定で音声読み上げを有効にしてください。"
            ),
            "info"
          );
        }
        return;
      }

      const picked = pickBestVoice(voices, langCode, locale);
      if (!picked.matched && typeof window.showToast === "function") {
        window.showToast(
          t5(
            "Máy chưa có gói giọng tiếng Việt, đang đọc bằng giọng mặc định của thiết bị.",
            "No matching language voice found on this device; using system default voice.",
            "设备未找到对应语言语音包，正在使用系统默认语音朗读。",
            "해당 언어 음성이 없어 기기 기본 음성으로 읽어드립니다.",
            "対象言語の音声が見つからないため、端末の既定音声で読み上げます。"
          ),
          "info"
        );
      }

      const utt = new SpeechSynthesisUtterance(stepText);
      utt.lang = (picked.matched && picked.voice && picked.voice.lang) ? picked.voice.lang : locale;
      if (picked.matched && picked.voice) utt.voice = picked.voice;
      utt.rate = 1.0;
      utt.onend = () => {
        if (token !== _speakToken) return;
        _activeUtterance = null;
        fcState.speaking = false;
        updateStepsSectionOnly();
      };
      utt.onerror = () => {
        if (token !== _speakToken) return;
        _activeUtterance = null;
        fcState.speaking = false;
        updateStepsSectionOnly();
      };
      _activeUtterance = utt;

      try {
        if (typeof window.speechSynthesis.resume === "function") {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utt);
      } catch (_) {
        _activeUtterance = null;
        fcState.speaking = false;
        updateStepsSectionOnly();
      }
    }, 80);
  }

  async function logRecipeToDiary() {
    const rec = getActiveRecipe();
    if (!rec) return;
    const entry = {
      meal_type: typeof window.nbDefaultMealByHour === "function" ? window.nbDefaultMealByHour() : "lunch",
      name: rec.title,
      product_id: null,
      quantity: 1,
      kcal: Math.round(Number(rec.kcal) || 0),
      protein_g: Math.round(Number(rec.protein_g) || 0),
      carb_g: Math.round(Number(rec.carbs_g) || 0),
      fat_g: Math.round(Number(rec.fat_g) || 0)
    };
    const markLoggedBtn = () => {
      const btn = document.getElementById("nbFcLogDiaryBtn");
      if (btn) btn.textContent = "✓ " + t5("Đã ghi Nhật ký!", "Logged!", "已记录！", "기록 완료!", "記録しました！");
    };
    const st = M2.getState();
    if (st && st.signedIn && typeof window.nbAddDiary === "function") {
      const ok = await window.nbAddDiary(entry, { silentNotice: true });
      if (ok !== false) {
        markLoggedBtn();
        if (typeof window.showToast === "function") {
          window.showToast(
            t5(`Đã ghi "${rec.title}" (${entry.kcal} kcal) vào Nhật ký hôm nay!`, `Logged "${rec.title}" (${entry.kcal} kcal) to today's diary!`, `已将“${rec.title}”（${entry.kcal} 千卡）记入今日日记！`, `"${rec.title}" (${entry.kcal} kcal) 오늘 식단 일기에 기록됨!`, `「${rec.title}」（${entry.kcal} kcal）を本日の記録に追加しました！`),
            "success"
          );
        }
      }
      return;
    }
    const date = (st && st.diaryDate) || (typeof window.nbTodayVN === "function" ? window.nbTodayVN() : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
    let rows = [];
    try { rows = JSON.parse(localStorage.getItem(GUEST_DIARY_KEY) || "[]") || []; } catch (_) { rows = []; }
    rows.push(Object.assign({ id: "fc_" + Date.now(), log_date: date, _local: true }, entry));
    try { localStorage.setItem(GUEST_DIARY_KEY, JSON.stringify(rows.slice(-200))); } catch (_) {}
    if (st) {
      st.diary7Days = rows;
      st.diary = rows.filter(r => r.log_date === date);
    }
    if (st && st.route === "diary" && typeof window.renderAll === "function") {
      window.renderAll();
    }
    markLoggedBtn();
    if (typeof window.showToast === "function") {
      window.showToast(
        t5(`Đã ghi "${rec.title}" (${entry.kcal} kcal) vào Nhật ký hôm nay!`, `Logged "${rec.title}" (${entry.kcal} kcal) to today's diary!`, `已将“${rec.title}”（${entry.kcal} 千卡）记入今日日记！`, `"${rec.title}" (${entry.kcal} kcal) 오늘 식단 일기에 기록됨!`, `「${rec.title}」（${entry.kcal} kcal）を本日の記録に追加しました！`),
        "success"
      );
    }
  }

  const DEMO_PRESETS = [
    {
      id: "chicken_kale",
      vi: "Ức gà + cải kale",
      en: "Chicken + kale",
      zh: "鸡胸肉 + 羽衣甘蓝",
      ko: "닭가슴살 + 케일",
      ja: "鶏むね肉 + ケール",
      chips: ["chicken", "kale"],
      text_vi: "ức gà, cải kale",
      text_en: "chicken breast, kale",
      text_zh: "鸡胸肉、羽衣甘蓝",
      text_ko: "닭가슴살, 케일",
      text_ja: "鶏むね肉、ケール"
    },
    {
      id: "avo_egg_bread",
      vi: "Bơ + trứng + bánh mì",
      en: "Avocado + egg + bread",
      zh: "牛油果 + 鸡蛋 + 面包",
      ko: "아보카도 + 달걀 + 빵",
      ja: "アボカド + 卵 + パン",
      chips: ["avocado", "egg"],
      text_vi: "bánh mì nguyên cám",
      text_en: "whole wheat bread",
      text_zh: "全麦面包",
      text_ko: "통밀빵",
      text_ja: "全粒粉パン"
    },
    {
      id: "light_dinner",
      vi: "Bữa tối nhẹ < 450 kcal",
      en: "Light dinner < 450 kcal",
      zh: "轻食晚餐 < 450 千卡",
      ko: "가벼운 저녁 < 450 kcal",
      ja: "軽め夕食 < 450 kcal",
      chips: ["salad", "avocado"],
      text_vi: "bữa tối nhẹ dưới 450 kcal",
      text_en: "light dinner under 450 kcal",
      text_zh: "450千卡以下轻食晚餐",
      text_ko: "450kcal 이하 가벼운 저녁",
      text_ja: "450kcal以下の軽め夕食"
    }
  ];

  function buyMissingProduct(productId, btn) {
    const st = M2.getState();
    const prod = st && Array.isArray(st.products) ? st.products.find(p => Number(p.id) === Number(productId)) : null;
    const imgUrl = (prod && typeof window.imgSrc === "function") ? window.imgSrc(prod, "card") : (prod && prod.image_url) || "";
    if (typeof window.nbAddToCartWithFeedback === "function") {
      window.nbAddToCartWithFeedback(btn, Number(productId), imgUrl);
    } else if (typeof window.addToCart === "function") {
      window.addToCart(Number(productId), 1);
    }
  }

  // ---- Modal Rendering -----------------------------------------------------
  function ensureModalRoot() {
    let el = document.getElementById("nbFridgeChefModal");
    if (!el) {
      el = document.createElement("div");
      el.id = "nbFridgeChefModal";
      el.className = "fixed inset-0 z-50 hidden items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.addEventListener("click", (e) => {
        if (Date.now() - (fcState._openedAt || 0) < 250) return;
        if (e.target === el) closeFridgeChef();
      });
      document.body.appendChild(el);
    }
    return el;
  }

  function buildStepsSectionHtml(activeRec) {
    if (!activeRec) return "";
    const totalSteps = (activeRec.steps || []).length;
    const doneCount = fcState.checkedSteps.size;
    const progPct = totalSteps ? Math.round((doneCount / totalSteps) * 100) : 0;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-bold text-[#173727] tabular-nums">👩‍🍳 ${t5("Hướng dẫn từng bước", "Step-by-step Instructions", "分步烹饪指南", "단계별 조리법", "作り方ステップ")} (${doneCount}/${totalSteps})</span>
        <button type="button" data-fc-action="speak" data-active="${fcState.speaking}" class="nb-m2-chip text-[11px]">
          ${fcState.speaking ? "⏹ " + t5("Dừng đọc", "Stop voice", "停止朗读", "읽기 중지", "読み上げ停止") : "🔊 " + t5("Đọc hướng dẫn bước hiện tại", "Read current step aloud", "语音朗读当前步骤", "현재 단계 음성 안내", "現在の手順を読み上げ")}
        </button>
      </div>
      <div class="nb-m2-progress-track"><div class="nb-m2-progress-fill" style="width:${progPct}%"></div></div>

      ${fcState.handsFree && activeRec.steps[fcState.activeStepIdx] ? `
        <div class="rounded-2xl border-2 border-[#234d38] bg-[#f4faf4] p-4 space-y-3">
          <div class="flex items-center justify-between text-xs font-bold text-[#234d38]">
            <span>${t5(`BƯỚC ${fcState.activeStepIdx + 1} / ${totalSteps}`, `STEP ${fcState.activeStepIdx + 1} / ${totalSteps}`, `第 ${fcState.activeStepIdx + 1} / ${totalSteps} 步`, `${fcState.activeStepIdx + 1} / ${totalSteps} 단계`, `ステップ ${fcState.activeStepIdx + 1} / ${totalSteps}`)}</span>
            <div class="flex gap-2">
              <button type="button" data-fc-nav="-1" class="nb-m2-chip text-xs">◀</button>
              <button type="button" data-fc-nav="1" class="nb-m2-chip text-xs">▶</button>
            </div>
          </div>
          <p class="text-sm sm:text-base font-semibold text-[#173727] leading-relaxed">${M2.escHtml(activeRec.steps[fcState.activeStepIdx].text)}</p>
        </div>` : ""}

      <div class="space-y-2">
        ${(activeRec.steps || []).map((st, idx) => {
          const checked = fcState.checkedSteps.has(idx);
          const tm = fcState.timers[idx];
          const remain = tm ? tm.remain : st.timer_sec;
          const running = !!(tm && tm.running);
          const isActive = idx === fcState.activeStepIdx;
          return `
            <div class="rounded-xl border ${isActive ? "border-[#234d38] bg-[#fafcf7]" : "border-[#dce2d4] bg-white"} p-3 text-xs space-y-2">
              <label class="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" data-fc-check="${idx}" ${checked ? "checked" : ""} class="mt-0.5 size-4 accent-[#234d38]">
                <span class="flex-1 leading-relaxed ${checked ? "line-through text-[#8c9488]" : "text-[#173727]"}">
                  <b>${t5("Bước", "Step", "步骤", "단계", "手順")} ${idx + 1}:</b> ${M2.escHtml(st.text)}
                </span>
              </label>
              ${st.timer_sec > 0 ? `
                <div class="flex flex-wrap items-center gap-2 pl-6">
                  <button type="button" data-fc-timer="${idx}" data-sec="${st.timer_sec}" class="nb-m2-chip ${running ? "nb-m2-chip-accent" : ""} text-[11px] tabular-nums">
                    ⏱ ${running ? t5("Tạm dừng", "Pause", "暂停", "일시정지", "一時停止") : t5("Bắt đầu đếm ngược", "Start timer", "开始倒计时", "타이머 시작", "タイマー開始")} (<span id="nbFcTimerLbl_${idx}">${fmtMMSS(remain)}</span>)
                  </button>
                  <button type="button" data-fc-timer-reset="${idx}" data-sec="${st.timer_sec}" class="text-[11px] font-semibold text-[#526348] hover:text-[#173727] cursor-pointer">↺ ${t5("Đặt lại", "Reset", "重置", "초기화", "リセット")}</button>
                </div>` : ""}
            </div>`;
        }).join("")}
      </div>`;
  }

  function updateStepsSectionOnly() {
    const activeRec = getActiveRecipe();
    const sec = document.getElementById("nbFcStepsSection");
    if (!sec || !activeRec) {
      renderModal();
      return;
    }
    sec.innerHTML = buildStepsSectionHtml(activeRec);
    const hfBtn = document.querySelector('#nbFridgeChefModal [data-fc-action="toggle_handsfree"]');
    if (hfBtn) hfBtn.setAttribute("data-active", String(!!fcState.handsFree));
    bindStepsEvents(sec);
  }

  function bindStepsEvents(scope) {
    if (!scope) return;
    scope.querySelectorAll("[data-fc-check]").forEach(chk => {
      chk.onchange = () => {
        const idx = Number(chk.getAttribute("data-fc-check"));
        if (chk.checked) fcState.checkedSteps.add(idx);
        else fcState.checkedSteps.delete(idx);
        fcState.activeStepIdx = idx;
        updateStepsSectionOnly();
      };
    });

    scope.querySelectorAll("[data-fc-timer]").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-fc-timer"));
        const sec = Number(btn.getAttribute("data-sec")) || 60;
        fcState.activeStepIdx = idx;
        toggleTimer(idx, sec);
      };
    });

    scope.querySelectorAll("[data-fc-timer-reset]").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-fc-timer-reset"));
        const sec = Number(btn.getAttribute("data-sec")) || 60;
        resetTimer(idx, sec);
      };
    });

    scope.querySelectorAll("[data-fc-nav]").forEach(btn => {
      btn.onclick = () => {
        const rec = getActiveRecipe();
        if (!rec || !rec.steps) return;
        const delta = Number(btn.getAttribute("data-fc-nav")) || 0;
        fcState.activeStepIdx = Math.max(0, Math.min(rec.steps.length - 1, fcState.activeStepIdx + delta));
        stopVoice();
        updateStepsSectionOnly();
      };
    });

    scope.querySelectorAll('[data-fc-action="speak"]').forEach(btn => {
      btn.onclick = () => speakCurrentStep();
    });
  }

  function renderModal() {
    const root = ensureModalRoot();
    if (!fcState.open) {
      root.classList.add("hidden");
      root.classList.remove("flex");
      return;
    }
    root.classList.remove("hidden");
    root.classList.add("flex");

    const hm = M2.getHealthMetrics();
    const targetKcal = hm.target || 1800;
    const userAllergens = getUserAllergensSafe();
    const activeRec = getActiveRecipe();

    const chipsHtml = CHIPS.map(c => {
      const on = fcState.selectedChips.has(c.id);
      return `<button type="button" data-fc-chip="${c.id}" data-active="${on}" class="nb-m2-chip !text-[11px] !py-1 !px-2.5">${on ? "✓ " : ""}${M2.escHtml(t5(c.vi, c.en, c.zh, c.ko, c.ja))}</button>`;
    }).join("");

    let resultsHtml = "";
    if (fcState.loading) {
      resultsHtml = `
        <div class="rounded-2xl border border-[#dce2d4] bg-[#fafcf7] p-6 text-center space-y-2">
          <div class="inline-flex size-10 items-center justify-center rounded-full bg-emerald-100 text-xl animate-pulse">🍳</div>
          <p class="text-sm font-bold text-[#173727]">${t5("Đầu bếp AI đang phân tích nguyên liệu & cân đối TDEE...", "AI Chef is analyzing ingredients & calibrating TDEE...", "AI 大厨正在识别食材并匹配 TDEE...", "AI 셰프가 재료를 분석하고 TDEE에 맞추는 중...", "AIシェフが食材を解析しTDEEを計算中...")}</p>
        </div>`;
    } else if (fcState.result && activeRec) {
      const res = fcState.result;
      const pctTdee = Math.min(100, Math.round(((Number(activeRec.kcal) || 0) / targetKcal) * 100));
      const missingProds = resolveMissingProducts(activeRec);
      const vidId = (window.NB_FRIDGE_VIDEO_MAP && window.NB_FRIDGE_VIDEO_MAP[activeRec.video_topic]) || "";
      const hasValidYtId = /^[A-Za-z0-9_-]{11}$/.test(String(vidId).trim());
      const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(activeRec.youtube_query || activeRec.title)}`;
      const totalSteps = (activeRec.steps || []).length || 1;
      const doneCount = fcState.checkedSteps.size;
      const progPct = Math.round((doneCount / totalSteps) * 100);

      resultsHtml = `
        <div id="nbFcResults" class="space-y-4 border-t border-[#dce2d4] pt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-bold text-[#526348]">${t5("Đã nhận diện:", "Detected:", "已识别:", "인식된 재료:", "検出食材:")}</span>
              ${(res.detected_ingredients || []).map(x => `<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">${M2.escHtml(x)}</span>`).join("")}
            </div>
            <span class="rounded-full ${res.source === "ai" ? "bg-[#234d38] text-white" : "bg-amber-100 text-amber-900"} px-2.5 py-0.5 text-[10px] font-bold">
              ${res.source === "ai" ? "✨ Gemini AI Live" : t5("⚡ Chế độ dự phòng cục bộ", "⚡ Local fallback mode", "⚡ 本地备用推荐", "⚡ 로컬 대체 추천", "⚡ ローカル予備モード")}
            </span>
          </div>
          ${res.chef_note ? `<p class="rounded-xl bg-[#f4faf4] border border-[#cde3cd] px-3 py-2 text-xs text-[#173727]">👨‍🍳 ${M2.escHtml(res.chef_note)}</p>` : ""}

          <!-- Recipe Tabs -->
          <div class="flex flex-wrap gap-2">
            ${res.recipes.map((r, idx) => `
              <button type="button" data-fc-tab="${idx}" data-active="${idx === fcState.activeRecipeIdx}" class="nb-m2-chip text-xs">
                ${idx === 0 ? "🥇 " : ""}${M2.escHtml(r.title)} (${r.time_min}${t5("p", "m", "分", "분", "分")})
              </button>`).join("")}
          </div>

          <!-- Active Recipe Card -->
          <div class="rounded-2xl border border-[#dce2d4] bg-white p-4 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 class="text-base sm:text-lg font-bold text-[#173727]">${M2.escHtml(activeRec.title)}</h3>
                <p class="text-xs text-[#526348] mt-0.5 tabular-nums">⏱ ${activeRec.time_min} ${t5("phút", "mins", "分钟", "분", "分")} · ${M2.escHtml(activeRec.difficulty)} · <b class="text-[#ea580c]">${activeRec.kcal} kcal</b> (${pctTdee}% TDEE) · ${activeRec.protein_g}g P · ${activeRec.carbs_g}g C · ${activeRec.fat_g}g F</p>
              </div>
              <button id="nbFcLogDiaryBtn" type="button" data-fc-action="log_diary" class="nb-m2-chip nb-m2-chip-active text-xs">
                + ${t5("Ghi món này vào Nhật ký hôm nay", "Log to today's diary", "记入今日饮食日记", "오늘 식단 일기에 기록", "本日の食事記録に追加")}
              </button>
            </div>

            <!-- Have vs Missing Split -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                <p class="font-bold text-emerald-900 mb-1.5">✅ ${t5("Đã có sẵn", "In your fridge", "已有食材", "보유 재료", "手持ち食材")}</p>
                <ul class="space-y-1 text-[#173727]">
                  ${(activeRec.have_ingredients || []).map(x => `<li>• ${M2.escHtml(x)}</li>`).join("") || "<li>—</li>"}
                </ul>
              </div>
              <div class="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                <p class="font-bold text-amber-900 mb-1.5">🛒 ${t5("Còn thiếu / Gợi ý phối thêm", "Missing / Suggested add-ons", "缺少 / 推荐搭配", "부족 / 추천 재료", "不足・おすすめ追加")}</p>
                <ul class="space-y-1 text-[#173727]">
                  ${(activeRec.missing_ingredients || []).map(x => `<li>• ${M2.escHtml(x)}</li>`).join("") || `<li>${t5("Đủ nguyên liệu!", "All set!", "食材齐全！", "재료 준비 완료!", "すべて揃っています！")}</li>`}
                </ul>
              </div>
            </div>

            <!-- Shop Missing Ingredients Upsell -->
            ${missingProds.length ? `
              <div class="rounded-xl border border-[#dce2d4] bg-[#fafcf7] p-3 space-y-2">
                <p class="text-xs font-bold text-[#173727]">🛍️ ${t5("Mua bù nhanh nguyên liệu / món chuẩn từ Shop:", "Quick restock from NourishBitfe Shop:", "从本店一键补购所缺食材：", "매장에서 부족한 재료 바로 담기:", "ショップから不足食材を追加購入:")}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${missingProds.map(p => {
                    const stQty = Number(p.stock_quantity || 0);
                    const out = stQty <= 0;
                    return `
                    <div class="flex items-center justify-between gap-2 rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs">
                      <div class="min-w-0">
                        <p class="font-bold text-[#173727] truncate">${M2.escHtml(M2.prodName(p))}</p>
                        <p class="text-[11px] text-[#526348] tabular-nums"><span class="font-bold text-[#ea580c]">${M2.fmtMoney(M2.effectivePrice(p))}</span> · ${out ? t5("Hết hàng", "Out of stock", "售罄", "품절", "在庫切れ") : t5(`Còn ${stQty}`, `${stQty} left`, `剩 ${stQty}`, `재고 ${stQty}`, `残${stQty}`)}</p>
                      </div>
                      <button type="button" data-fc-buy="${p.id}" ${out ? "disabled" : ""} class="shrink-0 rounded-lg bg-[#234d38] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#173727] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                        + ${t5("Thêm vào giỏ ngay", "Add to bag now", "立即加入购物车", "장바구니 바로 담기", "今すぐカートへ")}
                      </button>
                    </div>`;
                  }).join("")}
                </div>
              </div>` : ""}

            <!-- Video Tutorial Card -->
            <div class="rounded-xl border border-[#dce2d4] bg-[#f8faf6] p-3 space-y-2.5">
              ${hasValidYtId ? `
                <div class="aspect-video w-full overflow-hidden rounded-xl bg-black">
                  <iframe class="w-full h-full" src="https://www.youtube-nocookie.com/embed/${M2.escHtml(String(vidId).trim())}" title="${M2.escHtml(activeRec.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                </div>` : ""}
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs">
                  <p class="font-bold text-[#173727]">🎥 ${t5("Video hướng dẫn nấu ăn chi tiết", "Step-by-step Video Tutorial", "详细烹饪视频教程", "상세 요리 영상 가이드", "作り方動画チュートリアル")}</p>
                  <p class="text-[11px] text-[#526348]">${M2.escHtml(activeRec.youtube_query || activeRec.title)}</p>
                </div>
                <div class="flex flex-wrap gap-2">
                  <a href="${ytSearchUrl}" target="_blank" rel="noopener noreferrer" class="nb-m2-chip !bg-red-600 !border-red-600 !text-white text-[11px]">
                    ▶ ${t5("Mở video hướng dẫn trên YouTube", "Watch on YouTube", "在 YouTube 观看视频", "YouTube 영상 보기", "YouTubeで動画を見る")}
                  </a>
                  <button type="button" data-fc-action="toggle_handsfree" data-active="${fcState.handsFree}" class="nb-m2-chip text-[11px]">
                    🎬 ${t5("Chế độ Nấu Từng Bước (Hands-free)", "Hands-free Step Mode", "免提分步烹饪模式", "핸즈프리 단계별 요리", "ハンズフリー調理モード")}
                  </button>
                </div>
              </div>
            </div>

            <!-- Step-by-Step Cooking Instructions + Timers + Voice -->
            <div id="nbFcStepsSection" class="space-y-3">
              ${buildStepsSectionHtml(activeRec)}
            </div>
          </div>
        </div>`;
    } else if (fcState.result) {
      const res = fcState.result;
      resultsHtml = `
        <div id="nbFcResults" class="space-y-3 border-t border-[#dce2d4] pt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-bold text-[#526348]">${t5("Đã nhận diện:", "Detected:", "已识别:", "인식된 재료:", "検出食材:")}</span>
              ${(res.detected_ingredients || []).length
                ? (res.detected_ingredients || []).map(x => `<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">${M2.escHtml(x)}</span>`).join("")
                : `<span class="text-[11px] text-[#526348]">${t5("Chưa nhận diện được nguyên liệu cụ thể", "No specific ingredients detected yet", "暂未识别到具体食材", "구체적인 식재료를 아직 인식하지 못했습니다", "具体的な食材を検出できませんでした")}</span>`}
            </div>
            <span class="rounded-full ${res.source === "ai" ? "bg-[#234d38] text-white" : "bg-amber-100 text-amber-900"} px-2.5 py-0.5 text-[10px] font-bold">
              ${res.source === "ai" ? "✨ Gemini AI Live" : t5("⚡ Chế độ dự phòng cục bộ", "⚡ Local fallback mode", "⚡ 本地备用推荐", "⚡ 로컬 대체 추천", "⚡ ローカル予備モード")}
            </span>
          </div>
          <p class="rounded-xl bg-[#f4faf4] border border-[#cde3cd] px-3 py-2 text-xs text-[#173727]">
            👨‍🍳 ${M2.escHtml(res.chef_note || t5("Hãy chọn thêm 1–2 chip nguyên liệu bên trên hoặc bỏ bớt bộ lọc dị ứng để Đầu bếp AI gợi ý món phù hợp.", "Please tap 1–2 ingredient chips above or adjust your allergen filters so AI Chef can suggest matching recipes.", "请在上方点选 1–2 个食材标签或调整过敏原筛选，以便 AI 大厨为您推荐菜谱。", "위에서 재료 칩 1~2개를 선택하거나 알레르기 필터를 조정해 맞춤 레시피를 받아보세요.", "上の食材チップを1〜2個選ぶか、アレルゲン設定を調整してレシピを提案させてください。"))}
          </p>
        </div>`;
    }

    root.innerHTML = `
      <div class="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-4 sm:p-6 shadow-2xl border border-[#dce2d4]">
        <div class="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-[#173727]">🍳 ${t5("Đầu Bếp AI Tủ Lạnh · Chụp & Nấu Eat Clean", "AI Fridge-to-Table Chef", "AI 冰箱大厨 · 拍照配菜", "AI 냉장고 셰프 · 재료 맞춤 요리", "AI冷蔵庫シェフ・食材からレシピ提案")}</h2>
            <p class="text-xs text-[#526348] mt-0.5">${t5("Chụp nguyên liệu vừa mua hoặc chọn nhanh bên dưới để AI gợi ý món hợp TDEE & tránh dị ứng.", "Snap your groceries or tap ingredients below for TDEE & allergen-safe recipes.", "拍照或点选现有食材，AI 即刻匹配热量目标并避开过敏原。", "식재료 사진이나 아래 재료 칩을 선택하면 TDEE·알레르기 맞춤 레시피를 제안합니다.", "食材写真または下のチップからTDEE・アレルゲン対応レシピを提案します。")}</p>
          </div>
          <button type="button" data-fc-action="close" aria-label="Close" class="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f4f6f0] text-[#526348] hover:bg-emerald-100 hover:text-[#173727] cursor-pointer">✕</button>
        </div>

        <!-- Synced Health & Allergen Badge -->
        <div class="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#d6e2cf] bg-[#fafcf7] px-3 py-2 text-[11px] text-[#173727]">
          <span class="font-bold">🎯 ${t5("Mục tiêu:", "Target:", "目标:", "목표:", "目標:")} ${targetKcal} kcal/${t5("ngày", "day", "天", "일", "日")}</span>
          <span>·</span>
          <span class="${userAllergens.length ? "font-bold text-amber-800" : "text-[#526348]"}">🛡️ ${t5("Tránh dị ứng:", "Avoiding allergens:", "避开过敏原:", "제외 알레르기:", "除外アレルゲン:")} ${userAllergens.length ? M2.escHtml(typeof M2.formatAllergenLabels === "function" ? M2.formatAllergenLabels(userAllergens) : userAllergens.join(", ")) : t5("Không có", "None", "无", "없음", "なし")}</span>
        </div>

        <!-- Photo Capture + Chips + Custom Input -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-3">
            <label class="nb-m2-chip cursor-pointer">
              📷 ${t5("Chụp / Tải ảnh nguyên liệu", "Snap / Upload Photo", "拍照/上传食材图", "재료 사진 촬영/업로드", "食材写真を撮影/選択")}
              <input id="nbFcPhotoInput" type="file" accept="image/*" class="hidden">
            </label>
            ${fcState.previewUrl ? `
              <div class="flex items-center gap-2 rounded-xl border border-[#dce2d4] bg-[#fafcf7] px-2.5 py-1">
                <img src="${fcState.previewUrl}" alt="preview" class="size-10 rounded-lg object-cover">
                <span class="text-[11px] text-[#526348] max-w-[140px] truncate">${M2.escHtml(fcState.imageName || "photo.jpg")}</span>
                <button type="button" data-fc-action="clear_photo" class="text-xs font-bold text-red-600 cursor-pointer">✕</button>
              </div>` : ""}
          </div>

          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#234d38] mb-1.5">⚡ ${t5("Gợi ý demo 1 chạm:", "1-tap quick demos:", "一键示例推荐:", "원탭 추천 예시:", "ワンタップ例:")}</p>
            <div class="flex flex-wrap gap-1.5 mb-3">
              ${DEMO_PRESETS.map(pr => `<button type="button" data-fc-preset="${pr.id}" class="nb-m2-chip !text-[11px] !py-1 !px-3 !border-emerald-300 !bg-emerald-50 !text-[#173727] hover:!bg-emerald-100">✨ ${M2.escHtml(t5(pr.vi, pr.en, pr.zh, pr.ko, pr.ja))}</button>`).join("")}
            </div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-1.5">${t5("Chọn nhanh nguyên liệu có sẵn:", "Quick-pick ingredients:", "快捷选择现有食材:", "재료 빠른 선택:", "手持ち食材をワンタップ選択:")}</p>
            <div class="flex flex-wrap gap-1.5">${chipsHtml}</div>
          </div>

          <div class="flex flex-col sm:flex-row gap-2">
            <input id="nbFcCustomInput" type="text" value="${M2.escHtml(fcState.customText)}" placeholder="${t5("Gõ thêm nguyên liệu (vd: bông cải xanh, nấm đùi gà...)", "Add extra ingredients (e.g., broccoli, mushrooms...)", "补充其他食材（如：西兰花、杏鲍菇...）", "추가 재료 입력 (예: 브로콜리, 버섯...)", "追加食材を入力（例：ブロッコリー、しめじ）")}" class="min-h-[42px] flex-1 rounded-xl border border-[#dce2d4] bg-white px-3.5 py-2 text-xs text-[#173727] focus:border-[#234d38] focus:outline-none">
            <button id="nbFcAnalyzeBtn" type="button" data-fc-action="analyze" ${fcState.loading ? 'disabled aria-busy="true"' : ''} class="min-h-[42px] rounded-xl bg-[#234d38] px-5 py-2 text-xs font-bold text-white hover:bg-[#173727] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0">
              ✨ ${t5("Phân tích & Gợi ý món nấu", "Analyze & Suggest Recipes", "AI 分析并推荐菜谱", "분석 및 레시피 추천", "解析してレシピ提案")}
            </button>
          </div>
        </div>

        ${resultsHtml}
      </div>`;

    bindModalEvents(root);
  }

  function bindModalEvents(root) {
    const photoInp = document.getElementById("nbFcPhotoInput");
    if (photoInp) {
      photoInp.onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const comp = await compressImageFile(file);
          fcState.imageBase64 = comp.base64;
          fcState.imageMime = comp.mimeType;
          fcState.imageName = file.name || "fridge.jpg";
          fcState.previewUrl = comp.dataUrl;
          renderModal();
        } catch (_) {}
      };
    }

    const customInp = document.getElementById("nbFcCustomInput");
    if (customInp) {
      customInp.oninput = (e) => { fcState.customText = e.target.value || ""; };
    }

    root.querySelectorAll("[data-fc-preset]").forEach(btn => {
      btn.onclick = () => {
        const pid = btn.getAttribute("data-fc-preset");
        const preset = DEMO_PRESETS.find(x => x.id === pid);
        if (!preset) return;
        fcState.selectedChips = new Set(preset.chips || []);
        fcState.customText = t5(preset.text_vi, preset.text_en, preset.text_zh, preset.text_ko, preset.text_ja) || "";
        analyzeFridgeIngredients();
      };
    });

    root.querySelectorAll("[data-fc-chip]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-fc-chip");
        const active = !fcState.selectedChips.has(id);
        if (active) fcState.selectedChips.add(id);
        else fcState.selectedChips.delete(id);
        btn.setAttribute("data-active", String(active));
        const chip = CHIPS.find(c => c.id === id);
        if (chip) {
          btn.textContent = `${active ? "✓ " : ""}${t5(chip.vi, chip.en, chip.zh, chip.ko, chip.ja)}`;
        }
      };
    });

    root.querySelectorAll("[data-fc-tab]").forEach(btn => {
      btn.onclick = () => {
        stopAllTimers();
        stopVoice();
        fcState.activeRecipeIdx = Number(btn.getAttribute("data-fc-tab")) || 0;
        fcState.activeStepIdx = 0;
        fcState.checkedSteps = new Set();
        fcState.timers = {};
        renderModal();
      };
    });

    const stepsSec = document.getElementById("nbFcStepsSection");
    if (stepsSec) bindStepsEvents(stepsSec);

    root.querySelectorAll("[data-fc-buy]").forEach(btn => {
      btn.onclick = () => {
        const pid = Number(btn.getAttribute("data-fc-buy"));
        buyMissingProduct(pid, btn);
      };
    });

    root.querySelectorAll("[data-fc-action]").forEach(btn => {
      const act = btn.getAttribute("data-fc-action");
      if (act === "speak") return;
      btn.onclick = () => {
        if (act === "close") closeFridgeChef();
        else if (act === "clear_photo") {
          fcState.imageBase64 = "";
          fcState.imageName = "";
          fcState.previewUrl = "";
          renderModal();
        } else if (act === "analyze") analyzeFridgeIngredients();
        else if (act === "toggle_handsfree") {
          fcState.handsFree = !fcState.handsFree;
          updateStepsSectionOnly();
        } else if (act === "log_diary") logRecipeToDiary();
      };
    });
  }

  function onKeyDown(e) {
    if (e.key === "Escape" && fcState.open) {
      closeFridgeChef();
    }
  }

  function openFridgeChef() {
    fcState.open = true;
    fcState._openedAt = Date.now();
    document.addEventListener("keydown", onKeyDown);
    renderModal();
    const root = document.getElementById("nbFridgeChefModal");
    if (root) {
      if (!root.isConnected) document.body.appendChild(root);
      root.style.zIndex = "70";
    }
    if (typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
  }

  function closeFridgeChef() {
    fcState.open = false;
    stopAllTimers();
    stopVoice();
    document.removeEventListener("keydown", onKeyDown);
    renderModal();
    if (typeof M2.syncBodyScrollLock === "function") M2.syncBodyScrollLock();
  }

  function refreshFridgeChef() {
    if (fcState.open) {
      stopVoice();
      renderModal();
    }
  }

  M2.openFridgeChef = openFridgeChef;
  M2.closeFridgeChef = closeFridgeChef;
  M2.refreshFridgeChef = refreshFridgeChef;
  if (typeof M2.onLanguageChange === "function") {
    M2.onLanguageChange(refreshFridgeChef);
  }
})();
