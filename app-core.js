
    let _nbSellerOpsLoaded = false;
    let _nbSellerOpsPromise = null;
    function nbEnsureSellerOps() {
      if (_nbSellerOpsLoaded || window.__nbSellerOpsLoaded) {
        _nbSellerOpsLoaded = true;
        return Promise.resolve(true);
      }
      if (_nbSellerOpsPromise) return _nbSellerOpsPromise;
      _nbSellerOpsPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "./features/nb-seller-ops.js";
        s.async = true;
        s.onload = () => {
          _nbSellerOpsLoaded = true;
          window.__nbSellerOpsLoaded = true;
          if (typeof window.renderAll === "function") {
            try { window.renderAll(); } catch (_) {}
          }
          resolve(true);
        };
        s.onerror = (err) => {
          _nbSellerOpsPromise = null;
          reject(err);
        };
        document.head.appendChild(s);
      });
      return _nbSellerOpsPromise;
    }
    window.nbEnsureSellerOps = nbEnsureSellerOps;

    // ============================================================================
    // 1. DỮ LIỆU SẢN PHẨM
    // ============================================================================
    const INITIAL_PRODUCTS = [
      {
        id: 1,
        name_vi: "Quinoa bowl và rau củ",
        name_en: "Rainbow quinoa & veggie bowl",
        description_vi: "Phần ăn 350g thanh mát từ hạt quinoa, bơ chín và rau củ tươi, cung cấp 240-270 kcal cho ngày vui khỏe.",
        description_en: "A refreshing 350g bowl of quinoa, ripe avocado, and crisp veggies, packing 240-270 kcal for a wholesome meal.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 75000,
        original_price_vnd: 89000,
        stock_quantity: 15,
        name_zh: "藜麦时蔬能量碗",
        name_ko: "퀴노아 야채 샐러드 볼",
        name_ja: "キヌアと彩り野菜のサラダボウル",
        description_zh: "精选优质藜麦配搭成熟牛油果、西兰花与时令鲜蔬，清爽可口，提供240-270大卡均衡活力营养。",
        description_ko: "신선한 퀴노아, 완숙 아보카도, 제철 야채가 어우러져 240~270 kcal의 균형 잡힌 활력을 선사하는 350g 건강식 샐러드 볼입니다.",
        description_ja: "上質なキヌアに完熟アボカドと新鮮な旬野菜を組み合わせ、240〜270 kcalでヘルシーな活力を届ける350gのパワーボウルです。",
        ingredients_zh: "有机三色藜麦、成熟牛油果、西兰花、红黄彩椒、甜玉米、特级初榨橄榄油油醋汁",
        ingredients_ko: "유기농 삼색 퀴노아, 완숙 아보카도, 브로콜리, 파프리카, 오이, 적양배추, 시금치, 엑스트라 버진 올리브유",
        ingredients_ja: "有機三色キヌア、完熟アボカド、ブロッコリー、パプリカ、きゅうり、紫キャベツ、ほうれん草、エキストラバージンオリーブオイル",
        vitamins_zh: "富含维生素C、铁、镁与丰富膳食纤维",
        nutrition_notes_zh: "低GI优质复合碳水，适合减脂期作营养均衡主食。",
        origin_zh: "林同省大叻市生态有机蔬菜农场",
        storage_zh: "冷藏2-5°C保鲜，建议当天食用风味最佳",
        tag_badge: "bestseller",
        is_active: true,
        serving_size_g: 350,
        calories_kcal: 255,
        protein_g: 9.0,
        carbohydrate_g: 44.5,
        fat_g: 4.0,
        fiber_g: 8.0,
        sugar_g: 5.0,
        sodium_mg: 180,
        ingredients_vi: "1 cốc hạt quinoa, 2 cốc nước dùng rau củ, 1/2 quả bơ chín (thái lát), 1 củ cà rốt, 1/2 quả dưa leo, 1/4 bắp cải tím, 1 nắm rau bina.",
        ingredients_en: "1 cup quinoa, 2 cups vegetable broth, 1/2 ripe avocado (sliced), 1 carrot, 1/2 cucumber, 1/4 purple cabbage, 1 handful spinach.",
        vitamins_vi: "Vitamin A, Vitamin C, Vitamin K, Folate, Magiê và Sắt tự nhiên từ rau bina và hạt quinoa.",
        vitamins_en: "Vitamin A, Vitamin C, Vitamin K, Folate, Magnesium and Iron from spinach and quinoa.",
        nutrition_notes_vi: "Chất béo không bão hòa tốt từ quả bơ; đường tự nhiên từ rau củ, không thêm đường tinh luyện.",
        nutrition_notes_en: "Healthy unsaturated fats from avocado; natural vegetable sugars, no refined sugar added."
      },
      {
        id: 2,
        name_vi: "Rau củ áp chảo và bơ",
        name_en: "Pan-seared veggies with avocado",
        description_vi: "Rau củ áp chảo dầu olive kết hợp cùng bơ, cung cấp 120-160 kcal và 5-7g chất xơ cho khẩu phần 200g.",
        description_en: "Pan-seared veggies with olive oil and creamy avocado, offering 120-160 kcal and 5-7g of fiber per 200g serving.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 59000,
        original_price_vnd: 69000,
        stock_quantity: 12,
        name_zh: "香煎时蔬配牛油果",
        name_ko: "구운 야채와 아보카도 플레이트",
        name_ja: "焼き野菜とアボカドのグリル",
        description_ko: "올리브유에 가볍게 구워낸 신선한 야채와 고소한 아보카도가 어우러진 비건 친화식 요리입니다.",
        description_ja: "オリーブオイルで香ばしくソテーした旬野菜に濃厚なアボカドを添えた、ヴィーガン対応の温野菜プレートです。",
        ingredients_ko: "아보카도, 주키니 호박, 피망, 양송이버섯, 올리브유, 허브 소금",
        ingredients_ja: "アボカド、ズッキーニ、パプリカ、マッシュルーム、オリーブオイル、ハーブソルト",
        description_zh: "节瓜、彩椒与嫩芦笋用橄榄油轻煎，佐以厚切熟软牛油果，补充健康不饱和脂肪酸与抗氧化能量。",
        ingredients_zh: "绿节瓜、红黄甜椒、嫩芦笋、成熟牛油果、初榨橄榄油、喜马拉雅粉盐、现磨黑胡椒",
        vitamins_zh: "富含维生素E、类胡萝卜素及单不饱和健康脂肪酸",
        nutrition_notes_zh: "有益心血管与脑部健康的天然优质油脂来源。",
        origin_zh: "林同省大叻市绿色认证蔬菜合作社",
        storage_zh: "保鲜冷藏，食用前可微波低火加热1分钟",
        tag_badge: "near_expiry",
        is_active: true,
        serving_size_g: 200,
        calories_kcal: 140,
        protein_g: 4.0,
        carbohydrate_g: 16.0,
        fat_g: 6.0,
        fiber_g: 6.0,
        sugar_g: 7.5,
        sodium_mg: 140,
        ingredients_vi: "200g rau củ tươi áp chảo, 5ml dầu olive nguyên chất, bơ chín thái lát.",
        ingredients_en: "200g pan-seared fresh vegetables, 5ml extra virgin olive oil, sliced ripe avocado.",
        vitamins_vi: "Vitamin C, Vitamin A & Beta-carotene, Vitamin K, Vitamin E, Vitamin B6, Folate (B9), Kali, Magiê, Mangan, Sắt.",
        vitamins_en: "Vitamin C, Vitamin A & Beta-carotene, Vitamin K, Vitamin E, Vitamin B6, Folate (B9), Potassium, Magnesium, Manganese, Iron.",
        nutrition_notes_vi: "Phù hợp ăn kèm tinh bột + đạm (150-200g) hoặc tăng xơ thế cơm (250-300g).",
        nutrition_notes_en: "Ideal as a main side dish (150-200g) or high-fiber rice alternative (250-300g)."
      },
      {
        id: 3,
        name_vi: "Bowl cá hồi gạo lứt",
        name_en: "Salmon & brown rice bowl",
        description_vi: "Bữa ăn tròn vị với cá hồi áp chảo, cơm gạo lứt và salad rau củ tươi, cung cấp 480-550 kcal cùng 28-35g đạm.",
        description_en: "A hearty bowl of pan-seared salmon, brown rice, and fresh garden salad, delivering 480-550 kcal and 28-35g of protein.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 129000,
        original_price_vnd: 149000,
        stock_quantity: 10,
        name_zh: "糙米香煎三文鱼碗",
        name_ko: "연어 현미 덮밥 볼",
        name_ja: "サーモンと玄米のパワーボウル",
        description_ko: "노릇하게 구운 생연어 구이와 구수한 유기농 현미밥, 신선한 야채가 조화를 이루는 고단백 영양 식사입니다.",
        description_ja: "香ばしく焼き上げた生サーモンに有機玄米とフレッシュ野菜を合わせた、高タンパクで栄養バランス抜群の食事ボウルです。",
        ingredients_ko: "노르웨이산 생연어 구이, 유기농 발아현미밥, 에다마메 풋콩, 아보카도, 방울토마토, 참깨 간장소스",
        ingredients_ja: "グリルサーモン、有機発芽玄米、枝豆、アボカド、ミニトマト、特製ごま醤油",
        description_zh: "挪威深海三文鱼柳外焦里嫩，搭配红糙米、鲜甜毛豆仁与焙煎芝麻，高蛋白低脂健康典范。",
        ingredients_zh: "挪威三文鱼柳、优质红糙米、鲜毛豆仁、胡萝卜细丝、低盐日式生抽、焙煎白芝麻",
        vitamins_zh: "超高深海Omega-3脂肪酸、维生素D、B12与优质动物蛋白",
        nutrition_notes_zh: "单份富含32g优质动物蛋白质，增肌期与高消耗人群的绝佳能量补给。",
        origin_zh: "挪威深海空运三文鱼，得乐省有机红糙米",
        storage_zh: "冷藏2-4°C，请于24小时内食用",
        tag_badge: "bestseller",
        is_active: true,
        serving_size_g: 420,
        calories_kcal: 515,
        protein_g: 31.5,
        carbohydrate_g: 38.5,
        fat_g: 21.0,
        fiber_g: 7.0,
        sugar_g: 6.0,
        sodium_mg: 290,
        ingredients_vi: "Cá hồi áp chảo (120g-150g), cơm gạo lứt nấu chín (100g-120g), salad rau củ tươi gồm bắp cải tím, bắp cải trắng, cà rốt, cà chua bi, bắp ngọt (150g-180g).",
        ingredients_en: "Pan-seared salmon (120g-150g), cooked brown rice (100g-120g), fresh salad of purple cabbage, white cabbage, carrot, cherry tomatoes, sweet corn (150g-180g).",
        vitamins_vi: "Omega-3 (EPA & DHA), Vitamin D, Vitamin B12, Vitamin C, Vitamin B1, B3, B6, Vitamin A & Beta-carotene, Magiê.",
        vitamins_en: "Omega-3 (EPA & DHA), Vitamin D, Vitamin B12, Vitamin C, Vitamin B1, B3, B6, Vitamin A & Beta-carotene, Magnesium.",
        nutrition_notes_vi: "Cảnh báo dị ứng: Chứa cá (cá hồi). Giàu axit béo không bão hòa Omega-3 tự nhiên.",
        nutrition_notes_en: "Allergen notice: Contains fish (salmon). Rich in natural Omega-3 fatty acids."
      },
      {
        id: 4,
        name_vi: "Granola hạt và yến mạch",
        name_en: "Nutty oat granola",
        description_vi: "Kết hợp giòn ngon từ yến mạch, các loại hạt, quả sấy và mật ong, cung cấp 200-240 kcal cho mỗi khẩu phần 50g.",
        description_en: "A crunchy blend of oats, nuts, dried fruits, and honey, providing 200-240 kcal per 50g serving.",
        category: "snacks",
        image_url: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 89000,
        original_price_vnd: 109000,
        stock_quantity: 25,
        name_zh: "坚果燕麦格兰诺拉",
        name_ko: "수제 견과류 오트 그래놀라",
        name_ja: "ナッツとオーツ麦の自家製グラノーラ",
        description_ko: "통귀리와 아몬드, 호두를 천연 꿀과 함께 오븐에 바삭하게 구워낸 고소하고 든든한 건강 시리얼입니다.",
        description_ja: "全粒オーツ麦とローストナッツを天然ハチミツでカリッと香ばしく焼き上げた、食物繊維豊富なプレミアムグラノーラです。",
        ingredients_ko: "통귀리, 볶은 아몬드, 호두 분태, 호박씨, 천연 야생화 꿀, 시나몬",
        ingredients_ja: "全粒オーツ麦、ローストアーモンド、くるみ、かぼちゃの種、天然ハチミツ、シナモン",
        description_zh: "整粒燕麦搭配大粒扁桃仁、腰果与南瓜籽，天然野生蜂蜜与肉桂低温慢烤，酥脆微甜无添加糖。",
        ingredients_zh: "纯整粒压头燕麦、扁桃仁、熟腰果、生南瓜籽、野生花蜜、冷榨椰子油、天然肉桂粉",
        vitamins_zh: "富含水溶性膳食纤维、锌、镁及维生素E",
        nutrition_notes_zh: "饱腹感强，不含精制白砂糖与反式脂肪酸，健康早餐加餐优选。",
        origin_zh: "澳洲进口有机燕麦，平福省特级出口腰果",
        storage_zh: "密封保存于阴凉干燥处，开封后建议30天内食用完毕",
        tag_badge: "new",
        is_active: true,
        serving_size_g: 50,
        calories_kcal: 220,
        protein_g: 6.0,
        carbohydrate_g: 24.5,
        fat_g: 10.0,
        fiber_g: 4.0,
        sugar_g: 8.0,
        sodium_mg: 45,
        ingredients_vi: "Yến mạch cán dẹt, hạt điều, hạnh nhân, hạt bí, nho khô, xoài/đào sấy, mật ong.",
        ingredients_en: "Rolled oats, cashews, almonds, pumpkin seeds, raisins, dried mango/peach, honey.",
        vitamins_vi: "Vitamin E, Vitamin B1, B5, B6, Folate, Magiê, Phốt pho, Sắt, Kẽm, Kali.",
        vitamins_en: "Vitamin E, Vitamin B1, B5, B6, Folate, Magnesium, Phosphorus, Iron, Zinc, Potassium.",
        nutrition_notes_vi: "Cảnh báo dị ứng: Chứa các loại hạt (hạt điều, hạnh nhân, hạt bí) và yến mạch.",
        nutrition_notes_en: "Allergen notice: Contains tree nuts (cashews, almonds, pumpkin seeds) and oats."
      },
      {
        id: 5,
        name_vi: "Hạnh nhân rang mộc",
        name_en: "Simply roasted almonds",
        description_vi: "Hạnh nhân rang mộc nguyên chất giòn bùi, cung cấp 160-170 kcal, 6g đạm và 3.5g chất xơ cho khẩu phần 30g.",
        description_en: "Pure dry-roasted almonds with a natural crunch, packing 160-170 kcal, 6g of protein, and 3.5g of fiber per 30g serving.",
        category: "snacks",
        image_url: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 75000,
        original_price_vnd: 89000,
        stock_quantity: 30,
        name_zh: "原味轻焙扁桃仁",
        name_ko: "무염 로스팅 통아몬드",
        name_ja: "素焼き無塩ローストアーモンド",
        description_ko: "소금과 첨가물 없이 원물 그대로 저온 로스팅하여 고소함과 바삭함이 살아있는 프리미엄 아몬드입니다.",
        description_ja: "塩や油、添加物を一切使わず、低温焙煎で素材本来の甘みと香ばしさを引き出した贅沢なナッツスナックです。",
        ingredients_ko: "100% 캘리포니아산 프리미엄 통아몬드",
        ingredients_ja: "100% カリフォルニア産無塩プレミアムアーモンド",
        description_zh: "精选加州整粒扁桃仁，无盐无油原味轻度慢火烘焙，保留坚果原生脆香与丰富微量元素。",
        ingredients_zh: "100%精选天然扁桃仁（无任何盐、糖或化学添加剂）",
        vitamins_zh: "富含天然维生素E、钙、镁、锌与植物不饱和脂肪酸",
        nutrition_notes_zh: "每把坚果提供充足植物蛋白，助力抗氧化与脑部年轻活力。",
        origin_zh: "美国加利福尼亚州优质坚果农庄",
        storage_zh: "常温阴凉避光密封，防潮保存",
        tag_badge: "discount",
        is_active: true,
        serving_size_g: 30,
        calories_kcal: 165,
        protein_g: 6.0,
        carbohydrate_g: 6.0,
        fat_g: 14.0,
        fiber_g: 3.5,
        sugar_g: 1.2,
        sodium_mg: 5,
        ingredients_vi: "100% Hạnh nhân rang mộc nguyên chất.",
        ingredients_en: "100% Pure dry-roasted almonds.",
        vitamins_vi: "Vitamin E, Vitamin B2 (Riboflavin), Vitamin B3 (Niacin), Magiê, Canxi, Phốt pho, Mangan, Đồng.",
        vitamins_en: "Vitamin E, Vitamin B2 (Riboflavin), Vitamin B3 (Niacin), Magnesium, Calcium, Phosphorus, Manganese, Copper.",
        nutrition_notes_vi: "Cảnh báo dị ứng: Chứa hạt hạnh nhân. Hàm lượng đường tự nhiên rất thấp (1.2g).",
        nutrition_notes_en: "Allergen notice: Contains almonds. Very low natural sugar (1.2g)."
      },
      {
        id: 6,
        name_vi: "Sinh tố xanh nhiệt đới",
        name_en: "Tropical green smoothie",
        description_vi: "Ly sinh tố 350ml tươi mát từ rau bó xôi, chuối và dứa hoặc xoài, vị ngọt tự nhiên, cung cấp 180-220 kcal.",
        description_en: "A refreshing 350ml green smoothie blended from spinach, banana, and pineapple or mango, naturally sweet with 180-220 kcal.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 49000,
        original_price_vnd: 59000,
        stock_quantity: 18,
        name_zh: "热带羽衣甘蓝绿果昔",
        name_ko: "트로피컬 케일 그린 스무디",
        name_ja: "トロピカルケールグリーンスムージー",
        description_ko: "신선한 유기농 케일과 달콤한 망고, 파인애플, 코코넛 워터를 블렌딩하여 비타민이 가득한 디톡스 음료입니다.",
        description_ja: "有機ケールに甘酸っぱいマンゴーとパイナップル、ココナッツウォーターをブレンドした、ビタミン豊富な特製スムージーです。",
        ingredients_ko: "유기농 케일, 열대 망고, 파인애플, 천연 코코넛 워터, 치아씨드",
        ingredients_ja: "有機ケール、マンゴー、パイナップル、天然ココナッツウォーター、チアシード",
        description_zh: "大叻晨采新鲜羽衣甘蓝配搭甜熟香蕉、甜凤梨与纯鲜椰子水鲜榨，清爽微甘无草腥味，排毒润燥。",
        ingredients_zh: "新鲜有机羽衣甘蓝、成熟香蕉、甜凤梨、槟椥纯天然椰子水、奇亚籽",
        vitamins_zh: "超高维生素C、维生素K与天然高活性叶绿素",
        nutrition_notes_zh: "天然植物酶促进肠道畅通与新陈代谢，无添加蔗糖与浓缩果汁。",
        origin_zh: "大叻有机蔬菜基地，槟椥省鲜椰子",
        storage_zh: "冷藏2-5°C，现榨建议在12小时内饮用最佳",
        tag_badge: "new",
        is_active: true,
        serving_size_g: 350,
        calories_kcal: 200,
        protein_g: 3.5,
        carbohydrate_g: 45.0,
        fat_g: 1.0,
        fiber_g: 7.0,
        sugar_g: 24.0,
        sodium_mg: 35,
        ingredients_vi: "Rau bó xôi tươi, chuối chín, dứa/xoài tươi, không thêm đường tinh luyện.",
        ingredients_en: "Fresh spinach, ripe banana, pineapple/mango, no refined sugar added.",
        vitamins_vi: "Vitamin A & Beta-carotene, Vitamin C, Vitamin K, Vitamin B6, Folate (B9), Kali, Magiê, Sắt.",
        vitamins_en: "Vitamin A & Beta-carotene, Vitamin C, Vitamin K, Vitamin B6, Folate (B9), Potassium, Magnesium, Iron.",
        nutrition_notes_vi: "Hoàn toàn là đường tự nhiên từ trái cây chín, không đường tinh luyện.",
        nutrition_notes_en: "100% natural fruit sugars, zero refined sugar."
      },
      {
        id: 7,
        name_vi: "Hỗn hợp rau thơm tươi",
        name_en: "Fresh mixed culinary herbs",
        description_vi: "Khẩu phần 40g rau thơm tươi xanh gồm tía tô, húng quế, diếp cá giúp bữa ăn thêm dậy vị chỉ với 15-25 kcal.",
        description_en: "A fresh 40g herb mix featuring perilla, basil, and fish mint to brighten up your meals with just 15-25 kcal.",
        category: "ingredients",
        image_url: "https://images.unsplash.com/photo-1540420828642-fca2c5c18abe?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 25000,
        original_price_vnd: 30000,
        stock_quantity: 20,
        name_zh: "有机复合新鲜香草包",
        name_ko: "신선한 유기농 모둠 허브팩",
        name_ja: "新鮮オーガニックブレンドハーブ",
        description_ko: "바질, 로즈마리, 타임 등 요리의 풍미를 극대화해 주는 당일 수확 신선 유기농 허브 믹스입니다.",
        description_ja: "バジル、ローズマリー、タイムなど、お料理の風味を格段に引き立てる朝摘み生ハーブのアソートパックです。",
        ingredients_ko: "유기농 스위트 바질, 생 로즈마리, 타임, 이탈리안 파슬리",
        ingredients_ja: "有機スイートバジル、生ローズマリー、タイム、イタリアンパセリ",
        description_zh: "每日清晨采摘罗勒、平叶欧芹、迷迭香与百里香，天然香气浓郁，西式轻食与煎烤调味神器。",
        ingredients_zh: "有机甜罗勒、意大利平叶欧芹、新鲜迷迭香枝、百里香",
        vitamins_zh: "富含天然植物多酚抗氧化芳香精油",
        nutrition_notes_zh: "天然提香，减少料理中盐与浓油的依赖，低钠饮食好伴侣。",
        origin_zh: "大叻高科技水培温室香草农庄",
        storage_zh: "用厨房纸巾轻裹后冷藏保鲜，防湿可保存5-7天",
        tag_badge: "discount",
        is_active: true,
        serving_size_g: 40,
        calories_kcal: 20,
        protein_g: 1.2,
        carbohydrate_g: 2.8,
        fat_g: 0.2,
        fiber_g: 2.0,
        sugar_g: 0.8,
        sodium_mg: 12,
        ingredients_vi: "Tía tô, húng quế, diếp cá tươi sạch sơ chế sẵn (40g).",
        ingredients_en: "Freshly washed perilla, sweet basil, and fish mint (40g).",
        vitamins_vi: "Vitamin C, Vitamin K, Vitamin A & Beta-carotene, Flavonoids, Polyphenols, Sắt, Canxi, Kali, Magiê.",
        vitamins_en: "Vitamin C, Vitamin K, Vitamin A & Beta-carotene, Flavonoids, Polyphenols, Iron, Calcium, Potassium, Magnesium.",
        nutrition_notes_vi: "Năng lượng rất thấp, giàu chất xơ và tinh dầu thực vật tự nhiên.",
        nutrition_notes_en: "Very low calorie, rich in fiber and natural plant essential oils."
      },
      {
        id: 8,
        name_vi: "Salad ức gà cải Kale",
        name_en: "Chicken breast & kale salad",
        description_vi: "Salad thanh đạm gồm ức gà, xà lách, cải kale và cà chua bi trộn dầu olive, cung cấp 220-280 kcal cùng 30-35g đạm.",
        description_en: "A light, satisfying salad of chicken breast, lettuce, kale, and cherry tomatoes with olive oil, packing 220-280 kcal and 30-35g protein.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 69000,
        original_price_vnd: 79000,
        stock_quantity: 16,
        name_zh: "羽衣甘蓝鸡胸肉沙拉",
        name_ko: "수비드 닭가슴살 케일 샐러드",
        name_ja: "しっとり鶏むね肉とケールのパワーサラダ",
        description_ko: "부드럽게 수비드한 닭가슴살과 신선한 케일, 견과류에 레몬 올리브 드레싱을 곁들인 30g 고단백 다이어트 샐러드입니다.",
        description_ja: "低温調理で柔らかく仕上げた鶏むね肉と新鮮ケールに特製レモンオリーブオイルを合わせた、高タンパク（30g）サラダです。",
        ingredients_ko: "수비드 저염 닭가슴살, 유기농 케일, 방울토마토, 호두, 올리브유 레몬 드레싱",
        ingredients_ja: "低温調理鶏むね肉、有機ケール、ミニトマト、くるみ、特製レモンオリーブドレッシング",
        description_zh: "低温慢煮软嫩鸡胸肉丝配细切羽衣甘蓝、红小番茄与烤杏仁片，佐日式焙煎芝麻汁，健身减脂标配。",
        ingredients_zh: "无抗生素鸡胸肉、有机羽衣甘蓝、红小番茄、扁桃仁薄脆片、低卡焙煎芝麻酱",
        vitamins_zh: "极高纯蛋白质、维生素A、维生素C及钙质",
        nutrition_notes_zh: "一份提供28g优质纯蛋白质，热量不足300kcal，抗饿无负担。",
        origin_zh: "CP认证无公害鸡肉，大叻绿色蔬菜基地",
        storage_zh: "冷藏2-5°C，建议食用前再拌入酱汁",
        tag_badge: "bestseller",
        is_active: true,
        serving_size_g: 350,
        calories_kcal: 250,
        protein_g: 32.5,
        carbohydrate_g: 10.0,
        fat_g: 6.5,
        fiber_g: 5.0,
        sugar_g: 4.0,
        sodium_mg: 220,
        ingredients_vi: "Ức gà áp chảo/luộc cắt lát (120g-150g), rau xanh tươi xà lách và cải xoăn kale (150g-200g), cà chua bi (50g), dầu olive (~5ml).",
        ingredients_en: "Sliced pan-seared/boiled chicken breast (120g-150g), fresh lettuce and kale (150g-200g), cherry tomatoes (50g), olive oil (~5ml).",
        vitamins_vi: "Vitamin A & Beta-carotene, Vitamin C, Vitamin K, Vitamin B6, Niacin (B3), Selenium, Phốt pho, Sắt, Kali, Magiê.",
        vitamins_en: "Vitamin A & Beta-carotene, Vitamin C, Vitamin K, Vitamin B6, Niacin (B3), Selenium, Phosphorus, Iron, Potassium, Magnesium.",
        nutrition_notes_vi: "Hàm lượng đạm nạc cao (30-35g), rất ít tinh bột.",
        nutrition_notes_en: "High lean protein (30-35g), very low carbohydrate."
      },
      {
        id: 9,
        name_vi: "Tôm áp chảo bơ tỏi mùi tây",
        name_en: "Pan-seared garlic herb shrimp",
        description_vi: "Tôm tươi bóc vỏ áp chảo cùng bơ nhạt hoặc dầu olive, tỏi băm và mùi tây thơm lừng, cung cấp 24-28g đạm nạc.",
        description_en: "Peeled fresh shrimp pan-seared with unsalted butter or olive oil, minced garlic, and parsley, delivering 24-28g of lean protein.",
        category: "meals",
        image_url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 95000,
        original_price_vnd: 110000,
        stock_quantity: 14,
        name_zh: "蒜香欧芹香煎大虾",
        name_ko: "갈릭 버터 파슬리 새우 구이",
        name_ja: "ガーリックバターとパセリの海老ソテー",
        description_ko: "탱글탱글한 통새우를 마늘, 천연 버터, 신선한 이탈리안 파슬리와 함께 팬에 구워낸 감칠맛 가득한 지중해식 요리입니다.",
        description_ja: "大ぶりでプリプリの海老を香り豊かなにんにく、天然バター、生パセリで香ばしく炒め上げた地中海風デリです。",
        ingredients_ko: "생새우살, 다진 마늘, 천연 무염 버터, 생 파슬리, 엑스트라 버진 올리브유, 통후추",
        ingredients_ja: "むき海老、刻みにんにく、無塩バター、フレッシュパセリ、エキストラバージンオリーブオイル、粗挽き黒胡椒",
        description_zh: "精选金瓯黑虎虾仁，以微量草饲黄油与大蒜快火翻煎，撒上新鲜欧芹碎与黑胡椒，鲜嫩爽弹。",
        ingredients_zh: "金瓯新鲜黑虎虾仁、天然纯草饲黄油、紫皮大蒜、新鲜欧芹碎、海盐、黑胡椒粒",
        vitamins_zh: "富含天然虾青素、高优质蛋白、锌与维生素B12",
        nutrition_notes_zh: "虾青素抗氧化极强，纯高蛋白且胆固醇脂肪负担轻微。",
        origin_zh: "金瓯省天然红树林生态海虾养殖基地",
        storage_zh: "冷藏2-4°C，微波中火翻热1分钟即刻食用",
        tag_badge: "new",
        is_active: true,
        serving_size_g: 150,
        calories_kcal: 145,
        protein_g: 26.0,
        carbohydrate_g: 1.5,
        fat_g: 4.5,
        fiber_g: 0.0,
        sugar_g: 0.0,
        sodium_mg: 310,
        ingredients_vi: "Tôm tươi bóc vỏ (120g-150g, 10-12 con cỡ vừa/lớn), 5g bơ nhạt hoặc dầu olive, tỏi băm, rau mùi tây (parsley).",
        ingredients_en: "Peeled fresh shrimp (120g-150g, 10-12 medium/large pieces), 5g unsalted butter or olive oil, minced garlic, parsley.",
        vitamins_vi: "Vitamin B12, Vitamin D, Vitamin E, Selen, I-ốt, Kẽm, Phốt pho, Canxi.",
        vitamins_en: "Vitamin B12, Vitamin D, Vitamin E, Selenium, Iodine, Zinc, Phosphorus, Calcium.",
        nutrition_notes_vi: "Cảnh báo dị ứng: Chứa động vật giáp xác (tôm) và sữa (nếu dùng bơ nhạt).",
        nutrition_notes_en: "Allergen notice: Contains crustacean shellfish (shrimp) and dairy (if cooked with butter)."
      },
      {
        id: 10,
        name_vi: "Bột đạm thực vật hữu cơ",
        name_en: "Organic plant-based protein powder",
        description_vi: "Bột đạm thuần chay từ đậu, gạo lứt và hạt chia, cung cấp 21g đạm và 150 kcal cho mỗi khẩu phần 46g.",
        description_en: "Vegan protein powder made from pea, brown rice, and chia seeds, delivering 21g of protein and 150 kcal per 46g serving.",
        category: "supplements",
        image_url: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 189000,
        original_price_vnd: 219000,
        stock_quantity: 20,
        name_zh: "有机复合植物蛋白粉",
        name_ko: "유기농 복합 식물성 단백질 파우더",
        name_ja: "オーガニック植物性プロテインパウダー",
        description_ko: "완두콩과 발아현미 단백질을 최적 배합하여 1회 제공량당 22g의 필수 아미노산을 공급하는 속 편한 비건 단백질 파우더입니다.",
        description_ja: "有機エンドウ豆と発芽玄米プロテインを理想的に配合し、1食あたり22gのタンパク質を手軽に補給できる無添加ヴィーガンプロテインです。",
        ingredients_ko: "유기농 분리 완두단백, 발아 현미단백, 천연 바닐라향, 스테비아 추출물",
        ingredients_ja: "有機分離エンドウ豆タンパク、有機発芽玄米タンパク、天然バニラ香料、ステビア抽出物",
        description_zh: "有机分离豌豆蛋白、发芽糙米蛋白与奇亚籽粉科学拼配，不含麸质大豆乳糖，口感细腻丝滑。",
        ingredients_zh: "有机分离豌豆蛋白、有机发芽糙米蛋白、有机奇亚籽粉、天然马达加斯加香草粉",
        vitamins_zh: "每份含24g完整9种必需氨基酸，富含铁与B族维生素",
        nutrition_notes_zh: "纯素无乳糖配方（Vegan），好吸收不胀气，健身与素食者每日蛋白质补充佳品。",
        origin_zh: "欧洲USDA有机认证进口优质原料",
        storage_zh: "密封置于阴凉干燥避光处，开封后建议90天内用完",
        tag_badge: "bestseller",
        is_active: true,
        serving_size_g: 46,
        calories_kcal: 150,
        protein_g: 21.0,
        carbohydrate_g: 13.5,
        fat_g: 3.5,
        fiber_g: 5.0,
        sugar_g: 1.0,
        sodium_mg: 160,
        ingredients_vi: "Protein đậu (pea protein), protein gạo lứt (brown rice protein), hạt chia, chất xơ prebiotic, chất tạo ngọt tự nhiên.",
        ingredients_en: "Pea protein, brown rice protein, chia seeds, prebiotic fiber, natural sweetener.",
        vitamins_vi: "Axit amin thiết yếu hoàn chỉnh, chất xơ Prebiotic, Sắt, Canxi, Kali.",
        vitamins_en: "Complete essential amino acids, Prebiotic fiber, Iron, Calcium, Potassium.",
        nutrition_notes_vi: "Thuần chay (Vegan), không chứa đậu nành (No Soy), không chứa gluten (Gluten-Free), Non-GMO. Không phải là thuốc.",
        nutrition_notes_en: "Vegan, No Soy, Gluten-Free, Non-GMO. Not a medicine."
      },
      {
        id: 11,
        name_vi: "Đường ăn kiêng Erythritol & Stevia (Mẫu minh họa)",
        name_en: "Diet sugar Erythritol & Stevia (Sample example)",
        description_vi: "SẢN PHẨM MẪU minh họa nhóm Gia vị & nguyên liệu lành mạnh.",
        description_en: "SAMPLE INVENTORY — catalog example only for clean-cooking seasonings & ingredients.",
        category: "ingredients",
        image_url: "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 95000,
        original_price_vnd: null,
        stock_quantity: 0,
        name_zh: "赤藓糖醇甜菊代糖（样品展示）",
        name_ko: "에리스리톨 & 스테비아 천연 감미료 (샘플)",
        name_ja: "エリスリトール＆ステビア甘味料（サンプル）",
        description_ko: "설탕과 유사한 깔끔한 단맛을 내면서도 칼로리와 당류가 0인 키토/당뇨 안심 천연 대체당 샘플입니다.",
        description_ja: "砂糖のような自然な甘みでありながらカロリーゼロ・糖類ゼロ。糖質制限やケトジェニックに最適な天然甘味料です。",
        ingredients_ko: "천연 에리스리톨 99%, 유기농 스테비아 추출물 1%",
        ingredients_ja: "天然エリスリトール 99%、有機ステビア抽出物 1%",
        description_zh: "天然玉米发酵赤藓糖醇复配甜菊糖苷，0卡路里、0升糖指数，口感清甜无苦味，烘焙饮品首选。",
        ingredients_zh: "天然赤藓糖醇（玉米发酵提取）、甜菊糖苷纯提取物",
        vitamins_zh: "0卡路里，0净碳水化合物，不引起血糖波动",
        nutrition_notes_zh: "控糖减重及糖尿病人群安全优选代糖。",
        origin_zh: "食品级高纯度植物提取工坊",
        storage_zh: "常温避潮密封保存",
        tag_badge: "sample",
        is_active: true,
        serving_size_g: null,
        calories_kcal: null,
        protein_g: null,
        carbohydrate_g: null,
        fat_g: null,
        fiber_g: null,
        sugar_g: null,
        sodium_mg: null,
        ingredients_vi: "Đường ăn kiêng Erythritol tự nhiên 99%, chiết xuất Stevia hữu cơ 1%",
        ingredients_en: "Natural Erythritol 99%, organic Stevia leaf extract 1%",
        vitamins_vi: "0 kcal, 0 carbs ròng, không làm tăng đường huyết.",
        vitamins_en: "0 kcal, 0 net carbs, does not spike blood sugar.",
        nutrition_notes_vi: "HÀNG MẪU — chỉ minh họa danh mục, không thể mua",
        nutrition_notes_en: "SAMPLE INVENTORY [example:diet_sugar] — not purchasable"
      },
      {
        id: 12,
        name_vi: "Dầu ăn kiêng Olive nguyên chất dạng xịt (Mẫu minh họa)",
        name_en: "Diet cooking oil spray (Sample example)",
        description_vi: "SẢN PHẨM MẪU minh họa nhóm Gia vị & nguyên liệu lành mạnh.",
        description_en: "SAMPLE INVENTORY — catalog example only for clean-cooking seasonings & ingredients.",
        category: "ingredients",
        image_url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1000&q=85",
        price_vnd: 135000,
        original_price_vnd: null,
        stock_quantity: 0,
        name_zh: "特级初榨橄榄油喷雾（样品展示）",
        name_ko: "엑스트라 버진 올리브유 스프레이 (샘플)",
        name_ja: "エキストラバージンオリーブオイルスプレー（サンプル）",
        description_ko: "필요한 만큼만 미세하게 분사하여 섭취 칼로리를 획기적으로 줄여주는 키토/식단관리용 프리미엄 오일 스프레이 샘플입니다.",
        description_ja: "ワンプッシュで均一に極薄コーティングでき、油分の過剰摂取を抑えてカロリーカットできる便利なオイルスプレーです。",
        ingredients_ko: "100% 스페인산 엑스트라 버진 올리브유",
        ingredients_ja: "100% スペイン産エキストラバージンオリーブオイル",
        description_zh: "西班牙冷榨特级初榨橄榄油创新压力喷雾，每次精准喷出1-2ml微量油雾，空气炸锅轻食控油神器。",
        ingredients_zh: "100%西班牙特级初榨冷压橄榄油",
        vitamins_zh: "富含天然橄榄多酚抗氧化物与单不饱和油酸",
        nutrition_notes_zh: "精准控油控卡，相比传统倾倒用油减少80%多余油脂摄入。",
        origin_zh: "西班牙安达卢西亚有机橄榄庄园",
        storage_zh: "避光干燥处常温存放，严禁靠近火源",
        tag_badge: "sample",
        is_active: true,
        serving_size_g: null,
        calories_kcal: null,
        protein_g: null,
        carbohydrate_g: null,
        fat_g: null,
        fiber_g: null,
        sugar_g: null,
        sodium_mg: null,
        ingredients_vi: "100% dầu ô liu nguyên chất ép lạnh Tây Ban Nha",
        ingredients_en: "100% Spanish cold-pressed extra virgin olive oil",
        vitamins_vi: "Giàu polyphenol chống oxy hóa và axit oleic tốt cho tim mạch.",
        vitamins_en: "Rich in antioxidant polyphenols and heart-healthy oleic acid.",
        nutrition_notes_vi: "HÀNG MẪU — chỉ minh họa danh mục, không thể mua",
        nutrition_notes_en: "SAMPLE INVENTORY [example:diet_oil] — not purchasable"
      }
    ];

    // ============================================================================
    // 2. SUPABASE CONSTANTS
    // ============================================================================
    const NB_SUPABASE_URL = "https://ezerqiqwaxmnifvqvlul.supabase.co";
    const NB_SUPABASE_ANON_KEY = "sb_publishable_y8RoQM8OV2cte_-nFYL_hQ_vdQtPaVb";
    const NB_SUPABASE_READY = NB_SUPABASE_URL.startsWith("https://") && !NB_SUPABASE_URL.includes("YOUR_") && !NB_SUPABASE_ANON_KEY.includes("YOUR_");
    const NB_SUPABASE = NB_SUPABASE_READY ? window.supabase.createClient(NB_SUPABASE_URL, NB_SUPABASE_ANON_KEY) : null;
    let NB_AUTH_USER = null;
    let NB_AUTH_ROLE = null;
    let NB_AUTH_BUSY = false;

    // ============================================================================
    // 3. STATE
    // ============================================================================
    const State = {
      language: localStorage.getItem("nourish_language") || "vi",
      reviewStarFilter: "all",
      allSellerReviews: [],
      reviewsLoading: false,
      sellerReviewsFilter: "all",
      editingReviewKey: null,
      deliverySlotManual: false,
      route: "shop",
      selectedProductId: 1,
      detailQuantity: 1,
      detailViewMode: "2d",
      search: "",
      category: "all",
      vitaminQuery: "",
      maxCalories: "",
      products: [],
      loading: true,
      cart: {},
      cartSelection: {},
      cartNotes: {},
      recentViews: JSON.parse(localStorage.getItem("nb_recent_views") || '[]'),
      paymentMethod: "cod",
      commissionBps: Number(localStorage.getItem("nb_comm_bps") ?? 235),
      signedIn: false,
      currentRole: "buyer",
      profile: {
        display_name: "",
        email: "",
        phone: "",
        shipping_address_line1: "",
        shipping_ward: "",
        shipping_district: "",
        shipping_city: "",
        shipping_postal_code: "",
        bank_name: "",
        account_holder_name: "",
        bank_account_last4: ""
      },
      orders: [],
      demo: false, dbError: "", busy: false,
      settings: { shipping_fee: 30000, free_shipping_min: 300000, commission_bps: 235, store_phone: "", store_email: "", store_address: "" },
      payInfo: { bank_name: "", bank_account_no: "", bank_account_holder: "" },
      health: {}, healthForm: null, weekPlan: null, _avoidInit: false,
      reviews: {}, compare: [], compareMode: "serving",
      diary: [], diaryDate: "", coupons: [], couponInfo: null,
      deletedCoupons: JSON.parse(localStorage.getItem("nb_deleted_coupons") || "[]"),
      deletedReviews: JSON.parse(localStorage.getItem("nb_deleted_reviews") || "[]"),
      orderFilter: "all", orderSearch: "",
      statsRange: "7d", statsData: null, statsLoading: false, printSelected: {}, orderMeta: {},
      editorOpen: false,
      editorId: 0,
      quickPriceEditId: 0,
      lastUpdatedProductId: 0,
      liveOrderWatch: false,
      quickViewQty: 1,
      ordersSlotFilter: "all",
      manageTab: "products",
      ingredients: [], ingEditorOpen: false, ingEditId: 0,
      recipeOpen: false, recipeProductId: 0, recipeRows: [],
      productCosts: {},
      stockLogs: [], stockFilterProd: "", stockFilterFrom: "", stockFilterTo: "", stockModalProdId: 0,
      replyEditId: 0,
      sellerOrdersTab: "orders", customers: [], custMinOrders: 3, custSearch: "", custLoading: false,
      staffList: [],
      wishlist: [],
      diet: [], avoid: [], sort: "default", onlyWish: false, inStock: false, onlyFit: false, deliverySlot: "lunch", supportOpen: false, coupon: null,
      adviceMessages: [
        {
          role: "assistant",
          vi: "Xin chào! Mình là Trợ lý Dinh dưỡng của NourishBitfe Organics. Hãy chọn mục tiêu của bạn ở cột bên trái hoặc đặt câu hỏi để nhận gợi ý bữa ăn từ thực đơn cửa hàng nhé!",
          en: "Hello! I'm the NourishBitfe Organics Nutrition Assistant. Select your goal on the left or ask a question to get meal suggestions based on our store catalog!",
          zh: "您好！我是 NourishBitfe Organics 营养助手。请在左侧选择您的目标，或直接提问获取本店菜单的专属健康餐建议！",
          ko: "안녕하세요! NourishBitfe Organics 영양 상담 도우미입니다. 왼쪽에서 식단 목표를 선택하거나 질문해 주시면 매장 메뉴 기반의 맞춤 식단을 추천해 드립니다!",
          ja: "こんにちは！NourishBitfe Organics 栄養アシスタントです。左側の目標を選択するか、ご質問を入力いただくと、当店のメニューに基づいたおすすめ食事プランをご案内します！"
        }
      ]
    };
    window.State = State;

    var ZH_DICT = window.ZH_DICT = {};
    var KO_DICT = window.KO_DICT = {};
    var JA_DICT = window.JA_DICT = {};
    const _nbLoadedDicts = {};
    const _nbDictInflight = {};
    async function nbLoadLangDict(lang) {
      if (!["zh", "ko", "ja"].includes(lang)) return;
      if (_nbLoadedDicts[lang]) return;
      if (_nbDictInflight[lang]) return _nbDictInflight[lang];
      _nbDictInflight[lang] = fetch(`./i18n/${lang}.json`)
        .then(r => { if (!r.ok) throw new Error("i18n HTTP " + r.status); return r.json(); })
        .then(data => {
          if (lang === "zh") ZH_DICT = window.ZH_DICT = data || {};
          else if (lang === "ko") KO_DICT = window.KO_DICT = data || {};
          else if (lang === "ja") JA_DICT = window.JA_DICT = data || {};
          _nbLoadedDicts[lang] = true;
        })
        .catch(err => { console.warn("[i18n]", lang, err); })
        .finally(() => { delete _nbDictInflight[lang]; });
      return _nbDictInflight[lang];
    }
    if (["zh", "ko", "ja"].includes(State.language)) {
      nbLoadLangDict(State.language).then(() => { if (typeof renderAll === "function") renderAll(); });
    }
    const isVi = () => (State.language || "vi") === "vi";
    const tr = (vi, en, zh, ko, ja) => {
      const l = State.language || "vi";
      if (l === "ja") {
        if (ja !== undefined && ja !== "") return ja;
        if (typeof JA_DICT !== "undefined") {
          if (JA_DICT[vi]) return JA_DICT[vi];
          if (JA_DICT[en]) return JA_DICT[en];
          const cleanVi = String(vi || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (JA_DICT[cleanVi]) return JA_DICT[cleanVi];
          const cleanEn = String(en || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (JA_DICT[cleanEn]) return JA_DICT[cleanEn];
        }
        const viStr = String(vi || "");
        if (/^Còn\s+(\d+)\s+sản phẩm$/i.test(viStr)) return viStr.replace(/^Còn\s+(\d+)\s+sản phẩm$/i, "残り $1 点");
        if (/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal/i.test(viStr)) {
          return viStr.replace(/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal.*$/i, "1日の目標 $2 kcal の $1%");
        }
        if (/^Mỗi khẩu phần\s+([\d.]+)\s*g/i.test(viStr)) {
          return viStr.replace(/^Mỗi khẩu phần\s+([\d.]+)\s*g.*$/i, "1食あたり $1g。ダッシュ — は未提供を示します。");
        }
        if (viStr.startsWith("Tài khoản hiện tại:")) return viStr.replace("Tài khoản hiện tại:", "現在のアカウント:");
        if (viStr.startsWith("Thu hồi quyền nhân viên của")) return viStr.replace("Thu hồi quyền nhân viên của", "スタッフ権限の取り消し：");
        if (viStr.startsWith("Đã loại các món có")) return viStr.replace("Đã loại các món có", "除外した原材料を含むメニュー：");
        return en || vi;
      }
      if (l === "ko") {
        if (ko !== undefined && ko !== "") return ko;
        if (typeof KO_DICT !== "undefined") {
          if (KO_DICT[vi]) return KO_DICT[vi];
          if (KO_DICT[en]) return KO_DICT[en];
          const cleanVi = String(vi || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (KO_DICT[cleanVi]) return KO_DICT[cleanVi];
          const cleanEn = String(en || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (KO_DICT[cleanEn]) return KO_DICT[cleanEn];
        }
        const viStr = String(vi || "");
        if (/^Còn\s+(\d+)\s+sản phẩm$/i.test(viStr)) return viStr.replace(/^Còn\s+(\d+)\s+sản phẩm$/i, "남은 수량 $1개");
        if (/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal/i.test(viStr)) {
          return viStr.replace(/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal.*$/i, "일일 $2 kcal 목표의 $1%");
        }
        if (/^Mỗi khẩu phần\s+([\d.]+)\s*g/i.test(viStr)) {
          return viStr.replace(/^Mỗi khẩu phần\s+([\d.]+)\s*g.*$/i, "1회 제공량 $1g. 대시 — 는 미제공 정보를 나타냅니다.");
        }
        if (viStr.startsWith("Tài khoản hiện tại:")) return viStr.replace("Tài khoản hiện tại:", "현재 로그인 계정:");
        if (viStr.startsWith("Thu hồi quyền nhân viên của")) return viStr.replace("Thu hồi quyền nhân viên của", "직원 권한 취소:");
        if (viStr.startsWith("Đã loại các món có")) return viStr.replace("Đã loại các món có", "제외된 원재료 포함 메뉴:");
        return en || vi;
      }
      if (l === "zh") {
        if (zh !== undefined && zh !== "") return zh;
        if (typeof ZH_DICT !== "undefined") {
          if (ZH_DICT[vi]) return ZH_DICT[vi];
          if (ZH_DICT[en]) return ZH_DICT[en];
          const cleanVi = String(vi || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (ZH_DICT[cleanVi]) return ZH_DICT[cleanVi];
          const cleanEn = String(en || "").replace(/^[^\w\s\p{L}]+/u, "").trim();
          if (ZH_DICT[cleanEn]) return ZH_DICT[cleanEn];
        }
        const viStr = String(vi || "");
        if (/^Còn\s+(\d+)\s+sản phẩm$/i.test(viStr)) return viStr.replace(/^Còn\s+(\d+)\s+sản phẩm$/i, "仅剩 $1 件");
        if (/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal/i.test(viStr)) {
          return viStr.replace(/^Chiếm\s+([\d.]+)%\s+mục tiêu\s+(\d+)\s+kcal.*$/i, "占每日 $2 千卡目标的 $1%");
        }
        if (/^Mỗi khẩu phần\s+([\d.]+)\s*g/i.test(viStr)) {
          return viStr.replace(/^Mỗi khẩu phần\s+([\d.]+)\s*g.*$/i, "每份 $1 克。破折号 — 表示暂未提供数据。");
        }
        if (viStr.startsWith("Tài khoản hiện tại:")) return viStr.replace("Tài khoản hiện tại:", "当前登录账号:");
        if (viStr.startsWith("Thu hồi quyền nhân viên của")) return viStr.replace("Thu hồi quyền nhân viên của", "撤销员工权限：");
        if (viStr.startsWith("Đã loại các món có")) return viStr.replace("Đã loại các món có", "已排除含有以下成分的餐品：");
        return en || vi;
      }
      if (l === "en") return (en !== undefined && en !== "") ? en : vi;
      return vi;
    };
    const trf = (vi, en, zh, ko, ja) => {
      const l = State.language || "vi";
      if (l === "ja") return ja || en || vi || "";
      if (l === "ko") return ko || en || vi || "";
      if (l === "zh") return zh || en || vi || "";
      if (l === "en") return en || vi || "";
      return vi || "";
    };
    const money = n => Number(n || 0).toLocaleString("vi-VN") + " ₫";
    const isSample = p => (p.nutrition_notes_en || "").includes("SAMPLE INVENTORY");
    const fmtNum = v => v === null || v === undefined || v === "" ? "—" : Number(v);
    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const nbT = (vi, en, zh, ko, ja) => esc(tr(vi, en, zh, ko, ja));
    const NB_PLACEHOLDER_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e8f5e9"/><path d="M200 110 C160 140 150 200 200 240 C250 200 240 140 200 110 Z" fill="#234d38"/></svg>'
    );
    function safeImgUrl(url, size = 'card') {
      const s = String(url || "").trim();
      if (!s || !/^https?:\/\//i.test(s)) return NB_PLACEHOLDER_IMG;
      if (s.includes("images.unsplash.com")) {
        const base = s.split("?")[0];
        if (size === 'thumb') return `${base}?auto=format&fit=crop&w=160&q=75`;
        if (size === 'card') return `${base}?auto=format&fit=crop&w=500&q=80`;
        if (size === 'detail') return `${base}?auto=format&fit=crop&w=900&q=85`;
      }
      return s;
    }
    const safeUrl = u => safeImgUrl(u, 'card');
    const imgSrc = (p, size = 'card') => esc(safeImgUrl(p && p.image_url, size));
    const pname = p => esc(trf(p && p.name_vi, p && p.name_en, p && p.name_zh, p && p.name_ko, p && p.name_ja));
    const pdesc = p => esc(trf(p && p.description_vi, p && p.description_en, p && p.description_zh, p && p.description_ko, p && p.description_ja));
    const pingr = p => esc(trf(p && p.ingredients_vi, p && p.ingredients_en, p && p.ingredients_zh, p && p.ingredients_ko, p && p.ingredients_ja));
    const pvit = p => esc(trf(p && p.vitamins_vi, p && p.vitamins_en, p && p.vitamins_zh, p && p.vitamins_ko, p && p.vitamins_ja));
    const pnotes = p => esc(trf(p && p.nutrition_notes_vi, p && p.nutrition_notes_en, p && p.nutrition_notes_zh, p && p.nutrition_notes_ko, p && p.nutrition_notes_ja));
    const porigin = p => esc(trf(p && p.origin_vi, p && p.origin_en, p && p.origin_zh, p && p.origin_ko, p && p.origin_ja));
    const pstorage = p => esc(trf(p && p.storage_vi, p && p.storage_en, p && p.storage_zh, p && p.storage_ko, p && p.storage_ja));

    // Bộ biểu tượng SVG thống nhất (nét mảnh, cùng độ dày stroke-width 2)
    function nbSvg(name, cls = "size-4 inline-block align-middle") {
      const icons = {
        leaf: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
        sparkles: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>`,
        share: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`,
        copy: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
        edit: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`,
        bowl: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 8v2"/><path d="M12 7v3"/><path d="M17 8v2"/></svg>`,
        pin: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
        phone: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
        mail: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
        bag: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
        truck: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>`,
        lock: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
        card: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`,
        bank: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 10-5 10 5"/><path d="M12 22V7"/><path d="M4 10v10"/><path d="M20 10v10"/><path d="M2 22h20"/></svg>`,
        scale: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/></svg>`,
        flame: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
        bicep: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>`,
        box: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
        check: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        warn: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>`,
        clock: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
        star: `<svg class="${cls} text-amber-500 fill-amber-500" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        starEmpty: `<svg class="${cls} text-[#dce2d4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        trash: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
        users: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        heart: `<svg class="${cls} text-rose-500 fill-rose-500" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
        heartEmpty: `<svg class="${cls} text-[#526348]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
        tag: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><circle cx="7" cy="7" r=".5" fill="currentColor"/></svg>`,
        printer: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`,
        book: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`,
        stethoscope: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 3v5a5.5 5.5 0 0 0 11 0V3"/><path d="M10 14v4a4 4 0 0 0 8 0v-1"/><circle cx="18" cy="17" r="1"/></svg>`,
        beaker: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 3h15"/><path d="M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"/><path d="M6 14h12"/></svg>`,
        refresh: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
        chat: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        info: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
        target: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
        droplet: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
        search: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
        chart: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
        plus: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
        trophy: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
        calendar: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
        note: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`
      };
      return icons[name] || "";
    }

    // Nâng cấp hàm sao đánh giá từ ký tự ★ ☆ sang SVG mượt mà
    const nbStars = r => {
      const full = Math.round(Number(r) || 0);
      let s = '<span class="inline-flex items-center gap-0.5">';
      for (let i = 1; i <= 5; i++) {
        s += i <= full ? nbSvg("star", "size-3.5") : nbSvg("starEmpty", "size-3.5");
      }
      s += '</span>';
      return s;
    };


    // Toast Notification System
    function showToast(message, type = "success") {
      const container = document.getElementById("nbToastContainer");
      if (!container) return;
      const toast = document.createElement("div");
      const isErr = type === "error";
      const isInfo = type === "info";
      toast.className = `pointer-events-auto relative overflow-hidden flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:text-sm font-semibold shadow-2xl shadow-black/15 backdrop-blur-sm select-none transform translate-y-4 scale-95 opacity-0 ${
        isErr
          ? "border-red-500/30 bg-red-600 text-white shadow-red-900/20"
          : (isInfo ? "border-[#234d38]/30 bg-[#1e3a2f] text-white shadow-[#1e3a2f]/20" : "border-[#234d38]/20 bg-[#234d38] text-white shadow-[#234d38]/20")
      }`;
      toast.style.transition = "transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease, scale 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)";
      const toastIcon = isErr
        ? `<span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white">${nbSvg("warn", "size-3.5")}</span>`
        : (isInfo 
          ? `<span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white">${nbSvg("info", "size-3.5")}</span>` 
          : `<span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white"><svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></span>`);
      
      const barColor = isErr ? "bg-white/40" : (isInfo ? "bg-emerald-300/40" : "bg-[#ea580c]");
      toast.innerHTML = `
        ${toastIcon}
        <span class="leading-snug pr-2">${esc(message)}</span>
        <div class="absolute bottom-0 left-0 h-1 ${barColor}" style="width: 100%; animation: nbToastProgress 3.2s linear forwards;"></div>
      `;
      container.appendChild(toast);
      requestAnimationFrame(() => {
        toast.classList.remove("translate-y-4", "scale-95", "opacity-0");
        toast.classList.add("translate-y-0", "scale-100", "opacity-100");
      });
      setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-2", "scale-95");
        setTimeout(() => toast.remove(), 350);
      }, 3200);
    }

    function showNotice(vi, en, isError = false, hideCartLink = false) {
      const box = document.getElementById("globalFeedback");
      box.innerHTML = isError
        ? `<div role="alert" class="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>${nbSvg('warn')} ${esc(tr(vi, en))}</span><button onclick="this.parentElement.remove()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-bold text-lg" aria-label="Đóng cửa sổ">✕</button></div>`
        : `<div role="status" class="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#d4dfcb] bg-[#edf4e7] p-3.5 text-sm text-[#234d38]"><span>✓ ${esc(tr(vi, en))}</span><div class="flex items-center gap-3">${hideCartLink ? '' : `<a href="#/cart" onclick="navigate('cart')" class="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">${tr("Xem giỏ hàng", "View bag")}</a>`}<button onclick="this.parentElement.parentElement.remove()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-1 text-base" aria-label="Đóng cửa sổ">✕</button></div></div>`;
    }

    async function selectLanguage(lang) {
      const next = ["vi", "en", "zh", "ko", "ja"].includes(lang) ? lang : "vi";
      State.language = next;
      saveStorage();
      if (["zh", "ko", "ja"].includes(next) && !_nbLoadedDicts[next]) {
        await nbLoadLangDict(next);
      }
      renderAll();
    }

    // ============================================================================
    // 4. NAVIGATE — logic phân quyền chuẩn (duy nhất, không bọc trùng)
    // ============================================================================
    function nbShowAuthMessage() {
      showNotice("Bạn cần đăng nhập bằng Google để sử dụng tính năng này.", "Sign in with Google to use this feature.", true);
    }

    function categoryName(cat) {
      const map = {
        all: tr("Tất cả sản phẩm", "All products", "全部商品"),
        meals: tr("Món nấu chín", "Ready meals", "熟食便当"),
        snacks: tr("Đồ ăn nhẹ", "Healthy snacks", "健康零食"),
        supplements: tr("Thực phẩm bổ sung", "Supplements", "营养补充"),
        ingredients: tr("Gia vị & nguyên liệu", "Pantry & spices", "原料与调味")
      };
      return map[cat] || cat;
    }

    // ============================================================================
    // 5. RENDER HEADER — menu theo vai trò + đồng bộ ô tìm kiếm & bảng màu danh mục
    // ============================================================================
    function handleHeaderSearch(val) {
      State.search = val;
      const dd = document.getElementById("nbSearchDropdown");
      const q = (val || "").trim().toLowerCase();
      if (dd) {
        if (q.length < 2) {
          dd.classList.add("hidden");
          dd.innerHTML = "";
        } else {
          const matches = State.products.filter(p => {
            if (!p.is_active || isSample(p)) return false;
            const text = [p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja, p.ingredients_vi, p.ingredients_en, p.description_vi].filter(Boolean).join(" ").toLowerCase();
            return text.includes(q);
          }).slice(0, 5);

          if (!matches.length) {
            dd.innerHTML = `<div class="p-3 text-center text-xs text-[#526348]">${tr("Không tìm thấy món phù hợp", "No matching items", "未找到匹配餐品", "일치하는 메뉴가 없습니다", "該当する商品が見つかりません")}</div>`;
          } else {
            dd.innerHTML = `
              <div class="px-2.5 py-1 text-[11px] font-bold text-[#526348] uppercase tracking-wider">${tr("Gợi ý nhanh (5 món)", "Quick matches (5)", "快捷推荐 (5道)", "추천 메뉴 (5개)", "おすすめ (5件)")}</div>
              <div class="divide-y divide-[#f0f3ea]">
                ${matches.map(p => {
                  const exp = nbExpiryInfo(p);
                  const sellPrice = exp.effectivePrice;
                  return `
                    <div onclick="openQuickView(${p.id});const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-[#f4f7ef] transition-colors cursor-pointer">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <img src="${imgSrc(p, 'card')}" alt="${pname(p)}" class="size-11 rounded-lg object-cover shrink-0">
                        <div class="min-w-0">
                          <p class="text-xs font-semibold text-[#234d38] truncate">${pname(p)}</p>
                          <p class="text-[11px] text-[#526348]">${fmtNum(p.calories_kcal)} kcal · <span class="font-bold text-[#ea580c]">${money(sellPrice)}</span></p>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0" onclick="event.stopPropagation()">
                        <button type="button" onclick="openQuickView(${p.id}, '3d');const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="nb-quick-chip-3d !py-1 !px-2 !rounded-lg text-[10.5px] font-bold" title="${tr("Mở thẳng 3D 360°", "Open 3D 360°", "直达 3D 360°", "3D 360° 바로 보기", "3D 360°を直接表示")}">
                          3D
                        </button>
                        <button type="button" onclick="addToCart(${p.id}, 1);const d=document.getElementById('nbSearchDropdown');if(d)d.classList.add('hidden')" class="nb-tactile-btn inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173a29] cursor-pointer" title="${tr("Thêm vào giỏ", "Add to Bag")}">
                          + ${tr("Giỏ", "Bag", "加购", "담기", "カート")}
                        </button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            `;
          }
          dd.classList.remove("hidden");
        }
      }
      if (State.route !== "shop") {
        navigate("shop");
      } else {
        renderAll();
      }
    }

    function renderHeader() {
      const langSel = document.getElementById("langSelector");
      if (langSel) langSel.value = State.language || "vi";

      const searchInput = document.getElementById("headerSearch");
      if (searchInput) {
        searchInput.placeholder = tr(
          "Tìm món ăn, thành phần, dinh dưỡng (quinoa, cá hồi...)",
          "Search meals, ingredients, nutrition (quinoa, salmon...)",
          "搜索餐品、食材成分、营养指标（藜麦、三文鱼...）"
        );
        if (searchInput.value !== State.search) {
          searchInput.value = State.search;
        }
      }
      const curLang = State.language || "vi";
      const activeCls = "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full bg-[#234d38] px-2.5 sm:px-3 py-1 text-xs font-semibold text-white shadow-xs transition-colors";
      const idleCls = "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full bg-transparent px-2.5 sm:px-3 py-1 text-xs font-medium text-[#526348] hover:bg-[#e5edde] transition-colors";



      const cartCount = Object.values(State.cart).reduce((a, b) => a + b, 0);
      const cartCountElement = document.getElementById("headerCartCount");
      if (cartCountElement) cartCountElement.textContent = cartCount;

      const isLoggedIn = !!NB_AUTH_USER;
      const isSeller = isLoggedIn && NB_AUTH_ROLE === "seller";
      const isStaff = isLoggedIn && NB_AUTH_ROLE === "staff";

      const nav = document.getElementById("mainNav");
      const navItem = (route, vi, en, zh, ko, ja) => {
        const active = State.route === route;
        return `
          <a href="#/${route === 'shop' ? '' : route}" onclick="navigate('${route}')" class="inline-flex min-h-[40px] items-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm whitespace-nowrap transition-all duration-200 cursor-pointer select-none ${
            active 
              ? 'bg-[#234d38] text-white font-bold shadow-xs scale-[1.02]' 
              : 'text-[#234d38] hover:bg-[#e8f5e9] font-medium'
          }">${tr(vi, en, zh, ko, ja)}</a>
        `;
      };

      const shopLink = navItem('shop', "Cửa hàng", "The shop", "商城首页", "상점", "ショップ");

      const buyerLinks = `
        ${navItem('health', "Tính BMI & TDEE", "Health tools", "BMI与热量", "BMI & TDEE", "BMI・TDEE")}
        ${navItem('advice', "Trợ lý dinh dưỡng", "Nutrition assistant", "营养助手", "영양 상담", "栄養アシスタント")}
        ${navItem('diary', "Nhật ký ăn", "Food diary", "饮食日记", "식단 일기", "食事日記")}
        ${navItem('orders', "Đơn mua", "Your orders", "我的订单", "주문 내역", "注文履歴")}
        ${navItem('policy', "Chính sách & liên hệ", "Policies & contact", "服务政策与联系", "정책 및 문의", "ポリシー・連絡先")}
        ${navItem('account', "Tài khoản", "Account", "个人中心", "내 계정", "アカウント")}
      `;

      const sellerLinks = `
        ${navItem('manage', "Quản lý sản phẩm", "Manage products", "商品管理", "상품 관리", "商品管理")}
        ${navItem('seller_orders', "Đơn & doanh thu", "Orders & revenue", "订单与营收", "주문 및 매출", "注文・売上")}
        ${navItem('seller_settings', "Cài đặt", "Settings", "店铺设置", "설정", "設定")}
        ${navItem('policy', "Chính sách", "Policies", "服务政策", "정책/약관", "ポリシー")}
        ${navItem('account', "Tài khoản", "Account", "个人中心", "내 계정", "アカウント")}
      `;

      const staffLinks = `
        ${navItem('seller_orders', "Xử lý đơn", "Orders", "订单处理", "주문 처리", "注文処理")}
        ${navItem('manage', "Cập nhật kho", "Stock", "库存管理", "재고 관리", "在庫管理")}
        ${navItem('account', "Tài khoản", "Account", "个人中心", "내 계정", "アカウント")}
      `;

      if (nav) {
        if (!isLoggedIn) nav.innerHTML = shopLink + buyerLinks;
        else if (isSeller) nav.innerHTML = shopLink + sellerLinks;
        else if (isStaff) nav.innerHTML = shopLink + staffLinks;
        else nav.innerHTML = shopLink + buyerLinks;
      }

      const cartButton = document.getElementById("headerCartButton");
      if (cartButton) cartButton.style.display = (isSeller || isStaff) ? "none" : "";

      const authButton = document.getElementById("authButton");
      if (authButton) {
        authButton.textContent = isLoggedIn
          ? `${tr("Đăng xuất", "Sign out", "退出登录", "로그아웃", "ログアウト")} · ${NB_AUTH_USER.email || ""}`
          : tr("Đăng nhập bằng Google", "Sign in with Google", "Google账号登录", "Google로 로그인", "Googleでログイン");
        authButton.title = isLoggedIn
          ? `${tr("Tài khoản hiện tại", "Current account", "当前账号", "현재 계정", "現在のアカウント")}: ${NB_AUTH_USER.email || ""}`
          : tr("Đăng nhập để mở giỏ hàng và các chức năng cá nhân", "Sign in to access your cart and personal features", "登录以使用购物车与个人专属功能", "장바구니 및 개인 기능을 이용하려면 로그인하세요", "カートや個人機能を利用するにはログインしてください");
      }
    }

    // ============================================================================
    // 6. SHOP
    // ============================================================================
    function renderSkeletonCards(count = 6) {
      return Array.from({ length: count }, () => `
        <article class="nb-skeleton-3d min-w-0 overflow-hidden rounded-[20px] border border-[#e3e7db] bg-white flex flex-col" aria-hidden="true">
          <div class="aspect-[4/3] w-full bg-[#e5edde] nb-skeleton-shimmer"></div>
          <div class="p-5 flex-1 flex flex-col space-y-3">
            <div class="h-3 w-20 rounded-full bg-[#dbe5d4]"></div>
            <div class="h-5 w-3/4 rounded-md bg-[#cddbc5]"></div>
            <div class="h-3 w-28 rounded-full bg-[#dbe5d4]"></div>
            <div class="space-y-1.5">
              <div class="h-3 w-full rounded-full bg-[#edf2e7]"></div>
              <div class="h-3 w-4/5 rounded-full bg-[#edf2e7]"></div>
            </div>
            <div class="flex items-center gap-2">
              <div class="h-6 w-6 rounded-full bg-[#dbe5d4]"></div>
              <div class="h-3 w-24 rounded-full bg-[#edf2e7]"></div>
              <div class="ml-auto h-6 w-6 rounded-full bg-[#edf2e7]"></div>
            </div>
            <div class="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#f0f3e8]">
              <div class="h-5 w-20 rounded-md bg-[#cddbc5]"></div>
              <div class="h-11 w-20 rounded-full bg-[#e5edde]"></div>
            </div>
          </div>
        </article>
      `).join("");
    }
    function nbExpiryInfo(p) {
      if (!p || !p.expires_at) return { status: "none", daysLeft: null, effectivePrice: p ? p.price_vnd : 0, discountPct: 0 };
      const todayMs = new Date(nbTodayVN() + "T00:00:00Z").getTime();
      const expMs = new Date(String(p.expires_at).slice(0, 10) + "T00:00:00Z").getTime();
      const daysLeft = Math.round((expMs - todayMs) / 86400000);
      if (daysLeft < 0) return { status: "expired", daysLeft, effectivePrice: p.price_vnd, discountPct: 0 };
      const nearDays = Math.max(0, Number(p.near_expiry_days ?? 2));
      if (daysLeft <= nearDays) {
        const pct = (p.near_expiry_discount_enabled !== false && Number(p.near_expiry_discount_pct) > 0)
          ? Math.min(90, Number(p.near_expiry_discount_pct)) : 0;
        const effectivePrice = pct > 0 ? Math.round(p.price_vnd * (100 - pct) / 100) : p.price_vnd;
        return { status: "near", daysLeft, effectivePrice, discountPct: pct };
      }
      return { status: "ok", daysLeft, effectivePrice: p.price_vnd, discountPct: 0 };
    }

    function nbFormatDateDMY(iso) {
      if (!iso) return "";
      const [y, m, d] = String(iso).slice(0, 10).split("-");
      return d && m && y ? `${d}/${m}/${y}` : iso;
    }

    function nbSyncExpiryDate() {
      const mfg = (document.getElementById("ed_mfg_date") || {}).value;
      const shelf = Number((document.getElementById("ed_shelf") || {}).value);
      const expEl = document.getElementById("ed_exp_date");
      if (mfg && shelf > 0 && expEl) {
        const d = new Date(mfg + "T00:00:00Z");
        d.setUTCDate(d.getUTCDate() + Math.round(shelf));
        expEl.value = d.toISOString().slice(0, 10);
      }
    }

    function printNutritionLabel(productId) {
      const p = State.products.find(x => x.id === productId);
      if (!p) return;
      const area = document.getElementById("nbPrintArea");
      const verifiedTxt = (p.has_recipe && p.nutrition_verified)
        ? tr("✓ Đã kiểm chứng", "✓ Verified", "✓ 已验证", "✓ 검증 완료", "✓ 認証済み")
        : tr("Lưu ý: Ước tính, chưa kiểm chứng", "Note: Estimated, unverified", "注意：系统估算，待核验", "참고: 추정치, 미검증", "注：推定値・未認証");
      const sourcesTxt = (p.nutrition_sources && p.nutrition_sources.length)
        ? p.nutrition_sources.join(", ") : "";
      const row = (vi, en, val, unit, bold = false) => `
        <tr style="border-bottom:1px solid #222">
          <td style="padding:3px 0;${bold ? "font-weight:bold" : "padding-left:10px"}">${esc(tr(vi, en))}</td>
          <td style="padding:3px 0;text-align:right;font-weight:bold">${val === null || val === undefined || val === "" ? "—" : esc(val + " " + unit)}</td>
        </tr>`;
      area.innerHTML = `
        <article class="nb-slip" style="max-width:340px;margin:0 auto;border:2px solid #111;padding:12px;font-family:Arial,sans-serif">
          <h2 style="margin:0;font-size:18px;font-weight:900;border-bottom:1px solid #111;padding-bottom:4px">
            ${esc(tr("THÔNG TIN DINH DƯỠNG", "NUTRITION FACTS"))}
          </h2>
          <p style="margin:4px 0;font-size:13px;font-weight:bold">${pname(p)}</p>
          <p style="margin:0 0 6px;font-size:11px;border-bottom:6px solid #111;padding-bottom:6px">
            ${esc(tr("Khẩu phần", "Serving size"))}: <b>${p.serving_size_g ? p.serving_size_g + " g" : "—"}</b><br>
            <span style="font-size:10px">${esc(verifiedTxt)}</span>
          </p>
          <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:4px solid #111;padding:4px 0;font-size:16px;font-weight:900">
            <span>${esc(tr("Năng lượng / Calories", "Calories"))}</span>
            <span>${p.calories_kcal === null ? "—" : p.calories_kcal + " kcal"}</span>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px">
            ${row("Chất béo tổng", "Total Fat", p.fat_g, "g", true)}
            ${row("Tinh bột", "Total Carbohydrate", p.carbohydrate_g, "g", true)}
            ${row("Chất xơ", "Dietary Fiber", p.fiber_g, "g")}
            ${row("Đường", "Total Sugars", p.sugar_g, "g")}
            ${row("Chất đạm", "Protein", p.protein_g, "g", true)}
            ${row("Natri", "Sodium", p.sodium_mg, "mg", true)}
          </table>
          ${(p.ingredients_vi || p.ingredients_en) ? `<p style="margin:8px 0 0;font-size:10px;line-height:1.4"><b>${esc(tr("Thành phần", "Ingredients"))}:</b> ${esc(trf(p.ingredients_vi, p.ingredients_en))}</p>` : ""}
          ${sourcesTxt ? `<p style="margin:4px 0 0;font-size:10px;color:#444"><b>${esc(tr("Nguồn số liệu", "Sources"))}:</b> ${esc(sourcesTxt)}</p>` : ""}
        </article>`;
      document.body.classList.add("nb-printing");
      const cleanup = () => {
        document.body.classList.remove("nb-printing");
        area.innerHTML = "";
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      setTimeout(() => window.print(), 50);
    }

    async function nbLoadIngredients() {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      try { State.ingredients = (await nbRpc("nb2_list_ingredients")) || []; }
      catch (e) { console.error("Không tải được nguyên liệu:", e); }
    }

    async function saveIngredientForm(e) {
      e.preventDefault();
      const v = id => (document.getElementById(id).value || "").trim();
      const n = id => Number(v(id) || 0);
      try {
        await nbRpc("nb2_save_ingredient", {
          p: {
            id: State.ingEditId || null,
            name_vi: v("ing_name_vi"), name_en: v("ing_name_en"),
            kcal_100g: n("ing_kcal"), protein_100g: n("ing_pro"), fat_100g: n("ing_fat"),
            carb_100g: n("ing_carb"), fiber_100g: n("ing_fib"), sugar_100g: n("ing_sug"),
            sodium_100g: n("ing_sod"), source: v("ing_source"),
            is_verified: document.getElementById("ing_verified").checked
          }
        });
        State.ingEditorOpen = false;
        await Promise.all([nbLoadIngredients(), nbLoadProducts()]);
        renderAll();
        showNotice("Đã lưu nguyên liệu và cập nhật dinh dưỡng các món liên quan.", "Ingredient saved and linked products recalculated.");
      } catch (err) { nbFail(err); }
    }

    async function deleteIngredientItem(id) {
      if (!window.confirm(tr("Xóa nguyên liệu này?", "Delete this ingredient?"))) return;
      try {
        await nbRpc("nb2_delete_ingredient", { p_id: id });
        await nbLoadIngredients();
        renderAll();
      } catch (err) { nbFail(err); }
    }

    function downloadSampleIngredientsCsv() {
      const header = ["name_vi", "name_en", "kcal_100g", "protein_100g", "fat_100g", "carb_100g", "fiber_100g", "sugar_100g", "sodium_100g", "source", "is_verified"];
      const rows = [
        ["VÍ DỤ - cần kiểm tra lại: Ức gà", "EXAMPLE - verify: Chicken breast", "0", "0", "0", "0", "0", "0", "0", "VÍ DỤ - điền nguồn thực tế", "false"],
        ["VÍ DỤ - cần kiểm tra lại: Gạo lứt", "EXAMPLE - verify: Brown rice", "0", "0", "0", "0", "0", "0", "0", "VÍ DỤ - điền nguồn thực tế", "false"],
        ["VÍ DỤ - cần kiểm tra lại: Dầu olive", "EXAMPLE - verify: Olive oil", "0", "0", "0", "0", "0", "0", "0", "VÍ DỤ - điền nguồn thực tế", "false"]
      ];
      const csv = "\uFEFF" + [header, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      const a = document.createElement("a");
      a.href = url; a.download = "mau-nguyen-lieu-vi-du.csv";
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    }

    function handleIngredientsCsvUpload(input) {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const text = String(reader.result || "").replace(/^\uFEFF/, "");
          const lines = text.split(/\r?\n/).filter(l => l.trim() !== "");
          if (lines.length < 2) { showNotice("File CSV chưa có dữ liệu.", "CSV file has no data rows.", true); return; }
          const parseLine = line => {
            const out = []; let cur = "", inQ = false;
            for (let i = 0; i < line.length; i++) {
              const ch = line[i];
              if (ch === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
              else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ""; }
              else cur += ch;
            }
            out.push(cur.trim());
            return out;
          };
          const colAlias = {
            "tên (vi)": "name_vi", "tên (en)": "name_en",
            "tên (zh)": "name_zh", "tên (ko)": "name_ko", "tên (ja)": "name_ja",
            "kcal/100g": "kcal_100g", "đạm (g)": "protein_100g",
            "béo (g)": "fat_100g", "carb (g)": "carb_100g",
            "xơ (g)": "fiber_100g", "đường (g)": "sugar_100g",
            "natri (mg)": "sodium_100g", "giá vốn/kg (₫)": "cost_per_kg_vnd",
            "nguồn tham khảo": "source", "đã kiểm chứng": "is_verified"
          };
          const cols = parseLine(lines[0]).map(c => {
            const low = c.toLowerCase().trim();
            return colAlias[low] || low;
          });
          const rows = lines.slice(1).map(l => {
            const vals = parseLine(l);
            const obj = {};
            cols.forEach((c, idx) => { obj[c] = vals[idx] ?? ""; });
            obj.is_verified = /^(true|1|yes|x|co|có)$/i.test(String(obj.is_verified || ""));
            return obj;
          }).filter(r => r.name_vi);
          const count = await nbRpc("nb2_import_ingredients_csv", { p_rows: rows });
          await nbLoadIngredients();
          renderAll();
          showNotice(`Đã nhập ${count} nguyên liệu từ CSV.`, `Imported ${count} ingredients from CSV.`);
        } catch (err) { nbFail(err); }
        input.value = "";
      };
      reader.readAsText(file, "UTF-8");
    }

    async function openRecipeModal(productId) {
      State.recipeProductId = productId;
      State.recipeOpen = true;
      State.recipeRows = [];
      renderAll();
      try {
        if (!State.ingredients.length) await nbLoadIngredients();
        const rows = (await nbRpc("nb2_get_product_recipe", { p_product_id: productId })) || [];
        State.recipeRows = rows.map(r => ({ ingredient_id: Number(r.ingredient_id), grams: Number(r.grams) }));
        renderAll();
      } catch (err) { nbFail(err); }
    }

    function addRecipeRow() {
      const firstId = State.ingredients.length ? State.ingredients[0].id : 0;
      if (!firstId) { showNotice("Hãy thêm nguyên liệu vào Kho nguyên liệu trước.", "Add ingredients first.", true); return; }
      State.recipeRows.push({ ingredient_id: firstId, grams: 100 });
      renderAll();
    }

    async function saveProductRecipe(e) {
      e.preventDefault();
      try {
        await nbRpc("nb2_save_product_recipe", { p_product_id: State.recipeProductId, p_items: State.recipeRows });
        State.recipeOpen = false;
        await nbLoadProducts();
        renderAll();
        showNotice("Đã lưu công thức và tự động cập nhật dinh dưỡng món ăn.", "Recipe saved and product nutrition updated.");
      } catch (err) { nbFail(err); }
    }
    function getFilteredProducts() {
      const q = State.search.trim().toLowerCase();
      const vit = State.vitaminQuery.trim().toLowerCase();
      const maxCal = (State.maxCalories !== "" && State.maxCalories !== null && State.maxCalories !== undefined) ? Number(State.maxCalories) : null;

      return State.products.filter(p => {
        if (!p.is_active) return false;
        if (nbExpiryInfo(p).status === "expired") return false;
        if (State.category !== "all" && p.category !== State.category) return false;
        if (q) {
          const hay = `${p.name_vi || ""} ${p.name_en || ""} ${p.name_zh || ""} ${p.name_ko || ""} ${p.name_ja || ""} ${p.description_vi || ""} ${p.description_en || ""} ${p.description_zh || ""} ${p.description_ko || ""} ${p.description_ja || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""} ${p.ingredients_zh || ""} ${p.ingredients_ko || ""} ${p.ingredients_ja || ""} ${p.vitamins_vi || ""} ${p.vitamins_en || ""} ${p.vitamins_zh || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (vit) {
          if (isSample(p)) return false;
          const vHay = `${p.vitamins_vi} ${p.vitamins_en}`.toLowerCase();
          if (!vHay.includes(vit)) return false;
        }
        if (maxCal !== null && !isNaN(maxCal)) {
          if (isSample(p) || p.calories_kcal === null || Number(p.calories_kcal) > maxCal) return false;
        }
        return nbExtraFilter(p);
      }).sort(nbSorter);
    }

        // Dải khuyến mãi mỏng (~80px) đổi theo nội dung
    function nbGetActiveCoupons() {
      const deleted = State.deletedCoupons || [];
      return (State.coupons || []).filter(c => c && c.active && !deleted.includes(c.code));
    }

    // Dải khuyến mãi mỏng (~80px) đổi theo nội dung
    function renderSlimPromoBanner() {
      const activeCoupons = nbGetActiveCoupons();
      const promoMessages = [];

      activeCoupons.forEach(c => {
        const minSub = Number(c.min_subtotal) || 0;
        const val = Number(c.value) || 0;
        const firstOnly = !!c.first_order_only;
        if (c.kind === "freeship") {
          const minText = money(c.min_subtotal || (State.settings && State.settings.free_shipping_min) || 300000);
          promoMessages.push({
            icon: `<svg class="size-5 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>`,
            text_vi: `<strong>Miễn phí giao hàng</strong> cho đơn từ ${minText} với mã <strong>${esc(c.code)}</strong>`,
            text_en: `<strong>Free shipping</strong> on orders over ${minText} with code <strong>${esc(c.code)}</strong>`,
            text_zh: `订单满 <strong>${minText}</strong> 输入优惠码 <strong>${esc(c.code)}</strong> 即享<strong>免费包邮</strong>`,
            text_ko: `주문 금액 <strong>${minText}</strong> 이상 시 쿠폰 <strong>${esc(c.code)}</strong> 입력하면 <strong>무료 배송</strong>`,
            text_ja: `<strong>${minText}</strong> 以上のご注文でコード <strong>${esc(c.code)}</strong> を入力すると<strong>送料無料</strong>`,
            badge: c.code,
            isCoupon: true
          });
        } else if (c.kind === "percent") {
          const condVi = `${firstOnly ? 'cho đơn đầu tiên ' : ''}${minSub > 0 ? 'cho đơn từ ' + money(minSub) + ' ' : ''}`;
          const condEn = `${firstOnly ? 'on your 1st order ' : ''}${minSub > 0 ? 'for orders over ' + money(minSub) + ' ' : ''}`;
          const condZh = `${firstOnly ? '首单' : ''}${minSub > 0 ? '满' + money(minSub) : ''}`;
          const condKo = `${firstOnly ? '첫 주문 ' : ''}${minSub > 0 ? money(minSub) + ' 이상 ' : ''}`;
          const condJa = `${firstOnly ? '初回注文 ' : ''}${minSub > 0 ? money(minSub) + ' 以上 ' : ''}`;
          promoMessages.push({
            icon: `<svg class="size-5 text-[#ea580c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
            text_vi: `<strong>Giảm ${val}%</strong> ${condVi}với mã <strong>${esc(c.code)}</strong>`,
            text_en: `<strong>${val}% OFF</strong> ${condEn}with code <strong>${esc(c.code)}</strong>`,
            text_zh: `${condZh}输入优惠码 <strong>${esc(c.code)}</strong> 即享 <strong>${val}%折扣</strong>`,
            text_ko: `${condKo}쿠폰 코드 <strong>${esc(c.code)}</strong> 입력 시 <strong>${val}% 할인</strong>`,
            text_ja: `${condJa}コード <strong>${esc(c.code)}</strong> を入力すると <strong>${val}% OFF</strong>`,
            badge: c.code,
            isCoupon: true
          });
        } else if (c.kind === "fixed") {
          const condVi = `${firstOnly ? 'cho đơn đầu tiên ' : ''}${minSub > 0 ? 'cho đơn từ ' + money(minSub) + ' ' : ''}`;
          const condEn = `${firstOnly ? 'on your 1st order ' : ''}${minSub > 0 ? 'for orders over ' + money(minSub) + ' ' : ''}`;
          const condZh = `${firstOnly ? '首单' : ''}${minSub > 0 ? '满' + money(minSub) : ''}`;
          const condKo = `${firstOnly ? '첫 주문 ' : ''}${minSub > 0 ? money(minSub) + ' 이상 ' : ''}`;
          const condJa = `${firstOnly ? '初回注文 ' : ''}${minSub > 0 ? money(minSub) + ' 以上 ' : ''}`;
          promoMessages.push({
            icon: `<svg class="size-5 text-[#ea580c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
            text_vi: `<strong>Giảm ${money(val)}</strong> ${condVi}với mã <strong>${esc(c.code)}</strong>`,
            text_en: `<strong>${money(val)} OFF</strong> ${condEn}with code <strong>${esc(c.code)}</strong>`,
            text_zh: `${condZh}输入优惠码 <strong>${esc(c.code)}</strong> 立减 <strong>${money(val)}</strong>`,
            text_ko: `${condKo}쿠폰 코드 <strong>${esc(c.code)}</strong> 입력 시 <strong>${money(val)} 할인</strong>`,
            text_ja: `${condJa}コード <strong>${esc(c.code)}</strong> を入力すると <strong>${money(val)} OFF</strong>`,
            badge: c.code,
            isCoupon: true
          });
        }
      });

      const hasFreeshipCoupon = activeCoupons.some(c => c.kind === "freeship");
      const storeFreeShip = (State.settings && Number(State.settings.free_shipping_min)) || 0;
      if (!hasFreeshipCoupon && storeFreeShip > 0) {
        promoMessages.push({
          icon: `<svg class="size-5 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>`,
          text_vi: `<strong>Tự động miễn phí giao hàng</strong> cho đơn từ ${money(storeFreeShip)}`,
          text_en: `<strong>Automatic free shipping</strong> on orders over ${money(storeFreeShip)}`,
          text_zh: `订单满 <strong>${money(storeFreeShip)}</strong> 即享<strong>自动免运费</strong>`,
          text_ko: `<strong>${money(storeFreeShip)}</strong> 이상 주문 시 <strong>자동 무료 배송</strong>`,
          text_ja: `<strong>${money(storeFreeShip)}</strong> 以上のご注文で<strong>自動送料無料</strong>`,
          badge: "FREESHIP",
          isCoupon: false
        });
      }

      // Luôn thêm 1 slide dịch vụ giao hàng ở cuối
      promoMessages.push({
        icon: `<svg class="size-5 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        text_vi: `<strong>Giao hỏa tốc 2 giờ</strong> - Đóng gói sinh học giữ nóng tươi trọn vị`,
        text_en: `<strong>Express 2-hour delivery</strong> - Eco-insulated packing for freshness`,
        text_zh: `<strong>2小时同城极速达</strong> - 环保保温锁鲜包装`,
        text_ko: `<strong>2시간 특급 총알 배송</strong> - 신선함과 온기를 지키는 친환경 보온 포장`,
        text_ja: `<strong>2時間スピードお届け</strong> - 出来立ての美味しさを保つエコ断熱包装`,
        badge: "FAST2H",
        isCoupon: false
      });

      const idx = State.promoIndex || 0;
      const cur = promoMessages[idx % promoMessages.length];

      return `
        <div class="relative z-10 mb-6 overflow-hidden rounded-2xl border border-[#dce2d4] nb-specular-edge bg-gradient-to-r from-[#e8f5e9] via-[#fff3e0] to-[#f4f6f0] p-3 sm:px-6 sm:py-3.5 shadow-sm flex items-center justify-between gap-3 min-h-[72px] sm:min-h-[80px] transition-all duration-300 nb-promo-animate">
          <div class="flex items-center gap-3 min-w-0">
            <div class="nb-cat-orb-3d flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xs">
              ${cur.icon}
            </div>
            <p class="text-xs sm:text-sm text-[#234d38] font-medium truncate sm:whitespace-normal">
              ${trf(cur.text_vi, cur.text_en, cur.text_zh, cur.text_ko, cur.text_ja)}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            ${cur.isCoupon ? `
              <button type="button" data-nb-magnetic onclick="navigator.clipboard?.writeText('${cur.badge}'); State.coupon='${cur.badge}'; showToast('${tr("Đã sao chép & lưu mã ưu đãi: ", "Coupon copied & saved: ", "已复制并保存优惠码: ", "쿠폰 코드 복사 및 저장 완료: ", "クーポンコードをコピー＆保存しました: ")}${cur.badge}', 'success')" 
                      class="nb-tactile-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#234d38]/20 bg-white/90 px-3 py-1.5 text-xs font-bold text-[#234d38] hover:bg-white shadow-xs transition-colors cursor-pointer nb-btn-shine" title="${tr("Sao chép mã", "Copy code", "复制优惠码", "코드 복사", "コードをコピー")}">
                <span>${cur.badge}</span>
                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              </button>
            ` : `
              <button type="button" data-nb-magnetic onclick="navigate('policy')" 
                      class="nb-tactile-btn hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#234d38]/20 bg-white/90 px-3 py-1.5 text-xs font-bold text-[#234d38] hover:bg-white shadow-xs transition-colors cursor-pointer" title="${tr("Xem chính sách giao hàng", "View delivery policy", "查看配送政策", "배송 정책 보기", "配送ポリシーを見る")}">
                <span>${cur.badge}</span>
                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            ` }
            <!-- Dots Indicator -->
            <div class="flex items-center gap-1.5 px-1.5">
              ${promoMessages.map((_, dotIdx) => `
                <button type="button" onclick="State.promoIndex=${dotIdx};const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="size-2 rounded-full transition-all ${dotIdx === (idx % promoMessages.length) ? 'bg-[#234d38] w-4' : 'bg-[#234d38]/30 hover:bg-[#234d38]/60'}" aria-label="Slide ${dotIdx+1}"></button>
              `).join("")}
            </div>
            <div class="flex items-center gap-1">
              <button type="button" onclick="State.promoIndex=((${idx}-1+${promoMessages.length})%${promoMessages.length});const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="flex size-8 items-center justify-center rounded-full bg-white/80 hover:bg-white text-[#234d38] shadow-xs cursor-pointer" aria-label="Previous">
                ‹
              </button>
              <button type="button" onclick="State.promoIndex=((${idx}+1)%${promoMessages.length});const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="flex size-8 items-center justify-center rounded-full bg-white/80 hover:bg-white text-[#234d38] shadow-xs cursor-pointer" aria-label="Next">
                ›
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function nbAdvancePromoBanner() {
      if (State.route !== "shop") return;
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
      if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") return;
      const hasFreeshipCoupon = nbGetActiveCoupons().some(c => c.kind === "freeship");
      const storeFreeShip = (State.settings && Number(State.settings.free_shipping_min)) || 0;
      const totalSlides = nbGetActiveCoupons().length + (!hasFreeshipCoupon && storeFreeShip > 0 ? 1 : 0) + 1;
      State.promoIndex = ((State.promoIndex || 0) + 1) % Math.max(1, totalSlides);
      const box = document.getElementById("nbPromoBannerBox");
      if (box) {
        box.innerHTML = renderSlimPromoBanner();
      }
    }

    // Carousel hàng cuộn ngang theo chủ đề (lướt ngang như Shopee)
    function renderProductCarousel(id, title, subtitle, iconSvg, products) {
      if (!products || !products.length) return "";
      return `
        <section class="nb-reveal-3d relative z-10 mb-8">
          <div class="mb-3.5 flex items-end justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="flex size-7 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38] shadow-xs">
                  ${iconSvg}
                </span>
                <h2 class="text-base sm:text-lg font-bold text-[#234d38] font-heading tracking-tight">${title}</h2>
              </div>
              <p class="mt-0.5 text-xs text-[#526348]">${subtitle}</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="const c=document.getElementById('${id}');if(c)c.scrollBy({left:-280,behavior:'smooth'})" class="flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors" aria-label="Cuộn danh sách sang trái">
                ‹
              </button>
              <button type="button" onclick="const c=document.getElementById('${id}');if(c)c.scrollBy({left:280,behavior:'smooth'})" class="flex size-8 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors" aria-label="Cuộn danh sách sang phải">
                ›
              </button>
            </div>
          </div>
          <div id="${id}" class="flex gap-4 overflow-x-auto pb-6 pt-2 px-1 no-scrollbar scroll-smooth snap-x nb-carousel-mask">
            ${products.map(p => `
              <div class="w-[230px] sm:w-[250px] flex-shrink-0 snap-start">
                ${renderProductCard(p)}
              </div>
            `).join("")}
          </div>
        </section>
      `;
    }

        // Bộ gợi ý "Combo Bữa Ăn Thông Minh 1 Chạm"
    function renderSmartCombos() {
      const avail = State.products.filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && nbExpiryInfo(p).status !== "expired");
      if (avail.length < 3) return "";

      const getP = id => avail.find(p => p.id === id);
      const pickFallback = (excludeIds, count, sortFn) => {
        const rest = avail.filter(p => !excludeIds.includes(p.id));
        if (sortFn) rest.sort(sortFn);
        return rest.slice(0, count);
      };

      // Combo 1: Low-Cal Fit
      let c1Items = [getP(1), getP(2), getP(6)].filter(Boolean);
      if (c1Items.length < 3) {
        c1Items = [...c1Items, ...pickFallback(c1Items.map(p => p.id), 3 - c1Items.length, (a, b) => (a.calories_kcal || 999) - (b.calories_kcal || 999))];
      }

      // Combo 2: High-Protein Power
      let c2Items = [getP(3), getP(8), getP(9)].filter(Boolean);
      if (c2Items.length < 3) {
        c2Items = [...c2Items, ...pickFallback(c2Items.map(p => p.id), 3 - c2Items.length, (a, b) => (b.protein_g || 0) - (a.protein_g || 0))];
      }

      // Combo 3: Office Morning Boost
      let c3Items = [getP(4), getP(5), getP(6)].filter(Boolean);
      if (c3Items.length < 3) {
        c3Items = [...c3Items, ...pickFallback(c3Items.map(p => p.id), 3 - c3Items.length, (a, b) => nbExpiryInfo(a).effectivePrice - nbExpiryInfo(b).effectivePrice)];
      }

      const combos = [
        {
          id: "combo_lowcal",
          title: tr("Combo Giảm Cân Nhẹ Bụng", "Low-Cal Fit Combo", "轻盈减脂低卡套餐", "가벼운 저칼로리 감량 콤보", "軽やか低カロリー減量セット"),
          sub: tr("Thanh mát, giàu chất xơ, hỗ trợ thâm hụt calo lành mạnh", "Fresh, high fiber for clean calorie deficit", "清爽高纤，轻松维持健康热量缺口", "신선하고 식이섬유가 풍부하여 가벼운 칼로리 관리", "爽やかで食物繊維たっぷり、健康的なカロリーコントロール"),
          badge: tr("Ít Calo", "Low Cal", "低热量", "저칼로리", "低カロリー"),
          badgeCls: "bg-emerald-100 text-emerald-800",
          items: c1Items
        },
        {
          id: "combo_protein",
          title: tr("Combo Tăng Cơ Giàu Đạm", "High-Protein Power Combo", "增肌高蛋白能量套餐", "고단백 벌크업 파워 콤보", "高タンパク筋力アップセット"),
          sub: tr("Tối ưu phục hồi cơ bắp với lượng đạm dồi dào từ thực phẩm sạch", "Maximum muscle recovery with clean lean protein", "精选优质蛋白质，高效赋能运动增肌", "신선한 클린 식단으로 근육 회복과 성장 지원", "クリーンな食材から良質タンパク質をたっぷり補給"),
          badge: tr("Giàu Đạm", "High Protein", "高蛋白", "고단백", "高タンパク"),
          badgeCls: "bg-orange-100 text-orange-800",
          items: c2Items
        },
        {
          id: "combo_office",
          title: tr("Combo Bữa Sáng & Văn Phòng", "Office Morning Boost Combo", "元气早餐与办公赋能套餐", "모닝 부스트 & 오피스 콤보", "朝食＆オフィスエナジーセット"),
          sub: tr("Tập trung năng lượng làm việc suốt ngày dài, tiện lợi nhanh gọn", "All-day focus and clean energy for busy workdays", "提神赋能、饱腹少负担，职场白领首选", "바쁜 일상과 업무 집중을 위한 활력 충전 간편식", "忙しい毎日の集中力と活力を支える手軽な朝食セット"),
          badge: tr("Năng Lượng", "Office Boost", "元气满满", "활력 충전", "エネルギー補給"),
          badgeCls: "bg-indigo-100 text-indigo-800",
          items: c3Items
        }
      ];

      window._nbComboCatalog = {};
      combos.forEach(cb => { window._nbComboCatalog[cb.id] = cb; });
      if (!State.activeComboId || !window._nbComboCatalog[State.activeComboId]) {
        State.activeComboId = combos[0].id;
      }
      const activeCombo = window._nbComboCatalog[State.activeComboId] || combos[0];
      window._nbActiveComboPayload = { id: activeCombo.id, items: activeCombo.items };

      return `
        <div class="nb-glass-card nb-specular-edge nb-reveal-3d relative z-10 mb-8 rounded-3xl border border-[#dce2d4] bg-gradient-to-br from-[#fafcf7] via-white to-[#f4f7ee] p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 class="text-lg sm:text-xl font-bold text-[#234d38] font-heading flex items-center gap-2">
                ${nbSvg('bowl', 'size-5 text-[#234d38]')}
                <span>${tr("Combo Bữa Ăn Thông Minh 1 Chạm", "1-Tap Smart Meal Combos", "一键加购智能轻食组合", "1터치 스마트 식단 콤보", "ワンタップ スマートミールセット")}</span>
              </h2>
              <p class="text-xs text-[#526348] mt-0.5">${tr("Gợi ý bữa ăn trọn bộ tiện lợi, đủ chất dinh dưỡng và tối ưu chi phí", "Convenient, nutrient-balanced full meal combos", "便捷营养、高性价比的健康轻食套装", "영양 균형과 실속을 모두 갖춘 든든한 세트", "栄養バランスとコスパを両立したお得なセット")}</p>
            </div>
            <span class="nb-pill-3d inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3 py-1 text-xs font-bold text-[#234d38]">
              ${nbSvg('leaf', 'size-3.5')} 3D Combo Tray
            </span>
          </div>

          <!-- Khay thực phẩm 3D tương tác (Woven Rattan / Oak Tray với spring drop-bounce physics) -->
          <div id="nbCombo3dStage" class="nb-combo-3d-stage">
            <canvas id="nbCombo3dCanvas" class="nb-combo-3d-canvas" aria-label="Interactive 3D Smart Combo Tray"></canvas>
            <div class="pointer-events-none absolute inset-x-3 top-2.5 z-10 flex items-center justify-between gap-2">
              <div class="min-w-0 inline-flex items-center gap-1.5 rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white shadow-md">
                <span class="size-2 shrink-0 rounded-full bg-[#86efac] animate-pulse"></span>
                <span id="nbCombo3dTitle" class="truncate">${activeCombo.title}</span>
              </div>
              ${nbRenderMoodToggleBtn("combo")}
            </div>
            <div class="pointer-events-none absolute right-3 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-[#234d38]/20 px-3 py-1 text-[11px] font-semibold text-[#173727] shadow-xs">
              <span>${tr("Kéo xoay khay 360° · Chọn combo để bày món", "Drag tray to spin 360° · Tap combo to swap", "拖动托盘 360° 旋转 · 点击套餐切换", "트레이 360° 드래그 · 콤보 선택 미리보기", "トレイを360°ドラッグ・セット切替")}</span>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${combos.map((cb, cbIdx) => {
              const totKcal = cb.items.reduce((s, p) => s + (p.calories_kcal || 0), 0);
              const totPro = cb.items.reduce((s, p) => s + (p.protein_g || 0), 0);
              const totPrice = cb.items.reduce((s, p) => s + nbExpiryInfo(p).effectivePrice, 0);
              const ids = cb.items.map(p => p.id);
              const isAct = cb.id === activeCombo.id;

              return `
                <div data-combo-id="${cb.id}" onmouseenter="nbSelectCombo3d('${cb.id}')" onclick="nbSelectCombo3d('${cb.id}')" class="nb-tilt-card nb-glass-card nb-reveal-3d ${isAct ? 'nb-combo-card-active' : ''} flex flex-col justify-between rounded-2xl border border-[#e3e7db] bg-white p-4 hover:border-[#648358] transition-all cursor-pointer" style="--nb-stagger:${cbIdx}" data-nb-tilt data-nb-tilt-max="7.5">
                  <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
                  <div class="nb-depth-1">
                    <div class="nb-depth-2 flex items-center justify-between gap-2 mb-1.5">
                      <span class="nb-pill-3d rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cb.badgeCls}">${cb.badge}</span>
                      <span class="nb-price-badge-3d text-sm font-extrabold text-[#ea580c] tabular-nums">${money(totPrice)}</span>
                    </div>
                    <h3 class="text-sm font-bold text-[#234d38] font-heading">${cb.title}</h3>
                    <p class="text-[11px] text-[#526348] leading-relaxed mt-1 line-clamp-2">${cb.sub}</p>

                    <div class="mt-3 space-y-1.5 border-t border-[#f0f3eb] pt-2.5">
                      ${cb.items.map(p => `
                        <div class="flex items-center justify-between gap-2 text-xs">
                          <span class="text-[#30382e] truncate">• ${pname(p)}</span>
                          <span class="text-[11px] text-[#526348] shrink-0 tabular-nums">${p.calories_kcal || 0} kcal</span>
                        </div>
                      `).join("")}
                    </div>
                  </div>

                  <div class="nb-depth-2 mt-4 border-t border-[#f0f3eb] pt-3">
                    <div class="flex items-center justify-between text-xs text-[#526348] mb-2.5 tabular-nums">
                      <span>${nbSvg('flame', 'size-3 text-[#ea580c] inline-block')} <b>${totKcal}</b> kcal</span>
                      <span>${nbSvg('bicep', 'size-3 text-[#234d38] inline-block')} <b>${totPro.toFixed(0)}g</b> ${tr("đạm", "protein", "蛋白", "단백질", "タンパク質")}</span>
                      <span>${cb.items.length} ${tr("món", "items", "道", "개", "品")}</span>
                    </div>
                    <button type="button" data-nb-magnetic onclick="event.stopPropagation(); nbSelectCombo3d('${cb.id}'); nbAddPlan([${ids.join(',')}]); nbTriggerCartBump();" class="nb-btn-shine nb-tactile-btn inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#234d38] px-3 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
                      ${nbSvg('bag')} ${tr("+ Thêm trọn bộ", "+ Add whole combo", "+ 一键加购整套", "+ 세트 일괄 담기", "+ セットをまとめて追加")}
                    </button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    function nbSelectCombo3d(comboId) {
      const cat = window._nbComboCatalog;
      if (!cat || !cat[comboId]) return;
      State.activeComboId = comboId;
      const cb = cat[comboId];
      window._nbActiveComboPayload = { id: cb.id, items: cb.items };
      const titleEl = document.getElementById("nbCombo3dTitle");
      if (titleEl) titleEl.textContent = cb.title;
      document.querySelectorAll("[data-combo-id]").forEach(card => {
        card.classList.toggle("nb-combo-card-active", card.getAttribute("data-combo-id") === comboId);
      });
      if (window.NBFood3D && typeof window.NBFood3D.setComboTray === "function") {
        window.NBFood3D.setComboTray(cb.id, cb.items);
      }
    }

    let _nbFilterDebounceTimer = 0;
    function nbDebounceShopFilter(fn) {
      if (_nbFilterDebounceTimer) clearTimeout(_nbFilterDebounceTimer);
      _nbFilterDebounceTimer = setTimeout(() => {
        _nbFilterDebounceTimer = 0;
        fn();
      }, 180);
    }

    function nbComputeShopFilterFlags() {
      const hasNutrientFilter = State.search !== "" || State.vitaminQuery !== "" || State.maxCalories !== "";
      const hasExtraFilters =
        (State.diet && State.diet.length > 0) ||
        (State.avoid && State.avoid.length > 0) ||
        !!State.inStock ||
        !!State.onlyWish ||
        !!State.onlyFit ||
        (State.sort && State.sort !== "default") ||
        (State.m2CalRange && State.m2CalRange !== "all") ||
        (State.m2PriceRange && State.m2PriceRange !== "all") ||
        !!State.m2OnlyOrganic ||
        (State.m2DietGoal && State.m2DietGoal !== "all") ||
        (Number(State.m2MinProtein) > 0) ||
        (State.m2QuickSort && State.m2QuickSort !== "default") ||
        !!(State.visualSearch && State.visualSearch.active);
      const isDefaultView = State.category === "all" && !hasNutrientFilter && !hasExtraFilters;
      return { hasNutrientFilter, hasExtraFilters, isDefaultView };
    }

    function renderShopGridAreaHtml(filtered, hasExtraFilters) {
      const hasFilters = State.category !== 'all' || !!State.search || !!State.vitaminQuery || !!State.maxCalories || hasExtraFilters;
      const activeBarHtml = !hasFilters ? "" : `
          <div class="relative z-10 mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs text-[#234d38] shadow-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="flex size-6 items-center justify-center rounded-lg bg-emerald-100 text-[#234d38]">
                ${nbSvg("search", "size-3.5")}
              </span>
              <span>${tr("Đang áp dụng bộ lọc", "Active filters applied", "已应用筛选条件", "적용 중인 필터", "適用中のフィルター")}: <b class="text-[#ea580c]">${filtered.length}</b> ${tr("món phù hợp", "matching items", "款匹配商品", "개 일치 항목", "件の一致商品")}</span>
              ${(() => {
                const chips = [];
                if (State.category !== "all") chips.push({ label: `${tr("Danh mục:", "Cat:", "分类：", "카테고리:", "カテゴリ:")} ${categoryName(State.category)}`, act: "State.category='all';nbRefreshShopGrid()" });
                if (State.search) chips.push({ label: `"${esc(State.search)}"`, act: "State.search='';const s=document.getElementById('headerSearch');if(s)s.value='';nbRefreshShopGrid()" });
                if (State.maxCalories) chips.push({ label: `≤ ${State.maxCalories} kcal`, act: "State.maxCalories='';const mc=document.getElementById('max-calories');if(mc)mc.value='';nbRefreshShopGrid()" });
                if (State.vitaminQuery) chips.push({ label: `${esc(State.vitaminQuery)}`, act: "State.vitaminQuery='';const vq=document.getElementById('vitamin-query');if(vq)vq.value='';nbRefreshShopGrid()" });
                if (State.diet && State.diet.length) State.diet.forEach(d => chips.push({ label: (NB_DIETS[d] && tr(NB_DIETS[d].vi, NB_DIETS[d].en)) || d, act: `nbToggle('diet','${d}')` }));
                if (State.avoid && State.avoid.length) State.avoid.forEach(a => chips.push({ label: `${tr("Tránh", "No", "避免", "제외", "除外")} ${(NB_ALLERGENS[a] && tr(NB_ALLERGENS[a].vi, NB_ALLERGENS[a].en)) || a}`, act: `nbToggle('avoid','${a}')` }));
                if (State.inStock) chips.push({ label: tr("Còn hàng", "In stock", "有现货", "재고 있음", "在庫あり"), act: "State.inStock=false;nbRefreshShopGrid()" });
                if (State.onlyWish) chips.push({ label: tr("Yêu thích", "Wishlist", "心愿单", "위시리스트", "お気に入り"), act: "State.onlyWish=false;nbRefreshShopGrid()" });
                if (State.onlyFit) chips.push({ label: tr("Phù hợp TDEE", "Fit TDEE", "契合目标", "맞춤 식단", "目標適合"), act: "State.onlyFit=false;nbRefreshShopGrid()" });
                if (State.sort && State.sort !== "default") chips.push({ label: `${tr("Sắp xếp:", "Sort:", "排序：", "정렬:", "並び替え:")} ${State.sort}`, act: "State.sort='default';nbRefreshShopGrid()" });
                return chips.map(c => `<button type="button" onclick="${c.act}" class="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-300 px-2.5 py-0.5 text-[11px] font-medium text-[#234d38] hover:border-[#ea580c] hover:text-[#ea580c] shadow-2xs transition-colors cursor-pointer" title="${tr("Bấm để gỡ lọc", "Click to remove filter")}">${c.label} <span class="font-bold">×</span></button>`).join("");
              })()}
            </div>
            <button type="button" onclick="resetAllShopFilters()" class="inline-flex items-center gap-1.5 font-bold text-[#ea580c] hover:text-[#c2410c] hover:underline cursor-pointer transition-colors">
              <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
              <span>${tr("Xóa tất cả bộ lọc", "Reset all filters", "清除所有筛选", "모든 필터 초기화", "すべてのフィルターをリセット")}</span>
            </button>
          </div>
      `;

      const proSortHtml = typeof window.nbBuildProSortBarHtml === "function" ? window.nbBuildProSortBarHtml() : "";
      const headingHtml = `
      <div id="nbMenuGridHeading" class="relative z-10 mb-4 flex items-center justify-between scroll-mt-28">
        <h2 class="text-lg sm:text-xl font-bold text-[#234d38] font-heading">
          ${State.category === "all" ? tr("Tất cả thực đơn", "All Menu Items", "所有菜单商品") : categoryName(State.category)}
          <span class="ml-1 text-xs font-normal text-[#526348]">(${filtered.length} ${tr("món", "items", "款")})</span>
        </h2>
      </div>
      ${proSortHtml}
      `;

      const gridHtml = State.loading ? `
        <div class="relative z-10 mb-4 flex items-center gap-2 text-sm text-[#557448]">
          <span class="inline-block size-4 animate-spin rounded-full border-2 border-[#234d38] border-t-transparent"></span>
          <span>${nbT("Đang tải danh sách món ăn...", "Loading catalog...", "正在加载商品列表...")}</span>
        </div>
        <div class="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          ${renderSkeletonCards(8)}
        </div>
      ` : (filtered.length ? `
        <div class="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          ${filtered.map((p, idx) => renderProductCard(p, idx)).join("")}
        </div>
      ` : `
        <div class="relative z-10 mx-auto max-w-lg rounded-3xl border border-[#dce2d4] bg-white p-8 sm:p-12 text-center shadow-xs my-8">
          <div class="mb-5 flex size-24 mx-auto items-center justify-center rounded-full bg-[#f4f6f0]">
            <svg class="size-12 text-[#526348] opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-[#234d38] font-heading">${tr("Không tìm thấy món ăn phù hợp", "No matching products found", "未找到符合条件的餐品")}</h3>
          <p class="mt-2 text-xs sm:text-sm text-[#526348] leading-relaxed max-w-sm mx-auto">
            ${tr("Thử tìm kiếm với từ khóa khác như 'quinoa', 'cá hồi', 'bơ', 'granola' hoặc xóa bộ lọc hiện tại.", "Try searching with keywords like 'quinoa', 'salmon', 'avocado' or clear your filters.", "可尝试搜索'藜麦'、'三文鱼'、'牛油果'或清除当前筛选条件。")}
          </p>
          <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onclick="resetAllShopFilters()"
                    class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#234d38] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#193a2a] transition-all">
              ${tr("Xem tất cả sản phẩm", "View all products", "查看全部商品")}
            </button>
          </div>
        </div>
      `);

      return activeBarHtml + headingHtml + gridHtml;
    }

    function nbRefreshShopGrid() {
      if (State.route !== "shop") { renderAll(); return; }
      const gridBox = document.getElementById("nbShopGridArea");
      if (!gridBox) { renderAll(); return; }
      const filtered = getFilteredProducts();
      const { hasExtraFilters, isDefaultView } = nbComputeShopFilterFlags();
      const defHero = document.getElementById("nbShopDefaultSections");
      const defCar = document.getElementById("nbShopDefaultCarousels");
      if (defHero) defHero.classList.toggle("hidden", !isDefaultView);
      if (defCar) defCar.classList.toggle("hidden", !isDefaultView);

      gridBox.innerHTML = renderShopGridAreaHtml(filtered, hasExtraFilters);

      // Update active category & quick-search button highlights without full DOM rebuild
      document.querySelectorAll("[data-nb-cat-btn]").forEach(btn => {
        const active = btn.getAttribute("data-nb-cat-btn") === State.category;
        const orb = btn.querySelector(".nb-cat-orb-3d");
        const lbl = btn.querySelector("[data-nb-cat-lbl]");
        if (orb) {
          orb.classList.toggle("border-[#234d38]", active);
          orb.classList.toggle("ring-4", active);
          orb.classList.toggle("ring-[#234d38]/15", active);
          orb.classList.toggle("scale-105", active);
          orb.classList.toggle("border-white/80", !active);
        }
        if (lbl) {
          lbl.classList.toggle("text-[#234d38]", active);
          lbl.classList.toggle("font-bold", active);
          lbl.classList.toggle("text-[#526348]", !active);
        }
      });

      document.querySelectorAll("img.nb-img-reveal").forEach(img => {
        if (img.complete) img.classList.add("nb-img-loaded");
      });
      gridBox.querySelectorAll(".nb-reveal-3d").forEach(el => {
        el.classList.add("nb-revealed", "nb-reveal-settled");
      });
      nbInitScrollReveal();
      try {
        window.dispatchEvent(new CustomEvent("nb:products-rendered", {
          detail: { route: State.route, count: filtered.length, language: State.language || "vi", partial: true }
        }));
      } catch (_) {}
    }

    function resetAllShopFilters() {
      State.category = "all";
      State.search = "";
      State.vitaminQuery = "";
      State.maxCalories = "";
      State.sort = "default";
      State.diet = [];
      State.avoid = [];
      State.inStock = false;
      State.onlyWish = false;
      State.onlyFit = false;
      const searchInput = document.getElementById("headerSearch");
      if (searchInput) searchInput.value = "";
      const vq = document.getElementById("vitamin-query");
      if (vq) vq.value = "";
      const mc = document.getElementById("max-calories");
      if (mc) mc.value = "";
      const sdd = document.getElementById("nbSearchDropdown");
      if (sdd) sdd.classList.add("hidden");
      if (State.route === "shop" && document.getElementById("nbShopGridArea")) {
        nbRefreshShopGrid();
      } else {
        renderAll();
      }
    }

    function renderShop() {
      const filtered = getFilteredProducts();
      const hasNutrientFilter = State.search !== "" || State.vitaminQuery !== "" || State.maxCalories !== "";

      // Định nghĩa 5 danh mục hình tròn màu pastel với biểu tượng SVG nét mảnh
      const CATEGORY_CIRCLES = [
        {
          id: "all",
          vi: "Tất cả món", en: "All items", zh: "全部菜单", ko: "전체 메뉴", ja: "全メニュー",
          bg: "#f4f6f0",
          border: "#dce2d4",
          icon: `<svg class="size-6 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`
        },
        {
          id: "meals",
          vi: "Món chín", en: "Ready meals", zh: "熟食便当", ko: "식사 도시락", ja: "お弁当・主食",
          bg: "#e8f5e9",
          border: "#c8e6c9",
          icon: `<svg class="size-6 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 8v2"/><path d="M12 7v3"/><path d="M17 8v2"/></svg>`
        },
        {
          id: "snacks",
          vi: "Đồ ăn nhẹ", en: "Snacks", zh: "健康零食", ko: "간식", ja: "スナック",
          bg: "#fff3e0",
          border: "#ffe0b2",
          icon: `<svg class="size-6 text-[#ea580c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><circle cx="10" cy="15" r="1" fill="currentColor"/><circle cx="14" cy="14" r="1.5" fill="currentColor"/></svg>`
        },
        {
          id: "supplements",
          vi: "Bổ sung", en: "Supplements", zh: "营养补充", ko: "영양 보충", ja: "サプリメント",
          bg: "#e0f2fe",
          border: "#bae6fd",
          icon: `<svg class="size-6 text-[#0284c7]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`
        },
        {
          id: "ingredients",
          vi: "Gia vị", en: "Spices", zh: "烹饪佐料", ko: "양념/소스", ja: "調味料",
          bg: "#fef9c3",
          border: "#fef08a",
          icon: `<svg class="size-6 text-[#ca8a04]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
        }
      ];

      // Dữ liệu cho 3 hàng cuộn ngang Shopee (chỉ lấy món đang bán, không phải hàng mẫu và chưa hết hạn)
      const activeValid = State.products.filter(p => p.is_active && !isSample(p) && nbExpiryInfo(p).status !== "expired");
      const bestSellers = activeValid.filter(p => p.tag_badge === 'bestseller' || [1, 3, 8, 10].includes(p.id));
      const todayDeals = activeValid.filter(p => (p.original_price_vnd && p.original_price_vnd > p.price_vnd) || p.tag_badge === 'near_expiry' || nbExpiryInfo(p).discountPct > 0 || [2, 5, 7].includes(p.id));
      const newArrivals = activeValid.filter(p => p.tag_badge === 'new' || [4, 6, 9].includes(p.id));

      const hasExtraFilters = (State.diet && State.diet.length > 0) || (State.avoid && State.avoid.length > 0) || !!State.inStock || !!State.onlyWish || !!State.onlyFit || (State.sort && State.sort !== "default");
      const isDefaultView = State.category === "all" && !hasNutrientFilter && !hasExtraFilters;
      const heroFeatured = activeValid[0] || State.products[0] || null;
      const heroFeaturedExp = heroFeatured ? nbExpiryInfo(heroFeatured) : null;

      return `
    <section id="catalog" class="relative overflow-x-clip mx-auto w-full max-w-[1440px] scroll-mt-28 px-4 pb-12 pt-4 sm:px-8 sm:pt-6 lg:px-16">
      <!-- Nền đồ họa mesh gradient hữu cơ động siêu nhẹ (Visual Craft) -->
      <div class="nb-organic-mesh-bg" aria-hidden="true"></div>
      <!-- Họa tiết lá xanh nhạt nền nhẹ nhàng, không che chữ -->
      <svg class="nb-leaf-bg pointer-events-none select-none absolute -right-6 top-2 size-36 text-[#88b394] opacity-20 transition-transform duration-75 will-change-transform" viewBox="0 0 180 180" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <path d="M150 25 C85 25, 35 75, 35 145 C105 145, 150 95, 150 25 Z" fill="#e8f5e9"/>
      </svg>
      <svg class="nb-leaf-bg pointer-events-none select-none absolute -left-6 top-32 size-32 text-[#88b394] opacity-20 transition-transform duration-75 will-change-transform" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <path d="M20 140 C20 60, 80 20, 140 20 C140 80, 100 140, 20 140 Z" fill="#e8f5e9"/>
      </svg>

      <!-- Spatial 3D Organic Hero Banner (ẩn/hiện bằng CSS để không phá hủy WebGL khi lọc) -->
      <div id="nbShopDefaultSections" class="${isDefaultView ? '' : 'hidden'}">
        <div id="nbHero3d" class="nb-hero-3d nb-specular-edge relative z-10 mb-5 sm:mb-6 px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
          <!-- Three.js Ambient Organic 3D Canvas -->
          <canvas id="nbHeroCanvas" class="nb-hero-canvas" aria-hidden="true"></canvas>
          <!-- Graceful CSS 3D Parallax Fallback -->
          <div class="nb-hero-fallback-3d" aria-hidden="true">
            <div class="nb-orb-3d nb-orb-3d--mint"></div>
            <div class="nb-orb-3d nb-orb-3d--citrus"></div>
            <div class="nb-orb-3d nb-orb-3d--dew"></div>
          </div>

          <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div class="nb-hero-layer-text lg:col-span-7 space-y-4">
              <div class="inline-flex items-center gap-2 rounded-full border border-[#234d38]/15 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-[#234d38] shadow-xs">
                <span class="flex size-5 items-center justify-center rounded-full bg-[#e8f5e9] text-[#234d38]">${nbSvg('leaf', 'size-3.5')}</span>
                <span>${tr(
                  "100% Hữu cơ chuẩn sạch · Minh bạch Kcal & Macro",
                  "100% Clean Organic · Transparent Kcal & Macros",
                  "100% 有机洁净食材 · 透明卡路里与宏量营养",
                  "100% 클린 오가닉 · 투명한 칼로리 & 매크로",
                  "100% クリーンオーガニック・明朗なカロリー＆PFC"
                )}</span>
              </div>

              <h1 class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#173727] font-heading leading-[1.15]">
                ${tr(
                  "Thực phẩm hữu cơ tươi ngon,",
                  "Fresh organic meals,",
                  "新鲜有机健康轻食，",
                  "신선한 유기농 클린 식단,",
                  "新鮮なオーガニック食で、"
                )}
                <span class="block text-[#234d38]">${tr(
                  "ăn lành sống nhẹ mỗi ngày",
                  "clean eating made effortless",
                  "让轻盈生活触手可及",
                  "가볍고 건강한 매일을 시작하세요",
                  "軽やかで健やかな毎日を"
                )}</span>
              </h1>

              <p class="max-w-xl text-xs sm:text-sm text-[#45563d] leading-relaxed">
                ${tr(
                  "Chế biến tươi mới trong ngày từ nông sản hữu cơ tuyển chọn, tính chuẩn Kcal & Protein theo mục tiêu BMI/TDEE của riêng bạn và giao nhanh 2 giờ.",
                  "Freshly prepared daily from traceable organic produce, calorie & protein matched to your BMI/TDEE goals, delivered warm in 2 hours.",
                  "每日甄选可溯源有机农产现做，依据您的 BMI/TDEE 目标精准配比热量与蛋白质，2小时鲜温直达。",
                  "엄선된 유기농 식재료로 매일 신선하게 조리하며, 나만의 BMI/TDEE 목표에 맞춘 영양 밸런스를 2시간 안에 배송합니다.",
                  "厳選オーガニック食材で毎日手作り。あなたのBMI/TDEE目標に寄り添う栄養バランスを2時間でお届けします。"
                )}
              </p>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button type="button" data-nb-magnetic onclick="const el=document.getElementById('nbMenuGridHeading'); if(el) el.scrollIntoView({behavior:'smooth', block:'start'});"
                        class="nb-tactile-btn nb-btn-shine inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#234d38] px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#173727] cursor-pointer">
                  ${nbSvg('bowl', 'size-4')}
                  <span>${tr("Khám phá thực đơn", "Explore Menu", "探索精选菜单", "추천 메뉴 보기", "メニューを見る")}</span>
                </button>
                <button type="button" data-nb-magnetic onclick="navigate('health')"
                        class="nb-tactile-btn-light inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#234d38]/20 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-[#234d38] hover:border-[#234d38]/40 cursor-pointer">
                  ${nbSvg('target', 'size-4 text-[#ea580c]')}
                  <span>${tr("Tính BMI & TDEE", "BMI & TDEE Tool", "计算 BMI & TDEE", "BMI & TDEE 계산", "BMI・TDEE計算")}</span>
                </button>
              </div>

              <div class="nb-hero-layer-badges flex flex-wrap items-center gap-2 sm:gap-3 pt-1 text-[11px] sm:text-xs font-semibold text-[#234d38]">
                <span class="nb-glass-card inline-flex items-center gap-1.5 rounded-full px-3 py-1">
                  ${nbSvg('check', 'size-3.5 text-[#16a34a]')}
                  <span>${tr("Giao hỏa tốc 2h", "2h Express", "2小时极速达", "2시간 특급배송", "2時間スピード配送")}</span>
                </span>
                <span class="nb-glass-card inline-flex items-center gap-1.5 rounded-full px-3 py-1">
                  ${nbSvg('flame', 'size-3.5 text-[#ea580c]')}
                  <span>${tr("Đo lường Macro chuẩn", "Verified Macros", "营养宏量可查", "정확한 매크로 표기", "PFCバランス明記")}</span>
                </span>
                <span class="nb-glass-card inline-flex items-center gap-1.5 rounded-full px-3 py-1">
                  ${nbSvg('star', 'size-3.5 text-amber-500 fill-amber-500')}
                  <span>4.9/5 Organic Fresh</span>
                </span>
              </div>
            </div>

            <!-- 3D Featured Food Showcase (Tô Salad + Chai Nước Ép Xanh + Trái Bơ 3D tương tác) -->
            <div class="nb-hero-layer-stage lg:col-span-5 flex justify-center lg:justify-end">
              <div id="nbHeroFoodStage" class="nb-hero-food-stage" title="${tr("Rê chuột để nghiêng · Bấm để nhún 3D", "Hover to parallax · Click to bounce 3D", "移动鼠标互动 · 点击弹跳 3D", "마우스 패럴랙스 · 클릭 3D 바운스", "ホバー連動・クリックで3Dバウンス")}">
                <canvas id="nbHeroFoodCanvas" class="nb-hero-food-canvas" aria-label="${tr("Mô hình 3D thực phẩm hữu cơ nổi bật", "Featured 3D Organic Food Showcase", "精选3D有机美食展示", "3D 유기농 푸드 쇼케이스", "3Dオーガニックフードショーケース")}"></canvas>
                ${heroFeatured && !(window.NBFood3D && window.NBFood3D.hasWebGL()) ? `
                  <div class="nb-hero-food-fallback">
                    <img src="${imgSrc(heroFeatured, 'card')}" alt="${pname(heroFeatured)}" loading="eager" decoding="async" class="h-[220px] w-full max-w-[300px] rounded-2xl object-cover shadow-md">
                  </div>
                ` : ''}

                <!-- Top-left live 3D tag & Top-right Studio Lighting Mood toggle -->
                <div class="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
                  <div class="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#234d38]/90 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white nb-pill-3d">
                    <span class="size-2 shrink-0 rounded-full bg-[#86efac] animate-pulse"></span>
                    <span class="truncate">${tr("3D Tương tác · Salad · Sinh tố · Bơ", "Interactive 3D · Salad · Juice · Avocado", "互动 3D · 沙拉 · 蔬果汁 · 牛油果", "인터랙티브 3D · 샐러드 · 주스 · 아보카도", "インタラクティブ3D・サラダ・ジュース・アボカド")}</span>
                  </div>
                  ${nbRenderMoodToggleBtn("hero")}
                </div>

                <!-- Bottom glass caption bar -->
                <div class="relative z-10 flex items-center justify-between gap-2 border-t border-[#234d38]/10 bg-white/85 backdrop-blur-md px-3.5 sm:px-4 py-2.5">
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-[#234d38] font-heading truncate">${heroFeatured ? pname(heroFeatured) : "NourishBitfe Organic Set"}</p>
                    <p class="text-[11px] text-[#526348] truncate">${tr("Kéo xoay 360° · Chạm nhún 3D", "Drag spin 360° · Tap bounce", "拖动 360° 旋转 · 点击弹跳", "360° 드래그 · 클릭 바운스", "360°ドラッグ・タップで弾む")}</p>
                  </div>
                  ${heroFeatured ? `
                    <button type="button" data-nb-magnetic onclick="event.stopPropagation(); openQuickView(${heroFeatured.id}, '3d')"
                            class="nb-tactile-btn shrink-0 inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#234d38] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#173727] cursor-pointer">
                      <span>${tr("Xem 3D 360°", "3D 360°", "3D 360°", "3D 360°", "3D 360°")}</span> →
                    </button>
                  ` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dải khuyến mãi mỏng (~80px) ngay trên lưới sản phẩm -->
      <div id="nbPromoBannerBox">${renderSlimPromoBanner()}</div>

      <!-- Hàng biểu tượng danh mục tròn màu pastel với hình bên trong -->
      <div class="relative z-10 my-6 sm:my-8 flex items-center justify-start sm:justify-center gap-4 sm:gap-8 overflow-x-auto pb-3 pt-1 no-scrollbar">
        ${CATEGORY_CIRCLES.map(cat => {
          const active = State.category === cat.id;
          return `
            <button type="button" data-nb-cat-btn="${cat.id}" onclick="State.category='${cat.id}';nbRefreshShopGrid()" 
                    class="group flex flex-col items-center gap-2 focus:outline-none flex-shrink-0 cursor-pointer">
              <div class="nb-cat-orb-3d size-16 sm:size-20 rounded-full flex items-center justify-center border-2 ${active ? 'border-[#234d38] ring-4 ring-[#234d38]/15 scale-105' : 'border-white/80'}" 
                   style="background-color: ${cat.bg};">
                ${cat.icon}
              </div>
              <span data-nb-cat-lbl class="text-xs sm:text-sm font-semibold transition-colors ${active ? 'text-[#234d38] font-bold' : 'text-[#526348] group-hover:text-[#234d38]'}">
                ${tr(cat.vi, cat.en, cat.zh, cat.ko, cat.ja)}
              </span>
            </button>
          `;
        }).join("")}
        ${(hasNutrientFilter || hasExtraFilters) ? `
          <button type="button" onclick="resetAllShopFilters()" 
                  class="flex flex-col items-center gap-2 focus:outline-none flex-shrink-0">
            <div class="size-16 sm:size-20 rounded-full flex items-center justify-center bg-[#fde8d8] border-2 border-[#f0925a] shadow-xs hover:scale-105 transition-all text-[#ea580c]">
              <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </div>
            <span class="text-xs font-semibold text-[#ea580c]">${tr("Xóa lọc", "Clear", "清除筛选")}</span>
          </button>
        ` : ''}
      </div>

      <!-- Thanh chọn nhanh Mục tiêu ăn lành 1 chạm (Quick Diet Goal Pills) -->
      <div class="relative z-10 mb-6 sm:mb-8 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 py-1">
        <span class="text-xs font-bold text-[#234d38] flex items-center gap-1.5 mr-1 font-heading">
          ${nbSvg('bowl', 'size-4 text-[#234d38]')}
          <span>${tr("Mục tiêu ăn lành:", "Diet goals:", "健康目标：", "식단 목표:", "健康目標:")}</span>
        </span>
        ${[
          { key: 'lowcal', vi: 'Giảm cân nhẹ bụng (≤350 kcal)', en: 'Weight loss (≤350 kcal)', zh: '轻盈减脂 (≤350 kcal)', ko: '가벼운 식단 (≤350 kcal)', ja: 'すっきり減量 (≤350 kcal)', on: State.diet.includes('lowcal'), act: "nbToggle('diet', 'lowcal')" },
          { key: 'protein', vi: 'Tăng cơ giàu đạm (≥20g Pro)', en: 'High protein (≥20g Pro)', zh: '高蛋白增肌 (≥20g 蛋白)', ko: '고단백 식단 (≥20g 단백질)', ja: '高タンパク (≥20g タンパク質)', on: State.diet.includes('protein'), act: "nbToggle('diet', 'protein')" },
          { key: 'fiber', vi: 'Giàu chất xơ (≥5g Fiber)', en: 'High fiber (≥5g Fiber)', zh: '丰富膳食纤维 (≥5g 纤维)', ko: '식이섬유 풍부 (≥5g)', ja: '高食物繊維 (≥5g)', on: State.diet.includes('fiber'), act: "nbToggle('diet', 'fiber')" },
          { key: 'lowsugar', vi: 'Ít đường (≤5g Sugar)', en: 'Low sugar (≤5g Sugar)', zh: '低糖轻负担 (≤5g 糖)', ko: '저당 식단 (≤5g 당류)', ja: '低糖質 (≤5g 糖)', on: State.diet.includes('lowsugar'), act: "nbToggle('diet', 'lowsugar')" },
          { key: 'wish', vi: `Món yêu thích ♥ (${State.wishlist.length})`, en: `Favorites ♥ (${State.wishlist.length})`, zh: `我的收藏 ♥ (${State.wishlist.length})`, ko: `관심 메뉴 ♥ (${State.wishlist.length})`, ja: `お気に入り ♥ (${State.wishlist.length})`, on: State.onlyWish, act: "State.onlyWish = !State.onlyWish; renderAll()" }
        ].map(p => `
          <button type="button" onclick="${p.act}" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 sm:px-3.5 py-1.5 text-xs font-semibold transition-all ${p.on ? 'border-[#234d38] bg-[#234d38] text-white shadow-xs scale-[1.02]' : 'border-[#dce2d4] bg-white text-[#434f3d] hover:border-[#648358] hover:bg-[#f9faf7]'}">
            ${p.on ? '<span class="text-xs">✓</span>' : ''}
            <span>${tr(p.vi, p.en, p.zh, p.ko, p.ja)}</span>
          </button>
        `).join("")}
      </div>

      <!-- Gợi ý "Món bạn hay đặt — Đặt lại nhanh" cho Buyer -->
      ${(() => {
        if (!State.orders || !State.orders.length) return "";
        const counts = {};
        State.orders.forEach(o => {
          (o.items || []).forEach(it => {
            const pid = Number(it.product_id || it.id);
            counts[pid] = (counts[pid] || 0) + (Number(it.quantity) || 1);
          });
        });
        const favProducts = Object.entries(counts)
          .map(([pid, count]) => ({ product: State.products.find(p => p.id === Number(pid)), count }))
          .filter(x => x.product && x.product.is_active && x.product.stock_quantity > 0 && nbExpiryInfo(x.product).status !== "expired")
          .sort((a, b) => b.count - a.count)
          .slice(0, 3)
          .map(x => x.product);

        if (!favProducts.length) return "";
        return `
          <div class="nb-glass-card nb-specular-edge relative z-10 mb-6 rounded-3xl border border-[#dce2d4] bg-[#f7f9f4]/90 p-3.5 sm:p-4">
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <span class="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#234d38] font-heading">
                ${nbSvg('star', 'size-4 text-amber-500 fill-amber-500')}
                <span>${tr("Món bạn hay đặt — Đặt lại nhanh", "Your favorites — Quick re-order", "常购好物 — 快捷复购")}</span>
              </span>
              <span class="text-[11px] text-[#526348]">${tr("Dựa trên lịch sử đơn hàng", "Based on your order history", "基于历史订单智能推荐")}</span>
            </div>
            <div class="flex flex-wrap sm:flex-nowrap gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              ${favProducts.map(p => `
                <div class="flex-1 min-w-[200px] flex items-center justify-between gap-2.5 rounded-xl border border-[#dce2d4] bg-white p-2.5 hover:border-[#648358] transition-colors">
                  <img src="${imgSrc(p, 'thumb')}" alt="" class="size-11 rounded-lg object-cover shrink-0">
                  <div class="min-w-0 flex-1">
                    <p class="text-xs font-semibold text-[#234d38] truncate" title="${pname(p)}">${pname(p)}</p>
                    <p class="text-xs font-bold text-[#ea580c]">${money(nbExpiryInfo(p).effectivePrice)}</p>
                  </div>
                  <button type="button" onclick="nbAddToCartWithFeedback(this, ${p.id}, '${imgSrc(p, 'thumb')}')" class="inline-flex min-h-[36px] min-w-[44px] items-center justify-center gap-1 rounded-full bg-[#234d38] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#193a2a] transition-transform active:scale-95 shrink-0 shadow-xs cursor-pointer" title="${tr("Thêm vào giỏ", "Add to bag", "加入购物车")}">
                    + ${tr("Thêm", "Add", "加购")}
                  </button>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      })()}

      <!-- Hàng từ khóa tìm kiếm nhanh 1 chạm (5 ngôn ngữ + Spatial Glass Chip) -->
      <div class="relative z-10 mb-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <span class="text-[#526348] font-medium mr-1">${tr("Tìm nhanh:", "Quick search:", "热门搜索：", "인기 검색어:", "人気キーワード:")}</span>
        ${[
          { q: "Quinoa", vi: "Quinoa", en: "Quinoa", zh: "藜麦", ko: "퀴노아", ja: "キヌア" },
          { q: "Cá hồi", vi: "Cá hồi", en: "Salmon", zh: "三文鱼", ko: "연어", ja: "サーモン" },
          { q: "Ức gà", vi: "Ức gà", en: "Chicken", zh: "鸡胸肉", ko: "닭가슴살", ja: "鶏むね肉" },
          { q: "Granola", vi: "Granola", en: "Granola", zh: "格兰诺拉", ko: "그래놀라", ja: "グラノーラ" },
          { q: "Bơ", vi: "Bơ", en: "Avocado", zh: "牛油果", ko: "아보카도", ja: "アボカド" },
          { q: "Sinh tố", vi: "Sinh tố", en: "Smoothie", zh: "果昔", ko: "스무디", ja: "スムージー" }
        ].map(item => {
          const isActive = (State.search || "").trim().toLowerCase() === item.q.toLowerCase();
          return `
            <button type="button" onclick="State.search=State.search==='${item.q}'?'':'${item.q}';const s=document.getElementById('headerSearch');if(s)s.value=State.search;nbRefreshShopGrid()" class="nb-quick-chip-3d ${isActive ? 'nb-chip-active' : ''}">${tr(item.vi, item.en, item.zh, item.ko, item.ja)}</button>
          `;
        }).join("")}
      </div>

      <!-- Bộ lọc gọn (thu gọn dạng dropdown Spatial Glass) -->
      <details class="nb-glass-card nb-specular-edge relative z-10 mb-6 sm:mb-8 rounded-2xl border border-[#dce2d4] bg-white/90 px-4 py-3.5 transition-shadow hover:shadow-md">
        <summary class="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#234d38] font-heading">
          <span class="flex items-center gap-2">
            <svg class="size-4 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="1" x2="7" y1="14" y2="14"/><line x1="9" x2="15" y1="8" y2="8"/><line x1="17" x2="23" y1="16" y2="16"/></svg>
            ${tr("Bộ lọc dinh dưỡng, calo & sắp xếp", "Nutrition, calories & sort filters", "营养指标、热量与排序", "영양성분, 칼로리 & 정렬 필터", "栄養成分・カロリー・並び替え")}
          </span>
          <span class="text-xs font-normal text-[#526348]">${tr("Mở / Thu gọn ▾", "Expand / Collapse ▾", "展开 / 折叠 ▾", "펼치기 / 접기 ▾", "展開 / 折りたたみ ▾")}</span>
        </summary>
        <div class="mt-4 space-y-4 border-t border-[#e8ece2] pt-4">
          <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label for="vitamin-query" class="mb-1 block text-xs font-medium text-[#434f3d]">${tr("Vitamin cần tìm", "Vitamin statement query", "所需维生素/微量元素")}</label>
              <input id="vitamin-query" type="search" value="${esc(State.vitaminQuery)}" oninput="const v=this.value;nbDebounceShopFilter(()=>{State.vitaminQuery=v;nbRefreshShopGrid();})" placeholder="Vitamin C / Vitamin B12 / Omega-3" class="min-h-[42px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#30382e]">
            </div>
            <div>
              <label for="max-calories" class="mb-1 block text-xs font-medium text-[#434f3d]">${tr("Kcal tối đa / khẩu phần", "Maximum kcal / serving", "最高热量 / 每份 (Kcal)")}</label>
              <input id="max-calories" type="number" min="0" value="${esc(State.maxCalories)}" oninput="const v=this.value;nbDebounceShopFilter(()=>{State.maxCalories=v;nbRefreshShopGrid();})" placeholder="${tr("Không giới hạn (VD: 260)", "No limit (e.g. 260)", "不限 (如: 260)")}" class="min-h-[42px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#30382e]">
            </div>
          </div>
          ${renderHealthyFilters()}
        </div>
      </details>

      <!-- Hàng cuộn ngang theo chủ đề & Smart Combos (ẩn/hiện bằng CSS để không phá hủy 3D Tray) -->
      <div id="nbShopDefaultCarousels" class="${isDefaultView ? '' : 'hidden'}">
        <!-- Hàng 1: Bán chạy tuần này -->
        ${renderProductCarousel(
          "carousel_bestsellers",
          tr("Bán chạy tuần này", "Best Sellers This Week", "本周热销榜"),
          tr("Các món dinh dưỡng được khách hàng yêu thích và đặt nhiều nhất", "Top nutrition picks ordered most by our community", "最受健康食客喜爱的复购口碑美味"),
          `<svg class="size-4 text-[#ea580c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
          bestSellers
        )}

        <!-- Hàng 2: Giảm giá hôm nay -->
        ${renderProductCarousel(
          "carousel_todaydeals",
          tr("Giảm giá hôm nay", "Today's Hot Deals", "今日特惠秒杀"),
          tr("Ưu đãi đặc biệt và món sắp hết hạn với giá tiết kiệm", "Special discounts and near-expiry food saving opportunities", "限时折扣与临期特惠，美味不浪费"),
          `<svg class="size-4 text-[#7c3aed]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
          todayDeals
        )}

        <!-- Hàng 3: Món mới cập nhật -->
        ${renderProductCarousel(
          "carousel_newarrivals",
          tr("Món mới cập nhật", "Fresh Arrivals", "全新上市菜品"),
          tr("Thực đơn bổ sung mới, thanh lành và giàu dinh dưỡng", "Newly crafted healthy meals and snacks for your diet", "主厨精制健康新菜单，尝鲜正当时"),
          `<svg class="size-4 text-[#16a34a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
          newArrivals
        )}
      <!-- Bộ gợi ý Combo Bữa Ăn Thông Minh 1 Chạm -->
      ${renderSmartCombos()}
      </div>

      <div id="nbShopGridArea">
        ${renderShopGridAreaHtml(filtered, hasExtraFilters)}
      </div>

      <div class="relative z-10 mt-8 flex items-start gap-3 rounded-2xl border border-[#dce2d4] bg-[#e8f5e9]/50 p-4 text-xs leading-5 text-[#234d38]">
        <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#e8f5e9] text-[#234d38] font-bold">${nbSvg("info", "size-3 inline-block align-middle")}</span>
        <p>
          <strong>${tr("Lưu ý về sản phẩm MẪU: ", "About items marked SAMPLE: ", "关于标注为样品的商品：")}</strong>
          ${tr(
            "Các món thực đơn chính (Quinoa bowl, Cá hồi gạo lứt, Salad ức gà, Tôm áp chảo, Granola, Bột đạm...) là hàng thực có tồn kho để đặt mua ngay. Riêng các mục gắn nhãn MẪU chỉ minh họa danh mục.",
            "Main menu items are real purchasable inventory. Items marked SAMPLE illustrate categories only.",
            "主菜单商品（藜麦碗、三文鱼、鸡胸肉沙拉、香煎大虾等）均为在库现售商品；标注为样品的商品仅用于分类展示。"
          )}
        </p>
      </div>
    </section>

    <!-- Món bạn vừa xem gần đây (Hiển thị khi có >= 2 món) -->
    ${(() => {
      const recentProducts = (State.recentViews || [])
        .map(id => State.products.find(p => p.id === Number(id)))
        .filter(p => p && p.is_active && !isSample(p) && nbExpiryInfo(p).status !== "expired");
      if (recentProducts.length >= 2) {
        return renderProductCarousel(
          "carousel_recentviews",
          tr("Món bạn vừa xem", "Recently Viewed", "最近浏览", "최근 본 상품", "最近見た商品"),
          tr("Dễ dàng tìm lại các món dinh dưỡng bạn đã quan tâm", "Quickly review meals and snacks you previously checked out", "快速回顾您之前看过的健康餐品"),
          nbSvg("clock", "size-4 text-[#234d38]"),
          recentProducts
        );
      }
      return "";
    })()}

    <!-- Dải giao hàng chân trang tinh gọn -->
    <div class="flex flex-wrap items-center justify-center gap-2 border-y border-[#dce2d4] bg-[#e8f5e9]/40 px-5 py-3 text-xs font-semibold text-[#234d38]">
      <svg class="size-4 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
      <span>${tr("Giao hàng tận nơi toàn quốc", "Nationwide express delivery", "全国快捷送达")}</span>
      <span class="mx-2 text-[#88b394]">·</span>
      <span>${tr("Phí 30.000 ₫ · Miễn phí giao từ 300.000 ₫", "30,000 ₫ fee · Free on orders over 300,000 ₫", "基础运费 30,000 ₫ · 订单满 300,000 ₫ 享包邮")}</span>
    </div>
  `;
    }

    // ============================================================================
    // 7. DETAIL
    // ============================================================================
        function shareProduct(id) {
      const p = State.products.find(x => x.id === id);
      if (!p) return;
      const price = money(nbExpiryInfo(p).effectivePrice);
      const kcal = p.calories_kcal !== null ? `${p.calories_kcal} kcal` : "";
      const url = `${window.location.origin}${window.location.pathname}#/products/${p.id}`;
      const text = `${trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja)} (${[kcal, price].filter(Boolean).join(" · ")}) — NourishBitfe Organics`;
      if (navigator.share) {
        navigator.share({ title: text, text, url }).catch(() => {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${text}\n${url}`).then(() => {
          showToast(tr("Đã sao chép liên kết món ăn!", "Product link copied!", "已复制餐品分享链接！", "상품 공유 링크가 복사되었습니다!", "商品の共有リンクをコピーしました！"), "success");
        });
      }
    }

    function renderDetail() {
      const p = State.products.find(x => x.id === State.selectedProductId);
      if (!p) return `<div class="py-20 text-center"><h1 class="text-2xl text-[#234d38]">${tr("Không tìm thấy sản phẩm", "Product not found")}</h1></div>`;
      if (State.reviews[p.id] === undefined && !State[`_loadingRevId_${p.id}`]) {
        State[`_loadingRevId_${p.id}`] = true;
        nbLoadReviews(p.id).finally(() => { delete State[`_loadingRevId_${p.id}`]; });
      }
      const sample = isSample(p);
      const exp = nbExpiryInfo(p);
      const sellPrice = exp.effectivePrice;
      const crossedPrice = exp.discountPct > 0 ? p.price_vnd : (p.original_price_vnd && p.original_price_vnd > sellPrice ? p.original_price_vnd : null);
      const hasOrig = !!crossedPrice;
      const isExpired = exp.status === "expired";
      const dMode = State.detailViewMode === "3d" ? "3d" : "2d";
      const model3dUrl = String(p.model_3d_url || p.model_url || p.glb_url || "").trim();
      const hasArGlb = /\.(glb|gltf)(\?.*)?$/i.test(model3dUrl);
      return `
    <div class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <a href="#/" onclick="navigate('shop')" class="mb-7 inline-flex min-h-[44px] items-center gap-2 text-sm text-[#557448] hover:underline">
        ← ${tr("Quay lại cửa hàng", "Back to the shop", "返回商店", "스토어로 돌아가기", "ショップに戻る")}
      </a>
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 items-start">
        <div class="lg:sticky lg:top-24">
          <!-- Studio 2D Photo | 3D 360° Interactive Mode Switcher -->
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div class="nb-qv-mode-tabs !mb-0" role="tablist" aria-label="Product view mode">
              <button id="nbDetailTab2d" type="button" role="tab" aria-selected="${dMode === '2d'}" onclick="switchDetailViewMode('2d')" class="nb-qv-mode-tab ${dMode === '2d' ? 'nb-tab-active' : ''}">
                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                <span>${tr("Ảnh 2D", "2D Photo", "2D 图片", "2D 이미지", "2D写真")}</span>
              </button>
              <button id="nbDetailTab3d" type="button" role="tab" aria-selected="${dMode === '3d'}" onclick="switchDetailViewMode('3d')" class="nb-qv-mode-tab ${dMode === '3d' ? 'nb-tab-active' : ''}">
                <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
                <span>${tr("Xem 3D 360°", "3D 360° View", "3D 360° 预览", "3D 360° 보기", "3D 360° 表示")}</span>
              </button>
            </div>
            <span class="text-[11px] font-semibold text-[#526348]">${tr("Studio Soft-PBR 360°", "Studio Soft-PBR 360°", "工作室 Soft-PBR 360°", "스튜디오 Soft-PBR 360°", "スタジオ Soft-PBR 360°")}</span>
          </div>

          <!-- Pane 1: Tactile 2D Photo with 1-tap 3D 360° Launch Pill -->
          <div id="nbDetailPane2d" class="${dMode === '3d' ? 'hidden' : ''}">
            <div class="nb-glass-card nb-specular-edge group relative overflow-hidden rounded-3xl border border-[#dce2d4] bg-[#f4f6f0]">
              <img src="${imgSrc(p, 'detail')}" alt="${pname(p)}" loading="lazy" decoding="async" class="aspect-square max-h-[520px] w-full object-cover transition-transform duration-500 ease-[var(--nb-ease)] group-hover:scale-105">
              <button type="button" data-nb-magnetic onclick="switchDetailViewMode('3d')"
                      class="nb-tactile-btn absolute right-4 bottom-4 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#234d38]/95 backdrop-blur-md px-4 py-2 text-xs font-bold text-white hover:bg-[#173727] cursor-pointer">
                <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
                <span>${tr("Khám phá 3D 360°", "Inspect in 3D 360°", "360° 3D 预览", "3D 360°로 보기", "3D 360°で見る")}</span>
              </button>
            </div>
          </div>

          <!-- Pane 2: Flagship Interactive 3D 360° Studio Viewport (reuses singleton WebGLRenderer) -->
          <div id="nbDetailPane3d" class="${dMode === '3d' ? '' : 'hidden'}">
            <div id="nbDetail3dPanel" class="nb-qv-3d-panel nb-specular-edge">
              <div class="relative">
                <div id="nbDetail3dViewport" class="nb-detail-3d-viewport flex items-center justify-center">
                  <div class="flex flex-col items-center gap-2 text-xs text-[#526348]">
                    <span class="inline-block size-6 animate-spin rounded-full border-2 border-[#234d38] border-t-transparent"></span>
                    <span>${tr("Đang dựng mô hình 3D...", "Building 3D food model...", "正在生成 3D 美食模型...", "3D 푸드 모델 생성 중...", "3Dフードモデル生成中...")}</span>
                  </div>
                </div>
                <div class="absolute right-3 top-3 z-10">
                  ${nbRenderMoodToggleBtn("detail")}
                </div>
                <div id="nbDetailHotspotsLayer" class="nb-qv-hotspots">
                  <button type="button" data-nb-hotspot-idx="0" onclick="window.NBFood3D && window.NBFood3D.focusQuickViewHotspot(0)" class="nb-qv-hotspot-pill" title="${tr("Soi cận cảnh chi tiết", "Inspect close-up details", "细节特写", "클로즈업 보기", "クローズアップ表示")}">
                    <span class="nb-qv-hotspot-dot"></span>
                    <span>${tr("100% Hữu cơ", "100% Organic", "100% 有机", "100% 유기농", "100%有機")}</span>
                  </button>
                  <button type="button" data-nb-hotspot-idx="1" onclick="window.NBFood3D && window.NBFood3D.focusQuickViewHotspot(1)" class="nb-qv-hotspot-pill" title="${tr("Xem góc từ trên xuống", "Inspect top-down view", "俯视视角", "탑뷰 보기", "真上から表示")}">
                    <span class="nb-qv-hotspot-dot nb-qv-hotspot-dot--amber"></span>
                    <span>${p.calories_kcal !== null ? `${fmtNum(p.calories_kcal)} kcal · ${fmtNum(p.protein_g)}g P` : esc(categoryName(p.category))}</span>
                  </button>
                </div>
                <div class="nb-qv-controls">
                  <span class="nb-qv-hint-pill">
                    <svg class="size-3.5 shrink-0 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                    <span>${tr("360°", "360°", "360°", "360°", "360°")} · <b data-nb-qv-deg class="tabular-nums text-[#173727]">0°</b></span>
                  </span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-nb-qv-snap onclick="window.NBFood3D && window.NBFood3D.captureQuickViewSnapshot()" class="nb-qv-spin-btn" title="${tr("Lưu ảnh Studio 3D PNG", "Save 3D Studio PNG", "保存 3D 工作室 PNG", "3D 스튜디오 PNG 저장", "3DスタジオPNGを保存")}" aria-label="${tr("Lưu ảnh Studio 3D PNG", "Save 3D Studio PNG", "保存 3D 工作室 PNG", "3D 스튜디오 PNG 저장", "3DスタジオPNGを保存")}">
                      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                    </button>
                    <button type="button" data-nb-qv-spin aria-pressed="true" onclick="window.NBFood3D && window.NBFood3D.toggleQuickViewAutoRotate()" class="nb-qv-spin-btn nb-spin-active" title="${tr("Tạm dừng / Xoay tự động 3D", "Pause / Auto-spin 3D", "暂停 / 自动旋转 3D", "자동 회전 일시정지/재생", "自動回転の一時停止/再生")}" aria-label="${tr("Tạm dừng / Xoay tự động 3D", "Pause / Auto-spin 3D", "暂停 / 自动旋转 3D", "자동 회전 일시정지/재생", "自動回転の一時停止/再生")}">
                      <span data-nb-spin-icon aria-hidden="true">⏸</span>
                    </button>
                    <button type="button" onclick="window.NBFood3D && window.NBFood3D.resetQuickView3D()" class="nb-qv-reset-btn">
                      ${tr("Đặt lại", "Reset", "重置", "초기화", "リセット")}
                    </button>
                  </div>
                </div>
              </div>
              <div class="nb-qv-presets" role="group" aria-label="Camera angles">
                <button type="button" data-nb-qv-preset="front" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('front')" class="nb-qv-preset-btn nb-preset-active">
                  ${tr("Mặt trước", "Front", "正面", "정면", "正面")}
                </button>
                <button type="button" data-nb-qv-preset="closeup" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('closeup')" class="nb-qv-preset-btn">
                  ${tr("Cận cảnh", "Close-up", "特写", "클로즈업", "接写")}
                </button>
                <button type="button" data-nb-qv-preset="top" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('top')" class="nb-qv-preset-btn">
                  ${tr("Trên xuống", "Top", "俯视", "탑뷰", "真上")}
                </button>
                <button type="button" data-nb-qv-preset="back" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('back')" class="nb-qv-preset-btn">
                  ${tr("Mặt sau", "Back", "背面", "뒷면", "背面")}
                </button>
              </div>
              <div class="hidden sm:flex items-center justify-center flex-wrap gap-x-3 gap-y-1 border-t border-[#234d38]/10 bg-white/80 px-3 py-1.5 text-[10.5px] text-[#526348]">
                <span><kbd class="rounded border border-[#dce2d4] bg-[#f4f7f1] px-1 py-0.5 font-mono text-[10px] font-bold text-[#234d38]">1–4</kbd> ${tr("Góc máy", "Angles", "视角", "각도", "視点")}</span>
                <span><kbd class="rounded border border-[#dce2d4] bg-[#f4f7f1] px-1 py-0.5 font-mono text-[10px] font-bold text-[#234d38]">←/→</kbd> 30°</span>
                <span><kbd class="rounded border border-[#dce2d4] bg-[#f4f7f1] px-1 py-0.5 font-mono text-[10px] font-bold text-[#234d38]">L</kbd> ${tr("Ánh sáng", "Light", "光照", "조명", "照明")}</span>
                <span><kbd class="rounded border border-[#dce2d4] bg-[#f4f7f1] px-1 py-0.5 font-mono text-[10px] font-bold text-[#234d38]">S</kbd> PNG</span>
                <span><kbd class="rounded border border-[#dce2d4] bg-[#f4f7f1] px-1 py-0.5 font-mono text-[10px] font-bold text-[#234d38]">R</kbd> ${tr("Đặt lại", "Reset", "重置", "초기화", "リセット")}</span>
              </div>
              ${hasArGlb ? `
                <div class="flex justify-center border-t border-[#234d38]/10 bg-white/85 px-3 py-2.5">
                  <button type="button" onclick="nbOpenQuickViewAR(${p.id}, 'nbDetail3dViewport', 'nbDetailHotspotsLayer')" class="nb-ar-btn-3d">
                    <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 7 7 10l5 3 5-3-5-3Z"/><path d="M7 10v4l5 3 5-3v-4"/></svg>
                    <span>${tr("Xem AR trên bàn ăn", "View AR on Table", "在餐桌上 AR 预览", "테이블 위 AR 보기", "テーブルでAR表示")}</span>
                  </button>
                </div>
              ` : ""}
            </div>
          </div>

          <p class="mt-3 text-center text-xs text-[#526348]">${tr("Hình minh họa & mô hình 3D trực quan; sản phẩm thực tế có thể khác đôi chút.", "Illustrative photo & 3D preview; actual product may vary slightly.", "示意图片与3D模型仅供参考，请以实物为准。", "참고 이미지 및 3D 미리보기이며 실제 상품과 다를 수 있습니다.", "画像および3Dプレビューはイメージです。実物と多少異なる場合があります。")}</p>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-widest text-[#648358]">${categoryName(p.category)}</p>
          <h1 class="mt-3 text-3xl font-medium tracking-tight text-[#234d38] sm:text-4xl">${pname(p)}</h1>
       <div class="mt-5 text-2xl font-semibold text-[#234d38]">
            ${hasOrig ? `<s class="block text-sm font-normal text-[#526348]">${money(crossedPrice)}</s>` : ''}
            ${money(sellPrice)}
          </div>
          ${exp.status === "near" ? `<p class="mt-2 inline-block rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">${nbSvg('clock')} ${nbT(`Sắp hết hạn (HSD: ${nbFormatDateDMY(p.expires_at)})`, `Near expiry (Exp: ${nbFormatDateDMY(p.expires_at)})`)}${exp.discountPct > 0 ? nbT(` · Giảm ${exp.discountPct}%`, ` · ${exp.discountPct}% off`) : ""}</p>` : ""}
          ${isExpired ? `<p class="mt-2 inline-block rounded-full border border-red-300 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">${nbSvg('warn')} ${nbT("Sản phẩm đã hết hạn", "Product expired")}</p>` : ""}
          <p class="mt-5 text-sm leading-7 text-[#526348]">${pdesc(p)}</p>
          ${nbDetailExtras(p)}

          <div class="mt-7 flex items-center gap-4 sm:gap-5">
            <span class="text-sm font-medium text-[#526348]">${tr("Số lượng", "Quantity")}</span>
            <div class="flex items-center rounded-full border border-[#dce2d4] bg-white">
              <button onclick="State.detailQuantity=Math.max(1,State.detailQuantity-1);renderAll()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-lg text-[#234d38] hover:bg-[#edf2e7] transition-colors" aria-label="decrease">−</button>
              <span class="w-10 text-center text-sm font-semibold text-[#234d38]">${State.detailQuantity}</span>
              <button onclick="State.detailQuantity=Math.min(${p.stock_quantity || 1},State.detailQuantity+1);renderAll()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-lg text-[#234d38] hover:bg-[#edf2e7] transition-colors" aria-label="increase">+</button>
            </div>
          </div>

        <button data-nb-magnetic onclick="nbFlyToCart(this, '${imgSrc(p, 'card')}'); addToCart(${p.id}, State.detailQuantity)" ${(p.stock_quantity <= 0 || sample || isExpired) ? 'disabled' : ''} class="nb-tactile-btn nb-btn-shine mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full bg-[#234d38] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors disabled:opacity-40 cursor-pointer">
            ${nbSvg('bag')} ${tr("Thêm vào giỏ hàng", "Add to bag")}
          </button>

          <p class="mt-3 text-xs text-[#526348]">
            ${sample
          ? tr("SẢN PHẨM MẪU — Giá/số lượng chỉ minh họa, chưa xác nhận hàng thực hay giao hàng.", "SAMPLE INVENTORY — Illustrative price/quantity only.")
          : (p.stock_quantity > 0 ? tr(`Còn ${p.stock_quantity} sản phẩm`, `${p.stock_quantity} available`) : tr("Hết hàng", "Out of stock"))}
          </p>

          <div class="nb-glass-card nb-specular-edge mt-6 rounded-2xl border border-[#dce2d4] bg-[#fafaf5]/90 p-4">
            <h2 class="text-base font-semibold text-[#234d38] font-heading">${tr("Thành phần", "Ingredients")}</h2>
            <p class="mt-2 text-sm leading-6 text-[#526348]">${pingr(p) || tr("Chưa được người bán cung cấp.", "Not supplied by the seller.")}</p>
          </div>

          <div class="nb-glass-card nb-specular-edge mt-4 rounded-2xl border border-[#dce2d4] bg-[#fafaf5]/90 p-4">
            <h2 class="text-base font-semibold text-[#234d38] font-heading">${tr("Vitamin — thông tin do người bán cung cấp", "Vitamins — seller-supplied statements")}</h2>
            <p class="mt-2 text-sm leading-6 text-[#526348]">${pvit(p) || tr("Chưa được người bán cung cấp.", "Not supplied by the seller.")}</p>
          </div>

        <div class="mt-8 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-semibold text-[#234d38] font-heading">${tr("Thông tin dinh dưỡng", "A closer look at nutrition")}</h2>
            <button type="button" onclick="printNutritionLabel(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#234d38]/30 bg-white/95 px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] cursor-pointer">${nbSvg('tag', 'size-3.5')} ${nbT("In nhãn dinh dưỡng", "Print nutrition label")}</button>
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
            ${(p.has_recipe && p.nutrition_verified)
          ? `<span class="rounded-full bg-[#dff0d8] px-3 py-1 font-semibold text-[#234d38]">✓ ${nbT("Đã kiểm chứng", "Verified")}</span>`
          : `<span class="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-medium text-amber-800">${nbSvg('warn')} ${nbT("Ước tính, chưa kiểm chứng", "Estimated, unverified")}</span>`}
            ${(p.nutrition_sources && p.nutrition_sources.length) ? `<span class="text-[#526348]">${nbT("Nguồn:", "Source:")} ${esc(p.nutrition_sources.join(", "))}</span>` : ""}
          </div>
          <p class="mt-2 text-xs text-[#526348]">
            ${p.serving_size_g ? tr(`Mỗi khẩu phần ${p.serving_size_g} g. Dấu — nghĩa là chưa có thông tin.`, `Per ${p.serving_size_g} g serving. — means not supplied.`) : tr("Chưa cung cấp khối lượng khẩu phần.", "Serving weight has not been supplied.")}
          </p>
          ${(State.health && State.health.target && p.calories_kcal !== null && !isNaN(p.calories_kcal)) ? `
            <div class="nb-glass-card nb-specular-edge mt-4 rounded-2xl border border-[#dce2d4] bg-[#f9faf6]/90 p-3.5">
              <div class="flex items-center justify-between text-xs font-medium text-[#234d38]">
                <span class="font-bold flex items-center gap-1.5">${nbSvg("target", "size-3.5 text-[#234d38]")} ${tr("Mục tiêu calo hàng ngày", "Daily calorie target", "每日卡路里目标")}</span>
                <span class="font-extrabold text-[#ea580c]">${Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100))}% (${fmtNum(p.calories_kcal)} / ${fmtNum(State.health.target)} kcal)</span>
              </div>
              <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#e5eadf]">
                <div class="h-full rounded-full bg-[#234d38] transition-all duration-300 nb-bar-grow" style="width: ${Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100))}%"></div>
              </div>
              <p class="mt-1.5 text-[11px] text-[#526348]">
                ${tr(`Món này chiếm ${Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100))}% mục tiêu năng lượng ${fmtNum(State.health.target)} kcal/ngày của bạn.`, `This item accounts for ${Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100))}% of your ${fmtNum(State.health.target)} kcal/day target.`, `该餐品占您每日 ${fmtNum(State.health.target)} kcal 目标的 ${Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100))}％。`)}
              </p>
            </div>
          ` : ''}
          ${renderMacroSplitBar(p)}
          <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Năng lượng", "Energy", "能量", "칼로리", "エネルギー")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.calories_kcal !== null && p.calories_kcal !== undefined ? fmtNum(p.calories_kcal) + " kcal" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Chất đạm", "Protein", "蛋白质", "단백질", "タンパク質")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.protein_g !== null && p.protein_g !== undefined ? fmtNum(p.protein_g) + " g" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Tinh bột", "Carbohydrate", "碳水化合物", "탄수화물", "炭水化物")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.carbohydrate_g !== null && p.carbohydrate_g !== undefined ? fmtNum(p.carbohydrate_g) + " g" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Chất béo", "Fat", "脂肪", "지방", "脂質")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.fat_g !== null && p.fat_g !== undefined ? fmtNum(p.fat_g) + " g" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Chất xơ", "Fiber", "膳食纤维", "식이섬유", "食物繊維")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.fiber_g !== null && p.fiber_g !== undefined ? fmtNum(p.fiber_g) + " g" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Đường", "Sugars", "糖分", "당류", "糖質")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.sugar_g !== null && p.sugar_g !== undefined ? fmtNum(p.sugar_g) + " g" : "—"}</dd></div>
            <div class="nb-metric-card-3d rounded-xl p-4"><dt class="text-xs text-[#526348]">${tr("Natri", "Sodium", "钠", "나트륨", "ナトリウム")}</dt><dd class="mt-2 text-base font-semibold text-[#234d38] tabular-nums">${p.sodium_mg !== null && p.sodium_mg !== undefined ? fmtNum(p.sodium_mg) + " mg" : "—"}</dd></div>
          </dl>
          <p class="nb-glass-card nb-specular-edge mt-5 rounded-2xl border border-[#dce2d4] bg-[#f0f3e8]/85 p-4 text-xs leading-6 text-[#526348]">${pnotes(p)}</p>
          ${nbReviewsHtml(p)}
        </div>
      </div>

      <!-- Gợi ý món dùng kèm hoàn hảo -->
      ${(() => {
        const otherItems = State.products.filter(x => 
          x.id !== p.id && x.is_active && !isSample(x) && x.stock_quantity > 0 && nbExpiryInfo(x).status !== "expired"
        );
        const snacks = otherItems.filter(x => x.category === "snacks" || x.category !== p.category);
        const pairs = (snacks.length >= 2 ? snacks : otherItems).slice(0, 3);
        if (!pairs.length) return "";
        return `
          <div class="mt-14 pt-10 border-t border-[#dce2d4]">
            <div class="mb-5 flex items-center justify-between">
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-[#234d38] font-heading flex items-center gap-2">
                  ${nbSvg("sparkles", "size-5 text-[#ea580c]")}
                  <span>${tr("Thường dùng kèm hoàn hảo", "Perfect Pairings", "最佳搭配推荐", "함께 즐기기 좋은 메뉴", "おすすめの組み合わせ")}</span>
                </h3>
                <p class="mt-0.5 text-xs text-[#526348]">${tr("Gợi ý các món nhẹ và thức uống thanh lành kết hợp trọn vẹn dinh dưỡng", "Suggested sides and snacks for a complete, balanced meal", "推荐搭配点心与饮品，营养更均衡")}</p>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              ${pairs.map(item => {
                const exp = nbExpiryInfo(item);
                return `
                  <div class="nb-glass-card nb-specular-edge flex items-center gap-3.5 rounded-2xl p-3 hover:border-[#234d38]/30 transition-all">
                    <img src="${imgSrc(item, 'thumb')}" alt="${pname(item)}" class="size-16 rounded-xl object-cover border border-[#e3e7da] shrink-0 cursor-pointer" onclick="navigate('detail', ${item.id})">
                    <div class="min-w-0 flex-1">
                      <h4 onclick="navigate('detail', ${item.id})" class="text-xs sm:text-sm font-bold text-[#234d38] truncate hover:text-[#ea580c] transition-colors cursor-pointer">${pname(item)}</h4>
                      <p class="text-[11px] text-[#526348] mt-0.5">${item.calories_kcal ? `${item.calories_kcal} kcal · ` : ""}<span class="font-bold text-[#ea580c]">${money(exp.effectivePrice)}</span></p>
                      <div class="mt-1.5 flex items-center gap-1.5">
                        <button type="button" onclick="nbFlyToCart(this, '${imgSrc(item, 'card')}'); addToCart(${item.id}, 1)" class="nb-tactile-btn inline-flex items-center gap-1 rounded-lg bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173a29] transition-all cursor-pointer">
                          ${nbSvg("plus", "size-3")}
                          <span>${tr("Thêm", "Add", "加入", "추가", "追加")}</span>
                        </button>
                        <button type="button" onclick="openQuickView(${item.id}, '3d')" class="nb-quick-chip-3d !py-1 !px-2 !rounded-lg text-[10.5px] font-bold" title="${tr("Xem 3D 360°", "View 3D 360°", "3D 360° 预览", "3D 360° 보기", "3D 360°表示")}">
                          3D
                        </button>
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      })()}
    </div>
  `;
    }

    // ============================================================================
    // 8. CART & CHECKOUT
    // ============================================================================
    function getCartItems() {
      return Object.entries(State.cart)
        .map(([id, qty]) => {
          const p = State.products.find(x => x.id === Number(id));
          if (!p || isSample(p) || qty <= 0) return null;
          const exp = nbExpiryInfo(p);
          if (exp.status === "expired") return null;
          return { ...p, price_vnd: exp.effectivePrice, quantity: qty, selected: State.cartSelection[id] !== false };
        })
        .filter(Boolean);
    }
        // Thanh tiến trình 3 bước cho Giỏ hàng & Thanh toán
    function renderCheckoutSteps(activeStep = 1) {
      const steps = [
        { num: 1, vi: "Giỏ hàng", en: "Shopping bag", zh: "购物车", route: "cart" },
        { num: 2, vi: "Giao hàng", en: "Delivery", zh: "配送信息", route: "checkout" },
        { num: 3, vi: "Thanh toán", en: "Payment", zh: "支付确认", route: "checkout" }
      ];

      return `
        <div class="mb-8 w-full max-w-xl mx-auto px-4">
          <div class="relative flex items-center justify-between">
            <div class="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#dce2d4] -z-0"></div>
            <div class="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#234d38] transition-all duration-300 -z-0" style="width: ${activeStep === 1 ? '0%' : activeStep === 2 ? '50%' : '100%'}"></div>
            ${steps.map(s => {
              const isDone = s.num < activeStep;
              const isCurrent = s.num === activeStep;
              return `
                <div class="relative z-10 flex flex-col items-center">
                  <button type="button" ${s.num <= activeStep ? `onclick="navigate('${s.route}')"` : 'disabled'}
                          class="flex size-10 items-center justify-center rounded-full font-bold text-xs transition-all ${
                            isCurrent 
                              ? 'bg-[#234d38] text-white ring-4 ring-[#e8f5e9] shadow-sm' 
                              : isDone 
                                ? 'bg-[#234d38] text-white' 
                                : 'bg-white border-2 border-[#dce2d4] text-[#526348]'
                          }">
                    ${isDone ? `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><polyline points="20 6 9 17 4 12"/></svg>` : s.num}
                  </button>
                  <span class="mt-2 text-xs font-semibold whitespace-nowrap ${isCurrent ? 'text-[#234d38] font-bold' : isDone ? 'text-[#234d38]' : 'text-[#526348]'}">
                    ${tr(s.vi, s.en, s.zh)}
                  </span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    // Dải tin cậy: Giao nhanh, Nguyên liệu rõ nguồn, Đổi trả dễ
    function renderTrustBadges() {
      return `
        <div class="mt-6 rounded-2xl border border-[#dce2d4] bg-[#f4f6f0] p-4 space-y-3">
          <div class="flex items-center gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38] shadow-xs">
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
            </div>
            <div>
              <p class="text-xs font-bold text-[#234d38] font-heading">${tr("Giao nhanh trong 2h", "Fast 2-hour delivery", "2小时闪电发货")}</p>
              <p class="text-xs text-[#526348]">${tr("Đóng gói sinh học giữ nóng tươi chuẩn vị", "Eco-insulated pack keeping food fresh", "环保保温包装，锁住新鲜")}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38] shadow-xs">
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
            </div>
            <div>
              <p class="text-xs font-bold text-[#234d38] font-heading">${tr("Nguyên liệu rõ nguồn gốc", "100% Traceable ingredients", "源头可溯有机食材")}</p>
              <p class="text-xs text-[#526348]">${tr("Đạt chuẩn hữu cơ VietGAP & GlobalGAP", "Certified organic & clean origin", "国家安全有机标准认证")}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38] shadow-xs">
              <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><polyline points="21 3 21 8 16 8"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><polyline points="8 16 3 16 3 21"/></svg>
            </div>
            <div>
              <p class="text-xs font-bold text-[#234d38] font-heading">${tr("Đổi trả dễ dàng 24h", "Hassle-free 24h returns", "24小时无忧退换")}</p>
              <p class="text-xs text-[#526348]">${tr("Hoàn tiền 100% nếu không hài lòng chất lượng", "100% money back if not satisfied", "品质不符承诺100%原路退款")}</p>
            </div>
          </div>
        </div>
      `;
    }

    function renderCart() {
      const items = getCartItems();
      const selected = items.filter(i => i.selected);
      const subtotal = selected.reduce((s, i) => s + i.price_vnd * i.quantity, 0);
      const fee = nbPricing(selected).fee;
      const allSelected = items.length > 0 && items.every(i => i.selected);

      return `
    <div class="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-16 pb-24 sm:pb-12">
      <!-- Thanh tiến trình 3 bước -->
      ${renderCheckoutSteps(1)}

      <div class="mb-6">
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#234d38] font-heading">${tr("Giỏ hàng của bạn", "Your shopping bag", "您的购物车")}</h1>
        <p class="mt-1 text-xs sm:text-sm text-[#526348]">${tr("Kiểm tra sản phẩm, khẩu phần dinh dưỡng và tổng tiền trước khi đặt hàng.", "Review items, nutrition facts and totals before ordering.", "在下单前核对餐品清单、营养成分与应付金额。")}</p>
      </div>

      ${items.length ? `
        <!-- 2.5D/3D Living Organic Cart Tote Visual (phản hồi số lượng & ngưỡng Freeship) -->
        ${(() => {
          const totalQty = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
          const totalKcal = selected.reduce((s, i) => s + (Number(i.calories_kcal) || 0) * (Number(i.quantity) || 1), 0);
          const freeMinTop = Number(State.settings.free_shipping_min ?? 300000);
          const shipFeeTop = Number(State.settings.shipping_fee ?? 30000);
          const isFreeship = (shipFeeTop === 0 || freeMinTop <= 0 || subtotal >= freeMinTop) && subtotal > 0;
          const pctTop = freeMinTop > 0 ? Math.min(100, Math.round((subtotal / freeMinTop) * 100)) : 100;
          const badgeDots = Math.min(5, Math.max(1, totalQty));
          return `
            <div id="nbCartVisual3d" class="nb-cart-3d-banner mb-6 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
              <div class="nb-cart-3d-tote-stage" aria-hidden="true">
                <div class="nb-cart-3d-tote">
                  <svg width="84" height="76" viewBox="0 0 84 76" fill="none">
                    <!-- Organic fresh produce peeking out of tote -->
                    <circle cx="29" cy="24" r="10" fill="#4f9d5a"/>
                    <circle cx="43" cy="21" r="11" fill="#2f7d4f"/>
                    <circle cx="56" cy="25" r="9.5" fill="#ea580c"/>
                    <ellipse cx="36" cy="18" rx="6" ry="3.5" transform="rotate(-22 36 18)" fill="#86efac"/>
                    <!-- Woven canvas handles -->
                    <path d="M27 28C27 12 57 12 57 28" stroke="#8b5e34" stroke-width="4" stroke-linecap="round"/>
                    <!-- 3D Sculpted Canvas Tote Body -->
                    <path d="M16 28H68L63 66C62.5 70 59.5 72 55.5 72H28.5C24.5 72 21.5 70 21 66L16 28Z" fill="url(#nbToteGrad)" stroke="#234d38" stroke-width="1.8"/>
                    <path d="M16 28H68L66.5 36H17.5L16 28Z" fill="#234d38" fill-opacity="0.1"/>
                    <!-- Botanical crest emblem -->
                    <circle cx="42" cy="51" r="10" fill="#234d38"/>
                    <path d="M42 45C46 47.5 46 53 42 56.5C38 53 38 47.5 42 45Z" fill="#a7f3d0"/>
                    <defs>
                      <linearGradient id="nbToteGrad" x1="16" y1="28" x2="68" y2="72" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#fffdf8"/>
                        <stop offset="0.6" stop-color="#f2ecdc"/>
                        <stop offset="1" stop-color="#e3d8be"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <span class="absolute -right-1 -top-0.5 inline-flex min-w-[26px] h-[26px] items-center justify-center rounded-full bg-[#ea580c] px-1.5 text-xs font-extrabold text-white shadow-md ring-2 ring-white tabular-nums">${totalQty}</span>
              </div>
              <div class="min-w-0 flex-1 text-center sm:text-left">
                <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span class="inline-flex items-center gap-1.5 rounded-full bg-[#234d38] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    ${nbSvg('leaf', 'size-3')}
                    <span>${tr("Giỏ hữu cơ tươi trong ngày", "Fresh Daily Organic Bag", "每日新鲜有机袋", "오늘의 신선 유기농 백", "本日の新鮮オーガニックバッグ")}</span>
                  </span>
                  <span class="inline-flex items-center gap-1 rounded-full bg-white/90 border border-[#dce2d4] px-2.5 py-0.5 text-[11px] font-bold text-[#c2410c] tabular-nums">
                    ${nbSvg('flame', 'size-3 text-[#ea580c]')} ${Math.round(totalKcal)} kcal
                  </span>
                </div>
                <p class="mt-1.5 text-xs sm:text-sm font-bold text-[#173727] font-heading">
                  ${isFreeship
                    ? tr("Tuyệt vời! Giỏ hàng đã mở khóa giao hỏa tốc 2h MIỄN PHÍ", "Awesome! Your bag unlocked FREE 2h express delivery", "太棒了！您的购物袋已解锁2小时免费极速配送", "최고예요! 2시간 무료 특급배송이 열렸습니다", "素晴らしい！2時間スピード送料無料を達成しました")
                    : tr(`Đang có ${totalQty} sản phẩm tươi trong túi (${pctTop}% tiến độ Freeship)`, `${totalQty} fresh organic items in your tote (${pctTop}% to Free Delivery)`, `袋中已有 ${totalQty} 件新鲜商品（包邮进度 ${pctTop}%）`, `신선한 상품 ${totalQty}개 담김 (무료배송 ${pctTop}%)`, `新鮮な商品 ${totalQty}点（送料無料まで ${pctTop}%）`)}
                </p>
                <div class="mt-2 flex items-center justify-center sm:justify-start gap-1.5">
                  ${Array.from({ length: badgeDots }).map(() => `<span class="inline-block size-2 rounded-full bg-[#2f7d4f]"></span>`).join("")}
                  <div class="ml-1 h-2 flex-1 max-w-[240px] overflow-hidden rounded-full bg-[#dce6d5]">
                    <div class="h-full rounded-full transition-all duration-500 ${isFreeship ? 'bg-[#16a34a]' : 'nb-shimmer-bar'}" style="width:${pctTop}%"></div>
                  </div>
                </div>
              </div>
            </div>
          `;
        })()}
        <div class="grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div class="nb-glass-card nb-specular-edge min-w-0 rounded-3xl border border-[#dce2d4] bg-white/90 px-4 pb-6 sm:px-7">
            <div class="flex items-center justify-between border-b border-[#e3e7da] py-4">
              <button onclick="toggleAllCart(${!allSelected})" class="inline-flex min-h-[40px] items-center gap-2.5 rounded-xl border border-[#dce2d4] bg-[#f4f6f0] px-3.5 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#e8f5e9] transition-colors cursor-pointer">
                <span class="flex size-4 items-center justify-center rounded border ${allSelected ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#526348] bg-white'}">
                  ${allSelected ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </span>
                <span>${tr("Chọn / Bỏ chọn tất cả", "Select / Deselect all", "全选 / 取消全选")}</span>
              </button>
              <div class="flex items-center gap-2.5">
                ${selected.length > 0 ? `
                  <button type="button" onclick="deleteSelectedCartItems()" class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer" title="${tr("Xóa các món đang được tick chọn", "Delete selected items", "删除已选商品")}">
                    ${nbSvg("trash", "size-3.5")}
                    <span>${tr("Xóa món đã chọn", "Delete selected", "删除已选", "선택 삭제", "選択削除")} (${selected.length})</span>
                  </button>
                ` : ""}
                <span class="text-xs text-[#526348]">${selected.length}/${items.length} ${tr("món đã chọn", "selected", "已选中")}</span>
              </div>
            </div>

            ${items.map(item => `
              <article class="flex flex-wrap items-start gap-3 sm:gap-4 border-b border-[#e3e7da] py-4 sm:py-5 last:border-b-0 sm:flex-nowrap">
                <button onclick="State.cartSelection[${item.id}]=!${item.selected};saveStorage();renderAll()" 
                        class="mt-2 inline-flex size-5 items-center justify-center rounded border transition-colors cursor-pointer ${item.selected ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#526348] bg-white'}" 
                        aria-label="select">
                  ${item.selected ? `<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </button>
                <img src="${imgSrc(item, 'thumb')}" alt="${pname(item)}" loading="lazy" decoding="async" class="size-20 rounded-2xl object-cover sm:size-24 border border-[#e3e7db]">
                <div class="min-w-0 flex-1">
                  <a href="#/products/${item.id}" onclick="navigate('detail', ${item.id})" class="text-sm sm:text-base font-bold text-[#234d38] font-heading hover:text-[#ea580c] transition-colors">${pname(item)}</a>
                  <p class="mt-1 text-xs text-[#526348]">
                    <span class="font-bold text-[#ea580c]">${money(item.price_vnd)}</span> · 
                    <span class="inline-flex items-center gap-1 rounded-full bg-[#fff3e0] px-2 py-0.2 text-xs font-semibold text-[#c2410c]">${item.calories_kcal || 0} kcal</span>
                  </p>
                  <div class="mt-3 flex flex-wrap items-center gap-3">
                    <div class="flex items-center rounded-xl border border-[#dce2d4] bg-white shadow-xs">
                      <button onclick="updateCartQty(${item.id}, -1)" class="inline-flex size-9 items-center justify-center text-sm font-bold text-[#234d38] hover:bg-[#f4f6f0] rounded-l-xl transition-colors" aria-label="decrease">−</button>
                      <span class="min-w-8 text-center text-xs font-bold text-[#234d38]">${item.quantity}</span>
                      <button onclick="updateCartQty(${item.id}, 1)" class="inline-flex size-9 items-center justify-center text-sm font-bold text-[#234d38] hover:bg-[#f4f6f0] rounded-r-xl transition-colors" aria-label="increase">+</button>
                    </div>
                    <button onclick="delete State.cart[${item.id}];delete State.cartSelection[${item.id}];if(State.cartNotes)delete State.cartNotes[${item.id}];saveStorage();renderAll()" class="inline-flex min-h-[36px] items-center gap-1 px-2.5 text-xs text-[#526348] hover:text-red-700 transition-colors">
                      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      <span>${tr("Xóa", "Remove", "删除")}</span>
                    </button>
                  </div>

                  <!-- Ghi chú chế biến từng món -->
                  <div class="mt-2.5 pt-2 border-t border-[#f0f3ea]">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-[11px] text-[#526348] font-medium flex items-center gap-1">
                        ${nbSvg("note", "size-3 text-[#234d38]")}
                        <span>${tr("Ghi chú chế biến:", "Cooking note:", "定制备注：", "조리 요청:", "調理リクエスト:")}</span>
                      </span>
                      ${[
                        { vi: "Ít sốt", en: "Less sauce", zh: "少酱", ko: "소스 적게", ja: "ソース少なめ" },
                        { vi: "Không hành/tỏi", en: "No onion/garlic", zh: "去葱蒜", ko: "파/마늘 제외", ja: "ネギ・ニンニク抜き" },
                        { vi: "Để riêng sốt", en: "Sauce on side", zh: "酱料分装", ko: "소스 따로", ja: "ソース別添え" }
                      ].map(pill => {
                        const curNote = (State.cartNotes && State.cartNotes[item.id]) || "";
                        const isActive = curNote.split(", ").includes(pill.vi);
                        return `
                          <button type="button" onclick="nbToggleCartNote(${item.id}, '${esc(pill.vi)}')" class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#234d38] border-[#234d38] text-white shadow-xs font-semibold'
                              : 'bg-white border-[#dce2d4] text-[#526348] hover:border-[#234d38] hover:text-[#234d38]'
                          }">
                            ${isActive ? '✓ ' : ''}${tr(pill.vi, pill.en, pill.zh, pill.ko, pill.ja)}
                          </button>
                        `;
                      }).join("")}
                    </div>
                  </div>
                </div>
                <div class="w-full sm:w-auto text-right sm:text-left text-sm font-bold text-[#ea580c] pt-1 sm:pt-0">${money(item.price_vnd * item.quantity)}</div>
              </article>
            `).join("")}
          </div>

          <aside class="nb-glass-card nb-specular-edge h-fit w-full rounded-2xl border border-[#dce2d4] bg-[#f0f3e8]/90 p-5 sm:p-6">
            <!-- Thanh tiến trình Miễn phí giao hàng & Gợi ý mua kèm thông minh -->
            ${(() => {
              const freeMin = Number(State.settings.free_shipping_min ?? 300000);
              const shipFee = Number(State.settings.shipping_fee ?? 30000);
              const missing = (shipFee === 0 || freeMin <= 0) ? 0 : Math.max(0, freeMin - subtotal);
              const freePct = freeMin > 0 ? Math.min(100, Math.round((subtotal / freeMin) * 100)) : 100;
              const inCartIds = new Set(Object.keys(State.cart).map(Number));
              const upsells = State.products
                .filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && !inCartIds.has(p.id) && nbExpiryInfo(p).status !== "expired")
                .sort((a, b) => Math.abs(nbExpiryInfo(a).effectivePrice - missing) - Math.abs(nbExpiryInfo(b).effectivePrice - missing))
                .slice(0, 2);

              if (missing === 0 && subtotal > 0) {
                if (!State._freeshipCelebrated) {
                  State._freeshipCelebrated = true;
                  setTimeout(() => {
                    const el = document.getElementById("nbFreeshipBanner");
                    if (el) { nbSparkleBurst(el); nbSpawnConfetti(el); }
                  }, 60);
                }
                return `
                  <div id="nbFreeshipBanner" class="mb-5 rounded-2xl border border-[#234d38]/30 bg-[#edf4e7] p-4 shadow-xs nb-freeship-glow relative">
                    <div class="flex items-center gap-2 text-xs font-bold text-[#234d38]">
                      <span class="flex size-6 items-center justify-center rounded-full bg-[#234d38] text-white">✓</span>
                      <span>${nbSvg('check', 'size-4 inline-block mr-1')} ${tr("Đơn hàng của bạn đã đủ điều kiện MIỄN PHÍ GIAO HÀNG!", "You have unlocked FREE SHIPPING!", "您的订单已享免费包邮优惠！", "무료 배송 혜택이 적용되었습니다!", "送料無料が適用されました！")}</span>
                    </div>
                    <div class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#d4dfcb]">
                      <div class="h-full rounded-full bg-[#234d38] w-full transition-all duration-500 ease-out"></div>
                    </div>
                  </div>
                `;
              }
              if (missing > 0) {
                State._freeshipCelebrated = false;
              }

              return `
                <div class="mb-5 rounded-2xl border border-[#dce2d4] bg-white p-4 shadow-xs">
                  <div class="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span class="flex items-center gap-1.5 text-[#234d38]">
                      ${nbSvg('truck', 'size-4 text-[#ea580c]')}
                      <span>${tr(`Mua thêm ${money(missing)} để được MIỄN PHÍ GIAO HÀNG (${money(shipFee)})`, `Add ${money(missing)} more for FREE SHIPPING (${money(shipFee)})`, `再凑单 ${money(missing)} 即可享受免费包邮 (${money(shipFee)})`, `무료 배송까지 ${money(missing)} 더 담기 (${money(shipFee)} 절약)`, `あと ${money(missing)} で送料無料 (${money(shipFee)} お得)`)}</span>
                    </span>
                    <span class="text-[#ea580c] font-bold">${freePct}%</span>
                  </div>
                  <div class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e3e7da]">
                    <div class="h-full rounded-full nb-shimmer-bar transition-all duration-500 ease-out" style="width: ${freePct}%"></div>
                  </div>
                  ${upsells.length ? `
                    <div class="mt-3 border-t border-[#f0f3eb] pt-2.5">
                      <p class="text-[11px] font-medium text-[#526348] mb-2">${tr("Gợi ý thêm nhanh để freeship:", "Quick add to get freeship:", "超值凑单推荐：", "무료배송 추천 메뉴:", "送料無料のおすすめ追加商品:")}</p>
                      <div class="flex flex-col gap-1.5">
                        ${upsells.map(up => `
                          <div class="flex items-center justify-between gap-2 rounded-xl bg-[#f9faf6] p-2 hover:bg-[#edf2e7] transition-colors">
                            <img src="${imgSrc(up, 'thumb')}" alt="" class="size-9 rounded-lg object-cover shrink-0">
                            <div class="min-w-0 flex-1">
                              <p class="text-xs font-semibold text-[#234d38] truncate">${pname(up)}</p>
                              <p class="text-[11px] font-bold text-[#ea580c]">${money(nbExpiryInfo(up).effectivePrice)}</p>
                            </div>
                            <button type="button" onclick="addToCart(${up.id}, 1); nbTriggerCartBump();" class="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173727] active:scale-95 transition-all shrink-0">
                              + ${tr("Thêm", "Add", "加购", "추가", "追加")}
                            </button>
                          </div>
                        `).join("")}
                      </div>
                    </div>
                  ` : ""}
                </div>
              `;
            })()}

            <h2 class="text-lg font-bold text-[#234d38] font-heading">${tr("Tóm tắt đơn hàng", "Order summary", "订单明细")}</h2>
            <div class="mt-4 space-y-2.5 text-xs sm:text-sm text-[#526348]">
              <div class="flex justify-between"><span>${tr("Tạm tính", "Subtotal", "商品小计")}</span><span class="font-semibold text-[#234d38]">${money(subtotal)}</span></div>
              <div class="flex justify-between"><span>${tr("Phí giao hàng", "Delivery", "运费")}</span><span class="font-semibold text-[#234d38]">${money(fee)}</span></div>
            </div>
            <div class="mt-4 flex justify-between border-t border-[#dce2d4] pt-4 text-base sm:text-lg font-bold text-[#234d38]">
              <span>${tr("Tổng cộng", "Total", "应付总额")}</span>
              <span class="text-xl font-extrabold text-[#ea580c]">${money(subtotal + fee)}</span>
            </div>
            ${nbCartNutrition(selected)}
            <p class="mt-3 text-xs leading-5 text-[#526348] flex items-center gap-1.5">
              <svg class="size-4 text-[#234d38] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
              <span>${nbT("Phí giao hàng " + money(State.settings.shipping_fee) + "; miễn phí từ " + money(State.settings.free_shipping_min) + ".", money(State.settings.shipping_fee) + " delivery; free over " + money(State.settings.free_shipping_min) + ".", "运费 " + money(State.settings.shipping_fee) + "；满 " + money(State.settings.free_shipping_min) + " 享包邮。")}</span>
            </p>
            <button data-nb-magnetic onclick="navigate('checkout')" ${selected.length === 0 ? 'disabled' : ''} 
                    class="nb-btn-shine nb-tactile-btn mt-5 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#234d38] px-6 py-3 text-sm font-bold text-white hover:bg-[#193a2a] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
              ${tr("Tiến hành thanh toán", "Continue to checkout", "前往结算")} →
            </button>

            <!-- Dải tin cậy đặt gần nút thanh toán -->
            ${renderTrustBadges()}
          </aside>
        </div>

        <!-- Sticky bottom bar khi xem trên điện thoại -->
        <div class="fixed bottom-0 inset-x-0 z-40 bg-[#fafaf5]/90 backdrop-blur-md border-t border-[#234d38]/10 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgba(35,77,56,0.12)] sm:hidden flex items-center justify-between gap-3" style="padding-bottom: max(12px, env(safe-area-inset-bottom, 12px));">
          <div>
            <span class="text-xs text-[#526348] block">${tr("Tổng cộng (" + selected.length + " món):", "Total (" + selected.length + " items):", "合计 (" + selected.length + " 件)：")}</span>
            <span class="text-lg font-extrabold text-[#ea580c] leading-tight">${money(subtotal + fee)}</span>
          </div>
          <button onclick="navigate('checkout')" ${selected.length === 0 ? 'disabled' : ''} 
                  class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#234d38] px-5 py-2.5 text-xs font-bold text-white shadow-sm active:scale-95 transition-all disabled:opacity-40">
            <span>${tr("Thanh toán", "Checkout", "立即结算")}</span>
            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      ` : `
        <!-- Trạng thái trống của giỏ hàng có hình minh họa và nút gợi ý -->
        <div class="nb-glass-card nb-specular-edge nb-reveal-3d relative z-10 mx-auto max-w-lg rounded-3xl border border-[#dce2d4] bg-white p-8 sm:p-12 text-center my-8">
          <div class="nb-cat-orb-3d mb-5 flex size-28 mx-auto items-center justify-center rounded-full bg-[#f4f6f0]">
            <svg class="size-14 text-[#234d38] opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
          </div>
          <h2 class="text-xl sm:text-2xl font-bold text-[#234d38] font-heading">${tr("Giỏ hàng của bạn đang trống", "Your shopping bag is empty", "您的购物车是空的")}</h2>
          <p class="mt-2 text-xs sm:text-sm text-[#526348] leading-relaxed max-w-sm mx-auto">
            ${tr("Hãy chọn những món ăn lành mạnh cho ngày hôm nay và cảm nhận năng lượng tích cực từ thực phẩm sạch nhé!", "Choose wholesome meals for today and feel the nourishing energy of fresh organic food!", "快去挑选今日份健康轻食美味，开启活力满满的一天！")}
          </p>
          <div class="mt-6 flex justify-center">
            <button data-nb-magnetic onclick="navigate('shop')" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#234d38] px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#193a2a] cursor-pointer">
              <span>${tr("Khám phá món ngon ngay", "Explore menu now", "立即探索精选美味")}</span> →
            </button>
          </div>
        </div>
      `}
    </div>
  `;
    }

    function toggleAllCart(val) {
      Object.keys(State.cart).forEach(k => State.cartSelection[k] = val);
      saveStorage();
      renderAll();
    }

    function deleteSelectedCartItems() {
      const items = getCartItems().filter(i => i.selected);
      if (!items.length) return;
      if (!confirm(tr(`Bạn có chắc muốn xóa ${items.length} món đã chọn khỏi giỏ hàng?`, `Remove ${items.length} selected items from your bag?`, `确定从购物车中删除选中的 ${items.length} 件餐品吗？`, `선택한 ${items.length}개 메뉴를 장바구니에서 삭제하시겠습니까?`, `選択した ${items.length} 件の商品をカートから削除しますか？`))) return;
      items.forEach(i => {
        delete State.cart[i.id];
        delete State.cartSelection[i.id];
        if (State.cartNotes) delete State.cartNotes[i.id];
      });
      saveStorage();
      renderAll();
      showToast(tr("Đã xóa các món đã chọn khỏi giỏ hàng", "Selected items removed from bag", "已删除选中的餐品", "선택한 상품이 삭제되었습니다", "選択した商品を削除しました"), "info");
    }

    // ============================================================================
    // 9. ORDERS
    // ============================================================================
    function statusLabel(st) {
      const m = {
        pending: tr("Chờ xác nhận", "Awaiting confirmation"),
        confirmed: tr("Đã xác nhận", "Confirmed"),
        processing: tr("Đang chuẩn bị", "Preparing"),
        shipped: tr("Đang giao", "In transit"),
        delivered: tr("Đã giao", "Delivered"),
        cancelled: tr("Đã hủy", "Cancelled")
      };
      return m[st] || st;
    }

    function paymentLabel(pm) {
      const m = {
        unpaid: tr("Chưa thanh toán", "Unpaid"),
        pending: tr("Chờ xác minh thanh toán", "Payment not verified"),
        paid: tr("Đã thanh toán", "Paid"),
        cancelled: tr("Thanh toán đã hủy", "Payment cancelled")
      };
      return m[pm] || pm;
    }

    // ============================================================================
    // 10. MANAGE
    // ============================================================================
    // ============================================================================
    // 11. HEALTH
    // ============================================================================
    // ============================================================================
    // 12. ADVICE
    // ============================================================================
    function renderAdvice() {
      return `
    <div class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <h1 class="text-3xl font-medium text-[#234d38] mb-6 font-heading">${tr("Trợ lý Tư vấn Thực đơn & Vận động", "Bilingual Nutrition & Exercise Advice Chat", "营养与运动智能顾问", "영양 및 식단 상담 어시스턴트", "栄養・メニュー相談アシスタント")}</h1>
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div class="lg:col-span-4 space-y-4">
          <div class="nb-glass-card nb-specular-edge nb-reveal-3d rounded-3xl border border-[#dce2d4] bg-[#eef2e8]/85 p-5">
            <h2 class="text-base font-semibold text-[#234d38] font-heading">${tr("Gợi ý câu hỏi nhanh", "Suggested prompts", "快捷提问", "추천 질문", "おすすめの質問")}</h2>
            <div class="mt-3 flex flex-col gap-2.5">
              <button onclick="sendQuickAdvice('Gợi ý thực đơn giàu Protein tăng cơ trên 25g đạm')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('bicep')} <span>${tr("Thực đơn giàu Protein tăng cơ (≥ 25g đạm)", "High-protein muscle building meals (≥ 25g protein)", "高蛋白增肌推荐（≥ 25g 蛋白）", "고단백 근성장 식단 (≥ 25g 단백질)", "高タンパク筋力アップ食（≥ 25g）")}</span></button>
              <button onclick="sendQuickAdvice('Gợi ý bữa ăn nhẹ nhàng dưới 260 kcal giàu chất xơ')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('bowl')} <span>${tr("Bữa ăn nhẹ dưới 260 kcal giàu chất xơ", "Light meals under 260 kcal rich in fiber", "260大卡以下高纤维轻食", "260kcal 이하 고식이섬유 식단", "260kcal以下の高食物繊維メニュー")}</span></button>
              <button onclick="sendQuickAdvice('Món ăn thuần chay Vegan bổ sung sắt và vitamin C')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('leaf')} <span>${tr("Món thuần thực vật (Vegan) giàu Vitamin C & Sắt", "Vegan options with Vitamin C & Iron", "富含维C与铁的纯素轻食", "비타민C·철분 풍부한 비건 메뉴", "ビタミンC・鉄分豊富なヴィーガン食")}</span></button>
            </div>
          </div>
          <p class="nb-glass-card rounded-2xl border border-[#dce2d4] p-4 text-xs leading-5 text-[#526348]">
            ${tr("Lưu ý: Nội dung tư vấn chỉ dựa trên thông tin dinh dưỡng do cửa hàng công bố, không thay thế chẩn đoán hay chỉ định y khoa cá nhân.", "Note: Advice is for general wellness guidance based on store nutrition facts, not medical advice.", "提示：建议仅基于本店公开营养数据，不替代专业医疗诊断。", "참고: 매장 영양 정보 기반의 건강 가이드이며 의학적 진단을 대체하지 않습니다.", "ご注意：当店の栄養表示に基づく参考情報であり、医療診断の代わりにはなりません。")}
          </p>
        </div>

        <div class="nb-glass-card nb-specular-edge nb-reveal-3d lg:col-span-8 flex flex-col rounded-3xl border border-[#dce2d4] bg-white/90 p-5 sm:p-6">
          <div class="flex-1 space-y-4 max-h-[420px] overflow-y-auto pr-2">
            ${State.adviceMessages.map(m => `
              <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}">
                <div class="max-w-xl rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === 'user' ? 'bg-[#234d38] text-white shadow-md' : 'nb-metric-card-3d text-[#30382e]'}">
                  ${tr(m.vi, m.en, m.zh, m.ko, m.ja)}
                </div>
              </div>
            `).join("")}
          </div>
          <form onsubmit="submitAdviceChat(event)" class="mt-4 flex gap-3 border-t border-[#dce2d4] pt-4">
            <input id="adviceInput" required placeholder="${tr("Nhập mục tiêu dinh dưỡng hoặc câu hỏi của bạn...", "Ask about meals, calories, protein, or exercise...", "输入您的营养目标或问题...", "영양 목표나 궁금한 점을 입력해 주세요...", "栄養目標やご質問を入力してください...")}" class="min-h-[44px] flex-1 rounded-full border border-[#dce2d4] bg-white/95 px-5 py-3 text-sm focus:border-[#234d38] focus:outline-none">
            <button data-nb-magnetic type="submit" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a29] cursor-pointer">${tr("Gửi", "Send", "发送", "전송", "送信")}</button>
          </form>
        </div>
      </div>
    </div>
  `;
    }

    function sendQuickAdvice(text) {
      document.getElementById("adviceInput").value = text;
      submitAdviceChat(new Event("submit"));
    }

    // ============================================================================
    // 13. ACCOUNT (không có nút chuyển vai trò, lưu thật vào Supabase)
    // ============================================================================
    function renderAccount() {
      const p = State.profile;
      const isSeller = NB_AUTH_ROLE === "seller";

      return `
    <div class="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl font-medium text-[#234d38]">${tr("Tài khoản của bạn", "Your account")}</h1>
        <span class="rounded-full bg-[#eef2e8] px-4 py-2 text-xs font-semibold text-[#234d38]">
          ${isSeller ? tr("Chủ cửa hàng (Seller)", "Seller") : (NB_AUTH_ROLE === "staff" ? tr("Nhân viên (Staff)", "Staff") : tr("Người mua (Buyer)", "Buyer"))}
        </span>
      </div>

      ${(!isSeller && NB_AUTH_ROLE !== "staff") ? (() => {
        const totalOrders = (State.orders || []).length;
        const totalItemsPurchased = (State.orders || []).reduce((acc, o) => {
          return acc + (o.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        }, 0);
        const joinDate = p.created_at ? nbFormatDateDMY(p.created_at) : (State.orders && State.orders.length ? nbFormatDateDMY(State.orders[State.orders.length - 1].created_at || State.orders[State.orders.length - 1].date) : tr("Gần đây", "Recent"));
        const goalLabel = (State.health && State.health.goal)
          ? ({ lose: tr("Giảm cân", "Fat loss"), keep: tr("Giữ cân", "Maintain"), gain: tr("Tăng cơ", "Build muscle") }[State.health.goal] || State.health.goal)
          : (State.health && State.health.target ? `${State.health.target} kcal/ngày` : tr("Chưa đặt", "Not set"));

        return `
          <div class="mt-6">
            <h2 class="text-sm font-bold uppercase tracking-wider text-[#526348] mb-3 font-heading flex items-center gap-2">
              ${nbSvg("trophy", "size-4 text-[#ea580c]")}
              <span>${tr("Hành trình ăn lành cùng NourishBitfe", "Healthy Journey with NourishBitfe", "健康饮食之旅", "건강한 식습관 여정", "健康的な食生活ジャーニー")}</span>
            </h2>
            <div class="nb-glass-card nb-specular-edge rounded-3xl border border-[#234d38]/10 bg-[#fafaf5] p-3.5 sm:p-4">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div class="nb-metric-card-3d rounded-2xl p-4">
                  <div class="flex items-center justify-between text-xs text-[#526348] mb-1">
                    <span>${tr("Tổng đơn đã đặt", "Total orders", "已下订单", "총 주문 수", "注文総数")}</span>
                    <span class="flex size-7 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">${nbSvg("bag", "size-3.5")}</span>
                  </div>
                  <p class="text-2xl font-bold text-[#234d38] font-heading tabular-nums">${totalOrders} <span class="text-xs font-normal text-[#526348]">${tr("đơn", "orders", "单")}</span></p>
                </div>

                <div class="nb-metric-card-3d rounded-2xl p-4">
                  <div class="flex items-center justify-between text-xs text-[#526348] mb-1">
                    <span>${tr("Tổng món đã mua", "Items purchased", "已购菜品", "총 구매 메뉴", "購入品数")}</span>
                    <span class="flex size-7 items-center justify-center rounded-xl bg-[#fff3e0] text-[#ea580c]">${nbSvg("bowl", "size-3.5")}</span>
                  </div>
                  <p class="text-2xl font-bold text-[#ea580c] font-heading tabular-nums">${totalItemsPurchased} <span class="text-xs font-normal text-[#526348]">${tr("phần ăn", "items", "份")}</span></p>
                </div>

                <div class="rounded-2xl border border-[#234d38]/10 bg-white p-4 shadow-xs hover:border-[#234d38]/30 transition-all">
                  <div class="flex items-center justify-between text-xs text-[#526348] mb-1">
                    <span>${tr("Mục tiêu hiện tại", "Current goal", "当前健康目标", "현재 목표", "現在の目標")}</span>
                    <span class="flex size-7 items-center justify-center rounded-xl bg-[#edf2e7] text-[#234d38]">${nbSvg("target", "size-3.5")}</span>
                  </div>
                  <p class="text-base sm:text-lg font-bold text-[#234d38] font-heading truncate">${esc(goalLabel)}</p>
                  <p class="text-[11px] text-[#526348] mt-0.5">${tr("Tham gia:", "Joined:", "加入：")} ${esc(joinDate)}</p>
                </div>
              </div>
            </div>
          </div>
        `;
      })() : ""}

      <form onsubmit="saveProfile(event)" class="mt-7 rounded-2xl border border-[#dce2d4] bg-white p-6 sm:p-8 space-y-5">
        <h2 class="text-xl font-semibold text-[#234d38]">${tr("Hồ sơ & địa chỉ", "Profile & address")}</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label class="mb-1 block text-xs font-medium">${tr("Họ và tên *", "Full name *")}</label>
            <input id="pf_name" required value="${esc(p.display_name || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${tr("Điện thoại", "Phone")}</label>
            <input id="pf_phone" value="${esc(p.phone || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div class="sm:col-span-2"><label class="mb-1 block text-xs font-medium">${tr("Địa chỉ (số nhà, đường)", "Street address")}</label>
            <input id="pf_addr1" value="${esc(p.shipping_address_line1 || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${tr("Phường / xã", "Ward")}</label>
            <input id="pf_ward" value="${esc(p.shipping_ward || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${tr("Quận / huyện", "District")}</label>
            <input id="pf_dist" value="${esc(p.shipping_district || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${tr("Tỉnh / thành phố", "City")}</label>
            <input id="pf_city" value="${esc(p.shipping_city || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${tr("Mã bưu chính", "Postal code")}</label>
            <input id="pf_postal" value="${esc(p.shipping_postal_code || '')}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>
        </div>

        ${isSeller ? nbSellerAccountNote() : nbHealthSummary()}

        <button type="submit" id="pf_save_btn" class="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#234d38] px-7 py-3 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors">
          ${tr("Lưu hồ sơ", "Save profile")}
        </button>
      </form>
    </div>
  `;
    }

    // ============================================================================
    // 16. TÍNH NĂNG MỚI: thương mại điện tử + thực phẩm sạch
    // ============================================================================
    const NB_ALLERGENS = {
      fish: { vi: "Cá", en: "Fish", kw: ["cá", "fish", "salmon", "nước mắm", "anchovy", "鱼", "생선", "연어", "어류", "魚", "サーモン", "鮭"] },
      shellfish: { vi: "Tôm/hải sản", en: "Shellfish", kw: ["tôm", "shrimp", "cua", "crab", "mực", "squid", "ngao", "sò", "hàu", "oyster", "clam", "虾", "蟹", "贝", "새우", "게", "갑각류", "조개", "えび", "海老", "カニ", "貝"] },
      nuts: { vi: "Hạt/đậu phộng", en: "Nuts", kw: ["hạnh nhân", "almond", "almonds", "óc chó", "walnut", "đậu phộng", "peanut", "hạt điều", "cashew", "nuts", "hạt dẻ", "macadamia", "pistachio", "hazelnut", "hạt phỉ", "坚果", "杏仁", "腰果", "花生", "아몬드", "호두", "견과", "땅콩", "캐슈넛", "アーモンド", "くるみ", "ナッツ", "ピーナッツ"] },
      dairy: { vi: "Sữa", en: "Dairy", kw: ["sữa", "milk", "whey", "phô mai", "cheese", "butter", "bơ nhạt", "bơ lạt", "kem tươi", "cream", "yogurt", "牛奶", "乳", "奶", "우유", "버터", "치즈", "유제품", "牛乳", "バター", "チーズ"] },
      egg: { vi: "Trứng", en: "Egg", kw: ["trứng", "egg", "mayonnaise", "鸡蛋", "蛋", "계란", "달걀", "난류", "卵", "たまご"] },
      soy: { vi: "Đậu nành", en: "Soy", kw: ["đậu nành", "soy", "tofu", "đậu hũ", "đậu phụ", "miso", "tương", "大豆", "黄豆", "豆", "대두", "두부", "콩", "豆腐"] },
      gluten: { vi: "Gluten", en: "Gluten", kw: ["gluten", "lúa mì", "wheat", "bột mì", "lúa mạch", "barley", "麸质", "面筋", "小麦", "글루텐", "밀가루", "밀", "グルテン"] }
    };
    const NB_DIETS = {
      protein: { vi: "Giàu đạm (≥20g)", en: "High protein (≥20g)", ok: p => Number(p.protein_g) >= 20 },
      lowcal: { vi: "Ít calo (≤350 kcal)", en: "Low calorie (≤350 kcal)", ok: p => Number(p.calories_kcal) > 0 && Number(p.calories_kcal) <= 350 },
      fiber: { vi: "Nhiều xơ (≥5g)", en: "High fiber (≥5g)", ok: p => Number(p.fiber_g) >= 5 },
      lowsugar: { vi: "Ít đường (≤5g)", en: "Low sugar (≤5g)", ok: p => p.sugar_g !== null && p.sugar_g !== undefined && p.sugar_g !== "" && Number(p.sugar_g) <= 5 }
    };
    function nbNutri(p) {
      if (isSample(p) || p.calories_kcal === null || p.calories_kcal === undefined || p.calories_kcal === "") return null;
      const n = v => Number(v) || 0;
      let s = (n(p.calories_kcal) > 500 ? 2 : n(p.calories_kcal) > 400 ? 1 : 0) + (n(p.sugar_g) > 10 ? 2 : n(p.sugar_g) > 5 ? 1 : 0) + (n(p.sodium_mg) > 600 ? 2 : n(p.sodium_mg) > 400 ? 1 : 0);
      s -= (n(p.protein_g) >= 20 ? 2 : n(p.protein_g) >= 10 ? 1 : 0) + (n(p.fiber_g) >= 6 ? 2 : n(p.fiber_g) >= 3 ? 1 : 0);
      return s <= -2 ? "A" : s <= 0 ? "B" : s <= 2 ? "C" : "D";
    }
    function nbNutriBadge(p) {
      const g = nbNutri(p); if (!g) return "";
      const col = { A: "bg-[#2f7d4f]", B: "bg-[#8bb04a]", C: "bg-[#e0a82e]", D: "bg-[#d46a3a]" }[g];
      return `<span title="${tr("Điểm dinh dưỡng ước tính (tham khảo): trừ điểm khi nhiều calo/đường/natri, cộng điểm khi nhiều đạm/chất xơ.", "Estimated grade (reference only): penalizes calories/sugar/sodium, rewards protein/fiber.")}" class="inline-flex size-6 items-center justify-center rounded-full text-xs font-bold text-white ${col}">${g}</span>`;
    }
    function toggleWish(id) {
      const i = State.wishlist.indexOf(id);
      if (i >= 0) State.wishlist.splice(i, 1); else State.wishlist.push(id);
      saveStorage();
      renderAll();
    }
    function nbToggle(key, v) { const a = State[key], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); if (State.route === "shop" && typeof nbRefreshShopGrid === "function") nbRefreshShopGrid(); else renderAll(); }
    function nbExtraFilter(p) {
      if (State.inStock && p.stock_quantity <= 0) return false;
      if (State.onlyWish && !State.wishlist.includes(p.id)) return false;
      if (State.onlyFit && State.health && State.health.target) {
        const maxKcal = Math.round(Number(State.health.target) / 2.5);
        const userAllergens = nbUserAllergens();
        if (isSample(p)) return false;
        if (p.calories_kcal !== null && Number(p.calories_kcal) > maxKcal) return false;
        if (userAllergens.length && nbAllergens(p).some(k => userAllergens.includes(k))) return false;
      }
      if (State.diet.length && (isSample(p) || !State.diet.every(k => NB_DIETS[k].ok(p)))) return false;
      if (State.avoid.length) { const al = nbAllergens(p); if (State.avoid.some(k => al.includes(k))) return false; }
      return true;
    }
    function nbSorter(a, b) {
      const num = (v, d) => (v === null || v === undefined || v === "") ? d : Number(v);
      if (State.sort === "price_asc") return nbExpiryInfo(a).effectivePrice - nbExpiryInfo(b).effectivePrice;
      if (State.sort === "price_desc") return nbExpiryInfo(b).effectivePrice - nbExpiryInfo(a).effectivePrice;
      if (State.sort === "kcal_asc") return num(a.calories_kcal, 1e9) - num(b.calories_kcal, 1e9);
      if (State.sort === "protein_desc") return num(b.protein_g, -1) - num(a.protein_g, -1);
      return 0;
    }
    function renderHealthyFilters() {
      const chip = (on, act, label) => `<button onclick="${act}" class="inline-flex min-h-[44px] items-center rounded-full border px-3.5 sm:px-4 py-2 text-xs font-medium transition-colors ${on ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#526348] hover:border-[#648358]"}">${label}</button>`;
      const sorts = [["default", "Mặc định", "Default"], ["price_asc", "Giá thấp → cao", "Price low → high"], ["price_desc", "Giá cao → thấp", "Price high → low"], ["kcal_asc", "Ít calo nhất", "Lowest calories"], ["protein_desc", "Nhiều đạm nhất", "Highest protein"]];
      return `<div class="mb-6 space-y-3 rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-4">
        <div class="flex flex-wrap items-center gap-2"><span class="text-xs font-semibold text-[#234d38]">${nbSvg('bowl')} ${tr("Chế độ ăn", "Diet")}:</span>${Object.entries(NB_DIETS).map(([k, d]) => chip(State.diet.includes(k), `nbToggle('diet','${k}')`, tr(d.vi, d.en))).join("")}</div>
        <div class="flex flex-wrap items-center gap-2"><span class="text-xs font-semibold text-[#234d38]">${nbSvg('warn')} ${tr("Tránh dị ứng", "Avoid allergens")}:</span>${Object.entries(NB_ALLERGENS).map(([k, a]) => chip(State.avoid.includes(k), `nbToggle('avoid','${k}')`, tr(a.vi, a.en))).join("")}</div>
        <div class="flex flex-wrap items-center gap-2">${chip(State.inStock, "State.inStock=!State.inStock;renderAll()", tr("Còn hàng", "In stock"))}${chip(State.onlyWish, "State.onlyWish=!State.onlyWish;renderAll()", `${nbSvg("heart", "size-3.5 inline-block mr-1 text-rose-500 fill-rose-500")} ${tr("Yêu thích", "Wishlist")} (${State.wishlist.length})`)}${(State.health && State.health.target) ? chip(State.onlyFit, "State.onlyFit=!State.onlyFit;renderAll()", `${nbSvg("check", "size-3.5 inline-block mr-1")} ${tr("Hợp TDEE & An toàn của tôi", "Fits my TDEE & Allergens", "符合我的TDEE热量与防敏")}`) : ""}
          <label class="w-full sm:w-auto sm:ml-auto flex items-center gap-2 text-xs text-[#526348] pt-1 sm:pt-0">${tr("Sắp xếp", "Sort")}<select onchange="State.sort=this.value;renderAll()" class="min-h-[44px] rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs">${sorts.map(o => `<option value="${o[0]}" ${State.sort === o[0] ? "selected" : ""}>${tr(o[1], o[2])}</option>`).join("")}</select></label></div>
        <p class="text-xs leading-5 text-[#526348]">${tr("Nhãn chế độ ăn và dị ứng được ước tính tự động từ dữ liệu dinh dưỡng/thành phần của người bán; luôn đọc kỹ thành phần trước khi mua.", "Diet and allergen labels are estimated automatically from seller-supplied data; always read the ingredients before buying.")}</p></div>`;
    }
    function nbCartNutrition(selected) {
      const t = { kcal: 0, pro: 0, carb: 0, fat: 0 };
      selected.forEach(i => { const q = i.quantity; t.kcal += (Number(i.calories_kcal) || 0) * q; t.pro += (Number(i.protein_g) || 0) * q; t.carb += (Number(i.carbohydrate_g) || 0) * q; t.fat += (Number(i.fat_g) || 0) * q; });
      const target = (State.healthResult && State.healthResult.target) || (State.health && State.health.target) || null;
      const pct = target ? Math.round(t.kcal / target * 100) : 0;
      return `<div class="mt-5 rounded-xl border border-[#dce2d4] bg-white p-4 text-xs text-[#434f3d]"><p class="mb-2 text-sm font-semibold text-[#234d38]">${nbSvg('bowl')} ${tr("Dinh dưỡng trong giỏ hàng", "Nutrition in your bag")}</p>
        <p>${nbSvg('flame')} ${Math.round(t.kcal)} kcal · ${nbSvg('bicep')} ${t.pro.toFixed(0)}g ${tr("đạm", "protein")} · ${t.carb.toFixed(0)}g carb · ${t.fat.toFixed(0)}g ${tr("béo", "fat")}</p>
        ${target ? `<div class="mt-3 h-2 overflow-hidden rounded-full bg-[#e3e7da]"><div class="h-full bg-[#648358]" style="width:${Math.min(100, pct)}%"></div></div><p class="mt-1">${tr(`Chiếm ${pct}% mục tiêu ${target} kcal/ngày của bạn`, `${pct}% of your ${target} kcal/day target`)}</p>` : `<p class="mt-2"><button type="button" onclick="navigate('health')" class="underline">${tr("Tính TDEE để so với mục tiêu hằng ngày", "Calculate TDEE to compare with your daily goal")}</button></p>`}</div>`;
    }
    // ============================================================================
    // 14. RENDER ALL
    // ============================================================================
    // ============================================================================
    // 15. AUTH
    // ============================================================================
    async function handleGoogleAuth() {
      if (!NB_SUPABASE_READY) {
        showNotice("Hãy cấu hình NB_SUPABASE_URL và NB_SUPABASE_ANON_KEY ở đầu file HTML trước.", "Configure NB_SUPABASE_URL and NB_SUPABASE_ANON_KEY at the top of this HTML file first.", true);
        return;
      }
      if (NB_AUTH_BUSY) return;
      NB_AUTH_BUSY = true;
      try {
        if (NB_AUTH_USER) {
          const { error } = await NB_SUPABASE.auth.signOut();
          if (error) throw error;
          NB_AUTH_USER = null;
          NB_AUTH_ROLE = null;
          NB_LAST_UID = null;
          State.signedIn = false;
          State.currentRole = "buyer";
          State.cart = {};
          State.cartSelection = {};
          State.cartNotes = {};
          State.coupon = null;
          State.couponInfo = null;
          try {
            localStorage.removeItem("nb_cart_guest");
            localStorage.removeItem("nb_cart_sel_guest");
            localStorage.removeItem("nb_cart_notes_guest");
            localStorage.removeItem("nb_cart");
          } catch (e) {}
          State.route = "shop";
          renderAll();
        } else {
          const { error } = await NB_SUPABASE.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: window.location.origin + window.location.pathname }
          });
          if (error) throw error;
        }
      } catch (err) { showNotice("Không thể đăng nhập: " + (err.message || err), "Sign-in failed: " + (err.message || err), true); }
      finally { NB_AUTH_BUSY = false; }
    }
    const handleGoogleSignIn = handleGoogleAuth;



    // ============================================================================
    // V2-A. TIỆN ÍCH AN TOÀN + LỚP DỮ LIỆU SUPABASE (mọi thao tác ghi đi qua hàm máy chủ nb2_*)
    // ============================================================================
// NB_PLACEHOLDER_IMG & safeUrl defined at top
    // imgSrc defined at top
    const nbNumOrNull = v => (v === null || v === undefined || v === "" || isNaN(Number(v))) ? null : Number(v);
    // nbStars upgraded to SVG at top
    const nbDateVN = d => new Date(d).toLocaleDateString("vi-VN");
    const nbTodayVN = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

    function nbErr(e) {
      const raw = String((e && e.message) || e || "");
      const m = raw.match(/nb2:([a-z_]+)(?::(.*))?/);
      const code = m ? m[1] : "";
      const arg = m && m[2] ? m[2].trim() : "";
      const map = {
        auth_required: ["Bạn cần đăng nhập.", "Please sign in."],
        seller_cannot_buy: ["Tài khoản chủ cửa hàng không đặt mua được.", "Seller accounts cannot place orders."],
        bad_items: ["Giỏ hàng không hợp lệ.", "Invalid cart."],
        bad_method: ["Phương thức thanh toán không hợp lệ.", "Invalid payment method."],
        bad_shipping: ["Thông tin giao hàng chưa đúng (kiểm tra họ tên, số điện thoại Việt Nam và địa chỉ).", "Delivery details look invalid (check name, Vietnamese phone number and address)."],
        product_unavailable: ['Sản phẩm "' + arg + '" hiện không bán được.', '"' + arg + '" is no longer available.'],
        product_expired: ['Sản phẩm "' + arg + '" đã hết hạn sử dụng.', '"' + arg + '" has expired.'],
        out_of_stock: ['"' + arg + '" không đủ số lượng trong kho.', 'Not enough stock for "' + arg + '".'],
        coupon_invalid: ["Mã giảm giá không hợp lệ hoặc đã hết hạn.", "Invalid or expired coupon."],
        coupon_used_up: ["Mã giảm giá đã hết lượt dùng.", "This coupon has no uses left."],
        coupon_min: ["Mã này áp dụng cho đơn từ " + money(Number(arg)) + ".", "This code needs a subtotal of " + money(Number(arg)) + "."],
        coupon_first_order: ["Mã này chỉ dùng cho đơn hàng đầu tiên.", "This code is for your first order only."],
        cannot_cancel: ["Đơn này không thể hủy ở trạng thái hiện tại.", "This order can no longer be cancelled."],
        bad_action: ["Thao tác không hợp lệ với trạng thái đơn hiện tại.", "This action is not allowed for the current order status."],
        not_found: ["Không tìm thấy dữ liệu.", "Not found."],
        forbidden: ["Bạn không có quyền thực hiện thao tác này.", "You do not have permission."],
        bad_review: ["Chỉ đánh giá được món trong đơn đã giao (1–5 sao).", "You can only review delivered items (1–5 stars)."],
        bad_message: ["Tin nhắn trống hoặc quá dài.", "Message is empty or too long."],
        bad_product: ["Thông tin sản phẩm chưa hợp lệ (tên, giá, tồn kho, link ảnh HTTPS).", "Invalid product data (name, price, stock, HTTPS image link)."],
        bad_coupon: ["Mã giảm giá chỉ gồm chữ in hoa, số, - hoặc _ (3–30 ký tự).", "Coupon code: 3–30 uppercase letters, digits, - or _."],
        not_empty: ["Cửa hàng đã có sản phẩm, không nạp mẫu được.", "The shop already has products."]
      };
      const hit = map[code];
      if (hit) return { vi: hit[0], en: hit[1] };
      return { vi: "Có lỗi xảy ra: " + raw, en: "Something went wrong: " + raw };
    }
    function nbFail(e) { const m = nbErr(e); console.error(e); showNotice(m.vi, m.en, true); }

    async function nbRpc(name, args) {
      const { data, error } = await NB_SUPABASE.rpc(name, args || {});
      if (error) throw error;
      return data;
    }

    const NB_NUM_KEYS = ["serving_size_g", "calories_kcal", "protein_g", "carbohydrate_g", "fat_g", "fiber_g", "sugar_g", "sodium_mg", "shelf_life_days"];
    const NB_TEXT_KEYS = [
      "description_vi", "description_en", "description_zh", "description_ko", "description_ja",
      "ingredients_vi", "ingredients_en", "ingredients_zh", "ingredients_ko", "ingredients_ja",
      "vitamins_vi", "vitamins_en", "vitamins_zh", "vitamins_ko", "vitamins_ja",
      "nutrition_notes_vi", "nutrition_notes_en", "nutrition_notes_zh", "nutrition_notes_ko", "nutrition_notes_ja",
      "origin_vi", "origin_en", "origin_zh", "origin_ko", "origin_ja",
      "storage_vi", "storage_en", "storage_zh", "storage_ko", "storage_ja"
    ];

    // Chuẩn hóa một dòng sản phẩm từ DB: số thì ép về số, chữ thì ép về chuỗi (không để kiểu lạ lọt vào HTML)
    function nbFlattenProduct(r, ratings) {
      const d = (r.data && typeof r.data === "object" && !Array.isArray(r.data)) ? r.data : {};
      const out = { ...d };
      NB_NUM_KEYS.forEach(k => { out[k] = nbNumOrNull(d[k]); });
      NB_TEXT_KEYS.forEach(k => { out[k] = d[k] === undefined || d[k] === null ? "" : String(d[k]); });
      ["description", "ingredients", "vitamins", "nutrition_notes", "origin", "storage"].forEach(k => {
        if (!out[k + "_en"]) out[k + "_en"] = out[k + "_vi"];
        if (!out[k + "_zh"]) out[k + "_zh"] = out[k + "_en"] || out[k + "_vi"];
        if (!out[k + "_ko"]) out[k + "_ko"] = out[k + "_en"] || out[k + "_vi"];
        if (!out[k + "_ja"]) out[k + "_ja"] = out[k + "_en"] || out[k + "_vi"];
      });
      out.allergens_declared = Array.isArray(d.allergens_declared)
        ? d.allergens_declared.filter(k => Object.prototype.hasOwnProperty.call(NB_ALLERGENS, k)) : null;
      const id = Number(r.id);
      const rt = ratings ? ratings[id] : null;
      return {
        ...out,
        id,
        name_vi: String(r.name_vi || ""),
        name_en: String(r.name_en || r.name_vi || ""),
        name_zh: String(r.name_zh || r.data?.name_zh || r.name_en || r.name_vi || ""),
        name_ko: String(r.name_ko || r.data?.name_ko || r.name_en || r.name_vi || ""),
        name_ja: String(r.name_ja || r.data?.name_ja || r.name_en || r.name_vi || ""),
        category: r.category,
        price_vnd: Number(r.price_vnd) || 0,
        original_price_vnd: r.original_price_vnd === null || r.original_price_vnd === undefined ? null : Number(r.original_price_vnd),
        stock_quantity: Number(r.stock_quantity) || 0,
        is_active: r.is_active !== false,
        image_url: String(r.image_url || ""),
        model_3d_url: String(r.model_3d_url || d.model_3d_url || ""),
        manufactured_at: r.manufactured_at || "",
        expires_at: r.expires_at || "",
        near_expiry_days: r.near_expiry_days ?? 2,
        near_expiry_discount_pct: r.near_expiry_discount_pct ?? 20,
        near_expiry_discount_enabled: r.near_expiry_discount_enabled !== false,
        has_recipe: !!d.has_recipe,
        nutrition_verified: !!d.nutrition_verified,
        nutrition_sources: Array.isArray(d.nutrition_sources) ? d.nutrition_sources : [],
        avg_rating: (rt && !(State.deletedReviews || []).includes("prod_" + id)) ? Number(rt.avg_rating) : null,
        review_count: (rt && !(State.deletedReviews || []).includes("prod_" + id)) ? Number(rt.review_count) : 0
      };
    }

    async function nbLoadProducts() {
      if (!NB_SUPABASE_READY) { State.demo = true; return; }
      const [pr, rt] = await Promise.all([
        NB_SUPABASE.from("nb2_products").select("*").order("id", { ascending: true }),
        NB_SUPABASE.from("nb2_product_ratings").select("product_id,avg_rating,review_count")
      ]);
      if (pr.error) {
        console.error("Không tải được sản phẩm (đã chạy file SQL v2 chưa?):", pr.error);
        State.demo = true;
        State.dbError = pr.error.message || "error";
        State.products = INITIAL_PRODUCTS;
        return;
      }
      const ratings = {};
      (rt.data || []).forEach(x => { ratings[Number(x.product_id)] = x; });
      State.demo = false;
      State.dbError = "";
      State.products = (pr.data || []).map(r => nbFlattenProduct(r, ratings));
      const ids = new Set(State.products.map(p => p.id));
      Object.keys(State.cart).forEach(k => { if (!ids.has(Number(k))) { delete State.cart[k]; delete State.cartSelection[k]; } });
      State.compare = State.compare.filter(id => ids.has(id));
      State.wishlist = State.wishlist.filter(id => ids.has(id));
    }

    async function nbLoadOrders() {
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) { State.orders = []; State.orderMeta = {}; return; }
      try {
        const [orders, meta] = await Promise.all([
          nbRpc("nb2_my_orders"),
          nbRpc("nb2_orders_meta").catch(() => ({}))
        ]);
        State.orders = orders || [];
        State.orderMeta = meta || {};
      }
      catch (e) { console.error("Không tải được đơn hàng:", e); }
    }

    async function nbLoadSettings() {
      if (!NB_SUPABASE_READY) return;
      const s = await NB_SUPABASE.from("nb2_settings").select("*").eq("id", 1).maybeSingle();
      if (s.data) { State.settings = s.data; State.commissionBps = Number(s.data.commission_bps); }
      if (NB_AUTH_USER) {
        const b = await NB_SUPABASE.from("nb2_payment_info").select("*").eq("id", 1).maybeSingle();
        if (b.data) State.payInfo = b.data;
      }
    }

    function nbApplyHealthToFilters() {
      if (State._avoidInit) return;
      State._avoidInit = true;
      const a = State.health && Array.isArray(State.health.allergens) ? State.health.allergens : [];
      State.avoid = a.filter(k => Object.prototype.hasOwnProperty.call(NB_ALLERGENS, k));
    }

    async function nbLoadAuthState() {
      NB_AUTH_USER = null; NB_AUTH_ROLE = null;
      State.signedIn = false; State.currentRole = "buyer";
      if (!NB_SUPABASE_READY) return;
      const { data: { session }, error } = await NB_SUPABASE.auth.getSession();
      if (error) console.error("Could not get session:", error);
      NB_AUTH_USER = session?.user || null;
      State.signedIn = !!NB_AUTH_USER;
      if (!NB_AUTH_USER) {
        State.profile = { display_name: "", email: "", phone: "", shipping_address_line1: "", shipping_ward: "", shipping_district: "", shipping_city: "", shipping_postal_code: "" };
        State.health = {}; State.healthForm = null; State.healthResult = null; State.weekPlan = null;
        State.orders = []; State.diary = []; State.coupon = null; State.couponInfo = null;
        State._avoidInit = false; State.avoid = [];
        nbLoadUserScopedStorage("guest");
        return;
      }
      nbLoadUserScopedStorage(NB_AUTH_USER.id);

      let res = await NB_SUPABASE.from("nb2_profiles").select("*").eq("id", NB_AUTH_USER.id).maybeSingle();
      if (!res.error && !res.data) {
        try {
          await nbRpc("nb2_ensure_profile");
          res = await NB_SUPABASE.from("nb2_profiles").select("*").eq("id", NB_AUTH_USER.id).maybeSingle();
        } catch (e) { res = { data: null, error: e }; }
      }
      const data = res.data;
      if (res.error || !data) {
        console.error("Không tải được hồ sơ (đã chạy file SQL v2 chưa?):", res.error);
        NB_AUTH_ROLE = "buyer";
        State.profile = { ...State.profile, display_name: NB_AUTH_USER.email || "", email: NB_AUTH_USER.email || "" };
        return;
      }
      NB_AUTH_ROLE = (data.role === "seller" || data.role === "staff") ? data.role : "buyer";
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") nbEnsureSellerOps().catch(() => {});
      State.currentRole = NB_AUTH_ROLE === "seller" ? "owner" : (NB_AUTH_ROLE === "staff" ? "staff" : "buyer");
      State.profile = {
        display_name: data.display_name || NB_AUTH_USER.email || "",
        email: data.email || NB_AUTH_USER.email || "",
        phone: data.phone || "",
        shipping_address_line1: data.shipping_address_line1 || "",
        shipping_ward: data.shipping_ward || "",
        shipping_district: data.shipping_district || "",
        shipping_city: data.shipping_city || "",
        shipping_postal_code: data.shipping_postal_code || ""
      };
      State.health = (data.health && typeof data.health === "object" && !Array.isArray(data.health)) ? data.health : {};
      State._avoidInit = false;
      nbApplyHealthToFilters();
    }

    async function nbReloadAll() {
      await nbLoadAuthState();
      await Promise.all([nbLoadSettings(), nbLoadProducts(), nbLoadOrders(), nbLoadCoupons()]);
    }

    let NB_LAST_UID = undefined;
    if (typeof window !== "undefined" && !window._nbPromoTimer) {
      window._nbPromoTimer = setInterval(() => {
        if (typeof nbAdvancePromoBanner === "function") nbAdvancePromoBanner();
      }, 6000);
    }

    if (typeof window !== "undefined" && !window._nbScrollListener) {
      window._nbScrollListener = true;
      let _nbParallaxTicking = false;
      window.addEventListener("scroll", () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.round((window.scrollY / docH) * 100)) : 0;
        const sp = document.getElementById("nbScrollProgress");
        if (sp) sp.style.width = pct + "%";

        const btt = document.getElementById("nbBackToTop");
        if (btt) {
          if (window.scrollY > 450) {
            btt.classList.remove("opacity-0", "pointer-events-none", "translate-y-2");
            btt.classList.add("opacity-100", "pointer-events-auto", "translate-y-0");
          } else {
            btt.classList.add("opacity-0", "pointer-events-none", "translate-y-2");
            btt.classList.remove("opacity-100", "pointer-events-auto", "translate-y-0");
          }
        }

        // Parallax nhẹ cho họa tiết lá nền renderShop (dùng requestAnimationFrame tối ưu hiệu năng)
        if (!_nbParallaxTicking) {
          _nbParallaxTicking = true;
          requestAnimationFrame(() => {
            _nbParallaxTicking = false;
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const leaves = document.querySelectorAll(".nb-leaf-bg");
            if (!leaves.length) return;
            const offset = window.scrollY * 0.04;
            leaves.forEach((el, i) => {
              const dir = (i % 2 === 0 ? 1 : -0.7);
              el.style.transform = `translate3d(0, ${offset * dir}px, 0)`;
            });
          });
        }
      }, { passive: true });
    }

if (typeof window !== "undefined" && !window._nbSearchClickAttached) {
    window._nbSearchClickAttached = true;
    document.addEventListener("click", (e) => {
      const box = document.getElementById("headerSearch")?.parentElement;
      if (box && !box.contains(e.target)) {
        const sdd = document.getElementById("nbSearchDropdown");
        if (sdd) sdd.classList.add("hidden");
      }
    });
  }

  if (typeof window !== "undefined" && !window._nbKeyListener) {
      window._nbKeyListener = true;
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          const sdd = document.getElementById("nbSearchDropdown");
          if (sdd && !sdd.classList.contains("hidden")) {
            sdd.classList.add("hidden");
            return;
          }
          const qv = document.getElementById("nbQuickViewModal");
          if (qv && !qv.classList.contains("hidden")) {
            closeQuickView();
            return;
          }
          if (State.supportOpen) {
            State.supportOpen = false;
            renderFloatingSupport();
          }
        } else if (e.key === "/") {
          const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
          if (tag !== "input" && tag !== "textarea" && tag !== "select" && !document.activeElement?.isContentEditable) {
            const searchEl = document.getElementById("headerSearch");
            if (searchEl) {
              e.preventDefault();
              searchEl.focus();
              searchEl.select();
            }
          }
        }
      });
    }


    (async function nbBoot() {
      nbLoadUserScopedStorage();
      State.route = "shop";
      renderAll();
      try { await nbReloadAll(); } catch (e) { console.error("Lỗi khi tải dữ liệu:", e); State.demo = true; State.products = INITIAL_PRODUCTS; }
      State.loading = false;
      NB_LAST_UID = NB_AUTH_USER ? NB_AUTH_USER.id : null;
      if (NB_SUPABASE_READY) {
        NB_SUPABASE.auth.onAuthStateChange((event, session) => {
          const uid = session && session.user ? session.user.id : null;
          if (uid === NB_LAST_UID) return;           // làm mới token / đổi tab: không tải lại, không mất dữ liệu đang nhập
          NB_LAST_UID = uid;
          setTimeout(async () => { await nbReloadAll(); State.route = "shop"; renderAll(); }, 0);
        });
      }
      const initialHash = nbRouteFromHash();
      if (initialHash.route && initialHash.route !== "shop") {
        navigate(initialHash.route, initialHash.param);
      } else {
        renderAll();
      }
    })();

    // ============================================================================
    // V2-B. DANH MỤC SẢN PHẨM: dị ứng, thẻ sản phẩm, so sánh, đánh giá, BMI, thực đơn, trợ lý
    // ============================================================================
    function nbUserAllergens() {
      return State.health && Array.isArray(State.health.allergens) ? State.health.allergens.filter(k => NB_ALLERGENS[k]) : [];
    }

    // Ưu tiên danh sách dị ứng do NGƯỜI BÁN xác nhận; nếu chưa có thì mới đoán từ thành phần.
    function nbAllergens(p) {
      if (Array.isArray(p.allergens_declared)) return p.allergens_declared.filter(k => NB_ALLERGENS[k]);
      const text = `${p.name_vi || ""} ${p.name_en || ""} ${p.name_zh || ""} ${p.name_ko || ""} ${p.name_ja || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""} ${p.ingredients_zh || ""} ${p.ingredients_ko || ""} ${p.ingredients_ja || ""}`.toLowerCase();
      return Object.keys(NB_ALLERGENS).filter(k => NB_ALLERGENS[k].kw.some(w => {
        if (/[\u3040-\u30ff\u4e00-\u9fa5\uac00-\ud7af]/.test(w)) {
          return text.includes(w.toLowerCase());
        }
        return new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u").test(text);
      }));
    }
    const nbAllergenDeclared = p => Array.isArray(p.allergens_declared);
    const nbAllergenNames = list => esc(list.map(k => tr(NB_ALLERGENS[k].vi, NB_ALLERGENS[k].en)).join(", "));

    function nbFit(p) {
      const conflicts = nbAllergens(p).filter(k => nbUserAllergens().includes(k));
      if (conflicts.length) return { kind: "warn", conflicts };
      const h = State.health;
      if (!h || !h.target || nbNutri(p) === null) return { kind: "none" };
      const per = Number(h.target) / 3;
      const kcal = Number(p.calories_kcal), pro = Number(p.protein_g) || 0, fib = Number(p.fiber_g) || 0;
      if (h.goal === "lose" && kcal <= per && fib >= 3) return { kind: "fit", vi: "Hợp mục tiêu giảm cân", en: "Fits your weight-loss goal" };
      if (h.goal === "gain" && pro >= 20) return { kind: "fit", vi: "Giàu đạm cho mục tiêu tăng cơ", en: "High protein for muscle gain" };
      if (h.goal === "keep" && kcal <= per * 1.25 && kcal >= per * 0.5) return { kind: "fit", vi: "Hợp mục tiêu giữ cân", en: "Fits your maintenance goal" };
      return { kind: "none" };
    }
    function nbFitBadge(p) {
      const f = nbFit(p);
      if (f.kind === "warn") return `<span class="rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-800">${nbSvg('warn')} ${nbT("Có chất bạn dị ứng", "Contains your allergen")}: ${nbAllergenNames(f.conflicts)}</span>`;
      if (f.kind === "fit") return `<span class="rounded-full bg-[#dff0d8] px-2 py-0.5 font-semibold text-[#2f6b3f]">✓ ${nbT(f.vi, f.en)}</span>`;
      return "";
    }

    function nbRatingHtml(p) {
      if (!p.review_count) return `<span class="text-xs text-[#526348]">${nbT("Chưa có đánh giá", "No reviews yet")}</span>`;
      return `<span class="text-[12px] font-semibold text-amber-600" title="${p.avg_rating}/5">${nbStars(p.avg_rating)}</span> <span class="text-xs text-[#526348]">${p.avg_rating} (${p.review_count})</span>`;
    }

        // Quick View Modal
        function updateQuickViewQty(delta, maxStock) {
      State.quickViewQty = Math.max(1, Math.min(maxStock || 1, (State.quickViewQty || 1) + delta));
      const el = document.getElementById("qvQtyValue");
      if (el) el.textContent = State.quickViewQty;
    }

        function renderMacroSplitBar(p) {
      if (!p || isSample(p) || (p.protein_g === null && p.carbohydrate_g === null && p.fat_g === null)) return "";
      const proCal = Math.max(0, (Number(p.protein_g) || 0) * 4);
      const carbCal = Math.max(0, (Number(p.carbohydrate_g) || 0) * 4);
      const fatCal = Math.max(0, (Number(p.fat_g) || 0) * 9);
      const totCal = proCal + carbCal + fatCal;
      if (totCal <= 0) return "";
      const proPct = Math.round((proCal / totCal) * 100);
      const carbPct = Math.round((carbCal / totCal) * 100);
      const fatPct = Math.max(0, 100 - proPct - carbPct);
      return `
        <div class="mt-3 pt-2.5 border-t border-[#e3e7db]/70">
          <div class="flex items-center justify-between text-[11px] font-semibold text-[#234d38] mb-1.5">
            <span>${tr("Tỷ lệ năng lượng Macro", "Macro energy split", "三大营养素热量占比", "3대 영양소 칼로리 비율", "PFCエネルギー比率")}</span>
            <span class="text-[#526348] font-normal">${proPct}% P · ${carbPct}% C · ${fatPct}% F</span>
          </div>
          <div class="flex h-2 w-full overflow-hidden rounded-full bg-[#e5eadf] gap-0.5">
            <div class="h-full bg-[#234d38] transition-all duration-500 nb-bar-grow" style="width:${proPct}%" title="Protein: ${proPct}%"></div>
            <div class="h-full bg-[#ea580c] transition-all duration-500 nb-bar-grow" style="width:${carbPct}%" title="Carbs: ${carbPct}%"></div>
            <div class="h-full bg-[#ca8a04] transition-all duration-500 nb-bar-grow" style="width:${fatPct}%" title="Fat: ${fatPct}%"></div>
          </div>
          <div class="mt-1.5 flex items-center justify-between text-[10px] text-[#526348]">
            <span class="inline-flex items-center gap-1"><span class="size-2 rounded-full bg-[#234d38]"></span>${tr("Đạm", "Protein", "蛋白质", "단백질", "タンパク質")} ${proPct}%</span>
            <span class="inline-flex items-center gap-1"><span class="size-2 rounded-full bg-[#ea580c]"></span>Carb ${carbPct}%</span>
            <span class="inline-flex items-center gap-1"><span class="size-2 rounded-full bg-[#ca8a04]"></span>${tr("Béo", "Fat", "脂肪", "지방", "脂質")} ${fatPct}%</span>
          </div>
        </div>
      `;
    }

    function openQuickView(id, initialMode = "2d") {
      State.quickViewId = id;
      State.quickViewQty = 1;
      State.quickViewMode = initialMode === "3d" ? "3d" : "2d";
      nbTrackRecentView(id);
      const p = State.products.find(x => x.id === id);
      if (!p) return;
      const modal = document.getElementById("nbQuickViewModal");
      if (!modal) return;
      if (window._nbQvCloseTimer) {
        clearTimeout(window._nbQvCloseTimer);
        window._nbQvCloseTimer = null;
      }
      if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
      if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
        window.NB3D.unmountQuickViewStage();
      }
      
      const exp = nbExpiryInfo(p);
      const sellPrice = exp.effectivePrice;
      const crossedPrice = exp.discountPct > 0 ? p.price_vnd : (p.original_price_vnd && p.original_price_vnd > sellPrice ? p.original_price_vnd : null);
      const hasOrig = !!crossedPrice;
      const sample = isSample(p);
      const unavailable = p.stock_quantity <= 0 || sample || State.demo;
      const al = nbAllergens(p);
      const model3dUrl = String(p.model_3d_url || p.model_url || p.glb_url || "").trim();
      const hasArGlb = /\.(glb|gltf)(\?.*)?$/i.test(model3dUrl);

      modal.innerHTML = `
        <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-md p-0 sm:p-6" onclick="if(event.target===this)closeQuickView()">
          <div id="nbQvModalBox" class="nb-bottom-sheet nb-modal-3d relative w-full max-w-2xl max-h-[90vh] sm:max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-8 shadow-2xl">
            <button onclick="closeQuickView()" class="absolute right-4 top-4 z-20 flex size-10 items-center justify-center rounded-full border border-[#e3e7da]/70 bg-[#f4f6f0] text-[#526348] hover:bg-[#e8f5e9] hover:text-[#234d38] hover:rotate-90 active:scale-90 transition-all duration-200 cursor-pointer shadow-xs" aria-label="Close">
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7 items-start">
              <div>
                <!-- Thanh chuyển chế độ Ảnh 2D | Xem 3D 360° (5 ngôn ngữ) -->
                <div class="flex items-center justify-between gap-2">
                  <div class="nb-qv-mode-tabs" role="tablist" aria-label="View mode">
                    <button id="nbQvTab2d" type="button" role="tab" aria-selected="${State.quickViewMode === '2d'}" onclick="switchQuickViewMode('2d')" class="nb-qv-mode-tab ${State.quickViewMode === '2d' ? 'nb-tab-active' : ''}">
                      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                      <span>${tr("Ảnh 2D", "2D Photo", "2D 图片", "2D 이미지", "2D写真")}</span>
                    </button>
                    <button id="nbQvTab3d" type="button" role="tab" aria-selected="${State.quickViewMode === '3d'}" onclick="switchQuickViewMode('3d')" class="nb-qv-mode-tab ${State.quickViewMode === '3d' ? 'nb-tab-active' : ''}">
                      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
                      <span>${tr("Xem 3D 360°", "3D 360° View", "3D 360° 预览", "3D 360° 보기", "3D 360° 表示")}</span>
                    </button>
                  </div>
                </div>

                <!-- Chế độ 1: Ảnh 2D tương tác nghiêng chiều sâu -->
                <div id="nbQvPane2d" class="${State.quickViewMode === '3d' ? 'hidden' : ''}">
                  <div id="nbQv3dStage" class="nb-qv-stage">
                    <div id="nbQvCard3d" class="nb-qv-card-3d">
                      <div class="nb-qv-card-frame">
                        <img src="${imgSrc(p, 'detail')}" alt="${pname(p)}" loading="lazy" decoding="async" draggable="false" class="aspect-[4/3] w-full object-cover select-none">
                        <div class="nb-qv-glare" aria-hidden="true"></div>
                      </div>
                      ${sample ? `<span class="nb-qv-float-badge absolute left-3 top-3 rounded-lg bg-[#4b5563] px-2.5 py-0.5 text-xs font-bold text-white pointer-events-none">${tr("SẢN PHẨM MẪU", "SAMPLE", "样品展示", "샘플", "サンプル")}</span>` : ''}
                      ${hasOrig ? `<span class="nb-qv-float-badge absolute right-3 top-3 rounded-lg bg-[#7c3aed] px-2.5 py-0.5 text-xs font-bold text-white pointer-events-none">-${Math.round((1 - sellPrice / crossedPrice) * 100)}%</span>` : ''}
                      ${p.calories_kcal !== null ? `<span class="nb-qv-float-badge absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#c2410c] pointer-events-none tabular-nums">${nbSvg('flame', 'size-3 text-[#ea580c]')} ${fmtNum(p.calories_kcal)} kcal · ${fmtNum(p.protein_g)}g P</span>` : ''}
                    </div>
                    <div id="nbQvPedestal" class="nb-qv-pedestal" aria-hidden="true"></div>
                    <div class="nb-qv-controls">
                      <span class="nb-qv-hint-pill">
                        <svg class="size-3.5 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M16 3h5v5"/><path d="M12 12 21 3"/></svg>
                        <span>${tr("Kéo / rê để soi sâu", "Drag / hover depth", "拖动 / 悬停景深", "드래그 / 호버 입체", "ドラッグ/ホバー立体")}</span>
                      </span>
                      <button id="nbQvReset3d" type="button" class="nb-qv-reset-btn" title="${tr("Đặt lại góc nhìn", "Reset angle", "重置视角", "각도 초기화", "視点をリセット")}">
                        ${tr("Đặt lại", "Reset", "重置", "초기화", "リセット")}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Chế độ 2: Mô hình 3D Thực phẩm 360° (OrbitControls + Camera Presets + 3D Floating Hotspots) -->
                <div id="nbQvPane3d" class="${State.quickViewMode === '3d' ? '' : 'hidden'}">
                  <div class="nb-qv-3d-panel">
                    <div class="relative">
                      <div id="nbQv3dViewport" class="nb-qv-3d-viewport flex items-center justify-center">
                        <div class="flex flex-col items-center gap-2 text-xs text-[#526348]">
                          <span class="inline-block size-6 animate-spin rounded-full border-2 border-[#234d38] border-t-transparent"></span>
                          <span>${tr("Đang dựng mô hình 3D...", "Building 3D food model...", "正在生成 3D 美食模型...", "3D 푸드 모델 생성 중...", "3Dフードモデル生成中...")}</span>
                        </div>
                      </div>
                      <!-- Nút chuyển ánh sáng Studio Nắng sớm / Nắng chiều nổi ở góc trên phải khung 3D -->
                      <div id="nbQvMoodWrap" class="absolute right-2.5 top-2.5 z-10">
                        ${nbRenderMoodToggleBtn("qv")}
                      </div>
                      <!-- 3D Floating Hotspots tương tác chiếu theo vector.project(camera) -->
                      <div id="nbQvHotspotsLayer" class="nb-qv-hotspots">
                        <button type="button" data-nb-hotspot-idx="0" onclick="window.NBFood3D && window.NBFood3D.focusQuickViewHotspot(0)" class="nb-qv-hotspot-pill" title="${tr("Soi cận cảnh chi tiết", "Inspect close-up details", "细节特写", "클로즈업 보기", "クローズアップ表示")}">
                          <span class="nb-qv-hotspot-dot"></span>
                          <span>${tr("100% Hữu cơ", "100% Organic", "100% 有机", "100% 유기농", "100%有機")}</span>
                        </button>
                        <button type="button" data-nb-hotspot-idx="1" onclick="window.NBFood3D && window.NBFood3D.focusQuickViewHotspot(1)" class="nb-qv-hotspot-pill" title="${tr("Xem góc từ trên xuống", "Inspect top-down view", "俯视视角", "탑뷰 보기", "真上から表示")}">
                          <span class="nb-qv-hotspot-dot nb-qv-hotspot-dot--amber"></span>
                          <span>${p.calories_kcal !== null ? `${fmtNum(p.calories_kcal)} kcal · ${fmtNum(p.protein_g)}g P` : esc(categoryName(p.category))}</span>
                        </button>
                      </div>
                      <div class="nb-qv-controls">
                        <span class="nb-qv-hint-pill">
                          <svg class="size-3.5 shrink-0 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                          <span>${tr("360°", "360°", "360°", "360°", "360°")} · <b data-nb-qv-deg class="tabular-nums text-[#173727]">0°</b></span>
                        </span>
                        <div class="flex items-center gap-1.5 shrink-0">
                          <button type="button" data-nb-qv-snap onclick="window.NBFood3D && window.NBFood3D.captureQuickViewSnapshot()" class="nb-qv-spin-btn" title="${tr("Lưu ảnh Studio 3D PNG", "Save 3D Studio PNG", "保存 3D 工作室 PNG", "3D 스튜디오 PNG 저장", "3DスタジオPNGを保存")}" aria-label="${tr("Lưu ảnh Studio 3D PNG", "Save 3D Studio PNG", "保存 3D 工作室 PNG", "3D 스튜디오 PNG 저장", "3DスタジオPNGを保存")}">
                            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                          </button>
                          <button type="button" data-nb-qv-spin aria-pressed="true" onclick="window.NBFood3D && window.NBFood3D.toggleQuickViewAutoRotate()" class="nb-qv-spin-btn nb-spin-active" title="${tr("Tạm dừng / Xoay tự động 3D", "Pause / Auto-spin 3D", "暂停 / 自动旋转 3D", "자동 회전 일시정지/재생", "自動回転の一時停止/再生")}" aria-label="${tr("Tạm dừng / Xoay tự động 3D", "Pause / Auto-spin 3D", "暂停 / 自动旋转 3D", "자동 회전 일시정지/재생", "自動回転の一時停止/再生")}">
                            <span data-nb-spin-icon aria-hidden="true">⏸</span>
                          </button>
                          <button id="nbQvResetOrbit" type="button" onclick="window.NBFood3D && window.NBFood3D.resetQuickView3D()" class="nb-qv-reset-btn" title="${tr("Đặt lại góc nhìn 3D", "Reset 3D camera", "重置 3D 视角", "3D 카메라 초기화", "3Dカメラリセット")}">
                            ${tr("Đặt lại", "Reset", "重置", "초기화", "リセット")}
                          </button>
                        </div>
                      </div>
                    </div>
                    <!-- Nút chuyển góc máy mượt (Camera Presets: Mặt trước / Cận cảnh / Từ trên xuống) -->
                    <div class="nb-qv-presets" role="group" aria-label="Camera angles">
                      <button type="button" data-nb-qv-preset="front" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('front')" class="nb-qv-preset-btn nb-preset-active">
                        ${tr("Mặt trước", "Front", "正面", "정면", "正面")}
                      </button>
                      <button type="button" data-nb-qv-preset="closeup" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('closeup')" class="nb-qv-preset-btn">
                        ${tr("Cận cảnh", "Close-up", "特写", "클로즈업", "接写")}
                      </button>
                      <button type="button" data-nb-qv-preset="top" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('top')" class="nb-qv-preset-btn">
                        ${tr("Trên xuống", "Top", "俯视", "탑뷰", "真上")}
                      </button>
                      <button type="button" data-nb-qv-preset="back" onclick="window.NBFood3D && window.NBFood3D.setQuickViewPreset('back')" class="nb-qv-preset-btn">
                        ${tr("Mặt sau", "Back", "背面", "뒷면", "背面")}
                      </button>
                    </div>
                    ${hasArGlb ? `
                      <div class="flex justify-center border-t border-[#234d38]/10 bg-white/85 px-3 py-2">
                        <button type="button" onclick="nbOpenQuickViewAR(${p.id})" class="nb-ar-btn-3d">
                          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 7 7 10l5 3 5-3-5-3Z"/><path d="M7 10v4l5 3 5-3v-4"/></svg>
                          <span>${tr("Xem AR trên bàn ăn", "View AR on Table", "在餐桌上 AR 预览", "테이블 위 AR 보기", "テーブルでAR表示")}</span>
                        </button>
                      </div>
                    ` : ""}
                  </div>
                </div>
                <!-- Bảng dinh dưỡng chi tiết -->
                <div class="mt-4 rounded-2xl border border-[#e3e7db] bg-[#f4f6f0] p-3.5">
                  <h4 class="text-xs font-bold uppercase tracking-wider text-[#234d38] mb-2.5 font-heading">${tr("Thông tin dinh dưỡng / khẩu phần", "Nutrition facts / serving", "营养成分 / 每份", "영양 성분 / 1회 제공량", "栄養成分 / 1食あたり")}</h4>
                  <div class="grid grid-cols-3 gap-1.5 text-center">
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">${tr("Kcal", "Calories", "能量", "칼로리", "カロリー")}</span>
                      <span class="text-xs font-bold text-[#ea580c]">${fmtNum(p.calories_kcal)}</span>
                    </div>
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">${tr("Đạm", "Protein", "蛋白质", "단백질", "タンパク質")}</span>
                      <span class="text-xs font-bold text-[#234d38]">${p.protein_g !== null && p.protein_g !== undefined ? fmtNum(p.protein_g) + "g" : "—"}</span>
                    </div>
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">${tr("Xơ", "Fiber", "膳食纤维", "식이섬유", "食物繊維")}</span>
                      <span class="text-xs font-bold text-[#234d38]">${p.fiber_g !== null && p.fiber_g !== undefined ? fmtNum(p.fiber_g) + "g" : "—"}</span>
                    </div>
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">Carb</span>
                      <span class="text-xs font-semibold text-[#526348]">${p.carbohydrate_g !== null && p.carbohydrate_g !== undefined ? fmtNum(p.carbohydrate_g) + "g" : "—"}</span>
                    </div>
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">${tr("Béo", "Fat", "脂肪", "지방", "脂質")}</span>
                      <span class="text-xs font-semibold text-[#526348]">${p.fat_g !== null && p.fat_g !== undefined ? fmtNum(p.fat_g) + "g" : "—"}</span>
                    </div>
                    <div class="rounded-xl bg-white p-1.5 border border-[#e3e7db]">
                      <span class="block text-xs text-[#526348]">${tr("Natri", "Sodium", "钠", "나트륨", "ナトリウム")}</span>
                      <span class="text-xs font-semibold text-[#526348]">${p.sodium_mg !== null && p.sodium_mg !== undefined ? fmtNum(p.sodium_mg) + "mg" : "—"}</span>
                    </div>
                  </div>
                  ${(() => {
                    const target = (State.healthResult && State.healthResult.target) || (State.health && State.health.target);
                    if (!target || p.calories_kcal === null || p.calories_kcal === undefined) return "";
                    const kcal = Number(p.calories_kcal) || 0;
                    const pct = Math.round((kcal / Number(target)) * 100);
                    return `
                      <div class="mt-3 pt-2.5 border-t border-[#e3e7db]/70">
                        <div class="flex items-center justify-between text-[11px] mb-1 font-medium">
                          <span class="text-[#234d38] font-semibold flex items-center gap-1">
                            ${nbSvg('target', 'size-3 text-[#ea580c]')}
                            <span>${tr("Mục tiêu cá nhân:", "Personal target:", "个人健康目标：", "개인 맞춤 목표:", "個人目標:")}</span>
                          </span>
                          <span class="text-[#ea580c] font-bold">${pct}% TDEE (${kcal}/${target} kcal)</span>
                        </div>
                        <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#d8e2d2]">
                          <div class="h-full rounded-full bg-gradient-to-r from-[#ea580c] to-[#234d38] nb-bar-grow" style="width: ${Math.min(100, pct)}%"></div>
                        </div>
                      </div>
                    `;
                  })()}
                  ${renderMacroSplitBar(p)}
                </div>
              </div>

              <div class="flex flex-col">
                <span class="inline-block w-fit rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-xs font-bold text-[#234d38] uppercase tracking-wider mb-1.5">${esc(categoryName(p.category))}</span>
                <h2 class="text-lg sm:text-xl font-bold text-[#234d38] font-heading leading-snug">${pname(p)}</h2>
                <div class="mt-1.5 flex items-center gap-2">
                  ${nbRatingHtml(p)}
                </div>

                <div class="mt-3 flex items-baseline gap-2.5">
                  <span class="text-2xl sm:text-3xl font-extrabold text-[#ea580c]">${money(sellPrice)}</span>
                  ${hasOrig ? `<span class="text-sm text-[#526348] line-through font-medium">${money(crossedPrice)}</span>` : ''}
                </div>

                <div class="mt-3 border-t border-[#e3e7db] pt-3">
                  <h4 class="text-xs font-bold uppercase tracking-wider text-[#526348] mb-1">${tr("Mô tả món ăn", "Description", "餐品介绍")}</h4>
                  <p class="text-xs leading-relaxed text-[#434f3d]">${pdesc(p)}</p>
                </div>

                ${p.ingredients_vi ? `
                  <div class="mt-2.5">
                    <h4 class="text-xs font-bold uppercase tracking-wider text-[#526348] mb-1">${tr("Thành phần nguyên liệu", "Ingredients", "配料成分")}</h4>
                    <p class="text-xs text-[#526348] leading-relaxed">${pingr(p)}</p>
                  </div>
                ` : ''}

                ${al.length ? `
                  <div class="mt-2.5 rounded-xl bg-red-50 border border-red-200 p-2 text-xs text-red-800">
                    <span class="font-bold">${nbSvg('warn')} ${tr("Dị ứng", "Allergens", "致敏成分")}:</span> ${nbAllergenNames(al)}
                  </div>
                ` : ''}

                <div class="mt-5 pt-3.5 border-t border-[#e3e7db] flex flex-wrap items-center gap-2.5">
                  <!-- Bộ chọn số lượng -->
                  <div class="inline-flex items-center rounded-xl border border-[#dce2d4] bg-[#f4f6f0] p-1 shadow-2xs">
                    <button type="button" onclick="updateQuickViewQty(-1, ${p.stock_quantity || 1})" class="flex size-8 items-center justify-center rounded-lg bg-white text-[#234d38] font-bold shadow-2xs hover:bg-[#e8f5e9] cursor-pointer" aria-label="Decrease">−</button>
                    <span id="qvQtyValue" class="w-8 text-center text-xs font-bold text-[#234d38]">${State.quickViewQty || 1}</span>
                    <button type="button" onclick="updateQuickViewQty(1, ${p.stock_quantity || 1})" class="flex size-8 items-center justify-center rounded-lg bg-white text-[#234d38] font-bold shadow-2xs hover:bg-[#e8f5e9] cursor-pointer" aria-label="Increase">+</button>
                  </div>

                  <!-- Nút thêm vào giỏ -->
                  <button data-nb-magnetic onclick="nbFlyToCart(this, '${imgSrc(p, 'card')}'); addToCart(${p.id}, State.quickViewQty || 1); closeQuickView();" ${unavailable ? 'disabled' : ''} 
                          class="nb-tactile-btn nb-btn-shine flex-1 min-w-[130px] inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#234d38] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#193a2a] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
                    <span>${tr("Thêm vào giỏ", "Add to Bag", "加入购物车", "장바구니 담기", "カートに追加")}</span>
                  </button>

                  <!-- Nút so sánh dinh dưỡng nhanh -->
                  <button type="button" onclick="toggleCompare(${p.id}); closeQuickView();" 
                          class="inline-flex size-11 items-center justify-center rounded-xl border border-[#dce2d4] bg-white text-[#526348] hover:bg-[#e8f5e9] hover:text-[#234d38] transition-colors cursor-pointer" 
                          title="${tr("So sánh dinh dưỡng", "Compare nutrition", "对比营养", "영양 성분 비교", "栄養成分を比較")}">
                    ${nbSvg("scale", "size-4 text-[#234d38]")}
                  </button>

                  <!-- Nút chia sẻ món ăn -->
                  <button type="button" onclick="shareProduct(${p.id})" class="inline-flex size-11 items-center justify-center rounded-xl border border-[#dce2d4] bg-white text-[#526348] hover:bg-[#e8f5e9] hover:text-[#234d38] transition-colors cursor-pointer" title="${tr("Chia sẻ món ăn", "Share item", "分享餐品", "상품 공유", "商品を共有")}">
                    ${nbSvg("share", "size-4 text-[#234d38]")}
                  </button>

                  <!-- Nút chi tiết -->
                  <button onclick="closeQuickView(); navigate('detail', ${p.id});" 
                          class="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#dce2d4] bg-white px-3.5 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#e8f5e9] transition-colors cursor-pointer">
                    ${tr("Chi tiết", "Details", "详情", "상세보기", "詳細")} →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      modal.classList.remove("hidden");
      document.body.style.overflow = "hidden";
      switchQuickViewMode(State.quickViewMode);
      try {
        window.dispatchEvent(new CustomEvent("nb:quickview-open", { detail: { productId: p.id, mode: State.quickViewMode, product: p } }));
      } catch (_) {}
    }

    function nbMoodLabelText(mood) {
      const isGolden = mood === "golden";
      return isGolden
        ? tr("Nắng chiều", "Golden Hour", "暖阳暮光", "골든아워", "夕暮れ光")
        : tr("Nắng sớm", "Morning Fresh", "晨光清新", "아침 햇살", "朝の光");
    }

    function nbRenderMoodToggleBtn(scope) {
      const mood = (window.NBFood3D && typeof window.NBFood3D.getLightingMood === "function")
        ? window.NBFood3D.getLightingMood()
        : "morning";
      const isGolden = mood === "golden";
      return `<button type="button" data-nb-mood-btn="${scope}" data-nb-mood="${mood}" aria-pressed="${isGolden}" onclick="event.stopPropagation(); toggle3dLightingMood()" class="pointer-events-auto nb-mood-toggle shrink-0 ${isGolden ? 'nb-mood-golden' : ''}" title="${tr("Đổi ánh sáng 3D: Nắng sớm / Nắng chiều", "Switch 3D lighting: Morning Fresh / Golden Hour", "切换 3D 光照：晨光 / 暖阳", "3D 조명 전환: 아침 햇살 / 골든아워", "3Dライティング切替：朝の光 / 夕暮れ光")}">
        <span data-nb-mood-icon aria-hidden="true">${isGolden ? "🌇" : "☀️"}</span>
        <span data-nb-mood-label>${nbMoodLabelText(mood)}</span>
      </button>`;
    }

    function toggle3dLightingMood() {
      const cur = (window.NBFood3D && typeof window.NBFood3D.getLightingMood === "function")
        ? window.NBFood3D.getLightingMood()
        : "morning";
      const next = cur === "golden" ? "morning" : "golden";
      if (window.NBFood3D && typeof window.NBFood3D.setLightingMood === "function") {
        window.NBFood3D.setLightingMood(next);
      }
      const isGolden = next === "golden";
      const lbl = nbMoodLabelText(next);
      document.querySelectorAll("[data-nb-mood-btn]").forEach(btn => {
        btn.setAttribute("data-nb-mood", next);
        btn.setAttribute("aria-pressed", String(isGolden));
        btn.classList.toggle("nb-mood-golden", isGolden);
        const iconEl = btn.querySelector("[data-nb-mood-icon]");
        const textEl = btn.querySelector("[data-nb-mood-label]");
        if (iconEl) iconEl.textContent = isGolden ? "🌇" : "☀️";
        if (textEl) textEl.textContent = lbl;
      });
    }

    function nbOpenQuickViewAR(productId, viewportId = "nbQv3dViewport", hotspotId = "nbQvHotspotsLayer") {
      const p = State.products.find(x => x.id === Number(productId));
      if (!p) return;
      const modelUrl = String(p.model_3d_url || p.model_url || p.glb_url || "").trim();
      if (!/\.(glb|gltf)(\?.*)?$/i.test(modelUrl)) return;
      const viewport = document.getElementById(viewportId);
      if (!viewport) return;
      if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
      if (window.NB3D && typeof window.NB3D.ensureModelViewerLoaded === "function") {
        window.NB3D.ensureModelViewerLoaded();
      }
      const hs = document.getElementById(hotspotId);
      if (hs) hs.classList.add("hidden");
      viewport.innerHTML = `
        <model-viewer
          id="nbQvArViewer"
          class="nb-model-viewer"
          src="${esc(modelUrl)}"
          poster="${esc(imgSrc(p, 'detail'))}"
          alt="${esc(pname(p))}"
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate
          shadow-intensity="1"
          exposure="1.05"
        ></model-viewer>
      `;
      setTimeout(() => {
        const mv = document.getElementById("nbQvArViewer");
        if (mv && typeof mv.activateAR === "function" && mv.canActivateAR) {
          try { mv.activateAR(); } catch (_) {}
        }
      }, 400);
    }

    function switchQuickViewMode(mode) {
      const targetMode = mode === "3d" ? "3d" : "2d";
      State.quickViewMode = targetMode;
      const p = State.products.find(x => x.id === State.quickViewId);
      const tab2d = document.getElementById("nbQvTab2d");
      const tab3d = document.getElementById("nbQvTab3d");
      const pane2d = document.getElementById("nbQvPane2d");
      const pane3d = document.getElementById("nbQvPane3d");
      if (!pane2d || !pane3d) return;

      if (tab2d) {
        tab2d.classList.toggle("nb-tab-active", targetMode === "2d");
        tab2d.setAttribute("aria-selected", String(targetMode === "2d"));
      }
      if (tab3d) {
        tab3d.classList.toggle("nb-tab-active", targetMode === "3d");
        tab3d.setAttribute("aria-selected", String(targetMode === "3d"));
      }

      if (targetMode === "3d") {
        if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
          window.NB3D.unmountQuickViewStage();
        }
        pane2d.classList.add("hidden");
        pane3d.classList.remove("hidden");
        const viewport = document.getElementById("nbQv3dViewport");
        if (viewport && window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
          window.NBFood3D.mountQuickView3D(viewport, p, (ok) => {
            if (!ok && viewport.isConnected) {
              viewport.innerHTML = `<div class="p-6 text-center text-xs text-[#526348]">${tr("Thiết bị chưa hỗ trợ WebGL — đang dùng chế độ Ảnh 2D.", "WebGL unavailable — please use 2D Photo view.", "设备暂不支持 WebGL，请使用 2D 图片预览。", "WebGL을 지원하지 않는 기기입니다. 2D 보기를 이용해 주세요.", "WebGL非対応端末です。2D表示をご利用ください。")}</div>`;
            }
          });
        }
      } else {
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane3d.classList.add("hidden");
        pane2d.classList.remove("hidden");
        if (window.NB3D && typeof window.NB3D.mountQuickViewStage === "function") {
          window.NB3D.mountQuickViewStage(document.getElementById("nbQv3dStage"), p);
        }
      }
    }

    function switchDetailViewMode(mode) {
      const targetMode = mode === "3d" ? "3d" : "2d";
      State.detailViewMode = targetMode;
      const p = State.products.find(x => x.id === State.selectedProductId);
      const tab2d = document.getElementById("nbDetailTab2d");
      const tab3d = document.getElementById("nbDetailTab3d");
      const pane2d = document.getElementById("nbDetailPane2d");
      const pane3d = document.getElementById("nbDetailPane3d");
      if (!pane2d || !pane3d) return;

      if (tab2d) {
        tab2d.classList.toggle("nb-tab-active", targetMode === "2d");
        tab2d.setAttribute("aria-selected", String(targetMode === "2d"));
      }
      if (tab3d) {
        tab3d.classList.toggle("nb-tab-active", targetMode === "3d");
        tab3d.setAttribute("aria-selected", String(targetMode === "3d"));
      }

      if (targetMode === "3d") {
        pane2d.classList.add("hidden");
        pane3d.classList.remove("hidden");
        const viewport = document.getElementById("nbDetail3dViewport");
        const panelEl = document.getElementById("nbDetail3dPanel");
        const hotspotLayerEl = document.getElementById("nbDetailHotspotsLayer");
        if (viewport && p && window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
          window.NBFood3D.mountQuickView3D(
            viewport,
            p,
            (ok) => {
              if (!ok && viewport.isConnected) {
                viewport.innerHTML = `<div class="p-6 text-center text-xs text-[#526348]">${tr("Thiết bị chưa hỗ trợ WebGL — đang dùng chế độ Ảnh 2D.", "WebGL unavailable — please use 2D Photo view.", "设备暂不支持 WebGL，请使用 2D 图片预览。", "WebGL을 지원하지 않는 기기입니다. 2D 보기를 이용해 주세요.", "WebGL非対応端末です。2D表示をご利用ください。")}</div>`;
              }
            },
            { panelEl, hotspotLayerEl }
          );
        }
      } else {
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane3d.classList.add("hidden");
        pane2d.classList.remove("hidden");
      }
    }
    window.switchDetailViewMode = switchDetailViewMode;

    function closeQuickView() {
      if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
        window.NB3D.unmountQuickViewStage();
      }
      if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
      const modal = document.getElementById("nbQuickViewModal");
      if (!modal || modal.classList.contains("hidden")) {
        document.body.style.overflow = "";
        return;
      }
      const box = document.getElementById("nbQvModalBox");
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const closingId = State.quickViewId;
      const finishClose = () => {
        window._nbQvCloseTimer = null;
        modal.classList.add("hidden");
        modal.innerHTML = "";
        document.body.style.overflow = "";
        try {
          window.dispatchEvent(new CustomEvent("nb:quickview-close", { detail: { productId: closingId } }));
        } catch (_) {}
      };
      if (box && !reduced) {
        box.classList.add("nb-modal-3d-closing");
        if (window._nbQvCloseTimer) clearTimeout(window._nbQvCloseTimer);
        window._nbQvCloseTimer = setTimeout(finishClose, 185);
      } else {
        finishClose();
      }
    }

    function renderProductCard(p, idx = 0) {
      const sample = isSample(p);
      const exp = nbExpiryInfo(p);
      const sellPrice = exp.effectivePrice;
      const crossedPrice = exp.discountPct > 0 ? p.price_vnd : (p.original_price_vnd && p.original_price_vnd > sellPrice ? p.original_price_vnd : null);
      const hasOrig = !!crossedPrice;
      const unavailable = p.stock_quantity <= 0 || sample || State.demo;
      const cmp = State.compare.includes(p.id);
      const low = !sample && p.stock_quantity > 0 && p.stock_quantity <= 5;

      // Badges logic: Bán chạy (orange), Mới (green), Sắp hết hạn (red), Giảm giá (purple)
      const isBestSeller = p.tag_badge === 'bestseller';
      const isNew = p.tag_badge === 'new';
      const isNearExpiry = exp.status === "near" || p.tag_badge === 'near_expiry';

      const isFilteredGrid = State.category !== "all" || !!State.search || (State.diet && State.diet.length > 0) || !!State.onlyWish || !!State.inStock;
      return `
        <article class="nb-card-hover nb-tilt-card ${isFilteredGrid ? 'nb-filter-flip-in' : 'nb-reveal-3d'} group relative min-w-0 rounded-2xl border border-[#e3e7db] bg-white flex flex-col cursor-pointer" style="--nb-idx:${Math.min(idx || 0, 10)}; --nb-stagger:${(idx || 0) % 4}" data-product-id="${p.id}" data-nb-tilt data-nb-tilt-max="8.5" onclick="openQuickView(${p.id})">
          <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
          <div class="nb-tilt-media nb-depth-1 relative block aspect-[4/3]">
            <div class="nb-tilt-media-crop bg-[#f4f6f0] nb-img-sheen">
              <img src="${imgSrc(p, 'card')}" alt="${pname(p)}" ${idx < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 nb-img-reveal" onload="this.classList.add('nb-img-loaded')">
              <!-- Hover overlay button -->
              <div class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                <span class="nb-pill-3d inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#234d38] backdrop-blur-xs">
                  <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
                  ${tr("Xem nhanh · 3D 360°", "Quick View · 3D 360°", "快速预览 · 3D 360°", "빠른 보기 · 3D 360°", "クイックビュー · 3D 360°")}
                </span>
              </div>
            </div>
            
            <!-- Badges top-left (lớp nổi 3D cao hơn ảnh) -->
            <div class="nb-depth-3 absolute left-2.5 top-2.5 flex flex-col gap-1 items-start pointer-events-none">
              ${isBestSeller ? `<span class="nb-pill-3d rounded-lg bg-[#ea580c] px-2 py-0.5 text-xs sm:text-xs font-bold text-white">${tr("Bán chạy", "Best Seller", "热销")}</span>` : ''}
              ${isNew ? `<span class="nb-pill-3d rounded-lg bg-[#16a34a] px-2 py-0.5 text-xs sm:text-xs font-bold text-white">${tr("Món mới", "New", "新品")}</span>` : ''}
              ${sample ? `<span class="nb-pill-3d rounded-lg bg-[#4b5563] px-2 py-0.5 text-xs font-bold text-white">${tr("MẪU", "SAMPLE", "样品")}</span>` : ''}
            </div>

            <!-- Badges top-right (lớp nổi 3D cao hơn ảnh) -->
            <div class="nb-depth-3 absolute right-2.5 top-2.5 flex flex-col gap-1 items-end pointer-events-none">
              ${isNearExpiry ? `<span class="nb-pill-3d rounded-lg bg-[#dc2626] px-2 py-0.5 text-xs font-bold text-white nb-badge-pulse">${tr("Sắp hết hạn", "Near Expiry", "临期特惠")}</span>` : ''}
              ${hasOrig ? `<span class="nb-pill-3d rounded-lg bg-[#7c3aed] px-2 py-0.5 text-xs font-bold text-white nb-badge-pulse">-${Math.round((1 - sellPrice / crossedPrice) * 100)}%</span>` : ''}
            </div>

            <!-- 1-Tap Direct 3D 360° Discovery Pill (góc phải dưới ảnh sản phẩm) -->
            <button type="button" data-nb-open-3d="${p.id}" onclick="event.stopPropagation(); openQuickView(${p.id}, '3d')" class="nb-card-3d-pill nb-depth-2 absolute right-2.5 bottom-2.5" title="${tr("Mở thẳng mô hình 3D 360°", "Open 3D 360° Studio", "直达 3D 360° 展示", "3D 360° 바로 보기", "3D 360°を直接表示")}" aria-label="${tr("Xem 3D 360°", "View 3D 360°", "3D 360° 预览", "3D 360° 보기", "3D 360°表示")}">
              <svg class="size-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
              <span>3D</span>
            </button>
          </div>

          <div class="p-2.5 sm:p-4 flex-1 flex flex-col">
            <div class="flex items-center justify-between gap-1 mb-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="inline-block rounded-full bg-[#f4f6f0] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-[#526348]">${esc(categoryName(p.category))}</span>
                ${nbNutriBadge(p)}
              </div>
              <div class="flex items-center gap-1">
                ${p.avg_rating ? `<span class="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600 mr-0.5">${nbSvg("star", "size-3 text-amber-500 fill-amber-500")} ${Number(p.avg_rating).toFixed(1)}</span>` : ""}
                <button type="button" onclick="event.stopPropagation(); toggleCompare(${p.id})" class="inline-flex size-6 sm:size-7 items-center justify-center rounded-full bg-[#f4f6f0] text-[#234d38] hover:bg-[#edf2e7] hover:scale-110 transition-all" title="${cmp ? tr("Bỏ so sánh", "Remove compare", "取消对比") : tr("Thêm vào so sánh", "Compare", "对比")}">
                  ${nbSvg("scale", "size-3.5 " + (cmp ? "text-[#ea580c] font-bold" : "text-[#526348]"))}
                </button>
                <button type="button" onclick="event.stopPropagation(); toggleWish(${p.id})" class="inline-flex size-6 sm:size-7 items-center justify-center text-sm leading-none text-[#ea580c] hover:scale-125 transition-transform" aria-label="wishlist">
                  ${State.wishlist.includes(p.id) ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]")}
                </button>
              </div>
            </div>

            <h3 onclick="event.stopPropagation(); navigate('detail', ${p.id})" class="text-xs sm:text-base font-bold text-[#234d38] font-heading line-clamp-2 h-[2.5rem] sm:h-[2.75rem] leading-snug hover:text-[#ea580c] hover:underline transition-colors cursor-pointer overflow-hidden">${pname(p)}</h3>
            
            <p class="mt-1 text-xs text-[#526348] line-clamp-2 leading-relaxed">${pdesc(p)}</p>

            <!-- 2 viên thuốc nhỏ kcal và đạm -->
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              ${p.calories_kcal !== null ? `
                <span class="inline-flex items-center gap-1 rounded-full bg-[#fff3e0] px-2 py-0.5 text-xs font-semibold text-[#c2410c]">
                  <svg class="size-3 text-[#ea580c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
                  ${fmtNum(p.calories_kcal)} kcal
                </span>
              ` : ''}
              ${p.protein_g !== null ? `
                <span class="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2 py-0.5 text-xs font-semibold text-[#234d38]">
                  <svg class="size-3 text-[#234d38]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>
                  ${fmtNum(p.protein_g)}g ${tr("đạm", "pro", "蛋白质")}
                </span>
              ` : ''}
              ${nbFitBadge(p)}
            </div>

            <!-- Giá là ngôi sao của thẻ & nút + Thêm -->
            <div class="nb-depth-2 mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#f4f6f0]">
              <div class="flex flex-col">
                ${hasOrig ? `<span class="text-xs font-medium text-[#526348] line-through leading-tight tabular-nums">${money(crossedPrice)}</span>` : ''}
                <span class="nb-price-badge-3d text-base sm:text-lg font-extrabold text-[#ea580c] tracking-tight leading-none tabular-nums">${money(sellPrice)}</span>
              </div>
              <button type="button" onclick="event.stopPropagation(); nbAddToCartWithFeedback(this, ${p.id}, '${imgSrc(p, 'card')}')" ${unavailable ? 'disabled' : ''} 
                      class="nb-tactile-btn inline-flex min-h-[44px] min-w-[44px] sm:min-h-[40px] items-center justify-center gap-1 rounded-xl bg-[#234d38] px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#193a2a] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" title="${tr("Thêm vào giỏ", "Add to bag")}">
                ${nbSvg("plus", "size-3.5 sm:size-4")}
                <span>${tr("Thêm", "Add", "加入")}</span>
              </button>
            </div>
            ${unavailable ? `<p class="mt-1.5 text-xs text-red-700">${sample ? nbT("Mẫu minh họa · không thể mua", "Sample only · not for sale", "仅供样品展示") : (p.stock_quantity <= 0 ? nbT("Hết hàng", "Out of stock", "已售罄") : nbT("Chế độ xem thử", "Preview mode", "预览模式"))}</p>` : (low ? `
              <div class="mt-2">
                <div class="flex items-center justify-between text-[11px] font-semibold text-amber-700 mb-0.5">
                  <span>${nbT("Sắp hết · còn " + p.stock_quantity + " phần", "Low stock · " + p.stock_quantity + " left", "仅剩 " + p.stock_quantity + " 份")}</span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                  <div class="h-full rounded-full bg-amber-500" style="width:${Math.min(100, p.stock_quantity * 18)}%"></div>
                </div>
              </div>
            ` : "")}
          </div>
        </article>`;
    }

    // ---- So sánh dinh dưỡng -------------------------------------------------
    function toggleCompare(id) {
      const i = State.compare.indexOf(id);
      if (i >= 0) State.compare.splice(i, 1);
      else if (State.compare.length >= 3) { showNotice("Chỉ so sánh tối đa 3 sản phẩm.", "You can compare up to 3 products.", true); }
      else State.compare.push(id);
      renderAll();
    }

    function renderCompareBar() {
      const box = document.getElementById("compareBar");
      if (!box) return;
      // Nguyên tắc mỗi lúc chỉ một thanh đáy: ẩn thanh so sánh trên trang Giỏ hàng và Thanh toán
      if (!State.compare.length || State.route === "compare" || State.route === "cart" || State.route === "checkout") {
        box.innerHTML = "";
        return;
      }
      const items = State.compare.map(id => State.products.find(p => p.id === id)).filter(Boolean);
      box.innerHTML = `
        <div class="nb-compare-bar-3d fixed inset-x-0 bottom-[68px] sm:bottom-0 z-40 border-t border-[#234d38]/15 bg-[#fafaf5]/95 nb-specular-edge px-4 pt-3 pb-3 sm:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-10px_28px_rgba(23,55,39,0.14)] backdrop-blur-md" style="padding-bottom: max(12px, env(safe-area-inset-bottom, 12px));">
          <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs sm:text-sm font-semibold text-[#234d38]">${nbSvg('scale')} ${tr("So sánh", "Compare", "营养对比", "영양 비교", "栄養比較")} (${items.length}/3):</span>
              ${items.map(p => `<span class="nb-pill-3d inline-flex items-center gap-1 rounded-full bg-[#edf2e7] border border-[#234d38]/10 pl-3 pr-1 py-0.5 text-xs font-medium text-[#173727]"><span class="max-w-[140px] sm:max-w-[200px] truncate">${pname(p)}</span><button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" title="${tr("Xem 3D 360°", "View 3D 360°", "3D 360° 查看", "3D 360° 보기", "3D 360° 表示")}" class="inline-flex h-6 items-center gap-0.5 rounded-full border border-[#234d38]/15 bg-white/90 px-2 text-[10px] font-bold text-[#234d38] hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">${nbSvg("cube", "size-3")}<span>3D</span></button><button type="button" onclick="toggleCompare(${p.id})" aria-label="remove" class="inline-flex min-h-[34px] min-w-[28px] items-center justify-center text-sm text-[#526348] hover:text-red-700 cursor-pointer">✕</button></span>`).join("")}
            </div>
            <div class="flex items-center gap-2 ml-auto">
              <button type="button" onclick="navigate('compare')" data-nb-magnetic ${items.length < 2 ? "disabled" : ""} class="nb-tactile-btn nb-btn-shine inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#234d38] px-4 sm:px-5 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer">${tr("Xem so sánh", "Compare now", "立即对比", "비교하기", "比較する")}</button>
              <button type="button" onclick="State.compare=[];renderAll()" class="nb-tactile-btn-light inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#dce2d4] bg-white/90 px-3.5 text-xs font-medium text-[#526348] hover:text-red-700 cursor-pointer">${tr("Xóa", "Clear", "清空", "지우기", "クリア")}</button>
            </div>
          </div>
        </div>`;
    }

    function renderCompare() {
      const items = State.compare.map(id => State.products.find(p => p.id === id)).filter(Boolean);
      if (items.length < 2) {
        return `<div class="mx-auto max-w-3xl px-5 py-20 text-center"><h1 class="text-2xl font-medium text-[#234d38]">${nbT("Chọn ít nhất 2 sản phẩm để so sánh", "Pick at least 2 products to compare")}</h1>
          <button onclick="navigate('shop')" class="mt-6 rounded-full bg-[#234d38] px-6 py-3 text-sm font-semibold text-white">${nbT("Quay lại cửa hàng", "Back to the shop")}</button></div>`;
      }
      const per100 = State.compareMode === "100g";
      const val = (p, k) => {
        const v = nbNumOrNull(p[k]);
        if (v === null) return null;
        if (!per100) return v;
        const s = nbNumOrNull(p.serving_size_g);
        return s ? Math.round(v / s * 1000) / 10 : null;
      };
      const rows = [
        ["Năng lượng (kcal)", "Energy (kcal)", "calories_kcal", "low"],
        ["Chất đạm (g)", "Protein (g)", "protein_g", "high"],
        ["Tinh bột (g)", "Carbohydrate (g)", "carbohydrate_g", null],
        ["Chất béo (g)", "Fat (g)", "fat_g", null],
        ["Chất xơ (g)", "Fiber (g)", "fiber_g", "high"],
        ["Đường (g)", "Sugars (g)", "sugar_g", "low"],
        ["Natri (mg)", "Sodium (mg)", "sodium_mg", "low"]
      ];
      const cell = (txt, best) => `<td class="px-4 py-3 text-sm ${best ? "bg-[#e6f3dc] font-semibold text-[#234d38]" : ""}">${txt}</td>`;
      const nutriRows = rows.map(([vi, en, k, better]) => {
        const vals = items.map(p => val(p, k));
        const known = vals.filter(v => v !== null);
        let target = null;
        if (better && known.length >= 2) target = better === "low" ? Math.min(...known) : Math.max(...known);
        return `<tr class="border-t border-[#e3e7da]"><th scope="row" class="px-4 py-3 text-left text-xs font-medium text-[#526348]">${nbT(vi, en)}</th>${vals.map(v => cell(v === null ? "—" : v, target !== null && v === target && new Set(known).size > 1)).join("")}</tr>`;
      }).join("");
      const head = items.map(p => `<th class="min-w-[195px] px-3 sm:px-4 py-4 text-left align-top">
          <div class="nb-tilt-card nb-glass-card nb-specular-edge rounded-2xl p-2.5 bg-white/95" data-nb-tilt data-nb-tilt-max="6.5">
            <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
            <div class="relative overflow-hidden rounded-xl mb-2.5 bg-[#f4f6f0]">
              <img src="${imgSrc(p, 'card')}" alt="${pname(p)}" loading="lazy" decoding="async" class="aspect-[4/3] w-full object-cover">
              <button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" title="${tr("Xem mô hình 3D 360°", "Inspect 3D 360° model", "查看 3D 360° 模型", "3D 360° 모델 보기", "3D 360° モデルを見る")}" class="nb-card-3d-pill nb-depth-2 absolute right-2 bottom-2 z-10 inline-flex items-center gap-1 rounded-full border border-white/80 bg-[#fafaf5]/95 px-2.5 py-1 text-[10.5px] font-bold text-[#173727] shadow-sm backdrop-blur-md hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">
                ${nbSvg("cube", "size-3")}<span>3D 360°</span>
              </button>
            </div>
            <a href="#/products/${p.id}" onclick="navigate('detail', ${p.id})" class="block text-sm font-bold text-[#234d38] hover:text-[#ea580c] hover:underline leading-snug">${pname(p)}</a>
            <div class="mt-1 text-xs font-bold text-[#ea580c] tabular-nums">${money(nbExpiryInfo(p).effectivePrice)}</div>
          </div></th>`).join("");
      const extra = (vi, en, fn) => `<tr class="border-t border-[#e3e7da]"><th scope="row" class="px-4 py-3 text-left text-xs font-medium text-[#526348]">${nbT(vi, en)}</th>${items.map(p => `<td class="px-4 py-3 text-sm">${fn(p)}</td>`).join("")}</tr>`;
      return `
        <div class="mx-auto w-full max-w-[1100px] px-5 py-10 sm:px-8">
          <a href="#/" onclick="navigate('shop')" class="mb-5 inline-flex min-h-[44px] items-center text-sm text-[#557448] hover:underline">← ${nbT("Quay lại cửa hàng", "Back to the shop")}</a>
          <h1 class="text-3xl font-medium text-[#234d38] font-heading">${nbSvg('scale')} ${tr("So sánh dinh dưỡng", "Nutrition comparison", "营养成分对比", "영양 성분 비교", "栄養成分比較")}</h1>
          <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <button type="button" onclick="State.compareMode='serving';renderAll()" class="${!per100 ? "nb-tactile-btn border-[#234d38] bg-[#234d38] text-white shadow-xs" : "nb-tactile-btn-light border-[#dce2d4] bg-white/95 text-[#234d38]"} inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 font-medium transition-colors cursor-pointer">${tr("Mỗi khẩu phần", "Per serving", "每份", "1회 제공량당", "1食あたり")}</button>
            <button type="button" onclick="State.compareMode='100g';renderAll()" class="${per100 ? "nb-tactile-btn border-[#234d38] bg-[#234d38] text-white shadow-xs" : "nb-tactile-btn-light border-[#dce2d4] bg-white/95 text-[#234d38]"} inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 font-medium transition-colors cursor-pointer">${tr("Mỗi 100 g", "Per 100 g", "每100克", "100g당", "100gあたり")}</button>
            <span class="text-[#526348] w-full sm:w-auto pt-1 sm:pt-0">${nbT("Ô xanh là giá trị tốt hơn (ít calo/đường/natri, nhiều đạm/xơ).", "Green cells mark the better value (lower kcal/sugar/sodium, higher protein/fiber).")}</span>
          </div>
          <div class="nb-glass-card nb-specular-edge nb-reveal-3d mt-5 max-w-full overflow-x-auto rounded-3xl border border-[#dce2d4] bg-white/95 no-scrollbar">
            <table class="w-full border-collapse min-w-[540px]">
              <thead><tr><th class="w-32 sm:w-40 px-3 sm:px-4 py-4"></th>${head}</tr></thead>
              <tbody>
                ${extra("Khẩu phần (g)", "Serving (g)", p => p.serving_size_g === null ? "—" : fmtNum(p.serving_size_g))}
                ${nutriRows}
                ${(() => {
                  const costPer10Pro = items.map(p => {
                    const pro = Number(p.protein_g) || 0;
                    if (pro <= 0) return null;
                    return Math.round((nbExpiryInfo(p).effectivePrice / pro) * 10);
                  });
                  const validCosts = costPer10Pro.filter(v => v !== null);
                  const minCost = validCosts.length >= 2 ? Math.min(...validCosts) : null;
                  return `<tr class="border-t border-[#e3e7da]"><th scope="row" class="px-4 py-3 text-left text-xs font-medium text-[#526348]">${tr("Chi phí / 10g Đạm", "Cost / 10g Protein", "每10g蛋白质成本", "단백질 10g당 가격", "タンパク質10gあたりの価格")}</th>${costPer10Pro.map(v => cell(v === null ? "—" : money(v), minCost !== null && v === minCost && new Set(validCosts).size > 1)).join("")}</tr>`;
                })()}
                ${extra("Điểm dinh dưỡng", "Nutrition grade", p => nbNutriBadge(p) || "—")}
                ${extra("Đánh giá", "Rating", p => nbRatingHtml(p))}
                ${extra("Dị ứng", "Allergens", p => nbAllergens(p).length ? (nbSvg("warn", "size-4 inline-block align-middle text-amber-600 mr-1") + " " + nbAllergenNames(nbAllergens(p))) : nbT("Không ghi nhận", "None listed"))}
                ${extra("", "", p => `<button data-nb-magnetic onclick="nbFlyToCart(this, '${imgSrc(p, 'card')}'); addToCart(${p.id}, 1)" ${(p.stock_quantity <= 0 || isSample(p) || State.demo) ? "disabled" : ""} class="nb-tactile-btn inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#234d38] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer">+ ${nbT("Thêm vào giỏ", "Add to bag")}</button>`)}
              </tbody>
            </table>
          </div>
          <p class="mt-4 text-xs leading-5 text-[#526348]">${nbT("Số liệu do người bán cung cấp; dấu — nghĩa là chưa có thông tin. Chỉ mang tính tham khảo.", "Figures are supplied by the seller; — means not supplied. For reference only.")}</p>
        </div>`;
    }

    // ---- Trang chi tiết: dị ứng, xuất xứ/hạn dùng, đánh giá -----------------
    function nbDetailExtras(p) {
      const g = nbNutri(p), al = nbAllergens(p), declared = nbAllergenDeclared(p);
      const mine = al.filter(k => nbUserAllergens().includes(k));
      const alt = !g ? [] : State.products.filter(q => q.id !== p.id && q.is_active && !isSample(q) && nbExpiryInfo(q).status !== "expired" && q.category === p.category && Number(q.calories_kcal) > 0 && Number(q.calories_kcal) < Number(p.calories_kcal) && (Number(q.protein_g) || 0) >= (Number(p.protein_g) || 0) * 0.8).slice(0, 2);
      return `
        <div class="mt-3">${nbRatingHtml(p)}</div>
        <div class="mt-4 flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#434f3d]">
          ${g ? `<span class="inline-flex items-center gap-2">${nbNutriBadge(p)} ${nbT("Điểm dinh dưỡng ước tính", "Estimated nutrition grade")}</span>` : ""}
          <button type="button" onclick="toggleWish(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">${State.wishlist.includes(p.id) ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]")} ${nbT("Yêu thích", "Wishlist")}</button>
          <button type="button" onclick="toggleCompare(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">${nbSvg('scale')} ${State.compare.includes(p.id) ? nbT("Bỏ khỏi so sánh", "Remove from compare") : nbT("So sánh", "Compare")}</button>
          <button type="button" onclick="shareProduct(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">
            ${nbSvg("share", "size-4")} ${tr("Chia sẻ", "Share", "分享", "공유", "共有")}
          </button>
        </div>
        ${mine.length ? `<p class="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">${nbSvg('warn')} ${nbT("Cảnh báo: sản phẩm này có chất bạn đã khai báo dị ứng", "Warning: this product contains an allergen you listed")}: ${nbAllergenNames(mine)}</p>` : ""}
        ${al.length ? `<p class="mt-3 rounded-xl border border-[#ecd9b0] bg-[#fbf5e4] p-3 text-xs text-[#6b5320]">${nbSvg('warn')} ${nbT("Có thể chứa", "May contain")}: ${nbAllergenNames(al)} (${declared ? nbT("do người bán xác nhận", "confirmed by the seller") : nbT("ước tính tự động từ thành phần, hãy đọc kỹ nhãn", "auto-estimated from ingredients, read the label")})</p>`
          : (declared ? `<p class="mt-3 rounded-xl border border-[#d4dfcb] bg-[#edf4e7] p-3 text-xs text-[#234d38]">✓ ${nbT("Người bán xác nhận: không có chất gây dị ứng thường gặp trong danh sách.", "Seller confirms none of the listed common allergens.")}</p>` : "")}
        ${(p.origin_vi || p.shelf_life_days || p.storage_vi) ? `<div class="nb-glass-card nb-specular-edge mt-4 rounded-2xl border border-[#dce2d4] bg-white/95 p-4 text-xs leading-6 text-[#434f3d]">
          ${p.origin_vi ? `<p>${nbSvg('pin')} <b>${nbT("Xuất xứ", "Origin")}:</b> ${porigin(p)}</p>` : ""}
          ${p.shelf_life_days ? `<p>${nbSvg('clock')} <b>${nbT("Hạn dùng", "Shelf life")}:</b> ${p.shelf_life_days} ${nbT("ngày kể từ ngày sản xuất", "days from production")}</p>` : ""}
          ${p.storage_vi ? `<p>${nbSvg("beaker", "size-3.5 inline-block align-middle")} <b>${nbT("Bảo quản", "Storage")}:</b> ${pstorage(p)}</p>` : ""}</div>` : ""}
        ${alt.length ? `<p class="mt-3 text-xs text-[#434f3d]">${nbSvg("leaf", "size-3.5 inline-block align-middle")} ${nbT("Lựa chọn nhẹ calo hơn", "Lighter alternatives")}: ${alt.map(q => `<a href="#/products/${q.id}" onclick="navigate('detail', ${q.id})" class="font-semibold text-[#234d38] underline">${pname(q)}</a> (${fmtNum(q.calories_kcal)} kcal)`).join(" · ")}</p>` : ""}`;
    }

    function nbNormalizeReview(r, fallbackOrder = null) {
      if (!r) return null;
      const orderId = r.order_id ?? (fallbackOrder ? fallbackOrder.id : null);
      const productId = Number(r.product_id || 0);
      const id = r.id ?? (orderId ? `${orderId}_${productId}` : `rv_${productId}_${r.created_at || ''}`);
      const comment = String(r.comment ?? r.text ?? r.body ?? "").trim();
      const buyer_name = r.buyer_name || r.user_name || (fallbackOrder && fallbackOrder.shipping && fallbackOrder.shipping.name) || (fallbackOrder && fallbackOrder.buyer_name) || "";
      return {
        ...r,
        id,
        order_id: orderId,
        product_id: productId,
        rating: Number(r.rating) || 5,
        comment,
        text: comment,
        buyer_name,
        created_at: r.created_at || (fallbackOrder ? fallbackOrder.created_at : new Date().toISOString()),
        seller_reply: r.seller_reply || "",
        seller_replied_at: r.seller_replied_at || null
      };
    }

    async function nbLoadReviews(productId) {
      if (!productId) return;
      const pId = Number(productId);
      const deleted = State.deletedReviews || [];
      let fetchedReviews = [];
      if (NB_SUPABASE_READY && !State.demo) {
        try {
          const { data, error } = await NB_SUPABASE.from("nb2_reviews")
            .select("*")
            .eq("product_id", pId)
            .order("created_at", { ascending: false })
            .limit(50);
          if (!error && Array.isArray(data)) {
            fetchedReviews = data;
          }
        } catch (e) {
          console.warn("Không tải được nb2_reviews:", e);
        }
      }

      const orderReviews = [];
      (State.orders || []).forEach(o => {
        if (Array.isArray(o.reviews)) {
          o.reviews.forEach(r => {
            if (Number(r.product_id) === pId) {
              orderReviews.push(nbNormalizeReview(r, o));
            }
          });
        }
      });

      const combinedMap = new Map();
      fetchedReviews.forEach(r => {
        const norm = nbNormalizeReview(r);
        const key = norm.order_id ? `${norm.order_id}_${norm.product_id}` : String(norm.id);
        combinedMap.set(key, norm);
      });
      orderReviews.forEach(norm => {
        const key = norm.order_id ? `${norm.order_id}_${norm.product_id}` : String(norm.id);
        if (!combinedMap.has(key)) {
          combinedMap.set(key, norm);
        } else {
          const existing = combinedMap.get(key);
          combinedMap.set(key, { ...existing, ...norm, id: existing.id || norm.id });
        }
      });

      let list = Array.from(combinedMap.values());
      list = list.filter(r => {
        const idStr = String(r.id);
        const orderProdKey = r.order_id ? `${r.order_id}_${r.product_id}` : null;
        const prodKey = `prod_${r.product_id}`;
        if (deleted.includes(idStr)) return false;
        if (orderProdKey && deleted.includes(orderProdKey)) return false;
        if (deleted.includes(prodKey)) return false;
        return true;
      });

      const prodKey = `prod_${pId}`;
      const p = (State.products || []).find(x => x.id === pId);
      if (list.length === 0 && p && Number(p.review_count) > 0 && !deleted.includes(prodKey)) {
        const pseudoId = `rv_synthetic_${pId}`;
        if (!deleted.includes(pseudoId)) {
          list.push({
            id: pseudoId,
            order_id: null,
            product_id: pId,
            rating: Math.round(Number(p.avg_rating) || 5),
            comment: tr("Đánh giá sản phẩm chất lượng cao từ khách hàng thân thiết của NourishBitfe.", "Verified customer rating from NourishBitfe regular buyers.", "来自NourishBitfe忠实顾客的优质好评。"),
            text: tr("Đánh giá sản phẩm chất lượng cao từ khách hàng thân thiết của NourishBitfe.", "Verified customer rating from NourishBitfe regular buyers.", "来自NourishBitfe忠实顾客的优质好评。"),
            buyer_name: tr("Khách hàng thân thiết", "Valued Customer", "忠实顾客", "우수 고객", "お得意様"),
            created_at: new Date().toISOString(),
            seller_reply: "",
            seller_replied_at: null
          });
        }
      }

      State.reviews[pId] = list;
      if (State.route === "detail" && State.selectedProductId === pId) renderAll();
    }

    async function saveSellerReviewReply(e, reviewId, productId) {
      e.preventDefault();
      const txt = (document.getElementById(`rv_reply_${reviewId}`).value || "").trim();
      try {
        await nbRpc("nb2_reply_review", { p_review_id: reviewId, p_reply: txt });
        State.replyEditId = 0;
        await nbLoadReviews(productId);
        showNotice("Đã lưu phản hồi đánh giá.", "Review reply saved.");
      } catch (err) { nbFail(err); }
    }

    async function deleteSellerReviewReply(reviewId, productId) {
      if (!window.confirm(tr("Xóa câu trả lời này?", "Delete this reply?"))) return;
      try {
        await nbRpc("nb2_reply_review", { p_review_id: reviewId, p_reply: "" });
        State.replyEditId = 0;
        await nbLoadReviews(productId);
        showNotice("Đã xóa phản hồi.", "Reply deleted.");
      } catch (err) { nbFail(err); }
    }

    function nbReviewsHtml(p) {
      const list = State.reviews[p.id] || [];
      const isSeller = NB_AUTH_ROLE === "seller";
      const totalRev = list.length;
      const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      list.forEach(r => {
        const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
        counts[star] = (counts[star] || 0) + 1;
      });
      const filterMode = State.reviewStarFilter || "all";
      const filteredList = list.filter(r => {
        const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
        if (filterMode === "5") return star === 5;
        if (filterMode === "4") return star === 4;
        if (filterMode === "le3") return star <= 3;
        if (filterMode === "has_comment") return !!(r.comment && r.comment.trim());
        return true;
      });

      return `<section class="mt-8">
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('star')} ${nbT("Đánh giá của khách hàng", "Customer reviews")}</h2>
        <div class="mt-2">${nbRatingHtml(p)}</div>

        ${totalRev > 0 ? `
          <!-- Thanh tóm tắt phân bố số sao 5★ đến 1★ -->
          <div class="mt-4 rounded-2xl border border-[#dce2d4] bg-[#f9faf6] p-4">
            <h3 class="text-xs font-bold uppercase tracking-wider text-[#526348] mb-2.5">${tr("Phân bố đánh giá", "Rating breakdown", "评分分布", "평점 분포", "評価の内訳")}</h3>
            <div class="space-y-1.5 max-w-md">
              ${[5, 4, 3, 2, 1].map(star => {
                const count = counts[star] || 0;
                const pct = totalRev > 0 ? Math.round((count / totalRev) * 100) : 0;
                return `
                  <div class="flex items-center gap-2.5 text-xs">
                    <span class="w-7 font-bold text-amber-600 flex items-center justify-end">${star}★</span>
                    <div class="flex-1 h-2 rounded-full bg-[#e3e8dc] overflow-hidden">
                      <div class="h-full rounded-full bg-amber-500 transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                    <span class="w-14 text-right text-[11px] text-[#526348] font-medium">${count} (${pct}%)</span>
                  </div>
                `;
              }).join("")}
            </div>

            <!-- Bộ lọc đánh giá nhanh -->
            <div class="mt-4 pt-3 border-t border-[#dce2d4]/70 flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-semibold text-[#526348] mr-1">${tr("Lọc:", "Filter:", "筛选：", "필터:", "絞り込み:")}</span>
              ${[
                ["all", tr("Tất cả", "All", "全部", "전체", "すべて") + ` (${totalRev})`],
                ["5", `5★ (${counts[5] || 0})`],
                ["4", `4★ (${counts[4] || 0})`],
                ["le3", `≤3★ (${(counts[3] || 0) + (counts[2] || 0) + (counts[1] || 0)})`],
                ["has_comment", tr("Có nhận xét", "With comment", "有文字评价", "후기 있음", "コメントあり") + ` (${list.filter(r => r.comment && r.comment.trim()).length})`]
              ].map(([mode, label]) => `
                <button type="button" onclick="State.reviewStarFilter='${mode}';renderAll()" class="inline-flex min-h-[32px] items-center rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${filterMode === mode ? 'border-[#234d38] bg-[#234d38] text-white font-bold shadow-2xs' : 'border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#edf2e7]'}">
                  ${label}
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${filteredList.length ? `<ul class="mt-4 space-y-3">${filteredList.map(r => `<li class="rounded-xl border border-[#dce2d4] bg-white p-4 text-sm nb-scroll-reveal">
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-[#30382e] flex items-center gap-1.5 flex-wrap">
                <span>${esc(r.buyer_name || tr("Khách", "Guest", "访客", "고객", "お客様"))}</span>
                <span class="inline-flex items-center gap-1 rounded-full bg-[#edf4e7] px-2 py-0.5 text-[10px] font-bold text-[#234d38]">${tr("✓ Đã mua hàng", "✓ Verified Purchase", "✓ 已购买", "✓ 구매 인증", "✓ 購入済み")}</span>
              </span>
              <div class="flex items-center gap-2">
                <span class="text-xs text-[#526348]">${esc(nbDateVN(r.created_at))}</span>
                ${(isSeller || (r.order_id && (State.orders || []).some(o => o.id === r.order_id))) ? `
                  <button type="button" onclick="sellerDeleteCustomerReview('${esc(String(r.id))}', ${p.id}, ${r.order_id || 'null'})" class="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer" title="${tr("Xóa đánh giá", "Delete review")}">
                    ${nbSvg('trash', 'size-3')} ${tr("Xóa đánh giá", "Delete review", "删除评价", "후기 삭제", "レビュー削除")}
                  </button>
                ` : ""}
              </div>
            </div>
            <div class="mt-1 text-sm font-bold text-amber-600">${nbStars(r.rating)}</div>
            ${r.comment ? `<p class="mt-1 text-[#434f3d]">${esc(r.comment)}</p>` : ""}
            ${r.seller_reply ? `<div class="mt-3 rounded-xl border border-[#cfe8d5] bg-[#f4f7ef] p-3 text-xs">
              <div class="flex items-center justify-between gap-2 font-semibold text-[#234d38]">
                <span>${nbSvg('leaf')} ${nbT("Phản hồi của cửa hàng", "Shop reply")}</span>
                ${r.seller_replied_at ? `<span class="font-normal text-[#526348]">${esc(nbDateVN(r.seller_replied_at))}</span>` : ""}
              </div>
              <p class="mt-1 text-[#30382e]">${esc(r.seller_reply)}</p>
            </div>` : ""}
            ${isSeller ? (State.replyEditId === r.id ? `
              <form onsubmit="saveSellerReviewReply(event, ${r.id}, ${p.id})" class="mt-3 flex flex-wrap gap-2">
                <input id="rv_reply_${r.id}" required maxlength="500" value="${esc(r.seller_reply || "")}" placeholder="${nbT("Nhập câu trả lời của shop...", "Write shop reply...")}" class="min-h-[40px] min-w-0 flex-1 rounded-full border border-[#d8dfcf] px-4 py-1.5 text-xs">
                <button class="inline-flex min-h-[40px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-semibold text-white">${nbT("Lưu", "Save")}</button>
                <button type="button" onclick="State.replyEditId=0;renderAll()" class="inline-flex min-h-[40px] items-center px-3 text-xs text-[#526348]">${nbT("Hủy", "Cancel")}</button>
              </form>` : `
              <div class="mt-2 flex gap-3 text-xs">
                <button type="button" onclick="State.replyEditId=${r.id};renderAll()" class="underline font-semibold text-[#234d38] cursor-pointer">${r.seller_reply ? nbT("Sửa trả lời", "Edit reply") : nbT("Trả lời", "Reply")}</button>
                ${r.seller_reply ? `<button type="button" onclick="deleteSellerReviewReply(${r.id}, ${p.id})" class="underline text-red-700 cursor-pointer">${nbT("Xóa trả lời", "Delete reply")}</button>` : ""}
              </div>`) : ""}
          </li>`).join("")}</ul>`
          : `<p class="mt-4 text-xs text-[#526348]">${totalRev > 0 ? tr("Không có đánh giá nào phù hợp với bộ lọc.", "No reviews match the current filter.", "没有符合当前筛选条件的评价。") : nbT("Chưa có đánh giá nào. Hãy là người đầu tiên trải nghiệm và chia sẻ cảm nhận!", "No reviews yet. Be the first to share your experience!")}</p>`}
      </section>`;
    }

    function nbCandidates(avoid, usage) {
      return State.products.filter(p => !isSample(p) && p.is_active && p.stock_quantity > 0
        && nbExpiryInfo(p).status !== "expired"
        && (usage ? (usage[p.id] || 0) < p.stock_quantity : true)
        && Number(p.calories_kcal) > 0 && !nbAllergens(p).some(k => (avoid || []).includes(k)));
    }

    function nbMealPlan(target, goal, avoid, usage) {
      const c = nbCandidates(avoid, usage).slice(0, 16);
      const needMeal = c.some(p => p.category === "meals");
      let best = null;
      for (let m = 1; m < (1 << c.length); m++) {
        const set = c.filter((_, i) => m & (1 << i));
        if (set.length < 3 || set.length > 5) continue;
        if (needMeal && !set.some(p => p.category === "meals")) continue;
        const kcal = set.reduce((s, p) => s + Number(p.calories_kcal), 0), pro = set.reduce((s, p) => s + (Number(p.protein_g) || 0), 0);
        const repeat = usage ? set.reduce((s, p) => s + (usage[p.id] || 0), 0) : 0;
        const cost = Math.abs(kcal - target) * 2 - pro * (goal === "gain" ? 2 : 1) + set.filter(p => nbNutri(p) === "D").length * 60 + repeat * 35;
        if (!best || cost < best.cost) best = { cost, set, kcal: Math.round(kcal), pro };
      }
      return best;
    }

    function nbWeekPlan(target, goal, avoid) {
      const usage = {}, days = [];
      for (let d = 0; d < 7; d++) {
        const plan = nbMealPlan(target, goal, avoid, usage);
        if (!plan) break;
        plan.set.forEach(p => { usage[p.id] = (usage[p.id] || 0) + 1; });
        days.push(plan);
      }
      return { days, usage };
    }

    function nbAddCounts(counts) {
      if (State.demo) { showNotice("Cửa hàng đang ở chế độ xem thử, chưa đặt mua được.", "The shop is in preview mode; ordering is not available yet.", true); return; }
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") { showNotice("Tài khoản chủ cửa hàng không đặt mua được. Hãy dùng tài khoản khách để thử mua hàng.", "Seller accounts cannot place orders. Use a buyer account to test purchasing.", true); return; }
      let added = 0;
      Object.entries(counts).forEach(([id, qty]) => {
        const p = State.products.find(x => x.id === Number(id));
        if (!p || !p.is_active || isSample(p) || p.stock_quantity <= 0 || nbExpiryInfo(p).status === "expired") return;
        const next = Math.min(p.stock_quantity, (State.cart[id] || 0) + qty);
        const isNewInCart = !(id in State.cart) || !State.cart[id];
        added += Math.max(0, next - (State.cart[id] || 0));
        State.cart[id] = next;
        if (isNewInCart || State.cartSelection[id] === undefined) State.cartSelection[id] = true;
      });
      saveStorage(); renderAll();
      showNotice(`Đã thêm ${added} sản phẩm vào giỏ hàng.`, `Added ${added} items to your bag.`);
      nbTriggerCartBump();
    }
    function nbAddPlan(ids) { const c = {}; ids.forEach(id => { c[id] = (c[id] || 0) + 1; }); nbAddCounts(c); }
    function nbAddWeek() { if (State.weekPlan) nbAddCounts(State.weekPlan.usage); }

    function nbMealPlanHtml(res) {
      const avoid = res.allergens || [];
      const plan = nbMealPlan(res.target, res.goal, avoid, null);
      const box = "mt-5 rounded-2xl border border-[#dce2d4] bg-[#eef2e8] p-6";
      if (!plan) return `<div class="${box} text-sm text-[#526348]">${nbT("Chưa đủ món có dữ liệu dinh dưỡng (và không chứa chất bạn dị ứng) để lập thực đơn.", "Not enough products with nutrition data (free of your allergens) to build a menu.")}</div>`;
      const goalName = { lose: tr("Giảm cân nhẹ", "Gentle fat loss"), keep: tr("Giữ cân", "Maintain"), gain: tr("Tăng cơ", "Build muscle") }[res.goal];
      const cost = plan.set.reduce((s, p) => s + nbExpiryInfo(p).effectivePrice, 0);
      const week = State.weekPlan;
      const weekCost = week ? Object.entries(week.usage).reduce((s, [id, q]) => { const p = State.products.find(x => x.id === Number(id)); return s + (p ? nbExpiryInfo(p).effectivePrice * q : 0); }, 0) : 0;
      return `<div class="${box}"><h3 class="text-base font-semibold text-[#234d38]">${nbSvg("bowl", "size-4 inline-block align-middle")} ${nbT("Thực đơn gợi ý 1 ngày", "Suggested 1-day menu")} · ${esc(goalName)}</h3>
        <p class="mt-1 text-xs text-[#526348]">${nbT(`Mục tiêu ${res.target} kcal/ngày · thực đơn ≈ ${plan.kcal} kcal, ${plan.pro.toFixed(0)}g đạm · ${money(cost)}`, `Target ${res.target} kcal/day · menu ≈ ${plan.kcal} kcal, ${plan.pro.toFixed(0)}g protein · ${money(cost)}`)}</p>
        <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">${plan.set.map(p => `<div class="flex items-center justify-between rounded-xl border border-[#dce2d4] bg-white p-3.5"><div><a href="#/products/${p.id}" onclick="navigate('detail', ${p.id})" class="text-sm font-semibold text-[#234d38] hover:underline">${pname(p)}</a><p class="text-xs text-[#526348]">${fmtNum(p.calories_kcal)} kcal · ${fmtNum(p.protein_g)}g ${nbT("đạm", "protein")}</p></div><span class="text-xs font-semibold text-[#234d38]">${money(nbExpiryInfo(p).effectivePrice)}</span></div>`).join("")}</div>
        <button onclick="nbAddPlan(${JSON.stringify(plan.set.map(p => p.id))})" class="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#173a29] transition-colors">+ ${nbT("Thêm cả thực đơn vào giỏ", "Add the whole menu to bag")}</button>
        ${week && week.days.length ? `
        <details class="mt-6 rounded-xl border border-[#dce2d4] bg-white p-4">
          <summary class="cursor-pointer text-sm font-semibold text-[#234d38] flex items-center gap-1.5">${nbSvg("calendar", "size-4 text-[#234d38]")} <span>${nbT("Thực đơn 7 ngày (đa dạng món, không trùng liên tục)", "7-day menu (varied, avoids repeats)")}</span></summary>
          <ol class="mt-3 space-y-3 text-xs text-[#434f3d]">${week.days.map((d, i) => `<li><b class="text-[#234d38]">${nbT("Ngày", "Day")} ${i + 1}</b> · ${d.kcal} kcal · ${d.pro.toFixed(0)}g ${nbT("đạm", "protein")}<br>${d.set.map(p => pname(p)).join(" · ")}</li>`).join("")}</ol>
          <p class="mt-3 text-xs text-[#526348]">${nbT("Tổng chi phí ước tính", "Estimated total")}: <b>${money(weekCost)}</b></p>
          <button onclick="nbAddWeek()" class="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] px-5 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">+ ${nbT("Thêm cả tuần vào giỏ (theo tồn kho)", "Add the whole week to bag (stock permitting)")}</button>
        </details>` : ""}
        <p class="mt-3 text-xs leading-5 text-[#526348]">${nbT("Chỉ mang tính tham khảo, không thay thế tư vấn của bác sĩ hoặc chuyên gia dinh dưỡng.", "For reference only; not a substitute for advice from a doctor or dietitian.")}</p></div>`;
    }

    function nbSpatialRingSvg(pct, strokeHex, glowRgba, centerText, subText = "") {
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
      const r = 34;
      const circ = 2 * Math.PI * r;
      const offset = circ * (1 - clamped / 100);
      return `
        <div class="nb-ring-3d-wrap relative inline-flex items-center justify-center size-20 shrink-0" style="--nb-ring-glow:${glowRgba}">
          <svg class="size-20 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
            <circle cx="42" cy="42" r="${r}" fill="none" stroke="rgba(35,77,56,0.1)" stroke-width="7.5"/>
            <circle class="nb-ring-progress" cx="42" cy="42" r="${r}" fill="none" stroke="${strokeHex}" stroke-width="7.5" stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
            <span class="text-sm font-extrabold text-[#173727] font-heading tabular-nums">${centerText}</span>
            ${subText ? `<span class="text-[9px] font-bold text-[#526348]">${subText}</span>` : ""}
          </div>
        </div>
      `;
    }

    function renderHealth() {
      const f = State.healthForm || State.health || {};
      const res = State.healthResult;
      const age = f.age ?? 26, sex = f.sex || "female", height = f.height ?? 162, weight = f.weight ?? 56;
      const act = String(f.activity ?? 1.55), goal = f.goal || "keep";
      const mine = Array.isArray(f.allergens) ? f.allergens : nbUserAllergens();
      const opt = (v, cur, label) => `<option value="${v}" ${String(cur) === String(v) ? "selected" : ""}>${label}</option>`;
      return `
    <div class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Công cụ tính BMI, BMR, TDEE & Cân nặng lý tưởng", "Health Calculator: BMI, BMR, TDEE & Ideal Weight")}</h1>
      <p class="mt-2 mb-7 text-sm text-[#526348]">${nbT("Ước tính nhu cầu năng lượng hàng ngày và gợi ý thực đơn từ các món đang bán. Lưu vào hồ sơ để cửa hàng tự cảnh báo dị ứng và gợi ý món hợp mục tiêu.", "Estimate daily energy needs and get menus from products in stock. Save to your profile to get allergen warnings and goal-matched suggestions.")}</p>
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onsubmit="calculateHealthMetrics(event)" class="nb-glass-card nb-specular-edge lg:col-span-5 rounded-3xl border border-[#dce2d4] bg-white/90 p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-xs font-medium mb-1">${nbT("Tuổi", "Age")}</label><input id="h_age" type="number" min="18" max="100" value="${Number(age)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Giới tính", "Sex")}</label><select id="h_sex" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm">${opt("female", sex, tr("Nữ", "Female"))}${opt("male", sex, tr("Nam", "Male"))}</select></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Chiều cao (cm)", "Height (cm)")}</label><input id="h_height" type="number" min="120" max="230" value="${Number(height)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Cân nặng (kg)", "Weight (kg)")}</label><input id="h_weight" type="number" min="30" max="220" step="0.1" value="${Number(weight)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
          </div>
          <div>
            <label class="block text-xs font-medium mb-1">${nbT("Mức độ vận động", "Activity level")}</label>
            <select id="h_act" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm">
              ${opt("1.2", act, tr("Ít vận động (Làm việc văn phòng)", "Sedentary (Office job)"))}
              ${opt("1.375", act, tr("Vận động nhẹ (Tập 1–3 ngày/tuần)", "Lightly active (1–3 days/week)"))}
              ${opt("1.55", act, tr("Vận động vừa (Tập 3–5 ngày/tuần)", "Moderately active (3–5 days/week)"))}
              ${opt("1.725", act, tr("Vận động nhiều (Tập 6–7 ngày/tuần)", "Very active (6–7 days/week)"))}
            </select>
          </div>
          <div><label class="block text-xs font-medium mb-1">${nbT("Mục tiêu", "Goal")}</label>
            <select id="h_goal" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm">${opt("lose", goal, tr("Giảm cân nhẹ", "Gentle fat loss"))}${opt("keep", goal, tr("Giữ cân", "Maintain"))}${opt("gain", goal, tr("Tăng cơ", "Build muscle"))}</select></div>
          <fieldset>
            <legend class="mb-2 block text-xs font-medium">${nbSvg('warn')} ${nbT("Tôi dị ứng / cần tránh", "I am allergic to / avoid")}</legend>
            <div class="flex flex-wrap gap-2">${Object.entries(NB_ALLERGENS).map(([k, a]) => `<label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#dce2d4] bg-[#f6f8f1] px-3.5 py-2 text-xs"><input type="checkbox" class="h_allergen size-4" value="${k}" ${mine.includes(k) ? "checked" : ""}> ${esc(tr(a.vi, a.en))}</label>`).join("")}</div>
          </fieldset>
          <button data-nb-magnetic type="submit" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#234d38] py-3.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors cursor-pointer">${nbT("Tính chỉ số sức khỏe", "Calculate estimates")}</button>
          <p class="text-xs leading-5 text-[#526348]">${nbT("Công thức Mifflin–St Jeor; BMI theo ngưỡng người châu Á. Dành cho người trưởng thành khỏe mạnh, không thay thế tư vấn y tế (đặc biệt nếu bạn mang thai, có bệnh nền hoặc rối loạn ăn uống).", "Mifflin–St Jeor equation; Asian BMI cut-offs. For healthy adults, not medical advice (especially if pregnant, with a medical condition, or an eating disorder).")}</p>
        </form>

        <div class="lg:col-span-7">
          ${res ? `
            <div class="nb-glass-card nb-specular-edge nb-reveal-3d rounded-3xl border border-[#234d38]/10 bg-[#fafaf5] p-5 sm:p-6">
              ${(() => {
                const bmiVal = Number(res.bmi) || 21;
                const bmiPct = Math.min(100, Math.round((bmiVal / 35) * 100));
                const bmiColor = bmiVal < 18.5 ? "#0284c7" : bmiVal < 23 ? "#16a34a" : bmiVal < 25 ? "#ea580c" : "#dc2626";
                const bmiGlow = bmiVal < 18.5 ? "rgba(2,132,199,0.28)" : bmiVal < 23 ? "rgba(22,163,74,0.28)" : "rgba(234,88,12,0.28)";
                const tdeePct = res.tdee ? Math.min(100, Math.round((res.target / res.tdee) * 85)) : 80;
                return `
                  <div class="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="nb-spatial-ring-card rounded-2xl p-4 flex items-center gap-4" style="--nb-ring-glow:${bmiGlow}">
                      ${nbSpatialRingSvg(bmiPct, bmiColor, bmiGlow, `<span data-nb-animate-num="${res.bmi}" data-nb-decimals="1">${res.bmi}</span>`, "BMI")}
                      <div class="min-w-0">
                        <p class="text-xs font-bold uppercase tracking-wider text-[#526348]">${nbT("Chỉ số hình thể", "Body Mass Index")}</p>
                        <p class="mt-0.5 text-base font-extrabold text-[#173727] font-heading">${esc(res.bmiLabel)}</p>
                        <p class="text-xs text-[#526348] tabular-nums">${nbT("Lý tưởng", "Ideal")}: <b>${res.idealMin}–${res.idealMax} kg</b></p>
                      </div>
                    </div>
                    <div class="nb-spatial-ring-card rounded-2xl p-4 flex items-center gap-4" style="--nb-ring-glow:rgba(35,77,56,0.26)">
                      ${nbSpatialRingSvg(tdeePct, "#234d38", "rgba(35,77,56,0.26)", `<span data-nb-animate-num="${res.target}" data-nb-decimals="0">${res.target}</span>`, "kcal")}
                      <div class="min-w-0">
                        <p class="text-xs font-bold uppercase tracking-wider text-[#526348]">${nbT("Mục tiêu năng lượng / ngày", "Daily Calorie Target")}</p>
                        <p class="mt-0.5 text-sm font-bold text-[#234d38] tabular-nums">TDEE: <span data-nb-animate-num="${res.tdee}" data-nb-decimals="0">${res.tdee}</span> · BMR: <span data-nb-animate-num="${res.bmr}" data-nb-decimals="0">${res.bmr}</span></p>
                        <p class="text-xs text-[#526348] tabular-nums">${nbT("Đạm", "Pro")}: <b>${res.proLow}–${res.proHigh}g</b> · ${nbT("Nước", "Water")}: <b>${res.waterL}L</b></p>
                      </div>
                    </div>
                  </div>
                `;
              })()}
              <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <div class="nb-metric-card-3d rounded-2xl p-4 sm:p-5"><p class="text-xs font-medium text-[#526348]">BMI</p><p class="mt-1.5 text-2xl font-bold font-heading text-[#234d38] tabular-nums" data-nb-animate-num="${res.bmi}" data-nb-decimals="1">${res.bmi}</p><p class="text-xs font-semibold text-[#648358]">${esc(res.bmiLabel)}</p></div>
                <div class="nb-metric-card-3d rounded-2xl p-4 sm:p-5"><p class="text-xs font-medium text-[#526348]">BMR</p><p class="mt-1.5 text-2xl font-bold font-heading text-[#234d38] tabular-nums"><span data-nb-animate-num="${res.bmr}" data-nb-decimals="0">${res.bmr}</span> <span class="text-xs font-normal">kcal</span></p></div>
                <div class="nb-metric-card-3d rounded-2xl p-4 sm:p-5"><p class="text-xs font-medium text-[#526348]">TDEE</p><p class="mt-1.5 text-2xl font-bold font-heading text-[#234d38] tabular-nums"><span data-nb-animate-num="${res.tdee}" data-nb-decimals="0">${res.tdee}</span> <span class="text-xs font-normal">kcal</span></p></div>
                <div class="nb-metric-card-3d rounded-2xl p-4 sm:p-5"><p class="text-xs font-medium text-[#526348]">${nbT("Cân nặng lý tưởng", "Ideal weight")}</p><p class="mt-1.5 text-lg sm:text-xl font-bold font-heading text-[#234d38] tabular-nums">${res.idealMin}–${res.idealMax} kg</p></div>
              </div>
            </div>
            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg("target", "size-3.5 inline-block align-middle")} ${nbT("Mục tiêu năng lượng", "Calorie target")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums"><span data-nb-animate-num="${res.target}" data-nb-decimals="0">${res.target}</span> kcal</p>${res.floored ? `<p class="mt-1 text-xs text-amber-700">${nbT("Đã nâng lên mức tối thiểu an toàn.", "Raised to a safe minimum.")}</p>` : ""}</div>
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg('bicep')} ${nbT("Đạm gợi ý / ngày", "Protein / day")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums">${res.proLow}–${res.proHigh} g</p></div>
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg("droplet", "size-3.5 inline-block align-middle")} ${nbT("Nước gợi ý / ngày", "Water / day")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums"><span data-nb-animate-num="${res.waterL}" data-nb-decimals="1">${res.waterL}</span> L</p></div>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-2.5">
              ${NB_AUTH_USER && NB_AUTH_ROLE !== "seller" ? `<button onclick="saveHealthProfile()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] bg-white px-5 py-2.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbSvg("check", "size-4 inline-block align-middle")} ${nbT("Lưu vào hồ sơ (dùng để cảnh báo dị ứng & gợi ý món)", "Save to profile (used for allergen warnings & suggestions)")}</button>` : ""}
              <button type="button" onclick="printHealthPlan()" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#193a2a] transition-colors shadow-xs">
                ${nbSvg("printer", "size-4")} ${tr("In / Lưu PDF Thực đơn & Chỉ số", "Print / Save PDF Health Plan", "打印 / 保存健康档案PDF", "PDF 저장 / 인쇄", "PDF保存・印刷")}
              </button>
            </div>
            ${nbMealPlanHtml(res)}
          ` : `<div class="rounded-2xl border border-[#dce2d4] bg-white p-10 text-center text-sm text-[#526348]">${nbT("Bấm 'Tính chỉ số sức khỏe' để xem ước tính BMI, BMR, TDEE và thực đơn gợi ý.", "Press 'Calculate estimates' to see BMI, BMR, TDEE and a suggested menu.")}</div>`}
        </div>
      </div>
    </div>`;
    }

    function calculateHealthMetrics(e) {
      e.preventDefault();
      const num = id => Number(document.getElementById(id).value);
      const age = num("h_age"), hCm = num("h_height"), wKg = num("h_weight"), act = num("h_act");
      const sex = document.getElementById("h_sex").value;
      const goal = document.getElementById("h_goal").value;
      const allergens = Array.from(document.querySelectorAll(".h_allergen:checked")).map(x => x.value);
      if (!(age >= 18 && age <= 100 && hCm >= 120 && hCm <= 230 && wKg >= 30 && wKg <= 220)) {
        showNotice("Vui lòng nhập số đo hợp lệ (tuổi 18–100, cao 120–230 cm, nặng 30–220 kg).", "Please enter valid measurements.", true);
        return;
      }
      const hM = hCm / 100;
      const bmiNum = wKg / (hM * hM);
      const bmr = Math.round(10 * wKg + 6.25 * hCm - 5 * age + (sex === "male" ? 5 : -161));
      const tdee = Math.round(bmr * act);
      let target = Math.round(tdee * ({ lose: 0.85, keep: 1, gain: 1.1 }[goal] || 1));
      const floor = sex === "male" ? 1500 : 1200;
      const floored = target < floor;
      if (floored) target = floor;
      const bmiLabel = bmiNum < 18.5 ? tr("Thiếu cân", "Underweight") : bmiNum < 23 ? tr("Cân đối", "Normal") : bmiNum < 25 ? tr("Thừa cân", "Overweight") : tr("Béo phì", "Obese");
      const perKg = { lose: [1.2, 1.6], keep: [0.8, 1.2], gain: [1.6, 2.0] }[goal] || [0.8, 1.2];
      State.healthForm = { age, sex, height: hCm, weight: wKg, activity: act, goal, allergens };
      State.healthResult = {
        bmi: bmiNum.toFixed(1), bmr, tdee, bmiLabel, goal, target, floored, allergens,
        idealMin: (18.5 * hM * hM).toFixed(1), idealMax: (22.9 * hM * hM).toFixed(1),
        proLow: Math.round(wKg * perKg[0]), proHigh: Math.round(wKg * perKg[1]),
        waterL: (wKg * 0.033).toFixed(1)
      };
      State.avoid = allergens.slice();
      State.weekPlan = nbWeekPlan(target, goal, allergens);
      renderAll();
    }

    function printHealthPlan() {
      const res = State.healthResult;
      if (!res) {
        showNotice("Vui lòng tính chỉ số sức khỏe trước khi in.", "Please calculate health metrics first.", true);
        return;
      }
      const area = document.getElementById("nbPrintArea");
      if (!area) return;

      const userAllergens = nbUserAllergens();
      const allergenText = userAllergens.length ? userAllergens.map(k => (NB_ALLERGENS[k] && NB_ALLERGENS[k].vi) || k).join(", ") : "Không có";
      const plan = nbMealPlan(res.target, res.goal, res.allergens || [], null);
      const meals = plan && Array.isArray(plan.set) ? plan.set : [];
      const totalKcal = meals.reduce((s, m) => s + (Number(m.calories_kcal) || 0), 0);
      const totalPro = meals.reduce((s, m) => s + (Number(m.protein_g) || 0), 0);
      const totalPrice = meals.reduce((s, m) => s + (Number(nbExpiryInfo(m).effectivePrice) || 0), 0);

      area.innerHTML = `
        <article class="nb-slip" style="max-width: 100%; margin: 0 auto; padding: 4px 0; font-family: system-ui, sans-serif; color: #1c2e24; background: #fff;">
          <div style="border-bottom: 2px solid #234d38; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
              <h1 style="font-size: 18px; font-weight: 800; color: #234d38; margin: 0; text-transform: uppercase;">NourishBitfe Organics</h1>
              <p style="font-size: 11px; color: #526348; margin: 2px 0 0;">Hồ Sơ Sức Khỏe & Thực Đơn Dinh Dưỡng Cá Nhân</p>
            </div>
            <div style="text-align: right; font-size: 10px; color: #648358;">
              <p style="margin: 0;">Ngày in: ${new Date().toLocaleDateString('vi-VN')}</p>
            </div>
          </div>

          <!-- Chỉ số cơ thể -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 12px;">
            <div style="background: #f4f7f0; border: 1px solid #dce2d4; border-radius: 8px; padding: 6px; text-align: center;">
              <div style="font-size: 10px; color: #526348;">BMI</div>
              <div style="font-size: 14px; font-weight: 700; color: #234d38;">${res.bmi}</div>
              <div style="font-size: 9px; color: #648358;">${esc(res.bmiLabel)}</div>
            </div>
            <div style="background: #f4f7f0; border: 1px solid #dce2d4; border-radius: 8px; padding: 6px; text-align: center;">
              <div style="font-size: 10px; color: #526348;">BMR</div>
              <div style="font-size: 14px; font-weight: 700; color: #234d38;">${res.bmr} <span style="font-size: 9px;">kcal</span></div>
            </div>
            <div style="background: #f4f7f0; border: 1px solid #dce2d4; border-radius: 8px; padding: 6px; text-align: center;">
              <div style="font-size: 10px; color: #526348;">TDEE</div>
              <div style="font-size: 14px; font-weight: 700; color: #234d38;">${res.tdee} <span style="font-size: 9px;">kcal</span></div>
            </div>
            <div style="background: #f4f7f0; border: 1px solid #dce2d4; border-radius: 8px; padding: 6px; text-align: center;">
              <div style="font-size: 10px; color: #526348;">Cân lý tưởng</div>
              <div style="font-size: 12px; font-weight: 700; color: #234d38;">${res.idealMin}–${res.idealMax} kg</div>
            </div>
          </div>

          <!-- Mục tiêu khuyến nghị -->
          <div style="background: #eef3ea; border-radius: 8px; padding: 8px 10px; margin-bottom: 12px; font-size: 11px; display: flex; justify-content: space-between;">
            <div><b>Mục tiêu Kcal:</b> <span style="color: #ea580c; font-weight: bold;">${res.target} kcal/ngày</span></div>
            <div><b>Đạm khuyến nghị:</b> ${res.proLow}–${res.proHigh} g/ngày</div>
            <div><b>Nước uống:</b> ${res.waterL} L/ngày</div>
          </div>

          <div style="font-size: 10px; color: #c2410c; margin-bottom: 10px; background: #fff7ed; padding: 5px 8px; border-radius: 6px; border: 1px solid #fed7aa;">
            <b>Dị ứng / Cần tránh:</b> ${esc(allergenText)}
          </div>

          <!-- Thực đơn gợi ý 1 ngày -->
          <h3 style="font-size: 12px; font-weight: 700; color: #234d38; margin: 0 0 6px; text-transform: uppercase;">Thực đơn gợi ý 1 ngày (Đạt chuẩn Calo & Dinh dưỡng)</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 10px;">
            <thead>
              <tr style="background: #234d38; color: #fff;">
                <th style="padding: 5px 6px; text-align: left; border-radius: 4px 0 0 0;">Bữa ăn</th>
                <th style="padding: 5px 6px; text-align: left;">Món ăn</th>
                <th style="padding: 5px 6px; text-align: right;">Kcal</th>
                <th style="padding: 5px 6px; text-align: right;">Đạm</th>
                <th style="padding: 5px 6px; text-align: right; border-radius: 0 4px 0 0;">Giá</th>
              </tr>
            </thead>
            <tbody>
              ${meals.map((m, idx) => `
                <tr style="border-bottom: 1px solid #e2e8dc; background: ${idx % 2 === 0 ? '#fff' : '#fcfdfb'};">
                  <td style="padding: 6px; font-weight: 600; color: #234d38;">${['Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Bữa phụ'][idx] || `Bữa ${idx + 1}`}</td>
                  <td style="padding: 6px;">${pname(m)}</td>
                  <td style="padding: 6px; text-align: right; color: #ea580c; font-weight: 600;">${m.calories_kcal || 0}</td>
                  <td style="padding: 6px; text-align: right;">${m.protein_g || 0}g</td>
                  <td style="padding: 6px; text-align: right; font-weight: 600;">${money(nbExpiryInfo(m).effectivePrice)}</td>
                </tr>
              `).join("")}
              <tr style="background: #f0f4ec; font-weight: 700; border-top: 2px solid #234d38;">
                <td colspan="2" style="padding: 6px; color: #234d38;">TỔNG CỘNG 1 NGÀY:</td>
                <td style="padding: 6px; text-align: right; color: #ea580c;">${Math.round(totalKcal)} kcal</td>
                <td style="padding: 6px; text-align: right;">${totalPro.toFixed(0)}g</td>
                <td style="padding: 6px; text-align: right; color: #234d38;">${money(totalPrice)}</td>
              </tr>
            </tbody>
          </table>

          <div style="font-size: 9px; color: #64748b; line-height: 1.4; border-top: 1px dashed #cbd5e1; padding-top: 6px; margin-top: 8px;">
            * Lưu ý: Các chỉ số và thực đơn mang tính chất ước tính dinh dưỡng hỗ trợ mục tiêu Eat Clean. Hãy lắng nghe cơ thể và tham khảo ý kiến chuyên gia dinh dưỡng khi cần thiết.
          </div>
        </article>
      `;

      document.body.classList.add("nb-printing");
      const cleanup = () => {
        document.body.classList.remove("nb-printing");
        area.innerHTML = "";
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      setTimeout(() => window.print(), 50);
    }

    async function saveHealthProfile() {
      const r = State.healthResult, f = State.healthForm;
      if (!r || !f || !NB_AUTH_USER) return;
      const health = {
        age: f.age, sex: f.sex, height: f.height, weight: f.weight, activity: f.activity, goal: f.goal,
        allergens: f.allergens, bmi: Number(r.bmi), tdee: r.tdee, target: r.target,
        saved_at: new Date().toISOString()
      };
      const { error } = await NB_SUPABASE.from("nb2_profiles")
        .update({ health, updated_at: new Date().toISOString() }).eq("id", NB_AUTH_USER.id);
      if (error) { nbFail(error); return; }
      State.health = health;
      showNotice("Đã lưu hồ sơ sức khỏe. Cửa hàng sẽ cảnh báo dị ứng và gợi ý món hợp mục tiêu của bạn.", "Health profile saved. The shop will now warn about allergens and suggest goal-matched items.");
      renderAll();
    }

    // ---- Trợ lý dinh dưỡng: trả lời từ DỮ LIỆU THẬT của cửa hàng (không dùng số liệu viết sẵn) ----
    const NB_MEAT_WORDS = ["gà", "chicken", "cá", "fish", "salmon", "tôm", "shrimp", "thịt", "beef", "bò", "pork", "heo", "mật ong", "honey"];
    function nbIsVegan(p) {
      if (nbAllergens(p).some(k => ["fish", "shellfish", "dairy", "egg"].includes(k))) return false;
      const t = `${p.name_vi} ${p.name_en} ${p.ingredients_vi} ${p.ingredients_en}`.toLowerCase();
      return !NB_MEAT_WORDS.some(w => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u").test(t));
    }

    function nbAdviceReply(q) {
      const low = q.toLowerCase();
      const grab = re => { const m = low.match(re); return m ? Number(m[1].replace(",", ".")) : null; };
      let maxKcal = grab(/(?:dưới|ít hơn|under|below|低于|少于|小于|<|이하|미만|以下|未満)\s*(\d{2,4})\s*(?:kcal|calo|cal|千卡|大卡|卡路里|칼로리|キロカロリー)?/i);
      let minPro = grab(/(?:trên|từ|over|above|at least|高于|多于|至少|>|이상|以上)\s*(\d{1,3})\s*g\s*(?:đạm|protein|蛋白质|蛋白|단백질|タンパク質)?/i);
      if (minPro === null && /(đạm|protein|tăng cơ|muscle|高蛋白|增肌|蛋白质|고단백|근육|단백질|高タンパク|筋肉|プロテイン)/i.test(low)) minPro = 20;

      let maxPrice = grab(/(?:dưới|under|below|低于|少于|이하|以下)\s*(\d{2,3})\s*(?:k\b|nghìn|ngàn|千|천|万)/i);
      if (maxPrice !== null) maxPrice *= 1000;
      const wantFiber = /(chất xơ|\bxơ\b|fiber|fibre|膳食纤维|高纤|纤维|식이섬유|섬유질|食物繊維|ファイバー)/i.test(low);
      const lowSugar = /(ít đường|low sugar|giảm đường|低糖|无糖|低卡|少糖|저당|저칼로리|低糖質|低カロリー)/i.test(low);
      const vegan = /(chay|vegan|thuần thực vật|plant-based|素食|全素|纯素|비건|채식|ヴィーガン|ベジタリアン)/i.test(low);
      const avoid = new Set(nbUserAllergens());
      if (/(dị ứng|không ăn|tránh|allerg|avoid|without|알레르기|제외|アレルギー|除外)/i.test(low)) {
        Object.keys(NB_ALLERGENS).forEach(k => { if (NB_ALLERGENS[k].kw.some(w => low.includes(w))) avoid.add(k); });
      }
      const filtered = !!(maxKcal || minPro || maxPrice || wantFiber || lowSugar || vegan);
      let list = State.products.filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && nbExpiryInfo(p).status !== "expired" && !nbAllergens(p).some(k => avoid.has(k)));
      let missing = 0;
      const needs = (cond) => { list = list.filter(p => { const ok = cond(p); if (ok === null) { missing++; return false; } return ok; }); };
      if (maxKcal) needs(p => p.calories_kcal === null ? null : Number(p.calories_kcal) <= maxKcal);
      if (minPro) needs(p => p.protein_g === null ? null : Number(p.protein_g) >= minPro);
      if (wantFiber) needs(p => p.fiber_g === null ? null : Number(p.fiber_g) >= 5);
      if (lowSugar) needs(p => p.sugar_g === null ? null : Number(p.sugar_g) <= 5);
      if (maxPrice) list = list.filter(p => nbExpiryInfo(p).effectivePrice <= maxPrice);
      if (vegan) list = list.filter(nbIsVegan);
      const rank = { A: 0, B: 1, C: 2, D: 3 };
      list.sort((a, b) => {
        if (minPro) return (Number(b.protein_g) || 0) - (Number(a.protein_g) || 0);
        if (maxKcal) return (Number(a.calories_kcal) || 0) - (Number(b.calories_kcal) || 0);
        if (wantFiber) return (Number(b.fiber_g) || 0) - (Number(a.fiber_g) || 0);
        return (rank[nbNutri(a)] ?? 9) - (rank[nbNutri(b)] ?? 9) || nbExpiryInfo(a).effectivePrice - nbExpiryInfo(b).effectivePrice;
      });
      const top = list.slice(0, 3);
      const line = p => `<b><a href="#/products/${p.id}" onclick="navigate('detail', ${p.id})" class="underline">${pname(p)}</a></b> (${p.calories_kcal === null ? "?" : fmtNum(p.calories_kcal)} kcal, ${p.protein_g === null ? "?" : fmtNum(p.protein_g)}g ${tr("đạm", "protein")}, ${money(nbExpiryInfo(p).effectivePrice)})`;
      const avoidTxt = avoid.size ? ` ${tr("Đã loại các món có", "Excluded items containing")}: ${nbAllergenNames(Array.from(avoid))}.` : "";
      const tail = `<br><span class="text-xs opacity-80">${tr("Số liệu lấy từ thông tin người bán đang công bố; chỉ mang tính tham khảo, không thay thế tư vấn y tế.", "Based on seller-supplied data; for reference only, not medical advice.")}</span>`;
      if (!top.length) {
        return {
          vi: (filtered ? "Hiện chưa có món nào đang bán khớp tất cả yêu cầu của bạn." : "Hiện chưa có món nào phù hợp để gợi ý.") + (missing ? ` Một số món chưa có dữ liệu dinh dưỡng nên không xét được.` : "") + avoidTxt + " Bạn thử nới điều kiện (calo cao hơn, bỏ lọc giá...) nhé." + tail,
          en: (filtered ? "No product in stock matches all of your requirements right now." : "No product available to suggest right now.") + (missing ? " Some items lack nutrition data so they could not be checked." : "") + avoidTxt + " Try relaxing the filters (higher calories, no price limit...)." + tail,
          zh: (filtered ? "当前在售商品中暂无完全符合您要求的餐品。" : "当前暂无可推荐的合适餐品。") + (missing ? " 部分餐品暂无完整营养数据。" : "") + avoidTxt + " 您可以尝试放宽筛选条件（如提高热量限制或取消价格筛选）。" + tail,
          ko: (filtered ? "현재 판매 중인 상품 중 모든 조건에 부합하는 메뉴가 없습니다." : "현재 추천해 드릴 적절한 메뉴가 없습니다.") + (missing ? " 일부 상품의 영양 정보가 등록되지 않았습니다." : "") + avoidTxt + " 필터 조건을 완화해 보세요." + tail,
          ja: (filtered ? "現在販売中の商品の中で、すべての条件に一致するメニューが見つかりませんでした。" : "現在おすすめできる適切なメニューがありません。") + (missing ? " 一部商品の栄養データが未登録です。" : "") + avoidTxt + " 条件を少し緩めて再度お試しください。" + tail
        };
      }
      const head = filtered ? [
        "Các món đang bán khớp yêu cầu của bạn:",
        "Items in stock that match your request:",
        "符合您要求的在售推荐餐品：",
        "요청하신 조건에 부합하는 판매 중 추천 메뉴:",
        "ご希望の条件に合うおすすめメニュー："
      ] : [
        "Gợi ý theo điểm dinh dưỡng cao nhất đang có:",
        "Top picks by nutrition grade in stock:",
        "按综合营养评分推荐的精选餐品：",
        "종합 영양 등급이 높은 추천 메뉴:",
        "総合栄養評価の高いおすすめメニュー："
      ];
      const body = "<br>" + top.map((p, i) => `${i + 1}. ${line(p)}`).join("<br>");
      return {
        vi: head[0] + body + avoidTxt + tail,
        en: head[1] + body + avoidTxt + tail,
        zh: head[2] + body + avoidTxt + tail,
        ko: head[3] + body + avoidTxt + tail,
        ja: head[4] + body + avoidTxt + tail
      };
    }

    function submitAdviceChat(e) {
      if (e.preventDefault) e.preventDefault();
      const inp = document.getElementById("adviceInput");
      const q = inp.value.trim().slice(0, 300);
      if (!q) return;
      State.adviceMessages.push({ role: "user", vi: esc(q), en: esc(q), zh: esc(q), ko: esc(q), ja: esc(q) });
      const r = nbAdviceReply(q);
      State.adviceMessages.push({ role: "assistant", vi: r.vi, en: r.en, zh: r.zh || r.en || r.vi, ko: r.ko || r.en || r.vi, ja: r.ja || r.en || r.vi });
      renderAll();
    }

    // ============================================================================
    // V2-C. GIỎ HÀNG, THANH TOÁN, ĐƠN HÀNG, NGƯỜI BÁN
    // ============================================================================
    function nbPricing(items) {
      const subtotal = items.reduce((s, i) => s + i.price_vnd * i.quantity, 0);
      const st = State.settings;
      let fee = items.length === 0 ? 0 : (subtotal >= st.free_shipping_min ? 0 : st.shipping_fee), discount = 0;
      const c = State.coupon && State.couponInfo && State.couponInfo.ok ? State.couponInfo : null;
      if (c && subtotal >= c.min_subtotal) {
        if (c.kind === "freeship") fee = 0;
        else if (c.kind === "percent") discount = Math.min(subtotal, Math.round(subtotal * c.value / 100));
        else if (c.kind === "fixed") discount = Math.min(subtotal, c.value);
      }
      return { subtotal, fee, discount, total: subtotal + fee - discount };
    }

    async function applyCoupon() {
      const code = (document.getElementById("cp_code").value || "").trim().toUpperCase();
      if (!code) { State.coupon = null; State.couponInfo = null; renderAll(); return; }
      const sub = getCartItems().filter(i => i.selected).reduce((s, i) => s + i.price_vnd * i.quantity, 0);
      try {
        const r = await nbRpc("nb2_check_coupon", { p_code: code, p_subtotal: sub });
        if (!r || !r.ok) {
          const msg = {
            invalid: ["Mã giảm giá không hợp lệ.", "Invalid coupon code."],
            expired: ["Mã giảm giá đã hết hạn.", "This coupon has expired."],
            used_up: ["Mã giảm giá đã hết lượt dùng.", "This coupon has no uses left."],
            min_subtotal: ["Mã này áp dụng cho đơn từ " + money(r && r.min_subtotal) + ".", "This code needs a subtotal of " + money(r && r.min_subtotal) + "."],
            first_order_only: ["Mã này chỉ dùng cho đơn hàng đầu tiên.", "This code is for your first order only."]
          }[r && r.reason] || ["Mã giảm giá không dùng được.", "Coupon cannot be used."];
          State.coupon = null; State.couponInfo = null; renderAll();
          showNotice(msg[0], msg[1], true);
          return;
        }
        State.coupon = r.code; State.couponInfo = r; renderAll();
        showNotice("Đã áp dụng mã " + r.code, "Applied " + r.code);
        nbSpawnConfetti(document.getElementById("cp_code"));
      } catch (e) { nbFail(e); }
    }

        function nbDefaultDeliverySlotByHour() {
      const d = new Date();
      const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
      const vnDate = new Date(utc + (7 * 3600000));
      const h = vnDate.getHours();
      if (h < 9) return "morning";
      if (h < 13) return "lunch";
      if (h < 18) return "evening";
      return "morning";
    }

    const DELIVERY_SLOTS = [
      { id: "morning", vi: "Sáng (08:00 – 10:00)", en: "Morning (08:00 – 10:00)", zh: "早间 (08:00 – 10:00)", ko: "오전 (08:00 – 10:00)", ja: "午前 (08:00 – 10:00)" },
      { id: "lunch", vi: "Trưa (11:00 – 13:00)", en: "Lunch (11:00 – 13:00)", zh: "午间 (11:00 – 13:00)", ko: "점심 (11:00 – 13:00)", ja: "昼 (11:00 – 13:00)" },
      { id: "evening", vi: "Chiều tối (17:00 – 19:00)", en: "Evening (17:00 – 19:00)", zh: "晚间 (17:00 – 19:00)", ko: "저녁 (17:00 – 19:00)", ja: "夕方・夜 (17:00 – 19:00)" }
    ];

    function renderCheckout() {
      if (!State.deliverySlotManual) {
        State.deliverySlot = nbDefaultDeliverySlotByHour();
      }
      const selected = getCartItems().filter(i => i.selected);
      if (!selected.length) return renderCart();
      const pr = nbPricing(selected);
      const prof = State.profile;
      const pm = State.paymentMethod === "bank_transfer" ? "bank_transfer" : "cod";
      const field = (id, label, val, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" ${extra} value="${esc(val || "")}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>`;
      const payBtn = (key, label) => `<button type="button" onclick="State.paymentMethod='${key}';renderAll()" class="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center rounded-xl border px-4 sm:px-5 py-3 text-xs sm:text-sm font-medium transition-colors ${pm === key ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#d8dfcf] bg-white text-[#234d38]"}">${label}</button>`;
      return `
    <div class="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-16 pb-24 sm:pb-12">
      <!-- Thanh tiến trình 3 bước -->
      ${renderCheckoutSteps(3)}

      <a href="#/cart" onclick="navigate('cart')" class="mb-4 inline-flex min-h-[40px] items-center gap-2 text-xs sm:text-sm text-[#557448] hover:underline">← ${nbT("Quay lại giỏ hàng", "Back to your bag", "返回购物车")}</a>
      <h1 class="mb-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#234d38] font-heading">${nbT("Xác nhận thông tin & Thanh toán", "Checkout & Payment", "配送信息与付款确认")}</h1>
      <div class="grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] mt-6">
        <form onsubmit="submitCheckout(event)" class="space-y-6">
          <section class="rounded-2xl border border-[#dce2d4] bg-white p-6">
            <h2 class="mb-4 text-lg font-semibold text-[#234d38]">01. ${nbT("Người nhận", "Recipient")}</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              ${field("ck_name", nbT("Họ và tên *", "Full name *"), prof.display_name, "required maxlength=100")}
              ${field("ck_phone", nbT("Số điện thoại *", "Phone *"), prof.phone, 'required inputmode="tel" placeholder="09xx xxx xxx"')}
              <div class="sm:col-span-2">${field("ck_email", nbT("Email nhận thông báo", "Contact email"), prof.email, 'type="email"')}</div>
            </div>
          </section>
          <section class="rounded-2xl border border-[#dce2d4] bg-white p-6">
            <h2 class="mb-4 text-lg font-semibold text-[#234d38]">02. ${nbT("Giao hàng tại Việt Nam", "Delivery in Vietnam")}</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">${field("ck_addr", nbT("Số nhà, tên đường *", "Street address *"), prof.shipping_address_line1, "required maxlength=200")}</div>
              ${field("ck_ward", nbT("Phường / xã *", "Ward / commune *"), prof.shipping_ward, "required maxlength=100")}
              ${field("ck_dist", nbT("Quận / huyện *", "District *"), prof.shipping_district, "required maxlength=100")}
              ${field("ck_city", nbT("Tỉnh / thành phố *", "Province / city *"), prof.shipping_city, "required maxlength=100")}
              ${field("ck_postal", nbT("Mã bưu chính", "Postal code"), prof.shipping_postal_code, "maxlength=10")}
              <div class="sm:col-span-2">
                <label class="mb-2 block text-xs font-semibold text-[#234d38]">${nbSvg("clock", "size-3.5 inline-block mr-1 text-[#234d38]")} ${tr("Chọn khung giờ nhận hàng", "Preferred delivery time slot", "选择期望配送时段")}</label>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  ${DELIVERY_SLOTS.map(s => {
                    const active = (State.deliverySlot || "lunch") === s.id;
                    return `
                      <button type="button" onclick="State.deliverySlot='${s.id}';State.deliverySlotManual=true;renderAll()" class="group relative flex min-h-[50px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${active ? 'border-[#234d38] bg-[#edf4e7] ring-2 ring-[#234d38]/20 shadow-xs' : 'border-[#dce2d4] bg-[#fafaf6] hover:border-[#648358] hover:bg-white'}">
                        <span class="text-xs font-semibold ${active ? 'text-[#234d38] font-bold' : 'text-[#434f3d]'}">${tr(s.vi, s.en, s.zh, s.ko, s.ja)}</span>
                        <span class="flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${active ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#bac5b3] bg-white'}">
                          ${active ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                        </span>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
              <div class="sm:col-span-2">${field("ck_notes", nbT("Ghi chú giao hàng", "Delivery notes"), "", "maxlength=500")}</div>
              <label class="sm:col-span-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[#434f3d]"><input id="ck_save" type="checkbox" class="size-4" ${prof.shipping_address_line1 ? "" : "checked"}> ${nbT("Lưu thông tin này vào hồ sơ cho lần sau", "Save these details to my profile for next time")}</label>
            </div>
          </section>
          <section class="rounded-2xl border border-[#dce2d4] bg-white p-6">
            <h2 class="mb-4 text-lg font-semibold text-[#234d38]">03. ${nbT("Phương thức thanh toán", "Payment method")}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div onclick="State.paymentMethod='cod';renderAll()" 
                   class="nb-pay-card-3d group relative flex items-center justify-between gap-3 p-4 rounded-2xl border cursor-pointer ${pm === 'cod' ? 'nb-pay-card-active border-[#234d38] bg-[#edf4e7] ring-2 ring-[#234d38]/20' : 'border-[#dce2d4] bg-[#fafaf6] hover:border-[#648358] hover:bg-white'}">
                <div class="flex items-center gap-3">
                  <div class="flex size-10 items-center justify-center rounded-xl ${pm === 'cod' ? 'bg-[#234d38] text-white' : 'bg-[#e9eee2] text-[#234d38]'} transition-colors">
                    <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
                  </div>
                  <div>
                    <div class="text-xs sm:text-sm font-bold ${pm === 'cod' ? 'text-[#234d38]' : 'text-[#333e2f]'}">${nbT("Thanh toán khi nhận hàng (COD)", "Pay on delivery (COD)")}</div>
                    <div class="text-[11px] text-[#526348] mt-0.5">${nbT("Trả tiền mặt khi shipper giao", "Cash payment upon delivery")}</div>
                  </div>
                </div>
                <div class="flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${pm === 'cod' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#bac5b3] bg-white'}">
                  ${pm === 'cod' ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </div>
              </div>

              <div onclick="State.paymentMethod='bank_transfer';renderAll()" 
                   class="nb-pay-card-3d group relative flex items-center justify-between gap-3 p-4 rounded-2xl border cursor-pointer ${pm === 'bank_transfer' ? 'nb-pay-card-active border-[#234d38] bg-[#edf4e7] ring-2 ring-[#234d38]/20' : 'border-[#dce2d4] bg-[#fafaf6] hover:border-[#648358] hover:bg-white'}">
                <div class="flex items-center gap-3">
                  <div class="flex size-10 items-center justify-center rounded-xl ${pm === 'bank_transfer' ? 'bg-[#234d38] text-white' : 'bg-[#e9eee2] text-[#234d38]'} transition-colors">
                    ${nbSvg("bank", "size-5")}
                  </div>
                  <div>
                    <div class="text-xs sm:text-sm font-bold ${pm === 'bank_transfer' ? 'text-[#234d38]' : 'text-[#333e2f]'}">${nbT("Chuyển khoản ngân hàng", "Bank transfer")}</div>
                    <div class="text-[11px] text-[#526348] mt-0.5">${nbT("Quét mã VietQR tức thì", "Instant VietQR scan")}</div>
                  </div>
                </div>
                <div class="flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${pm === 'bank_transfer' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#bac5b3] bg-white'}">
                  ${pm === 'bank_transfer' ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </div>
              </div>
            </div>
            <p class="text-xs leading-6 text-[#526348]">${pm === "cod"
          ? nbT("Trả tiền mặt cho người giao hàng. Kho được giữ ngay khi bạn đặt; cửa hàng sẽ xác nhận đơn.", "Pay the courier in cash. Stock is reserved as soon as you order; the shop will confirm your order.")
          : nbT("Sau khi đặt, bạn sẽ thấy số tài khoản và nội dung chuyển khoản trong mục Đơn mua. Cửa hàng xác nhận khi nhận được tiền. Đơn chưa thanh toán có thể bị hủy.", "After ordering you will see the account number and transfer note under Your orders. The shop confirms once the money arrives. Unpaid orders may be cancelled.")}</p>
            <button id="ck_submit" type="submit" class="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#234d38] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors disabled:opacity-60">
              ${pm === "cod" ? nbT("Đặt hàng · Trả khi nhận hàng", "Place order · Pay on delivery") : nbT("Đặt hàng · Chuyển khoản", "Place order · Bank transfer")}
            </button>
          </section>
        </form>

        <aside class="h-fit w-full rounded-2xl border border-[#dce2d4] bg-[#f0f3e8] p-6">
          <h2 class="text-xl font-semibold text-[#234d38]">${nbT("Tóm tắt đơn hàng", "Order summary")}</h2>
          <div class="mt-4 border-b border-[#dce2d4] pb-4 space-y-3">
            ${selected.map(i => `
              <div class="flex items-center gap-3 text-xs">
                <img src="${imgSrc(i, 'thumb')}" alt="" loading="lazy" decoding="async" class="size-12 rounded-lg object-cover">
                <div class="flex-1"><p class="font-medium text-[#234d38]">${pname(i)}</p><p class="text-[#526348]">× ${i.quantity}</p></div>
                <span>${money(i.price_vnd * i.quantity)}</span>
              </div>`).join("")}
          </div>
          <div class="mt-4 space-y-2 text-sm text-[#526348]">
            <div class="flex justify-between"><span>${nbT("Tạm tính", "Subtotal")}</span><span>${money(pr.subtotal)}</span></div>
            <div class="flex justify-between"><span>${nbT("Phí giao hàng", "Delivery")}</span><span>${money(pr.fee)}</span></div>
            ${pr.discount ? `<div class="flex justify-between text-[#2f7d4f]"><span>${nbT("Giảm giá", "Discount")} (${esc(State.coupon)})</span><span>− ${money(pr.discount)}</span></div>` : ""}
            ${State.coupon && State.couponInfo && State.couponInfo.kind === "freeship" ? `<p class="text-[#2f7d4f]">${nbT("Miễn phí giao hàng", "Free delivery")} (${esc(State.coupon)})</p>` : ""}
          </div>
          <div class="mt-4 flex gap-2"><input id="cp_code" value="${esc(State.coupon || "")}" placeholder="${nbT("Mã giảm giá", "Coupon code")}" class="min-h-[44px] min-w-0 flex-1 rounded-full border border-[#d8dfcf] bg-white px-4 py-2 text-sm uppercase"><button type="button" onclick="applyCoupon()" class="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-4 sm:px-5 py-2 text-xs font-semibold text-white hover:bg-[#173a29] transition-colors">${nbT("Áp dụng", "Apply")}</button></div>
          
          <!-- Khay Chạm để áp dụng Voucher -->
          <div class="mt-2.5">
            <p class="text-[11px] font-semibold text-[#526348] mb-1.5 flex items-center gap-1">
              ${nbSvg('tag', 'size-3 text-[#ea580c]')}
              <span>${tr("Mã ưu đãi gợi ý (chạm để dùng):", "Suggested coupons (tap to apply):", "推荐优惠券（点击使用）：", "추천 쿠폰 (터치하여 적용):", "おすすめクーポン（タップして適用）:")}</span>
            </p>
            ${(() => {
              const activeCoupons = nbGetActiveCoupons();
              if (!activeCoupons.length) {
                return `<p class="text-[11px] italic text-[#75856b]">${tr("Hiện chưa có mã giảm giá nào đang mở", "No active coupons at this time", "暂无可用优惠券", "현재 활성화된 쿠폰이 없습니다", "現在利用可能なクーポンはありません")}</p>`;
              }
              return `
                <div class="flex flex-wrap gap-1.5">
                  ${activeCoupons.map(c => {
                    const descVi = c.kind === "percent" ? `Giảm ${c.value}%` : c.kind === "fixed" ? `Giảm ${money(c.value)}` : "Miễn phí ship";
                    const descEn = c.kind === "percent" ? `${c.value}% off` : c.kind === "fixed" ? `${money(c.value)} off` : "Free ship";
                    const descZh = c.kind === "percent" ? `立减${c.value}%` : c.kind === "fixed" ? `立减${money(c.value)}` : "包邮";
                    const descKo = c.kind === "percent" ? `${c.value}% 할인` : c.kind === "fixed" ? `${money(c.value)} 할인` : "무료배송";
                    const descJa = c.kind === "percent" ? `${c.value}%割引` : c.kind === "fixed" ? `${money(c.value)}割引` : "送料無料";
                    return `
                      <button type="button" onclick="document.getElementById('cp_code').value='${esc(c.code)}';applyCoupon()" class="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#648358] bg-[#f7f9f4] px-2.5 py-1 text-[11px] font-medium text-[#234d38] hover:bg-[#e8f2e1] active:scale-95 transition-all cursor-pointer">
                        <span class="font-bold text-[#ea580c]">${esc(c.code)}</span>
                        <span class="text-[#526348]">· ${tr(descVi, descEn, descZh, descKo, descJa)}</span>
                      </button>
                    `;
                  }).join("")}
                </div>
              `;
            })()}
          </div>
          <div class="mt-4 flex justify-between border-t border-[#dce2d4] pt-4 text-lg font-bold text-[#234d38]">
            <span>${nbT("Tổng cộng", "Total", "应付总额")}</span><span class="text-xl font-extrabold text-[#ea580c]">${money(pr.total)}</span>
          </div>
          <p class="mt-2 text-xs leading-5 text-[#526348]">${nbT("Tổng tiền cuối cùng được xác nhận theo giá và tồn kho tại thời điểm đặt.", "Final total recalculated on current stock and prices.", "最终金额以实时在库状态与活动折扣为准。")}</p>
          
          <!-- Dải tin cậy gần nút thanh toán -->
          ${renderTrustBadges()}
        </aside>
      </div>

      <!-- Sticky bottom bar cho checkout trên điện thoại -->
      <div class="fixed bottom-0 inset-x-0 z-40 bg-[#fafaf5]/90 backdrop-blur-md border-t border-[#234d38]/10 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgba(35,77,56,0.12)] sm:hidden flex items-center justify-between gap-3" style="padding-bottom: max(12px, env(safe-area-inset-bottom, 12px));">
        <div>
          <span class="text-xs text-[#526348] block">${tr("Tổng thanh toán:", "Total:", "应付总额：")}</span>
          <span class="text-lg font-extrabold text-[#ea580c] leading-tight">${money(pr.total)}</span>
        </div>
        <button onclick="document.getElementById('ck_submit')?.click()" 
                class="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#234d38] px-5 py-2.5 text-xs font-bold text-white shadow-sm active:scale-95 transition-all">
          <span>${tr("Xác nhận đặt hàng", "Place order", "确认下单")}</span>
          <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>`;
    }

    async function submitCheckout(e) {
      e.preventDefault();
      if (State.busy) return;
      const selected = getCartItems().filter(i => i.selected);
      if (!selected.length) return;
      const v = id => ((document.getElementById(id) || {}).value || "").trim();
      const btn = document.getElementById("ck_submit");
      State.busy = true;
      if (btn) { btn.disabled = true; btn.textContent = tr("Đang đặt hàng...", "Placing order..."); }
      const ship = { name: v("ck_name"), phone: v("ck_phone"), line1: v("ck_addr"), ward: v("ck_ward"), district: v("ck_dist"), city: v("ck_city"), postal: v("ck_postal") };
      const saveToProfile = !!(document.getElementById("ck_save") || {}).checked;
      const curSlot = DELIVERY_SLOTS.find(s => s.id === (State.deliverySlot || "lunch")) || DELIVERY_SLOTS[1];
      const slotTag = `[Giao hàng: ${curSlot.vi}]`;
      const itemNotesList = selected
        .map(i => {
          const note = State.cartNotes && State.cartNotes[i.id];
          return note ? `${pname(i)}: ${note}` : null;
        })
        .filter(Boolean);
      const itemNotesTag = itemNotesList.length ? `[Bếp: ${itemNotesList.join("; ")}]` : "";
      const rawNotes = v("ck_notes");
      const deliveryNotes = [slotTag, itemNotesTag, rawNotes].filter(Boolean).join(" ");
      try {
        const order = await nbRpc("nb2_place_order", {
          p_items: selected.map(i => ({ id: i.id, qty: i.quantity })),
          p_ship: ship,
          p_contact: v("ck_email"),
          p_notes: deliveryNotes,
          p_method: State.paymentMethod === "bank_transfer" ? "bank_transfer" : "cod",
          p_coupon: (State.coupon && State.couponInfo && State.couponInfo.ok) ? State.coupon : null
        });
        selected.forEach(i => {
          delete State.cart[i.id];
          delete State.cartSelection[i.id];
          if (State.cartNotes) delete State.cartNotes[i.id];
        });
        State.coupon = null; State.couponInfo = null;
        saveStorage();
        if (saveToProfile) {
          const up = await NB_SUPABASE.from("nb2_profiles").update({
            display_name: ship.name || State.profile.display_name, phone: ship.phone,
            shipping_address_line1: ship.line1, shipping_ward: ship.ward, shipping_district: ship.district,
            shipping_city: ship.city, shipping_postal_code: ship.postal || null, updated_at: new Date().toISOString()
          }).eq("id", NB_AUTH_USER.id);
          if (!up.error) Object.assign(State.profile, { display_name: ship.name, phone: ship.phone, shipping_address_line1: ship.line1, shipping_ward: ship.ward, shipping_district: ship.district, shipping_city: ship.city, shipping_postal_code: ship.postal });
        }
        State.busy = false;
        await Promise.all([nbLoadProducts(), nbLoadOrders()]);
        navigate("orders");
        if (window.NB3D && typeof window.NB3D.spawnOrganicConfetti3D === "function") {
          window.NB3D.spawnOrganicConfetti3D();
        }
        showNotice(`Đặt đơn ${order.number} thành công! ${order.method === "bank_transfer" ? "Vui lòng chuyển khoản theo hướng dẫn trong đơn." : "Cửa hàng sẽ xác nhận sớm."}`,
          `Order ${order.number} placed! ${order.method === "bank_transfer" ? "Please transfer as shown in the order." : "The shop will confirm shortly."}`);
      } catch (err) {
        State.busy = false;
        nbFail(err);
        if (btn) { btn.disabled = false; btn.textContent = tr("Thử đặt lại", "Try again"); }
        if (/out_of_stock|product_unavailable/.test(String(err && err.message))) { await nbLoadProducts(); renderAll(); }
      }
    }

    // ---- Đơn hàng ------------------------------------------------------------
    function actionLabel(a) {
      const m = {
        created: tr("Đơn hàng được tạo", "Order created"),
        confirm: tr("Người bán xác nhận đơn", "Seller confirmed the order"),
        ship: tr("Bắt đầu giao hàng", "Handed to delivery"),
        deliver: tr("Đã giao hàng", "Delivered"),
        mark_paid: tr("Đã nhận thanh toán", "Payment received"),
        cancel: tr("Đơn hàng bị hủy", "Order cancelled"),
        expire_unpaid: tr("Tự động hủy do quá hạn thanh toán", "Auto-cancelled due to payment timeout")
      };
      return m[a] || a;
    }

    function nbReplaceOrder(o) {
      if (!o || o.id === undefined) return;
      const i = State.orders.findIndex(x => x.id === o.id);
      if (i >= 0) State.orders[i] = o; else State.orders.unshift(o);
    }

    async function mutateOrder(orderId, action) {
      if (State.busy) return;
      State.busy = true;
      try {
        const o = action === "cancel"
          ? await nbRpc("nb2_cancel_order", { p_order_id: orderId })
          : await nbRpc("nb2_seller_action", { p_order_id: orderId, p_action: action });
        nbReplaceOrder(o);
        if (action === "cancel") await nbLoadProducts();
        showNotice("Đã cập nhật đơn hàng.", "Order updated.");
      } catch (e) { nbFail(e); }
      State.busy = false;
      renderAll();
    }
    function buyerCancelOrder(orderId) {
      if (window.confirm(tr("Bạn chắc chắn muốn hủy đơn hàng này?", "Are you sure you want to cancel this order?"))) mutateOrder(orderId, "cancel");
    }

    // Đồng bộ đơn hàng đã giao vào Nhật ký ăn uống của người dùng
    async function syncOrderToDiary(orderId) {
      if (!NB_AUTH_USER) {
        nbShowAuthMessage();
        return;
      }
      if (State.busy) return;
      State.busy = true;
      try {
        const o = State.orders.find(x => x.id === Number(orderId));
        if (!o || !o.items || !o.items.length) {
          showToast(tr("Không tìm thấy thông tin đơn hàng.", "Order not found.", "未找到订单信息。"), "error");
          return;
        }
        const logDate = nbTodayVN();
        const rows = [];
        let skipped = 0;
        for (const it of o.items) {
          const p = State.products.find(x => x.id === Number(it.product_id || it.id));
          const qty = Math.max(1, Number(it.quantity) || 1);
          if (!p || p.calories_kcal === null || p.calories_kcal === undefined || p.calories_kcal === "") {
            skipped++;
            continue;
          }
          const kcal = Math.round((Number(p.calories_kcal) || 0) * qty);
          const pro = Number(((Number(p.protein_g) || 0) * qty).toFixed(1));
          const carb = Number(((Number(p.carbohydrate_g) || 0) * qty).toFixed(1));
          const fat = Number(((Number(p.fat_g) || 0) * qty).toFixed(1));
          rows.push({
            user_id: NB_AUTH_USER.id,
            log_date: logDate,
            meal_type: nbDefaultMealByHour(),
            name: trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja) || p.name_vi || "Món ăn",
            product_id: p.id,
            quantity: qty,
            kcal,
            protein_g: pro,
            carb_g: carb,
            fat_g: fat
          });
        }
        if (!rows.length) {
          showNotice(
            "Các món trong đơn chưa có dữ liệu dinh dưỡng để ghi vào nhật ký.",
            "None of the items in this order have nutrition data to log.",
            true
          );
          return;
        }
        State.diaryDate = logDate;
        if (NB_SUPABASE_READY && NB_SUPABASE) {
          const { error } = await NB_SUPABASE.from("nb2_food_log").insert(rows);
          if (error) {
            nbFail(error);
            return;
          }
          await nbLoadDiary();
        } else {
          rows.forEach(r => {
            State.diary.push({ id: Date.now() + Math.random(), ...r });
          });
          saveStorage();
        }
        const count = rows.length;
        const msgVi = `Đã ghi ${count} món vào Nhật ký ăn uống hôm nay!${skipped ? ` (Bỏ qua ${skipped} món chưa có dữ liệu dinh dưỡng)` : ""}`;
        const msgEn = `Logged ${count} items to today's Food Diary!${skipped ? ` (${skipped} items skipped due to missing data)` : ""}`;
        const msgZh = `已将 ${count} 道餐品同步至今日饮食日记！${skipped ? ` (跳过 ${skipped} 道无营养数据餐品)` : ""}`;
        const msgKo = `오늘 식단 일기에 ${count}개 메뉴가 기록되었습니다!${skipped ? ` (영양 정보가 없는 ${skipped}개 메뉴 제외)` : ""}`;
        const msgJa = `今日の食事管理日記に ${count} 品目を記録しました！${skipped ? ` (栄養データのない ${skipped} 品目をスキップ)` : ""}`;

        showToast(tr(msgVi, msgEn, msgZh, msgKo, msgJa), "success");

        const box = document.getElementById("globalFeedback");
        if (box) {
          box.innerHTML = `
            <div role="status" class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4dfcb] bg-[#edf4e7] p-3.5 text-sm text-[#234d38] shadow-sm">
              <span class="font-medium">✓ ${esc(tr(msgVi, msgEn, msgZh))}</span>
              <div class="flex items-center gap-2">
                <button onclick="navigate('diary')" class="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#234d38] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#183728] transition-colors">
                  ${nbSvg('book', 'size-3.5 inline-block')} ${tr("Xem nhật ký ăn uống", "View food diary", "查看饮食日记")} →
                </button>
                <button onclick="this.closest('[role=status]').remove()" class="inline-flex size-8 items-center justify-center rounded-full hover:bg-black/5" aria-label="Đóng">✕</button>
              </div>
            </div>
          `;
        }
      } finally {
        State.busy = false;
      }
    }

    function reorderOrder(orderId) {
      const o = State.orders.find(x => x.id === orderId);
      if (!o) return;
      let added = 0, skipped = 0;
      o.items.forEach(i => {
        const p = State.products.find(x => x.id === Number(i.id));
        if (!p || !p.is_active || isSample(p) || p.stock_quantity <= 0 || nbExpiryInfo(p).status === "expired") { skipped++; return; }
        const next = Math.min(p.stock_quantity, (State.cart[p.id] || 0) + i.quantity);
        added += next - (State.cart[p.id] || 0);
        State.cart[p.id] = next;
        State.cartSelection[p.id] = true;
      });
      saveStorage();
      State.route = "cart"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" });
      showNotice(`Đã thêm ${added} sản phẩm từ đơn cũ vào giỏ.${skipped ? " " + skipped + " món không còn bán hoặc hết hàng." : ""}`,
        `Added ${added} items from your old order.${skipped ? " " + skipped + " item(s) unavailable." : ""}`);
    }

    function printInvoice(orderId) {
      const o = State.orders.find(x => x.id === orderId);
      if (!o) return;
      const st = State.settings;
      const rows = o.items.map(i => `<tr><td>${esc(i.name_vi)}</td><td style="text-align:right">${Number(i.quantity)}</td><td style="text-align:right">${money(i.price)}</td><td style="text-align:right">${money(i.price * i.quantity)}</td></tr>`).join("");
      const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hóa đơn ${esc(o.number)}</title>
        <style>body{font-family:Arial,sans-serif;max-width:720px;margin:24px auto;color:#222}h1{color:#234d38;font-size:22px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{padding:8px;border-bottom:1px solid #ddd;font-size:14px;text-align:left}.r{text-align:right}.tot{font-size:18px;font-weight:bold}small{color:#666}</style></head><body>
        <h1>NourishBitfe Organics — HÓA ĐƠN / RECEIPT</h1>
        <p>Mã đơn: <b>${esc(o.number)}</b><br>Ngày: ${esc(o.date)}<br>Thanh toán: ${o.method === "cod" ? "Khi nhận hàng (COD)" : "Chuyển khoản"} — ${o.payment === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}</p>
        <p>Giao tới: ${esc(o.address)}</p>
        <table><thead><tr><th>Sản phẩm</th><th class="r">SL</th><th class="r">Đơn giá</th><th class="r">Thành tiền</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="r">Tạm tính: ${money(o.subtotal)}<br>Phí giao hàng: ${money(o.fee)}<br>${o.discount ? "Giảm giá (" + esc(o.coupon || "") + "): −" + money(o.discount) + "<br>" : ""}<span class="tot">Tổng cộng: ${money(o.total)}</span></p>
        <p><small>${esc([st.store_address, st.store_phone, st.store_email].filter(Boolean).join(" · "))}<br>Cảm ơn bạn đã mua hàng!</small></p>
        <script>window.onload=function(){window.print()}<\/script>
</body></html>`;
      const w = window.open("", "_blank");
      if (!w) { showNotice("Trình duyệt đã chặn cửa sổ in. Hãy cho phép cửa sổ bật lên cho trang này.", "Your browser blocked the print window. Please allow pop-ups for this site.", true); return; }
      w.document.open(); w.document.write(html); w.document.close();
    }

    async function submitProductReview(e, orderId, productId) {
      e.preventDefault();
      const starEl = document.getElementById(`rv_star_${orderId}_${productId}`) || document.getElementById(`rv_rate_${orderId}_${productId}`);
      const textEl = document.getElementById(`rv_text_${orderId}_${productId}`) || document.getElementById(`rv_txt_${orderId}_${productId}`);
      const rating = Number(starEl ? starEl.value : 5);
      const text = (textEl ? textEl.value : "").trim();
      try {
        const o = await nbRpc("nb2_submit_review", { p_order_id: orderId, p_product_id: productId, p_rating: rating, p_comment: text });
        nbReplaceOrder(o);
        if (State.deletedReviews && Array.isArray(State.deletedReviews)) {
          const prodKey = "prod_" + productId;
          const orderProdKey = `${orderId}_${productId}`;
          State.deletedReviews = State.deletedReviews.filter(k => k !== prodKey && k !== orderProdKey);
          try {
            localStorage.setItem("nb_deleted_reviews", JSON.stringify(State.deletedReviews));
          } catch (e) {}
        }
        await nbLoadProducts();
        delete State.reviews[productId];
        State.editingReviewKey = null;
        renderAll();
        showNotice("Cảm ơn bạn! Đã lưu đánh giá.", "Thank you! Review saved.");
        showToast(tr("Đã lưu đánh giá thành công", "Review saved successfully", "评价已保存"), "success");
      } catch (err) { nbFail(err); }
    }

    async function deleteProductReview(orderId, productId) {
      return sellerDeleteCustomerReview(null, productId, orderId);
    }

    async function sendOrderMessage(e, orderId, role) {
      e.preventDefault();
      const inp = document.getElementById(`msg_${role === "seller" ? "s" : "b"}_${orderId}`);
      const body = (inp.value || "").trim();
      if (!body) return;
      try {
        nbReplaceOrder(await nbRpc("nb2_add_message", { p_order_id: orderId, p_body: body }));
        renderAll();
      } catch (err) { nbFail(err); }
    }

    function nbNormalizeBankId(name) {
      if (!name) return "";
      const s = String(name).trim();
      const clean = s.replace(/[^a-zA-Z0-9]/g, "");
      const map = {
        "vietcombank": "VCB", "vcb": "VCB",
        "vietinbank": "ICB", "icb": "ICB",
        "mbbank": "MB", "mb": "MB", "quandoi": "MB",
        "techcombank": "TCB", "tcb": "TCB",
        "bidv": "BIDV",
        "acb": "ACB",
        "vpbank": "VPB", "vpb": "VPB",
        "tpbank": "TPB", "tpb": "TPB", "tienphong": "TPB",
        "sacombank": "STB", "stb": "STB",
        "hdbank": "HDB", "hdb": "HDB",
        "vib": "VIB",
        "shb": "SHB",
        "eximbank": "EIB", "eib": "EIB",
        "msb": "MSB",
        "ocb": "OCB",
        "agribank": "VBA", "vba": "VBA",
        "seabank": "SEAB", "seab": "SEAB",
        "lpbank": "LPB", "lpb": "LPB",
        "pvcombank": "PVCB", "pvcb": "PVCB",
        "abbank": "ABB", "abb": "ABB",
        "namabank": "NAB", "nab": "NAB",
        "vietabank": "VAB", "vab": "VAB",
        "bacabank": "BAB", "bab": "BAB",
        "baovietbank": "BVB", "bvb": "BVB",
        "timo": "TIMO", "cake": "CAKE"
      };
      const key = s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
      if (map[key]) return map[key];
      // Kiểm tra chứa từ khóa (substring)
      if (key.includes("vietcombank")) return "VCB";
      if (key.includes("techcombank")) return "TCB";
      if (key.includes("vietinbank")) return "ICB";
      if (key.includes("mbbank") || key.includes("quandoi") || key === "mb") return "MB";
      if (key.includes("bidv")) return "BIDV";
      if (key.includes("acb")) return "ACB";
      if (key.includes("tpbank") || key.includes("tienphong")) return "TPB";
      if (key.includes("vpbank")) return "VPB";
      if (key.includes("sacombank")) return "STB";
      if (key.includes("hdbank")) return "HDB";
      if (key.includes("agribank")) return "VBA";
      if (key.includes("seabank")) return "SEAB";
      if (key.includes("lpbank") || key.includes("lienviet")) return "LPB";
      if (key.includes("pvcombank")) return "PVCB";
      if (key.includes("eximbank")) return "EIB";
      if (key.includes("baoviet")) return "BVB";
      if (key.includes("bacabank")) return "BAB";
      if (key.includes("namabank")) return "NAB";
      if (key.includes("vietabank")) return "VAB";
      if (key.includes("shb")) return "SHB";
      if (key.includes("msb")) return "MSB";
      if (key.includes("ocb")) return "OCB";
      if (key.includes("vib")) return "VIB";
      return clean || s;
    }

    function nbVietQRUrl(bankId, accountNo, amount, memo, holderName) {
      const bId = nbNormalizeBankId(bankId);
      const acc = String(accountNo || "").replace(/[^a-zA-Z0-9]/g, "");
      if (!bId || !acc) return null;
      const amt = Math.max(0, Math.round(Number(amount) || 0));
      const desc = encodeURIComponent(String(memo || "").trim());
      const name = holderName ? encodeURIComponent(String(holderName).trim()) : "";
      return `https://img.vietqr.io/image/${bId}-${acc}-compact2.png?amount=${amt}&addInfo=${desc}${name ? `&accountName=${name}` : ""}`;
    }
    function nbCopyText(txt, labelVi, labelEn) {
      if (!txt) return;
      const val = String(txt);
      const done = () => showToast(tr(`Đã sao chép ${labelVi}: ${val}`, `Copied ${labelEn}: ${val}`, `已复制: ${val}`, `복사 완료: ${val}`, `コピーしました: ${val}`), "success");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = val; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); } catch (e) {}
          ta.remove();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = val; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        ta.remove();
      }
    }

    function nbBankBox(o) {
      const b = State.payInfo || {};
      const has = b.bank_name || b.bank_account_no;
      const qrUrl = (b.bank_name && b.bank_account_no)
        ? nbVietQRUrl(b.bank_name, b.bank_account_no, o.total, o.number, b.bank_account_holder)
        : null;
      return `<div class="mt-4 rounded-xl border border-[#d9c58a] bg-[#fdf8e7] p-4 text-xs leading-6 text-[#5c4a14]">
        <p class="font-semibold text-sm text-[#463608]">${nbSvg('bank')} ${nbT("Chuyển khoản để hoàn tất đơn", "Transfer to complete your order")}</p>
        ${has ? `
          <div class="mt-3 flex flex-col items-center sm:flex-row sm:items-start gap-4">
            <div class="flex-1 space-y-1">
              <p>${nbT("Ngân hàng", "Bank")}: <b>${esc(b.bank_name)}</b></p>
              <p class="flex flex-wrap items-center gap-1.5">${nbT("Số tài khoản", "Account no.")}: <b>${esc(b.bank_account_no)}</b>
                <button type="button" data-copy="${esc(b.bank_account_no)}" onclick="nbCopyText(this.dataset.copy, 'số tài khoản', 'account number')" class="inline-flex items-center gap-1 rounded-md border border-[#d9c58a] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#234d38] hover:bg-[#f5eac2] transition-colors cursor-pointer">${nbSvg('copy', 'size-3')}${tr("Sao chép", "Copy", "复制", "복사", "コピー")}</button>
              </p>
              ${b.bank_account_holder ? `<p>${nbT("Chủ tài khoản", "Account holder")}: <b>${esc(b.bank_account_holder)}</b></p>` : ""}
              <p>${nbT("Số tiền", "Amount")}: <b class="text-sm font-bold text-[#234d38]">${money(o.total)}</b></p>
              <p class="flex flex-wrap items-center gap-1.5">${nbT("Nội dung chuyển khoản", "Transfer note")}: <b class="rounded bg-[#f5eac2] px-2 py-0.5 font-mono text-sm font-bold text-[#234d38]">${esc(o.number)}</b>
                <button type="button" data-copy="${esc(o.number)}" onclick="nbCopyText(this.dataset.copy, 'nội dung CK', 'transfer note')" class="inline-flex items-center gap-1 rounded-md border border-[#d9c58a] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#234d38] hover:bg-[#f5eac2] transition-colors cursor-pointer">${nbSvg('copy', 'size-3')}${tr("Sao chép", "Copy", "复制", "복사", "コピー")}</button>
              </p>
              <p class="mt-2 text-xs text-[#7a6428]">${nbSvg("check", "size-3.5 inline-block align-middle")} ${nbT("Quét mã VietQR hoặc chuyển khoản đúng số tiền và nội dung. Cửa hàng sẽ xác nhận khi nhận được tiền.", "Scan the VietQR code or transfer the exact amount and note. The shop will confirm once the money arrives.")}</p>
            </div>
            ${qrUrl ? `
              <div class="nb-vietqr-reveal-3d flex flex-col items-center rounded-xl border border-[#e5d5a3] bg-white p-3">
                <img src="${esc(qrUrl)}" alt="VietQR" class="w-48 sm:w-52 max-w-full rounded-lg object-contain" loading="lazy" onerror="this.style.display='none'">
                <p class="mt-1.5 text-center text-xs font-semibold text-[#234d38]">${nbSvg("phone", "size-3.5 inline-block align-middle")} ${nbT("Mã VietQR thanh toán", "Scan VietQR to pay")}</p>
                <p class="text-xs text-[#7a6428]">${nbT("Tự động điền số tiền & mã đơn", "Auto-fills amount & memo")}</p>
              </div>
            ` : ""}
          </div>
        ` : `<p class="mt-1">${nbT("Cửa hàng chưa cập nhật số tài khoản. Vui lòng nhắn tin cho cửa hàng trong đơn này để nhận hướng dẫn.", "The shop has not published bank details yet. Please message the shop in this order.")}</p>`}
      </div>`;
    }
    function nbMapsLink(address) {
      return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address || "");
    }

    function nbOrderAddress(o) {
      if (!o) return "";
      if (typeof o === "string") return o;
      return o.address || (o.shipping ? [o.shipping.line1, o.shipping.ward, o.shipping.district, o.shipping.city].filter(Boolean).join(", ") : "") || "";
    }
    function nbBtn(label, onclick, style) {
      const base = style === "danger" ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100" : style === "solid" ? "border-[#234d38] bg-[#234d38] text-white hover:bg-[#173a29]" : "border-[#b9c9aa] bg-white text-[#234d38] hover:bg-[#edf2e7]";
      return `<button onclick="${onclick}" class="inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${base}">${label}</button>`;
    }
    function nbStatsBounds(range) {
      const today = nbTodayVN();
      const d = new Date(today + "T00:00:00Z");
      if (range === "today") return { from: today, to: today };
      if (range === "30d") { d.setUTCDate(d.getUTCDate() - 29); return { from: d.toISOString().slice(0, 10), to: today }; }
      if (range === "month") return { from: today.slice(0, 8) + "01", to: today };
      d.setUTCDate(d.getUTCDate() - 6);
      return { from: d.toISOString().slice(0, 10), to: today };
    }

    async function nbLoadStats(range) {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      State.statsRange = range || State.statsRange || "7d";
      State.statsLoading = true;
      const { from, to } = nbStatsBounds(State.statsRange);
      try {
        State.statsData = await nbRpc("nb2_seller_stats", { p_from: from, p_to: to });
      } catch (e) { console.error("Không tải được thống kê:", e); }
      State.statsLoading = false;
      if (State.route === "seller_orders") renderAll();
    }

    async function nbLoadSellerOrdersView() {
      if (NB_SUPABASE_READY && NB_AUTH_ROLE === "seller") {
        try {
          const expired = await nbRpc("nb2_expire_unpaid_orders");
          if (expired > 0) {
            await nbLoadProducts();
            showNotice(`Đã tự động hủy ${expired} đơn chuyển khoản quá hạn và hoàn kho.`, `Auto-cancelled ${expired} overdue transfer order(s) and restored stock.`);
          }
        } catch (e) { console.error("expire check:", e); }
      }
      await Promise.all([nbLoadOrders(), nbLoadStats(State.statsRange)]);
    }

    async function runExpireUnpaidNow() {
      if (State.busy) return;
      State.busy = true;
      try {
        const n = await nbRpc("nb2_expire_unpaid_orders");
        await Promise.all([nbLoadOrders(), nbLoadProducts(), nbLoadStats(State.statsRange)]);
        showNotice(
          n > 0 ? `Đã hủy ${n} đơn chuyển khoản quá hạn và trả lại kho.` : "Không có đơn chuyển khoản nào quá hạn.",
          n > 0 ? `Cancelled ${n} overdue transfer order(s) and restored stock.` : "No overdue bank transfer orders found."
        );
      } catch (e) { nbFail(e); }
      State.busy = false;
      renderAll();
    }

    function nbOrderDeadlineInfo(o) {
      if (o.method !== "bank_transfer" || o.payment !== "unpaid" || o.status === "cancelled") return null;
      const meta = (State.orderMeta.orders && State.orderMeta.orders[String(o.id)]) || null;
      const expMin = Number(State.orderMeta.expire_minutes || State.settings.bank_transfer_expire_minutes || 1440);
      if (!meta || !meta.created_at) return null;
      const leftMs = (new Date(meta.created_at).getTime() + expMin * 60000) - Date.now();
      if (leftMs <= 0) return { overdue: true };
      const totalMin = Math.ceil(leftMs / 60000);
      const hrs = Math.floor(totalMin / 60);
      const mins = totalMin % 60;
      return { overdue: false, hrs, mins };
    }

    function nbOrderCancelReason(o) {
      if (o.status !== "cancelled") return "";
      const meta = (State.orderMeta.orders && State.orderMeta.orders[String(o.id)]) || null;
      if (meta && meta.cancel_reason) return meta.cancel_reason;
      const ev = (o.events || []).find(x => x.action === "expire_unpaid");
      return ev ? "quá hạn thanh toán" : "";
    }

    function togglePrintOrder(id) {
      State.printSelected[id] = !State.printSelected[id];
      renderAll();
    }

    function togglePrintAllPrep(ids, val) {
      ids.forEach(id => { State.printSelected[id] = val; });
      renderAll();
    }

    function nbSlipHtml(o) {
      const codDue = (o.method === "cod" && o.payment === "unpaid") ? money(o.total) : tr("0 ₫ (Đã thanh toán / CK)", "0 ₫ (Paid / Transfer)");
      const itemsHtml = o.items.map(i => `
        <tr style="border-bottom:1px dashed #ccc">
          <td style="padding:4px 0">${esc(trf(i.name_vi, i.name_en))}</td>
          <td style="padding:4px 0;text-align:right;font-weight:bold">× ${Number(i.quantity)}</td>
        </tr>`).join("");
      return `
        <article class="nb-slip">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #234d38;padding-bottom:6px;margin-bottom:8px">
            <strong style="font-size:15px;color:#234d38">${nbSvg('leaf')} NourishBitfe Organics</strong>
            <strong style="font-size:14px">${esc(o.number)}</strong>
          </div>
          <p style="margin:2px 0"><b>${nbT("Người nhận / Địa chỉ", "Recipient / Address")}:</b> ${esc(nbOrderAddress(o))}</p>
          ${o.contact ? `<p style="margin:2px 0"><b>Email:</b> ${esc(o.contact)}</p>` : ""}
          <p style="margin:2px 0"><b>${nbT("Thanh toán", "Payment")}:</b> ${o.method === "cod" ? "COD" : nbT("Chuyển khoản", "Bank transfer")} (${esc(paymentLabel(o.payment))})</p>
          <p style="margin:4px 0;padding:5px 8px;background:#f3f5ed;border:1px solid #ccc;font-size:13px"><b>${nbT("Thu hộ (COD)", "Cash to collect")}:</b> ${codDue}</p>
          ${o.notes ? `<p style="margin:4px 0"><b>${nbT("Ghi chú", "Notes")}:</b> ${esc(o.notes)}</p>` : ""}
          <table style="width:100%;border-collapse:collapse;margin-top:8px">
            <thead><tr style="border-bottom:1px solid #333"><th style="text-align:left;padding-bottom:4px">${nbT("Món", "Item")}</th><th style="text-align:right;padding-bottom:4px">${nbT("SL", "Qty")}</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div style="margin-top:8px;text-align:right;font-size:13px"><b>${nbT("Tổng đơn", "Order total")}: ${money(o.total)}</b></div>
        </article>`;
    }

    function printKitchenPrepSheet() {
      const prepOrders = State.orders.filter(o => o.status === "pending" || o.status === "confirmed");
      if (!prepOrders.length) {
        showNotice("Hiện không có đơn nào cần chuẩn bị bếp.", "No pending/confirmed orders to prep.", true);
        return;
      }
      const area = document.getElementById("nbPrintArea");
      if (!area) return;

      // Thống kê ca
      let slotMorning = 0, slotLunch = 0, slotEvening = 0, slotOther = 0;
      prepOrders.forEach(o => {
        const notes = (o.notes || "").toLowerCase();
        if (notes.includes("08:00") || notes.includes("sáng") || notes.includes("morning") || notes.includes("早间") || notes.includes("오전") || notes.includes("午前")) slotMorning++;
        else if (notes.includes("11:00") || notes.includes("trưa") || notes.includes("lunch") || notes.includes("午间") || notes.includes("점심") || notes.includes("昼")) slotLunch++;
        else if (notes.includes("17:00") || notes.includes("chiều tối") || notes.includes("evening") || notes.includes("晚间") || notes.includes("저녁") || notes.includes("夕方")) slotEvening++;
        else slotOther++;
      });

      // Gom món
      const dishMap = {};
      prepOrders.forEach(o => {
        (o.items || []).forEach(it => {
          const pid = Number(it.product_id || it.id);
          const prod = State.products.find(p => p.id === pid) || {};
          const name = trf(it.name_vi, it.name_en, it.name_zh, it.name_ko, it.name_ja) || it.name_vi || "Món ăn";
          const qty = Number(it.quantity) || 1;
          const servG = Number(prod.serving_size_g || 0);

          if (!dishMap[pid]) {
            dishMap[pid] = { name, qty: 0, totalGrams: 0, category: prod.category || "meals" };
          }
          dishMap[pid].qty += qty;
          dishMap[pid].totalGrams += servG * qty;
        });
      });

      const dishes = Object.values(dishMap).sort((a, b) => b.qty - a.qty);
      const totalPortions = dishes.reduce((s, d) => s + d.qty, 0);

      area.innerHTML = `
        <article class="nb-slip" style="max-width: 100%; margin: 0 auto; padding: 4px 0; font-family: system-ui, sans-serif; color: #1c2e24; background: #fff;">
          <div style="border-bottom: 2px solid #234d38; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
              <h1 style="font-size: 17px; font-weight: 800; color: #234d38; margin: 0; text-transform: uppercase;">NourishBitfe Organics</h1>
              <p style="font-size: 12px; font-weight: bold; color: #ea580c; margin: 2px 0 0;">PHIẾU TỔNG HỢP CHUẨN BỊ BẾP & XUẤT ĂN</p>
            </div>
            <div style="text-align: right; font-size: 10px; color: #526348;">
              <p style="margin: 0;">Ngày in: ${new Date().toLocaleDateString('vi-VN')} ${new Date().toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})}</p>
              <p style="margin: 2px 0 0; font-weight: bold; color: #234d38;">Tổng đơn: ${prepOrders.length} đơn (${totalPortions} phần)</p>
            </div>
          </div>

          <!-- Khung giờ giao hàng -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 12px;">
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 6px; text-align: center;">
              <div style="font-size: 9px; font-weight: bold; color: #92400e;">CA SÁNG (08-10h)</div>
              <div style="font-size: 15px; font-weight: 800; color: #b45309;">${slotMorning} <span style="font-size: 10px; font-weight: normal;">đơn</span></div>
            </div>
            <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 6px; text-align: center;">
              <div style="font-size: 9px; font-weight: bold; color: #065f46;">CA TRƯA (11-13h)</div>
              <div style="font-size: 15px; font-weight: 800; color: #047857;">${slotLunch} <span style="font-size: 10px; font-weight: normal;">đơn</span></div>
            </div>
            <div style="background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 6px; padding: 6px; text-align: center;">
              <div style="font-size: 9px; font-weight: bold; color: #3730a3;">CHIỀU TỐI (17-19h)</div>
              <div style="font-size: 15px; font-weight: 800; color: #4338ca;">${slotEvening} <span style="font-size: 10px; font-weight: normal;">đơn</span></div>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px; text-align: center;">
              <div style="font-size: 9px; font-weight: bold; color: #475569;">KHÁC</div>
              <div style="font-size: 15px; font-weight: 800; color: #334155;">${slotOther} <span style="font-size: 10px; font-weight: normal;">đơn</span></div>
            </div>
          </div>

          <!-- Danh sách món cần nấu -->
          <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 12px;">
            <thead>
              <tr style="background: #234d38; color: #fff;">
                <th style="padding: 6px 8px; text-align: center; width: 32px;">STT</th>
                <th style="padding: 6px 8px; text-align: left;">Tên món ăn / Khẩu phần</th>
                <th style="padding: 6px 8px; text-align: center; width: 65px;">Số lượng</th>
                <th style="padding: 6px 8px; text-align: right; width: 90px;">Tổng khối lượng</th>
                <th style="padding: 6px 8px; text-align: center; width: 50px;">Bếp xong</th>
              </tr>
            </thead>
            <tbody>
              ${dishes.map((d, idx) => `
                <tr style="border-bottom: 1px solid #dce2d4; background: ${idx % 2 === 0 ? '#fff' : '#f9faf7'};">
                  <td style="padding: 6px 8px; text-align: center; font-weight: bold; color: #526348;">${idx + 1}</td>
                  <td style="padding: 6px 8px; font-weight: 600; color: #234d38;">${esc(d.name)}</td>
                  <td style="padding: 6px 8px; text-align: center; font-weight: 800; color: #ea580c; font-size: 13px;">× ${d.qty}</td>
                  <td style="padding: 6px 8px; text-align: right; color: #526348;">${d.totalGrams > 0 ? (d.totalGrams >= 1000 ? `${(d.totalGrams / 1000).toFixed(2)} kg` : `${Math.round(d.totalGrams)} g`) : "—"}</td>
                  <td style="padding: 6px 8px; text-align: center;"><span style="display: inline-block; width: 14px; height: 14px; border: 1.5px solid #648358; border-radius: 3px;"></span></td>
                </tr>
              `).join("")}
              <tr style="background: #edf3e8; font-weight: 800; border-top: 2px solid #234d38;">
                <td colspan="2" style="padding: 8px; color: #234d38;">TỔNG CỘNG:</td>
                <td style="padding: 8px; text-align: center; color: #ea580c; font-size: 13px;">× ${totalPortions}</td>
                <td style="padding: 8px; text-align: right; color: #234d38;">${(() => {
                  const totalG = dishes.reduce((s, d) => s + d.totalGrams, 0);
                  return totalG >= 1000 ? `${(totalG / 1000).toFixed(2)} kg` : `${Math.round(totalG)} g`;
                })()}</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <!-- Chữ ký & ghi chú -->
          <div style="margin-top: 15px; display: flex; justify-content: space-between; font-size: 10px; color: #526348; border-top: 1px dashed #cbd5e1; padding-top: 10px;">
            <div style="text-align: center; width: 45%;">
              <p style="margin: 0; font-weight: bold;">Bếp trưởng / Người chế biến</p>
              <div style="height: 35px;"></div>
              <p style="margin: 0; color: #94a3b8;">(Ký & ghi rõ họ tên)</p>
            </div>
            <div style="text-align: center; width: 45%;">
              <p style="margin: 0; font-weight: bold;">Người kiểm hàng / Đóng gói</p>
              <div style="height: 35px;"></div>
              <p style="margin: 0; color: #94a3b8;">(Ký & ghi rõ họ tên)</p>
            </div>
          </div>
        </article>
      `;

      document.body.classList.add("nb-printing");
      const cleanup = () => {
        document.body.classList.remove("nb-printing");
        area.innerHTML = "";
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      setTimeout(() => window.print(), 50);
    }

    function printShippingSlips(orderIds) {
      const list = orderIds.map(id => State.orders.find(o => o.id === id)).filter(Boolean);
      if (!list.length) {
        showNotice("Hãy chọn ít nhất 1 đơn để in phiếu giao hàng.", "Please select at least 1 order to print.", true);
        return;
      }
      const area = document.getElementById("nbPrintArea");
      area.innerHTML = list.map(nbSlipHtml).join("");
      document.body.classList.add("nb-printing");
      const cleanup = () => {
        document.body.classList.remove("nb-printing");
        area.innerHTML = "";
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      setTimeout(() => window.print(), 50);
    }

        function fillOrderMsg(inputId, text) {
      const el = document.getElementById(inputId);
      if (el) {
        el.value = text;
        el.focus();
      }
    }

    function exportStockLogsCsv() {
      const logs = State.stockLogs || [];
      if (!logs.length) {
        showNotice("Không có nhật ký kho nào để xuất CSV.", "No stock logs to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = ["Thời gian", "Tên món", "Loại thao tác", "Thay đổi", "Tồn trước", "Tồn sau", "Lý do", "Người thao tác"];
      const lines = [header.map(csvCell).join(",")];
      logs.forEach(l => {
        const kindLabel = l.kind === "import" ? "Nhập kho" : l.kind === "loss" ? "Hao hụt" : "Điều chỉnh";
        lines.push([
          csvCell(l.created_at || ""),
          csvCell(trf(l.name_vi, l.name_en, l.name_zh, l.name_ko, l.name_ja) || l.name_vi || ""),
          csvCell(kindLabel),
          Number(l.delta_qty || 0),
          Number(l.before_qty || 0),
          Number(l.after_qty || 0),
          csvCell(l.reason || ""),
          csvCell(l.actor_email || "")
        ].join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nhat-ky-kho-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(tr("Đã xuất CSV nhật ký kho thành công!", "Stock logs CSV exported successfully!"), "success");
    }

    function exportIngredientsCsv() {
      const ings = State.ingredients || [];
      if (!ings.length) {
        showNotice("Kho nguyên liệu hiện đang trống.", "No ingredients to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = [
        "ID", "Tên (VI)", "Tên (EN)", "Tên (ZH)", "Tên (KO)", "Tên (JA)",
        "Kcal/100g", "Đạm (g)", "Béo (g)", "Carb (g)", "Xơ (g)", "Đường (g)", "Natri (mg)",
        "Giá vốn/kg (₫)", "Đã kiểm chứng", "Nguồn tham khảo"
      ];
      const lines = [header.map(csvCell).join(",")];
      ings.forEach(i => {
        lines.push([
          i.id || "",
          csvCell(i.name_vi || ""),
          csvCell(i.name_en || ""),
          csvCell(i.name_zh || ""),
          csvCell(i.name_ko || ""),
          csvCell(i.name_ja || ""),
          Number(i.kcal_100g || 0),
          Number(i.protein_100g || 0),
          Number(i.fat_100g || 0),
          Number(i.carb_100g || 0),
          Number(i.fiber_100g || 0),
          Number(i.sugar_100g || 0),
          Number(i.sodium_100g || 0),
          Number(i.cost_per_kg_vnd || 0),
          i.is_verified ? "1" : "0",
          csvCell(i.source || "")
        ].join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kho-nguyen-lieu-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(tr("Đã xuất CSV kho nguyên liệu thành công!", "Ingredients CSV exported successfully!"), "success");
    }

    function exportProductProfitCsv() {
      const st = State.statsData;
      const top = (st && st.top_products) || [];
      if (!top.length) {
        showNotice("Chưa có dữ liệu lợi nhuận món ăn để xuất CSV.", "No product profit data available to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = ["Tên món", "Số lượng bán", "Doanh thu (₫)", "Lợi nhuận gộp (₫)", "Biên lợi nhuận (%)"];
      const lines = [header.map(csvCell).join(",")];
      top.forEach(t => {
        const name = trf(t.name_vi, t.name_en, t.name_zh, t.name_ko, t.name_ja) || t.name_vi || "";
        lines.push([
          csvCell(name),
          Number(t.qty || 0),
          Number(t.revenue || 0),
          Number(t.profit || 0),
          `${Number(t.margin || 0)}%`
        ].join(","));
      });
      const { from, to } = nbStatsBounds(State.statsRange);
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `loi-nhuan-mon-${from}-den-${to}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(tr("Đã xuất CSV báo cáo lợi nhuận theo món thành công!", "Product profit CSV exported successfully!"), "success");
    }

    function exportOrdersCsv() {
      const { from, to } = nbStatsBounds(State.statsRange);
      const metaMap = (State.orderMeta && State.orderMeta.orders) || {};
      const rows = State.orders.filter(o => {
        const m = metaMap[String(o.id)];
        if (!m || !m.created_at) return true;
        const d = new Date(new Date(m.created_at).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
        return d >= from && d <= to;
      });
      if (!rows.length) {
        showNotice("Không có đơn nào trong khoảng ngày đang chọn để xuất CSV.", "No orders in the selected date range to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = ["Mã đơn", "Ngày", "Trạng thái", "Thanh toán", "Phương thức", "Tạm tính", "Phí giao", "Giảm giá", "Tổng tiền (VND)", "Địa chỉ & Người nhận", "Món", "Ghi chú", "Lý do hủy"];
      const lines = [header.map(csvCell).join(",")];
      rows.forEach(o => {
        const itemsText = o.items.map(i => `${i.name_vi} x${i.quantity}`).join("; ");
        const methodTxt = o.method === "cod" ? tr("COD", "COD") : tr("Chuyển khoản", "Bank transfer");
        lines.push([
          csvCell(o.number), csvCell(o.date), csvCell(statusLabel(o.status)), csvCell(paymentLabel(o.payment)),
          csvCell(methodTxt), Number(o.subtotal || 0), Number(o.fee || 0), Number(o.discount || 0), Number(o.total || 0),
          csvCell(nbOrderAddress(o)), csvCell(itemsText), csvCell(o.notes || ""), csvCell(nbOrderCancelReason(o))
        ].join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `don-hang-${from}-den-${to}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
    function copyOrderForShipper(orderId) {
      const o = State.orders.find(x => x.id === orderId);
      if (!o) return;
      const codDue = (o.method === "cod" && o.payment === "unpaid") ? money(o.total) : "0 ₫ (Đã TT)";
      const text = `[NourishBitfe] Đơn ${o.number} | Khách & Đ/c: ${nbOrderAddress(o)} | Thu hộ COD: ${codDue}${o.notes ? " | Ghi chú: " + o.notes : ""}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(tr("Đã sao chép thông tin giao hàng cho Shipper!", "Copied delivery info for courier!", "已复制骑手配送信息！", "배달원 전달용 배송 정보가 복사되었습니다!", "配達員用の配送情報をコピーしました！"), "success");
        }).catch(() => {
          window.prompt("Sao chép thông tin giao hàng:", text);
        });
      } else {
        window.prompt("Sao chép thông tin giao hàng:", text);
      }
    }

    function renderOrderCard(o, sellerView = false) {
      const commAmt = o.commission_bps_snapshot ? Math.round((o.total * o.commission_bps_snapshot) / 10000) : 0;
      const unpaid = o.payment === "unpaid";
      const reviewsByProduct = {};
      (o.reviews || []).forEach(r => { reviewsByProduct[r.product_id] = r; });
      const canMarkPaid = sellerView && unpaid && o.status !== "cancelled" && (o.method === "bank_transfer" || o.status === "delivered");
      const reviewBlock = o.items.filter(i => i.id !== null && i.id !== undefined).map(i => {
        const r = reviewsByProduct[i.id];
        const pid = Number(i.id);
        const isEditing = !sellerView && State.editingReviewKey === `${o.id}_${pid}`;
        if (r && !isEditing) {
          return `
            <div class="mt-2 rounded-xl bg-[#f0f3e8] p-3 text-xs">
              <div class="flex items-center justify-between gap-2">
                <b>${esc(trf(i.name_vi, i.name_en))}</b>
                ${!sellerView ? `
                  <div class="flex items-center gap-2">
                    <button type="button" onclick="State.editingReviewKey='${o.id}_${pid}';renderAll()" class="inline-flex items-center gap-1 text-[11px] font-semibold text-[#234d38] hover:underline cursor-pointer">
                      ${nbSvg('edit', 'size-3')} ${tr("Sửa", "Edit", "编辑", "수정", "編集")}
                    </button>
                    <button type="button" onclick="deleteProductReview(${o.id}, ${pid})" class="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline cursor-pointer">
                      ${nbSvg('trash', 'size-3')} ${tr("Xóa", "Delete", "删除", "삭제", "削除")}
                    </button>
                  </div>
                ` : ""}
              </div>
              <div class="font-bold text-amber-600">${nbStars(r.rating)} (${Number(r.rating)}/5)</div>
              ${(r.comment || r.text) ? `<p class="mt-1 text-sm text-[#30382e]">${esc(r.comment || r.text)}</p>` : ""}
            </div>
          `;
        }
        if (sellerView && !r) return "";
        if (o.status !== "delivered" && !r) return "";
        const curStar = r ? Math.round(Number(r.rating)) : 5;
        const curText = r ? (r.comment || r.text || "") : "";
        return `
          <form onsubmit="submitProductReview(event, ${o.id}, ${pid})" class="mt-2 rounded-xl border border-[#dce2d4] bg-[#fdfdfa] p-3">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-semibold text-[#234d38]">${esc(trf(i.name_vi, i.name_en))}</span>
              ${isEditing ? `<span class="rounded bg-[#edf4e7] px-1.5 py-0.5 text-[10px] font-bold text-[#234d38]">${tr("Đang sửa đánh giá", "Editing review", "正在修改评价")}</span>` : ""}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <select id="rv_star_${o.id}_${pid}" class="rounded-lg border border-[#dce2d4] px-2 py-1.5 text-xs bg-white">
                <option value="5" ${curStar === 5 ? "selected" : ""}>5 ★★★★★</option>
                <option value="4" ${curStar === 4 ? "selected" : ""}>4 ★★★★☆</option>
                <option value="3" ${curStar === 3 ? "selected" : ""}>3 ★★★☆☆</option>
                <option value="2" ${curStar === 2 ? "selected" : ""}>2 ★★☆☆☆</option>
                <option value="1" ${curStar === 1 ? "selected" : ""}>1 ★☆☆☆☆</option>
              </select>
              <input id="rv_text_${o.id}_${pid}" value="${esc(curText)}" placeholder="${nbT("Cảm nhận của bạn về món ăn...", "Your thoughts...")}" class="min-h-[36px] flex-1 min-w-[140px] rounded-lg border border-[#dce2d4] px-3 py-1 text-xs">
              <button type="submit" class="inline-flex min-h-[36px] items-center rounded-lg bg-[#234d38] px-3 py-1 text-xs font-semibold text-white hover:bg-[#173a29] cursor-pointer">
                ${isEditing ? tr("Cập nhật", "Update", "更新", "수정 완료", "更新") : nbT("Gửi đánh giá", "Submit")}
              </button>
              ${isEditing ? `
                <button type="button" onclick="State.editingReviewKey=null;renderAll()" class="inline-flex min-h-[36px] items-center rounded-lg border border-[#dce2d4] px-2.5 py-1 text-xs text-[#526348] hover:bg-[#edf2e7] cursor-pointer">${tr("Hủy", "Cancel", "取消", "취소", "キャンセル")}</button>
              ` : ""}
            </div>
          </form>
        `;
      }).join("")
      const role = sellerView ? "seller" : "buyer";
      const orderAddr = nbOrderAddress(o);
      const deadline = sellerView ? nbOrderDeadlineInfo(o) : null;
      const cancelReason = nbOrderCancelReason(o);

      return `
    <article class="min-w-0 rounded-3xl border border-[#dce2d4] bg-white p-6 sm:p-8 nb-scroll-reveal" data-order-id="${o.id}">
      ${(() => {
        const statusBadgeCls = {
          pending: "border-amber-200 bg-amber-50 text-amber-800",
          confirmed: "border-sky-200 bg-sky-50 text-sky-800",
          shipped: "border-indigo-200 bg-indigo-50 text-indigo-800",
          delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
          cancelled: "border-rose-200 bg-rose-50 text-rose-700"
        }[o.status] || "border-[#dce2d4] bg-[#edf2e7] text-[#234d38]";

        return `
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              ${sellerView ? `<input type="checkbox" ${State.printSelected[o.id] ? "checked" : ""} onchange="togglePrintOrder(${o.id})" class="size-4 cursor-pointer" title="${nbT("Chọn để in phiếu", "Select to print")}">` : ""}
              <h2 class="text-lg sm:text-xl font-bold font-heading text-[#234d38] tracking-tight tabular-nums flex items-center gap-1.5">${esc(o.number)}</h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${deadline ? (deadline.overdue
              ? `<span class="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">${nbSvg('clock')} ${nbT("Quá hạn", "Overdue")}</span>`
              : `<span class="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">${nbSvg('clock')} ${deadline.hrs > 0 ? nbT(`Còn ${deadline.hrs} giờ ${deadline.mins}p để thanh toán`, `${deadline.hrs}h ${deadline.mins}m left to pay`) : nbT(`Còn ${deadline.mins} phút để thanh toán`, `${deadline.mins}m left to pay`)}</span>`) : ""}
              <span class="rounded-full border ${statusBadgeCls} px-3.5 py-1 text-xs font-semibold shadow-2xs">${esc(statusLabel(o.status))}</span>
            </div>
          </div>
        `;
      })()}
      <time class="mt-1 block text-xs text-[#526348] tabular-nums">${esc(o.date)}</time>
      ${o.status !== "cancelled" ? (() => {
        const steps = [
          { id: "pending", vi: "Chờ xác nhận", en: "Pending", zh: "待确认", ko: "확인 대기", ja: "確認待ち" },
          { id: "confirmed", vi: "Đã xác nhận", en: "Confirmed", zh: "已确认", ko: "주문 확인", ja: "注文確認" },
          { id: "shipped", vi: "Đang giao", en: "In transit", zh: "配送中", ko: "배송 중", ja: "配送中" },
          { id: "delivered", vi: "Đã giao", en: "Delivered", zh: "已送达", ko: "배송 완료", ja: "配達完了" }
        ];
        const statusOrder = ["pending", "confirmed", "shipped", "delivered"];
        const curIdx = statusOrder.indexOf(o.status) >= 0 ? statusOrder.indexOf(o.status) : 0;

        return `
          <div class="mt-4 mb-3 rounded-2xl border border-[#e3e7da] bg-[#f9faf7] p-3 sm:p-4">
            <div class="relative flex items-center justify-between">
              <div class="absolute left-4 right-4 top-3.5 h-0.5 bg-[#e3e7da] -z-0">
                <div class="h-full bg-[#234d38] transition-all duration-500" style="width: ${(curIdx / (steps.length - 1)) * 100}%"></div>
              </div>
              ${steps.map((st, sIdx) => {
                const isPast = sIdx < curIdx;
                const isCur = sIdx === curIdx;
                return `
                  <div class="relative z-10 flex flex-col items-center">
                    <div class="flex size-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                      isPast
                        ? 'bg-[#234d38] text-white'
                        : (isCur ? 'bg-[#234d38] text-white ring-4 ring-[#e8f5e9] shadow-xs' : 'border-2 border-[#dce2d4] bg-white text-[#8c9488]')
                    }">
                      ${isPast ? '✓' : (sIdx + 1)}
                    </div>
                    <span class="mt-1.5 text-[11px] sm:text-xs text-center whitespace-nowrap ${
                      isCur ? 'font-bold text-[#234d38]' : (isPast ? 'font-medium text-[#234d38]' : 'text-[#8c9488]')
                    }">
                      ${tr(st.vi, st.en, st.zh, st.ko, st.ja)}
                    </span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      })() : ""}
      ${cancelReason ? `<p class="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">${nbSvg("info", "size-3.5 inline-block align-middle")} ${nbT("Lý do hủy:", "Cancellation reason:")} ${esc(cancelReason === "quá hạn thanh toán" ? tr("Quá hạn thanh toán", "Payment overdue") : cancelReason)}</p>` : ""}
      <p class="mt-3 text-sm font-semibold text-[#30382e]">
        ${o.method === "cod" ? nbT("Thanh toán khi nhận hàng (COD)", "Pay on delivery") : nbT("Chuyển khoản ngân hàng", "Bank transfer")} ·
        <span class="${o.payment === "paid" ? "text-[#234d38]" : "text-amber-700"}">${esc(paymentLabel(o.payment))}</span>
      </p>
      ${o.method === "bank_transfer" && unpaid && o.status !== "cancelled" ? nbBankBox(o) : ""}

      <ul class="mt-4 border-y border-[#dce2d4] py-3 space-y-2">
        ${o.items.map(i => `<li class="flex justify-between gap-3 text-sm"><span>${esc(trf(i.name_vi, i.name_en))} × ${Number(i.quantity)}</span><span>${money(i.price * i.quantity)}</span></li>`).join("")}
      </ul>
      <div class="mt-3 space-y-1 text-xs text-[#526348]">
        <div class="flex justify-between"><span>${nbT("Tạm tính", "Subtotal")}</span><span>${money(o.subtotal)}</span></div>
        <div class="flex justify-between"><span>${nbT("Phí giao hàng", "Delivery fee")}</span><span>${money(o.fee)}</span></div>
        ${o.discount ? `<div class="flex justify-between text-[#2f7d4f]"><span>${nbT("Giảm giá", "Discount")} (${esc(o.coupon || "")})</span><span>− ${money(o.discount)}</span></div>` : ""}
      </div>
      <div class="mt-3 flex justify-between font-semibold text-[#234d38]"><span>${nbT("Tổng cộng", "Total")}</span><span>${money(o.total)}</span></div>
      <p class="mt-3 text-sm text-[#526348]">${nbSvg('pin')} ${esc(o.address)}</p>
      ${o.contact ? `<p class="mt-1 text-xs text-[#526348]">${nbSvg('mail')} ${esc(o.contact)}</p>` : ""}
      ${o.notes ? `<p class="mt-1 text-xs text-[#526348]">${nbSvg("note", "size-3.5 inline-block align-middle mr-1 text-[#526348]")} ${esc(o.notes)}</p>` : ""}
     ${sellerView && NB_AUTH_ROLE === "seller" ? `<p class="mt-2 text-xs text-[#557448]">${nbT("Hoa hồng chốt lúc đặt: ", "Commission at purchase: ")}${((o.commission_bps_snapshot || 0) / 100).toFixed(2)}% (${money(commAmt)})</p>` : ""}

      <details class="mt-4">
        <summary class="cursor-pointer py-2 text-sm font-medium text-[#234d38]">${nbT("Lịch sử đơn hàng", "Order timeline")} (${o.events.length})</summary>
        <ol class="mt-2 space-y-2 border-l-2 border-[#dce2d4] pl-4">
          ${o.events.map(ev => `<li class="text-xs"><p class="font-semibold text-[#234d38]">${esc(actionLabel(ev.action))}</p><p class="text-[#526348]">${esc(statusLabel(ev.status))} · ${esc(paymentLabel(ev.payment))} · ${esc(ev.date)}</p></li>`).join("")}
        </ol>
      </details>

      <div class="mt-5 flex flex-wrap gap-2 border-t border-[#dce2d4] pt-4">
        ${sellerView ? `
          ${o.status === "pending" ? nbBtn(nbT("Xác nhận đơn", "Confirm order"), `mutateOrder(${o.id}, 'confirm')`) : ""}
          ${o.status === "confirmed" ? nbBtn(nbT("Bắt đầu giao", "Start delivery"), `mutateOrder(${o.id}, 'ship')`) : ""}
          ${o.status === "shipped" ? nbBtn(nbT("Xác nhận đã giao", "Mark delivered"), `mutateOrder(${o.id}, 'deliver')`) : ""}
          ${canMarkPaid ? nbBtn(o.method === "cod" ? nbT("Đã thu tiền mặt", "Cash collected") : nbT("Đã nhận chuyển khoản", "Transfer received"), `mutateOrder(${o.id}, 'mark_paid')`, "solid") : ""}
          ${(o.status === "pending" || o.status === "confirmed") && unpaid ? nbBtn(nbT("Hủy đơn", "Cancel order"), `mutateOrder(${o.id}, 'cancel')`, "danger") : ""}
          ${orderAddr ? `<a href="${esc(nbMapsLink(orderAddr))}" target="_blank" rel="noopener" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#b9c9aa] bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbSvg('pin')} ${nbT("Chỉ đường", "Directions")}</a>` : ""}
          <button type="button" onclick="copyOrderForShipper(${o.id})" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#234d38] bg-[#f4f7f0] px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#e4ecdd] active:scale-95 transition-all">
            ${nbSvg('truck', 'size-3.5')} ${tr("Sao chép cho Shipper", "Copy for Shipper", "复制给骑手", "배달원용 복사", "配送員用にコピー")}
          </button>
        ` : `
          ${o.status === "pending" && unpaid ? nbBtn(nbT("Hủy đơn", "Cancel order"), `buyerCancelOrder(${o.id})`, "danger") : ""}
          ${nbBtn(nbSvg("refresh", "size-4 inline-block align-middle") + " " + nbT("Mua lại", "Buy again"), `reorderOrder(${o.id})`)}
          ${o.status === "delivered" ? `<button onclick="syncOrderToDiary(${o.id})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] bg-[#e8f5e9] px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#d5ebd8] transition-colors">${nbSvg("bowl", "size-4 inline-block align-middle mr-1")} ${nbT("Ghi vào nhật ký hôm nay", "Log to today's diary", "一键记入今日饮食")}</button>` : ""}
        `}
       ${sellerView ? nbBtn(nbSvg("tag") + " " + nbT("In phiếu giao hàng", "Print shipping slip"), `printShippingSlips([${o.id}])`) : ""}
        ${nbBtn(nbSvg("printer") + " " + nbT("In hóa đơn", "Print invoice"), `printInvoice(${o.id})`)}
      </div>

      ${(reviewBlock || (o.reviews || []).length) ? `<div class="mt-5 border-t border-[#dce2d4] pt-4"><h3 class="text-sm font-semibold text-[#234d38]">${nbSvg('star')} ${nbT("Đánh giá sản phẩm (1–5 sao)", "Product reviews (1–5 stars)")}</h3>${reviewBlock}</div>` : ""}

      <div class="mt-5 border-t border-[#dce2d4] pt-4">
        <h3 class="text-sm font-semibold text-[#234d38]">${nbSvg("chat", "size-4 inline-block align-middle")} ${nbT("Tin nhắn trong đơn", "Order messages")}</h3>
        <div class="mt-2 space-y-2">
          ${(o.messages || []).map(m => `<div class="flex ${m.sender_role === role ? "justify-end" : "justify-start"}"><div class="max-w-[85%] rounded-2xl px-3.5 py-2 text-xs ${m.sender_role === role ? "bg-[#234d38] text-white" : "bg-[#f0f3e8] text-[#30382e]"}"><div class="mb-0.5 text-xs opacity-70">${m.sender_role === "seller" ? nbT("Cửa hàng", "Shop") : nbT("Khách", "Buyer")} · ${esc(m.created_at)}</div>${esc(m.body)}</div></div>`).join("")}
        </div>
        ${sellerView ? `
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            <button type="button" onclick="fillOrderMsg('msg_s_${o.id}', 'Shop đã nhận đơn, bếp đang chuẩn bị ạ.')" class="inline-flex min-h-[32px] items-center rounded-full border border-[#c8d4bf] bg-[#f4f7f0] px-2.5 py-1 text-[11px] font-medium text-[#234d38] hover:bg-[#e4ecdd] transition-colors">${nbSvg('chat', 'size-3.5 inline-block mr-1')} ${tr("Bếp đang chuẩn bị", "Preparing order", "后厨正在备餐", "조리 준비 중", "調理準備中")}</button>
            <button type="button" onclick="fillOrderMsg('msg_s_${o.id}', 'Đơn hàng đang được giao tới bạn.')" class="inline-flex min-h-[32px] items-center rounded-full border border-[#c8d4bf] bg-[#f4f7f0] px-2.5 py-1 text-[11px] font-medium text-[#234d38] hover:bg-[#e4ecdd] transition-colors">${nbSvg('truck', 'size-3.5 inline-block mr-1')} ${tr("Đang giao tới bạn", "Out for delivery", "正在配送途中", "배송 중", "配送中")}</button>
            <button type="button" onclick="fillOrderMsg('msg_s_${o.id}', 'Shop đã nhận được chuyển khoản, cảm ơn bạn!')" class="inline-flex min-h-[32px] items-center rounded-full border border-[#c8d4bf] bg-[#f4f7f0] px-2.5 py-1 text-[11px] font-medium text-[#234d38] hover:bg-[#e4ecdd] transition-colors">✓ ${tr("Đã nhận chuyển khoản", "Payment received", "已确认收到转账", "입금 확인 완료", "入金確認済み")}</button>
          </div>
        ` : ""}
        <form onsubmit="sendOrderMessage(event, ${o.id}, '${role}')" class="mt-3 flex gap-2">
          <input id="msg_${role === "seller" ? "s" : "b"}_${o.id}" maxlength="500" placeholder="${nbT("Nhắn tin...", "Write a message...")}" class="min-h-[44px] min-w-0 flex-1 rounded-full border border-[#dce2d4] px-4 py-2 text-xs">
          <button class="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-4 sm:px-5 py-2 text-xs font-semibold text-white hover:bg-[#173a29] transition-colors">${nbT("Gửi", "Send")}</button>
        </form>
      </div>
    </article>`;
    }

    function nbOrderFilterBar() {
      const isSellerRoute = State.route === "seller_orders";
      const chips = [
        ["all", "Tất cả", "All", "全部", "전체", "すべて"],
        ...(isSellerRoute ? [["unpaid_transfer", "Chưa thanh toán CK", "Unpaid Transfer", "未付转账", "미입금 계좌이체", "未払い振込"]] : []),
        ["pending", "Chờ xác nhận", "Pending", "待确认", "확인 대기", "確認待ち"],
        ["confirmed", "Đã xác nhận", "Confirmed", "已确认", "확인 완료", "確認済み"],
        ["shipped", "Đang giao", "In transit", "配送中", "배송 중", "配送中"],
        ["delivered", "Đã giao", "Delivered", "已送达", "배송 완료", "配達完了"],
        ["cancelled", "Đã hủy", "Cancelled", "已取消", "취소됨", "キャンセル済み"]
      ];

      const slotChips = [
        ["all", "Tất cả ca", "All slots", "全部班次", "모든 시간대", "すべての時間枠"],
        ["morning", "Ca Sáng (08–10h)", "Morning (08-10h)", "早班 (08-10h)", "오전 (08–10시)", "午前 (08–10時)"],
        ["lunch", "Ca Trưa (11–13h)", "Lunch (11-13h)", "午班 (11-13h)", "점심 (11–13시)", "昼 (11–13時)"],
        ["evening", "Ca Chiều tối (17–19h)", "Evening (17-19h)", "晚班 (17-19h)", "저녁 (17–19시)", "夕方 (17–19時)"]
      ];

      return `
        <div class="mb-5 space-y-2.5">
          <div class="flex flex-wrap items-center gap-2">
            ${chips.map(([k, vi, en, zh, ko, ja]) => `
              <button type="button" onclick="State.orderFilter='${k}';renderAll()" class="inline-flex min-h-[38px] items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${State.orderFilter === k ? "border-[#234d38] bg-[#234d38] text-white shadow-xs font-bold" : "border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#e8f5e9]"}">
                ${tr(vi, en, zh, ko, ja)}
              </button>
            `).join("")}
            <div class="w-full sm:w-auto sm:ml-auto flex items-center gap-1.5 pt-1 sm:pt-0">
              <input id="orderSearchInput" value="${esc(State.orderSearch)}" oninput="State.orderSearch=this.value;renderAll()" onkeydown="if(event.key==='Enter'){renderAll()}" placeholder="${nbT("Tìm theo mã đơn / địa chỉ", "Search order no. / address")}" class="min-h-[38px] min-w-0 flex-1 sm:w-56 rounded-full border border-[#dce2d4] px-4 py-1.5 text-xs">
              <button onclick="renderAll()" class="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full bg-[#edf2e7] text-sm hover:bg-[#dce8d3] transition-colors" aria-label="search">${nbSvg("search", "size-4 inline-block align-middle")}</button>
            </div>
          </div>
          ${State.route === "seller_orders" ? `
            <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-[#dce2d4]/60">
              <span class="text-xs font-semibold text-[#526348] mr-1">${tr("Ca giao hàng:", "Delivery slot:", "配送班次：", "배송 시간대:", "配送時間帯:")}</span>
              ${slotChips.map(([k, vi, en, zh, ko, ja]) => `
                <button type="button" onclick="State.ordersSlotFilter='${k}';renderAll()" class="inline-flex min-h-[32px] items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${(State.ordersSlotFilter || 'all') === k ? "border-[#ea580c] bg-[#ea580c] text-white shadow-xs font-bold" : "border-[#fed7aa] bg-[#fffaf5] text-[#9a3412] hover:bg-[#ffedd5]"}">
                  ${tr(vi, en, zh, ko, ja)}
                </button>
              `).join("")}
            </div>
          ` : ""}
        </div>
      `;
    }
    function nbFilteredOrders() {
      const q = State.orderSearch.trim().toLowerCase();
      const slot = State.ordersSlotFilter || "all";
      return State.orders.filter(o => {
        let matchStatus = true;
        if (State.orderFilter === "unpaid_transfer") {
          matchStatus = (o.payment === "unpaid" && o.status !== "cancelled" && o.method === "bank_transfer");
        } else if (State.orderFilter !== "all") {
          matchStatus = (o.status === State.orderFilter);
        }
        const matchQuery = !q || String(o.number).toLowerCase().includes(q) || String(o.address).toLowerCase().includes(q) || String(o.customer_name || "").toLowerCase().includes(q);
        if (!matchStatus || !matchQuery) return false;
        if (State.route === "seller_orders" && State.ordersSlotFilter !== "all") {
          const notes = (o.notes || "").toLowerCase();
          const slot = State.ordersSlotFilter;
          if (slot === "morning") {
            return notes.includes("08:00") || notes.includes("sáng") || notes.includes("morning") || notes.includes("早") || notes.includes("오전") || notes.includes("午前");
          } else if (slot === "lunch") {
            return notes.includes("11:00") || notes.includes("trưa") || notes.includes("lunch") || notes.includes("午") || notes.includes("점심") || notes.includes("昼");
          } else if (slot === "evening") {
            return notes.includes("17:00") || notes.includes("chiều tối") || notes.includes("evening") || notes.includes("晚") || notes.includes("저녁") || notes.includes("夕方");
          }
        }
        return true;
      });
    }

    function renderBuyerOrders() {
      const list = nbFilteredOrders();
      return `
    <section class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Đơn hàng của bạn", "Your orders")}</h1>
      <p class="mt-2 mb-6 text-sm text-[#526348]">${nbT("Theo dõi đơn, hủy khi còn chờ xác nhận, mua lại, in hóa đơn, đánh giá từng món và nhắn tin với cửa hàng.", "Track orders, cancel while pending, buy again, print invoices, review each item and message the shop.")}</p>
      ${State.orders.length ? nbOrderFilterBar() : ""}
      ${list.length ? `<div class="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">${list.map(o => renderOrderCard(o, false)).join("")}</div>`
          : `<div class="relative z-10 mx-auto max-w-lg rounded-3xl border border-[#dce2d4] bg-white p-8 sm:p-12 text-center shadow-xs my-8">
            <div class="mb-5 flex size-24 mx-auto items-center justify-center rounded-full bg-[#f4f6f0]">
              <svg class="size-12 text-[#234d38] opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-[#234d38] font-heading">${State.orders.length ? tr("Không có đơn nào khớp bộ lọc", "No orders match filter", "没有找到符合条件的订单") : tr("Bạn chưa có đơn hàng nào", "You have no orders yet", "您目前暂无任何订单")}</h3>
            <p class="mt-2 text-xs sm:text-sm text-[#526348] leading-relaxed max-w-sm mx-auto">
              ${State.orders.length ? tr("Thử điều chỉnh lại bộ lọc trạng thái để xem các đơn hàng khác.", "Try adjusting filters to see other orders.", "请尝试调整筛选条件以查看其他订单。") : tr("Khám phá các món ăn lành mạnh cho ngày hôm nay và đặt mua ngay để nhận ưu đãi giao hàng!", "Explore healthy meals for today and order now to receive fast delivery specials!", "立即探索营养餐品并下单，享受快捷送达特惠！")}
            </p>
            <div class="mt-6 flex justify-center">
              <button onclick="navigate('shop')" class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#234d38] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#193a2a] transition-all">
                ${tr("Khám phá cửa hàng ngay", "Explore the shop now", "立即探索商城")} →
              </button>
            </div>
          </div>`}
    </section>`;
    }

    function renderSellerStatsBlock() {
      const ranges = [["today", "Hôm nay", "Today"], ["7d", "7 ngày", "7 days"], ["30d", "30 ngày", "30 days"], ["month", "Tháng này", "This month"]];
      const st = State.statsData;
      const sum = (st && st.summary) || { revenue: 0, gross_profit: 0, profit_margin: 0, valid_orders: 0, avg_order_value: 0, cancel_rate: 0, pending_orders: 0 };
      const daily = (st && st.daily) || [];
      const top = (st && st.top_products) || [];
      const maxRev = Math.max(1, ...daily.map(x => Number(x.revenue) || 0));
      const statCard = (label, val) => `<div class="rounded-2xl border border-[#dce2d4] bg-white p-4 shadow-xs hover:border-[#234d38]/30 transition-all"><p class="text-xs text-[#526348] font-medium">${label}</p><p class="mt-1.5 text-lg sm:text-2xl font-bold text-[#234d38] font-heading tabular-nums">${val}</p></div>`;
      return `
      <section class="mb-7 rounded-3xl border border-[#dce2d4] bg-[#f4f7ef] p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-semibold text-[#234d38] flex items-center gap-2">${nbSvg("chart", "size-5 text-[#234d38]")} <span>${nbT("Thống kê bán hàng", "Sales statistics")}</span></h2>
          <div class="flex flex-wrap items-center gap-2">
            ${ranges.map(([k, vi, en]) => `<button onclick="nbLoadStats('${k}')" class="inline-flex min-h-[40px] items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${State.statsRange === k ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38]"}">${nbT(vi, en)}</button>`).join("")}
            <button onclick="exportOrdersCsv()" class="inline-flex min-h-[40px] items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7]">${nbT("Xuất CSV", "Export CSV")}</button>
            <button onclick="exportProductProfitCsv()" class="inline-flex min-h-[40px] items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7]">${nbT("Xuất CSV theo món", "Export product profit CSV")}</button>
          </div>
        </div>
        ${State.statsLoading ? `<p class="mt-4 text-xs text-[#526348]">${nbT("Đang tải thống kê...", "Loading statistics...")}</p>` : `
         <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            ${statCard(nbT("Tổng doanh thu", "Total revenue"), money(sum.revenue))}
            ${statCard(nbT("Lợi nhuận gộp", "Gross profit"), money(sum.gross_profit || 0))}
            ${statCard(nbT("Biên lợi nhuận", "Profit margin"), Number(sum.profit_margin || 0) + "%")}
            ${statCard(nbT("Số đơn hợp lệ", "Valid orders"), Number(sum.valid_orders))}
            ${statCard(nbT("Giá trị đơn TB", "Avg order value"), money(sum.avg_order_value))}
            ${statCard(nbT("Tỷ lệ hủy", "Cancel rate"), Number(sum.cancel_rate) + "%")}
            ${statCard(nbT("Đang chờ xử lý", "In progress"), Number(sum.pending_orders))}
          </div>
          <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div class="lg:col-span-7 rounded-2xl border border-[#dce2d4] bg-white p-4 sm:p-5">
              <h3 class="text-sm font-semibold text-[#234d38]">${nbT("Doanh thu theo ngày", "Daily revenue")}</h3>
              <div class="mt-4 flex h-44 items-end gap-1.5 overflow-x-auto pb-2 no-scrollbar">
                ${daily.map(d => {
        const rev = Number(d.revenue) || 0;
        const hPct = rev > 0 ? Math.max(6, Math.round(rev * 100 / maxRev)) : 2;
        return `<div class="flex min-w-[24px] flex-1 flex-col items-center justify-end h-full" title="${esc(d.date)}: ${money(rev)} (${d.orders} ${tr("đơn", "orders", "单", "건", "件")})">
                    <div class="w-full max-w-[28px] rounded-t-md ${rev > 0 ? "bg-[#234d38]" : "bg-[#e3e7da]"}" style="height:${hPct}%"></div>
                    <span class="mt-1.5 text-xs text-[#526348]">${esc(d.date.slice(5))}</span>
                  </div>`;
      }).join("")}
              </div>
            </div>
            <div class="lg:col-span-5 rounded-2xl border border-[#dce2d4] bg-white p-4 sm:p-5">
              <h3 class="text-sm font-semibold text-[#234d38] flex items-center gap-1.5">${nbSvg("trophy", "size-4 text-amber-500")} <span>${nbT("Món bán chạy (Top 10)", "Top selling items")}</span></h3>
              ${top.length ? `<div class="mt-3 max-h-48 overflow-y-auto"><table class="w-full text-left text-xs">
               <thead class="text-[#526348]"><tr><th class="py-1.5">${nbT("Món", "Item")}</th><th class="text-right">${nbT("SL", "Qty")}</th><th class="text-right">${nbT("Doanh thu", "Revenue")}</th><th class="text-right">${nbT("Lãi gộp", "Profit")}</th><th class="text-right">${nbT("Biên LN", "Margin")}</th></tr></thead>
                <tbody>${top.map(t => `<tr class="border-t border-[#eef2e8]"><td class="py-1.5 pr-2 font-medium text-[#234d38]">${esc(trf(t.name_vi, t.name_en))}</td><td class="text-right">${Number(t.qty)}</td><td class="text-right">${money(t.revenue)}</td><td class="text-right font-semibold text-[#234d38]">${money(t.profit || 0)}</td><td class="text-right">${Number(t.margin || 0)}%</td></tr>`).join("")}</tbody>
              </table></div>` : `<p class="mt-4 text-xs text-[#526348]">${nbT("Chưa có dữ liệu bán hàng trong kỳ.", "No sales data in this period.")}</p>`}
            </div>
          </div>
          <p class="mt-3 text-xs text-[#526348]">${nbSvg("info", "size-3.5 inline-block align-middle")} ${nbT("Ghi chú: Thống kê doanh thu & món bán chạy tính từ các đơn hợp lệ chưa bị hủy (Chờ xác nhận, Đã xác nhận, Đang giao, Đã giao).", "Note: Revenue and top-selling figures include all non-cancelled orders (Pending, Confirmed, In transit, Delivered).")}</p>
        `}
      </section>`;
    }

        async function batchMutateOrders(action) {
      const selectedIds = Object.keys(State.printSelected).filter(k => State.printSelected[k]).map(Number);
      if (!selectedIds.length) {
        showNotice("Vui lòng chọn ít nhất một đơn hàng.", "Please select at least one order.", true);
        return;
      }
      if (State.busy) return;
      const eligible = State.orders.filter(o => selectedIds.includes(o.id) && (
        action === 'confirm' ? o.status === 'pending' : (action === 'ship' ? o.status === 'confirmed' : false)
      ));
      if (!eligible.length) {
        const msg = action === 'confirm'
          ? tr("Không có đơn nào ở trạng thái Chờ xác nhận trong số đơn đã chọn.", "No pending orders among selected.", "所选订单中无待确认订单。", "선택한 주문 중 대기 상태 주문이 없습니다.", "選択した注文に確認待ちの注文はありません。")
          : tr("Không có đơn nào ở trạng thái Đã xác nhận để giao trong số đơn đã chọn.", "No confirmed orders among selected to ship.", "所选订单中无已确认可配送订单。", "선택한 주문 중 배송 가능한 확인 완료 주문이 없습니다.", "選択した注文に発送可能な確認済み注文はありません。");
        showNotice(msg, msg, true);
        return;
      }

      State.busy = true;
      let successCount = 0;
      try {
        for (const o of eligible) {
          try {
            const updated = await nbRpc("nb2_seller_action", { p_order_id: o.id, p_action: action });
            if (updated) nbReplaceOrder(updated);
            successCount++;
          } catch (err) {
            console.error(`Lỗi cập nhật đơn ${o.id}:`, err);
          }
        }
        const successMsg = action === 'confirm'
          ? tr(`Đã xác nhận thành công ${successCount}/${eligible.length} đơn hàng!`, `Successfully confirmed ${successCount}/${eligible.length} orders!`, `已成功确认 ${successCount}/${eligible.length} 个订单！`, `주문 ${successCount}/${eligible.length}건 확인 완료!`, `${successCount}/${eligible.length} 件の注文を確認しました！`)
          : tr(`Đã chuyển trạng thái giao hàng cho ${successCount}/${eligible.length} đơn!`, `Marked ${successCount}/${eligible.length} orders as shipped!`, `已成功将 ${successCount}/${eligible.length} 个订单标记为配送中！`, `주문 ${successCount}/${eligible.length}건 배송 처리 완료!`, `${successCount}/${eligible.length} 件の注文を配送中に更新しました！`);
        showToast(successMsg, "success");
        showNotice(successMsg, successMsg);
      } catch (e) {
        nbFail(e);
      }
      State.busy = false;
      renderAll();
    }

    async function confirmAllPendingOrders() {
      const pendingOrders = State.orders.filter(o => o.status === "pending");
      if (!pendingOrders.length || State.busy) return;
      State.busy = true;
      let ok = 0;
      try {
        for (const o of pendingOrders) {
          try {
            const updated = await nbRpc("nb2_seller_action", { p_order_id: o.id, p_action: "confirm" });
            if (updated) nbReplaceOrder(updated);
            ok++;
          } catch (err) { console.error(err); }
        }
        showToast(tr(`Đã xác nhận nhanh ${ok}/${pendingOrders.length} đơn đang chờ!`, `Confirmed ${ok}/${pendingOrders.length} pending orders!`, `已快速确认 ${ok}/${pendingOrders.length} 个待处理订单！`, `대기 주문 ${ok}/${pendingOrders.length}건 일괄 확인 완료!`, `確認待ち注文 ${ok}/${pendingOrders.length}件を一括確認しました！`), "success");
      } finally {
        State.busy = false;
        renderAll();
      }
    }


        function copyShipperDeliveryList() {
      const selectedIds = Object.keys(State.printSelected).filter(k => State.printSelected[k]).map(Number);
      if (!selectedIds.length) {
        showNotice("Vui lòng chọn ít nhất một đơn hàng.", "Please select at least one order.", true);
        return;
      }
      const orders = State.orders.filter(o => selectedIds.includes(Number(o.id)));
      if (!orders.length) return;

      const lines = [
        `📦 DANH SÁCH GIAO HÀNG CHO SHIPPER - NOURISHBITFE ORGANICS (${orders.length} đơn)`,
        `Thời gian xuất: ${new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}`,
        `----------------------------------------`
      ];
      orders.forEach((o, idx) => {
        const cod = (o.method === "cod" && o.payment === "unpaid") ? `${money(o.total)} (Thu COD)` : `0 ₫ (Đã thanh toán / CK)`;
        const itemsSummary = (o.items || []).map(i => `${trf(i.name_vi, i.name_en)} x${i.quantity}`).join(", ");
        const custName = o.customer_name || (o.shipping && o.shipping.name) || "Khách hàng";
        const custPhone = o.phone || (o.shipping && o.shipping.phone) || "";
        const custAddr = nbOrderAddress(o);
        lines.push(
          `${idx + 1}. [${o.number}] Khách: ${custName}${custPhone ? ` - SĐT: ${custPhone}` : ""}`,
          `   📍 Đ/C: ${custAddr}`,
          `   🍱 Món: ${itemsSummary}`,
          `   💰 Tiền thu: ${cod}`,
          `   📝 Ghi chú: ${o.notes || "Không"}`,
          `----------------------------------------`
        );
      });
      const text = lines.join("\n");
      nbCopyText(text, "danh sách giao cho Shipper", "delivery list for Shipper");
    }

    function copyKitchenPrepSummary() {
      const prepOrders = State.orders.filter(o => o.status === "pending" || o.status === "confirmed");
      if (!prepOrders.length) {
        showNotice("Hiện không có đơn nào cần chuẩn bị bếp.", "No pending/confirmed orders to prep.", true);
        return;
      }
      const counts = {};
      prepOrders.forEach(o => (o.items || []).forEach(i => {
        const name = trf(i.name_vi, i.name_en, i.name_zh, i.name_ko, i.name_ja) || i.name_vi;
        counts[name] = (counts[name] || 0) + (Number(i.quantity) || 1);
      }));
      const itemLines = Object.entries(counts).map(([n, q], idx) => `${idx + 1}. ${n}: ×${q}`).join("\n");
      const text = `[NourishBitfe - BẾP CẦN CHUẨN BỊ (${prepOrders.length} đơn)]\n${itemLines}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(tr("Đã sao chép bảng tổng hợp bếp để gửi Zalo!", "Copied kitchen prep summary!", "已复制后厨备餐汇总！", "주방 준비 요약이 복사되었습니다!", "厨房準備リストをコピーしました！"), "success");
        });
      }
    }

    function renderPrepBox() {
      const prepOrders = State.orders.filter(o => o.status === "pending" || o.status === "confirmed");
      const prepIds = prepOrders.map(o => o.id);
      const selectedIds = Object.keys(State.printSelected).filter(k => State.printSelected[k]).map(Number);
      const counts = {};
      prepOrders.forEach(o => o.items.forEach(i => {
        const key = trf(i.name_vi, i.name_en, i.name_zh, i.name_ko, i.name_ja);
        counts[key] = (counts[key] || 0) + Number(i.quantity);
      }));
      const allChecked = prepIds.length > 0 && prepIds.every(id => State.printSelected[id]);

      // Thống kê đơn theo khung giờ giao hàng
      let slotMorning = 0, slotLunch = 0, slotEvening = 0, slotOther = 0;
      prepOrders.forEach(o => {
        const notes = (o.notes || "").toLowerCase();
        if (notes.includes("08:00") || notes.includes("sáng") || notes.includes("morning") || notes.includes("早间") || notes.includes("오전") || notes.includes("午前")) {
          slotMorning++;
        } else if (notes.includes("11:00") || notes.includes("trưa") || notes.includes("lunch") || notes.includes("午间") || notes.includes("점심") || notes.includes("昼")) {
          slotLunch++;
        } else if (notes.includes("17:00") || notes.includes("chiều tối") || notes.includes("evening") || notes.includes("晚间") || notes.includes("저녁") || notes.includes("夕方")) {
          slotEvening++;
        } else {
          slotOther++;
        }
      });

      return `
      <section class="mb-7 rounded-3xl border border-[#cfe8d5] bg-white p-5 sm:p-6 shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold text-[#234d38] flex items-center gap-1.5">
              ${nbSvg("book", "size-5 text-[#234d38]")}
              <span>${nbT("Cần chuẩn bị hôm nay", "To prepare today")} (${prepOrders.length} ${nbT("đơn", "orders")})</span>
            </h2>
            <p class="text-xs text-[#526348]">${nbT("Gom các đơn ở trạng thái Chờ xác nhận và Đã xác nhận.", "Combines Pending and Confirmed orders.")}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${prepIds.length ? `<button onclick="togglePrintAllPrep(${JSON.stringify(prepIds)}, ${!allChecked})" class="inline-flex min-h-[38px] items-center rounded-full border border-[#dce2d4] px-3.5 py-1.5 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7]">${allChecked ? nbT("Bỏ chọn tất cả", "Deselect all") : nbT("Chọn tất cả đơn cần làm", "Select all prep orders")}</button>` : ""}
            <button onclick="batchMutateOrders('confirm')" ${selectedIds.length === 0 ? "disabled" : ""} class="inline-flex min-h-[38px] items-center rounded-full border border-[#234d38] bg-white px-3.5 py-1.5 text-xs font-bold text-[#234d38] hover:bg-[#edf4e7] disabled:opacity-40 transition-colors">
              ✓ ${tr("Xác nhận đơn đã chọn", "Confirm selected", "批量确认所选", "선택 주문 확인", "選択した注文を確認")}
            </button>
            <button onclick="batchMutateOrders('ship')" ${selectedIds.length === 0 ? "disabled" : ""} class="inline-flex min-h-[38px] items-center rounded-full border border-[#ea580c] bg-[#fff7ed] px-3.5 py-1.5 text-xs font-bold text-[#ea580c] hover:bg-[#ffedd5] disabled:opacity-40 transition-colors">
              ${nbSvg('truck', 'size-3.5 inline-block mr-1')} ${tr("Giao các đơn đã chọn", "Ship selected", "批量发货所选", "선택 주문 배송", "選択した注文を発送")}
            </button>
            <button onclick="printKitchenPrepSheet()" class="inline-flex min-h-[38px] items-center rounded-full border border-[#234d38] bg-white px-3.5 py-1.5 text-xs font-bold text-[#234d38] hover:bg-[#edf4e7] transition-colors">
              ${nbSvg('printer', 'size-3.5 inline-block mr-1')} ${tr("In bảng tổng hợp bếp", "Print kitchen sheet", "打印后厨汇总单", "주방 준비표 인쇄", "厨房準備表印刷")}
            </button>
            <button type="button" onclick="copyKitchenPrepSummary()" class="inline-flex min-h-[38px] items-center rounded-full border border-[#234d38] bg-[#f4f7f0] px-3.5 py-1.5 text-xs font-bold text-[#234d38] hover:bg-[#e4ecdd] transition-colors cursor-pointer">
              ${nbSvg('copy', 'size-3.5 inline-block mr-1')}${tr("Sao chép gửi Bếp", "Copy for Kitchen", "复制给后厨", "주방 전달용 복사", "厨房用にコピー")}
            </button>
            <button type="button" onclick="copyShipperDeliveryList()" ${selectedIds.length === 0 ? "disabled" : ""} class="inline-flex min-h-[38px] items-center rounded-full border border-[#ea580c] bg-[#fff7ed] px-3.5 py-1.5 text-xs font-bold text-[#ea580c] hover:bg-[#ffedd5] disabled:opacity-40 transition-colors cursor-pointer">
              ${nbSvg('truck', 'size-3.5 inline-block mr-1')}${tr("Sao chép DS giao cho Shipper", "Copy list for Shipper", "复制配送员清单", "배송원 전달용 복사", "配達員用リストをコピー")}
            </button>
            <button onclick="printShippingSlips(${JSON.stringify(selectedIds)})" ${selectedIds.length === 0 ? "disabled" : ""} class="inline-flex min-h-[38px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40">
              ${nbSvg('printer')} ${nbT("In tất cả đã chọn", "Print selected")} (${selectedIds.length})
            </button>
          </div>
        </div>

        <!-- Thống kê theo ca giao hàng -->
        ${prepOrders.length ? `
          <div class="mt-3.5 flex flex-wrap items-center gap-2 text-xs border-t border-[#f0f3eb] pt-3">
            <span class="text-[#526348] font-semibold">${tr("Theo ca giao:", "By delivery shift:", "按配送时段：", "배송 시간대별:", "配達時間帯別:")}</span>
            <span class="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800">
              ${nbSvg('clock', 'size-3.5 inline-block mr-1')} ${tr("Sáng (08:00–10:00)", "Morning (08:00–10:00)", "早间 (08:00–10:00)", "오전 (08:00–10:00)", "午前 (08:00–10:00)")}: <b>${slotMorning}</b> ${tr("đơn", "orders", "单", "건", "件")}
            </span>
            <span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-emerald-800">
              ${nbSvg('clock', 'size-3.5 inline-block mr-1')} ${tr("Trưa (11:00–13:00)", "Lunch (11:00–13:00)", "午间 (11:00–13:00)", "점심 (11:00–13:00)", "昼 (11:00–13:00)")}: <b>${slotLunch}</b> ${tr("đơn", "orders", "单", "건", "件")}
            </span>
            <span class="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 font-semibold text-indigo-800">
              ${nbSvg('clock', 'size-3.5 inline-block mr-1')} ${tr("Chiều tối (17:00–19:00)", "Evening (17:00–19:00)", "晚间 (17:00–19:00)", "저녁 (17:00–19:00)", "夕方・夜 (17:00–19:00)")}: <b>${slotEvening}</b> ${tr("đơn", "orders", "单", "건", "件")}
            </span>
            ${slotOther > 0 ? `
              <span class="inline-flex items-center gap-1 rounded-full bg-gray-50 border border-gray-200 px-3 py-1 font-semibold text-gray-700">
                ${nbSvg('box', 'size-3.5 inline-block mr-1')} ${tr("Khác", "Other", "其他", "기타", "その他")}: <b>${slotOther}</b> ${tr("đơn", "orders", "单", "건", "件")}
              </span>
            ` : ""}
          </div>
          <div class="mt-3.5 flex flex-wrap gap-2">
            ${Object.entries(counts).map(([name, qty]) => `<span class="rounded-full bg-[#edf4e7] px-3.5 py-1.5 text-xs font-semibold text-[#234d38]">${esc(name)} × ${qty}</span>`).join("")}
          </div>
          <div class="mt-3 flex flex-wrap gap-2 text-xs text-[#526348]">
            ${prepOrders.map(o => `<label class="inline-flex items-center gap-1.5 rounded-lg border border-[#e3e7da] px-2.5 py-1 cursor-pointer hover:bg-[#f9faf7] transition-colors"><input type="checkbox" ${State.printSelected[o.id] ? "checked" : ""} onchange="togglePrintOrder(${o.id})" class="size-3.5"> <b>${esc(o.number)}</b> (${esc(statusLabel(o.status))})</label>`).join("")}
          </div>
        ` : `<p class="mt-3 text-xs text-[#526348]">${nbT("Hiện không có đơn nào cần chuẩn bị.", "No orders waiting to be prepared right now.")}</p>`}
      </section>`;
    }
    async function nbLoadCustomers(minOrders) {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      if (minOrders !== undefined) State.custMinOrders = Math.max(1, Number(minOrders) || 1);
      State.custLoading = true;
      renderAll();
      try {
        State.customers = (await nbRpc("nb2_seller_customers", { p_min_orders: State.custMinOrders })) || [];
      } catch (e) { console.error("Không tải được khách quen:", e); }
      State.custLoading = false;
      if (State.route === "seller_orders") renderAll();
    }

    function nbFilteredCustomers() {
      const q = (State.custSearch || "").trim().toLowerCase();
      if (!q) return State.customers;
      return State.customers.filter(c =>
        `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(q)
      );
    }

    function exportCustomersCsv() {
      const list = nbFilteredCustomers();
      if (!list.length) {
        showNotice("Không có khách hàng nào để xuất CSV.", "No customers to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = ["Tên khách", "Số điện thoại", "Email", "Số đơn", "Tổng chi tiêu (VND)", "Lần mua gần nhất", "Món hay mua"];
      const lines = [header.map(csvCell).join(",")];
      list.forEach(c => {
        const fav = (c.top_items || []).map(i => `${trf(i.name_vi, i.name_en)} (x${i.qty})`).join("; ");
        lines.push([
          csvCell(c.name), csvCell(c.phone), csvCell(c.email),
          Number(c.order_count || 0), Number(c.total_spent || 0),
          csvCell(c.last_order_at), csvCell(fav)
        ].join(","));
      });
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `khach-quen-tu-${State.custMinOrders}-don.csv`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    }

    function renderSellerCustomersBlock() {
      const list = nbFilteredCustomers();
      return `
      <div class="space-y-5">
        <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-[#dce2d4] bg-[#f4f7ef] p-4 sm:p-5">
          <div>
            <label class="mb-1 block text-xs font-medium text-[#234d38]">${nbT("Số đơn tối thiểu", "Min orders")}</label>
            <input type="number" min="1" max="999" value="${Number(State.custMinOrders)}" onchange="nbLoadCustomers(this.value)" class="min-h-[42px] w-28 rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-sm">
          </div>
          <div class="flex gap-2">
            <button onclick="nbLoadCustomers(1)" class="min-h-[42px] rounded-full border px-4 py-1.5 text-xs font-semibold ${State.custMinOrders === 1 ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38]"}">${nbT("Tất cả (≥1 đơn)", "All (≥1)")}</button>
            <button onclick="nbLoadCustomers(3)" class="min-h-[42px] rounded-full border px-4 py-1.5 text-xs font-semibold ${State.custMinOrders === 3 ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38]"}">${nbSvg('star')} ${nbT("Khách quen (≥3 đơn)", "Regulars (≥3)")}</button>
          </div>
          <div class="flex-1 min-w-[200px]">
            <label class="mb-1 block text-xs font-medium text-[#234d38]">${nbT("Tìm khách hàng", "Search customer")}</label>
            <input value="${esc(State.custSearch)}" oninput="State.custSearch=this.value;renderAll()" placeholder="${nbT("Tên, SĐT hoặc email...", "Name, phone or email...")}" class="min-h-[42px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-sm">
          </div>
          <button onclick="exportCustomersCsv()" class="inline-flex min-h-[42px] items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7]">${nbT("Xuất CSV", "Export CSV")}</button>
        </div>

        ${State.custLoading ? `<p class="text-xs text-[#526348]">${nbT("Đang tổng hợp dữ liệu khách hàng...", "Loading customer summary...")}</p>` : (
          list.length ? `
          <div class="overflow-x-auto rounded-2xl border border-[#dce2d4] bg-white">
            <table class="w-full text-left text-xs min-w-[700px]">
              <thead class="bg-[#f4f7ef] text-[#526348]">
                <tr><th class="p-3.5">${nbT("Khách hàng", "Customer")}</th><th>${nbT("Số đơn", "Orders")}</th><th>${nbT("Tổng chi tiêu", "Total spent")}</th><th>${nbT("Lần mua gần nhất", "Last order")}</th><th>${nbT("Món hay mua", "Favorite items")}</th></tr>
              </thead>
              <tbody>
                ${list.map(c => `<tr class="border-t border-[#eef2e8]">
                  <td class="p-3.5">
                    <div class="font-semibold text-[#234d38]">${esc(c.name || tr("Khách", "Guest"))}</div>
                    <div class="text-[#526348]">${esc(c.phone || "")}${c.phone && c.email ? " · " : ""}${esc(c.email || "")}</div>
                  </td>
                  <td class="font-semibold">${Number(c.order_count)}</td>
                  <td class="font-semibold text-[#234d38]">${money(c.total_spent)}</td>
                  <td class="text-[#526348]">${esc(c.last_order_at)}</td>
                  <td>${(c.top_items || []).map(i => `<span class="mr-1 mb-1 inline-block rounded-full bg-[#edf4e7] px-2.5 py-0.5 text-xs text-[#234d38]">${esc(trf(i.name_vi, i.name_en))} × ${Number(i.qty)}</span>`).join("") || "—"}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>` : `<div class="rounded-2xl border border-[#dce2d4] bg-white p-10 text-center text-sm text-[#526348]">${nbT("Chưa có khách nào đạt ngưỡng đơn này.", "No customers match this order threshold yet.")}</div>`
        )}
      </div>`;
    }
    function nbPlayOrderChime() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        // Note 1: D5 (587.33 Hz)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(587.33, now);
        gain1.gain.setValueAtTime(0.2, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.25);

        // Note 2: A5 (880 Hz)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(880, now + 0.12);
        gain2.gain.setValueAtTime(0.25, now + 0.12);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.12);
        osc2.stop(now + 0.45);
      } catch (err) {
        console.warn("AudioContext chime error:", err);
      }
    }

    function toggleLiveOrderWatch() {
      State.liveOrderWatch = !State.liveOrderWatch;
      if (State.liveOrderWatch) {
        if (window._nbLiveOrderTimer) clearInterval(window._nbLiveOrderTimer);
        let lastPending = State.orders.filter(o => o.status === "pending").length;
        let lastMaxId = Math.max(0, ...State.orders.map(o => Number(o.id) || 0));
        window._nbLiveOrderTimer = setInterval(async () => {
          if (State.route !== "seller_orders" || !State.liveOrderWatch) return;
          try {
            await nbLoadOrders();
            const newPending = State.orders.filter(o => o.status === "pending").length;
            const newMaxId = Math.max(0, ...State.orders.map(o => Number(o.id) || 0));
            if (newPending > lastPending || newMaxId > lastMaxId) {
              nbPlayOrderChime();
              showToast(tr("Có đơn hàng mới cần chuẩn bị!", "New order received for preparation!", "有新的待处理订单！", "새로운 조리 주문이 접수되었습니다!", "新しい調理注文が入りました！"), "success");
            }
            if (newPending !== lastPending || newMaxId !== lastMaxId) {
              renderAll();
            }
            lastPending = newPending;
            lastMaxId = newMaxId;
          } catch (e) {
            console.warn("Live order check error:", e);
          }
        }, 30000);
        showNotice("Đã bật tự động kiểm tra đơn mới mỗi 30s.", "Auto order watch (30s) enabled.");
      } else {
        if (window._nbLiveOrderTimer) {
          clearInterval(window._nbLiveOrderTimer);
          window._nbLiveOrderTimer = null;
        }
        showNotice("Đã tắt tự động kiểm tra đơn mới.", "Auto order watch disabled.");
      }
      renderAll();
    }

        async function quickRestockProduct(productId, addQty = 10) {
      try {
        await nbRpc("nb2_adjust_stock", {
          p_product_id: productId,
          p_kind: "import",
          p_qty: addQty,
          p_reason: "Nhập bổ sung nhanh (+10)"
        });
        await Promise.all([nbLoadProducts(), nbLoadStockLogs()]);
        State.lastUpdatedProductId = productId;
        renderAll();
        setTimeout(() => {
          if (State.lastUpdatedProductId === productId) {
            State.lastUpdatedProductId = 0;
            renderAll();
          }
        }, 2000);
        showToast(tr("Đã nhập bổ sung +10 sản phẩm vào kho!", "Restocked +10 items successfully!", "已快速补货 +10 件！", "재고 +10개 빠른 입고 완료!", "在庫を+10点クイック補充しました！"), "success");
      } catch (e) {
        showToast(tr("Lỗi khi nhập kho: ", "Restock error: ", "补货出错: ", "입고 오류: ", "入庫エラー: ") + (e.message || e), "error");
      }
    }

    function renderSellerOrders() {
      const isOwner = NB_AUTH_ROLE === "seller";
      const deliveredPaid = State.orders.filter(o => o.status === "delivered" && o.payment === "paid");
      const gross = deliveredPaid.reduce((s, o) => s + o.total, 0);
      const commission = deliveredPaid.reduce((s, o) => s + (o.commission_bps_snapshot ? Math.round((o.total * o.commission_bps_snapshot) / 10000) : 0), 0);
      const pending = State.orders.filter(o => o.status === "pending").length;
      const awaitingMoney = State.orders.filter(o => o.payment === "unpaid" && o.status !== "cancelled" && o.method === "bank_transfer").length;
      const low = State.products.filter(p => p.is_active && !isSample(p) && p.stock_quantity <= 5);
      const list = nbFilteredOrders();
      const card = (label, value) => `<div class="rounded-2xl border border-[#dce2d4] bg-white p-4 sm:p-5 shadow-xs hover:border-[#234d38]/30 transition-all"><p class="text-xs text-[#526348] font-medium">${label}</p><div class="mt-2 text-lg sm:text-2xl font-bold text-[#234d38] font-heading tabular-nums">${value}</div></div>`;
      return `
    <section class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Đơn hàng & doanh thu", "Orders & revenue")}</h1>
      ${isOwner ? `<div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar w-full sm:w-auto">
            <button onclick="State.sellerOrdersTab='orders';renderAll()" class="inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-semibold ${State.sellerOrdersTab !== 'customers' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbSvg('box')} ${nbT("Đơn & thống kê", "Orders & stats")}</button>
            <button onclick="State.sellerOrdersTab='customers';nbLoadCustomers()" class="inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-semibold ${State.sellerOrdersTab === 'customers' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbSvg('users')} ${nbT("Khách quen", "Regular customers")}</button>
          </div>` : ""}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="toggleLiveOrderWatch()" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${State.liveOrderWatch ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs' : 'border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#edf2e7]'}">
            <span class="size-2 rounded-full ${State.liveOrderWatch ? 'bg-white animate-ping' : 'bg-[#526348]'}"></span>
            <span>${tr("Tự động báo đơn mới (30s)", "Live order watch (30s)", "自动刷新新订单 (30秒)", "새 주문 자동 감지 (30초)", "新着注文自動通知 (30秒)")}</span>
          </button>
          ${isOwner ? `<button onclick="runExpireUnpaidNow()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors">${nbSvg('clock')} ${nbT("Hủy đơn quá hạn ngay", "Cancel overdue orders now")}</button>` : ""}
        </div>
      </div>
      ${isOwner && State.sellerOrdersTab === "customers" ? renderSellerCustomersBlock() : `
      ${isOwner ? renderSellerStatsBlock() : ""}
      ${(() => {
        const pendingOrders = State.orders.filter(o => o.status === "pending");
        if (!pendingOrders.length) return "";
        const over15mOrders = pendingOrders.filter(o => {
          const createdAt = (State.orderMeta && State.orderMeta.orders && State.orderMeta.orders[String(o.id)] && State.orderMeta.orders[String(o.id)].created_at) || o.created_at;
          return createdAt && ((Date.now() - new Date(createdAt).getTime()) > 15 * 60000);
        });
        return `
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border ${over15mOrders.length ? "border-red-300 bg-red-50/90 text-red-950" : "border-amber-200 bg-amber-50/90 text-amber-950"} p-4 shadow-xs">
            <div class="flex items-center gap-2.5">
              <span class="flex size-9 items-center justify-center rounded-xl ${over15mOrders.length ? "bg-red-200 text-red-700 animate-pulse" : "bg-amber-200 text-amber-800"}">
                ${nbSvg(over15mOrders.length ? "warn" : "clock", "size-5")}
              </span>
              <div>
                <p class="text-sm font-bold">
                  ${tr(
                    `Có ${pendingOrders.length} đơn hàng đang chờ xác nhận`,
                    `${pendingOrders.length} orders awaiting confirmation`,
                    `有 ${pendingOrders.length} 个订单待确认`,
                    `${pendingOrders.length}건의 주문이 확인 대기 중입니다`,
                    `${pendingOrders.length}件の注文が確認待ちです`
                  )}
                  ${over15mOrders.length ? `<button type="button" onclick="State.orderFilter='pending';renderAll()" class="ml-1.5 inline-flex items-center rounded-full bg-red-600 hover:bg-red-700 px-2.5 py-0.5 text-xs font-extrabold text-white cursor-pointer transition-colors" title="${tr('Bấm để lọc đơn chờ xác nhận', 'Click to filter pending orders')}">${tr(`Cảnh báo: ${over15mOrders.length} đơn chờ quá 15 phút!`, `Warning: ${over15mOrders.length} orders pending >15m!`, `警告：${over15mOrders.length} 个订单等待超15分钟！`, `경고: ${over15mOrders.length}건 15분 이상 대기!`, `警告: ${over15mOrders.length}件が15分以上待機中！`)}</button>` : ""}
                </p>
                <p class="text-xs ${over15mOrders.length ? "text-red-800" : "text-amber-800"}">
                  ${tr("Xác nhận sớm để chuyển bếp chế biến và giao hàng đúng hẹn.", "Confirm quickly to send orders to the kitchen for on-time prep.", "尽快确认以通知后厨出餐并准时配送。", "정시 조리 및 배송을 위해 빠른 확인을 권장합니다.", "定刻通りの調理と配達のため、早めの確認をおすすめします。")}
                </p>
              </div>
            </div>
            <button type="button" onclick="confirmAllPendingOrders()" class="inline-flex min-h-[38px] items-center gap-1.5 rounded-full ${over15mOrders.length ? "bg-red-600 hover:bg-red-700" : "bg-[#234d38] hover:bg-[#1a3a2a]"} px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer">
              <span>✓ ${tr("Xác nhận tất cả đơn chờ", "Confirm all pending", "确认所有待处理订单", "모든 대기 주문 일괄 확인", "すべての確認待ち注文を一括確認")}</span>
            </button>
          </div>
        `;
      })()}
      ${renderPrepBox()}
      <div class="mb-5 grid w-full grid-cols-1 sm:grid-cols-2 ${isOwner ? "lg:grid-cols-5" : "lg:grid-cols-2"} gap-3 sm:gap-4">
        ${card(nbT("Đơn chờ xác nhận", "Pending orders"), pending)}
        ${card(nbT("Chờ nhận chuyển khoản", "Awaiting transfer"), awaitingMoney)}
        ${isOwner ? card(nbT("Doanh thu đã giao + đã thu", "Delivered + paid gross"), money(gross)) : ""}
        ${isOwner ? card(nbT("Hoa hồng chốt theo đơn", "Snapshotted commission"), money(commission)) : ""}
        ${isOwner ? card(nbT("Doanh thu ròng", "Net revenue"), money(gross - commission)) : ""}
      </div>    
      
      ${low.length ? `
        <div class="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div class="flex flex-wrap items-center gap-2">
            <span class="flex items-center gap-1.5 font-bold text-amber-900">
              ${nbSvg('warn', 'size-4 text-amber-600')}
              <span>${nbT("Sắp hết hàng", "Low stock")}:</span>
            </span>
            <div class="flex flex-wrap items-center gap-2">
              ${low.map(p => `
                <span class="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-2.5 py-1 text-xs shadow-2xs">
                  <span class="font-medium text-[#234d38]">${esc(pname(p))}</span>
                  <span class="font-bold text-amber-700">(${p.stock_quantity})</span>
                  <button type="button" onclick="quickRestockProduct(${p.id}, 10)" class="ml-1 inline-flex items-center rounded-md bg-amber-100 hover:bg-amber-200 px-1.5 py-0.5 text-[11px] font-bold text-amber-900 transition-colors cursor-pointer" title="${tr("Nhập bổ sung nhanh +10", "Quick restock +10")}">
                    ${tr("+10 Kho", "+10 Stock", "+10 库存", "+10 재고", "+10 在庫")}
                  </button>
                </span>
              `).join("")}
            </div>
          </div>
          <a href="#/manage" onclick="navigate('manage')" class="text-xs font-semibold text-amber-800 hover:text-amber-900 underline">${nbT("cập nhật tồn kho", "update stock")} &rarr;</a>
        </div>
      ` : ""}
      ${nbOrderFilterBar()}
      ${list.length ? `<div class="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">${list.map(o => renderOrderCard(o, true)).join("")}</div>`
            : `<div class="rounded-3xl border border-[#dce2d4] bg-white px-5 py-16 text-center text-[#526348]">${nbT("Chưa có đơn nào khớp.", "No matching orders.")}</div>`}
   `}
    </section>`;
    }
    // ---- Cài đặt cửa hàng + mã giảm giá ---------------------------
    async function nbLoadCoupons() {
      if (!NB_SUPABASE_READY) return;
      const deleted = State.deletedCoupons || [];
      try {
        if (NB_AUTH_ROLE === "seller") {
          const list = (await nbRpc("nb2_list_coupons")) || [];
          State.coupons = list.filter(c => c && !deleted.includes(c.code));
          try {
            localStorage.setItem("nb_active_coupons_cache", JSON.stringify(State.coupons.filter(c => c.active)));
          } catch (e) {}
        } else {
          let list = null;
          try {
            list = await nbRpc("nb2_list_coupons");
          } catch (e) {
            try {
              const res = await NB_SUPABASE.from("nb2_coupons").select("*");
              if (!res.error && res.data) list = res.data;
            } catch (e2) {}
          }
          if (Array.isArray(list) && list.length) {
            State.coupons = list.filter(c => c && !deleted.includes(c.code));
            try {
              localStorage.setItem("nb_active_coupons_cache", JSON.stringify(State.coupons.filter(c => c.active)));
            } catch (e) {}
          } else {
            let cached = [];
            try {
              cached = JSON.parse(localStorage.getItem("nb_active_coupons_cache") || "[]");
            } catch (e) {}
            const candidates = Array.from(new Set([
              "FREESHIP300", "FREESHIP", "HEALTHY10", "WELCOME30K",
              ...(Array.isArray(cached) ? cached.map(c => (c && c.code) || c) : [])
            ])).filter(code => code && !deleted.includes(code));
            
            const validCoupons = [];
            const cachedMap = {};
            if (Array.isArray(cached)) {
              cached.forEach(c => { if (c && c.code) cachedMap[c.code] = c; });
            }
            await Promise.all(candidates.map(async (code) => {
              try {
                const r = await nbRpc("nb2_check_coupon", { p_code: code, p_subtotal: 10000000 });
                if (r && (r.ok || r.reason === "first_order_only")) {
                  const base = cachedMap[code] || {};
                  validCoupons.push({
                    code: r.code || code,
                    kind: r.kind || base.kind || (code.includes("FREESHIP") ? "freeship" : (code.includes("10") ? "percent" : "fixed")),
                    value: r.value !== undefined ? r.value : (base.value || (code.includes("10") ? 10 : 30000)),
                    min_subtotal: r.min_subtotal !== undefined ? r.min_subtotal : (base.min_subtotal || (code.includes("300") ? 300000 : 0)),
                    first_order_only: r.first_order_only !== undefined ? r.first_order_only : (r.reason === "first_order_only" || !!base.first_order_only),
                    active: true,
                    used_count: base.used_count || 0,
                    max_uses: base.max_uses || null
                  });
                }
              } catch (err) {}
            }));
            if (validCoupons.length > 0) {
              State.coupons = validCoupons;
              try {
                localStorage.setItem("nb_active_coupons_cache", JSON.stringify(validCoupons));
              } catch (e) {}
            } else if (Array.isArray(cached) && cached.length) {
              State.coupons = cached.filter(c => c && !deleted.includes(c.code));
            }
          }
        }
        renderAll();
      } catch (e) {
        console.warn("nbLoadCoupons error:", e);
      }
    }

    async function saveStoreSettings(e) {
      e.preventDefault();
      const v = id => (document.getElementById(id).value || "").trim();
      try {
        await nbRpc("nb2_update_settings", {
          p: {
            shipping_fee: v("st_fee"), free_shipping_min: v("st_free"),
            commission_bps: String(Math.round(Number(v("st_comm") || 0) * 100)),
            store_phone: v("st_phone"), store_email: v("st_email"), store_address: v("st_addr"),
            bank_name: v("st_bank"), bank_account_no: v("st_acc"), bank_account_holder: v("st_holder")
          }
        });
        const expMin = Math.max(1, Math.round(Number(v("st_expire_min") || 1440)));
        await nbRpc("nb2_save_expire_minutes", { p_minutes: expMin });
        await nbLoadSettings();
        renderAll();
        showNotice("Đã lưu cài đặt cửa hàng.", "Store settings saved.");
      } catch (err) { nbFail(err); }
    }

    async function saveCoupon(e) {
      e.preventDefault();
      const v = id => (document.getElementById(id).value || "").trim();
      const code = v("cpn_code").toUpperCase();
      try {
        await nbRpc("nb2_save_coupon", {
          p: {
            code: code, kind: v("cpn_kind"), value: v("cpn_value") || "0", min_subtotal: v("cpn_min") || "0",
            max_uses: v("cpn_max"), first_order_only: document.getElementById("cpn_first").checked, active: true
          }
        });
        if (State.deletedCoupons && State.deletedCoupons.includes(code)) {
          State.deletedCoupons = State.deletedCoupons.filter(x => x !== code);
          try {
            localStorage.setItem("nb_deleted_coupons", JSON.stringify(State.deletedCoupons));
          } catch (err) {}
        }
        await nbLoadCoupons();
        showNotice("Đã lưu mã giảm giá.", "Coupon saved.");
      } catch (err) { nbFail(err); }
    }

    async function deleteCoupon(code) {
      if (!code) return;
      if (!window.confirm(tr(`Xóa mã giảm giá "${code}"?`, `Delete coupon "${code}"?`))) return;
      try {
        let deletedOnServer = false;
        try {
          await nbRpc("nb2_delete_coupon", { p_code: code });
          deletedOnServer = true;
        } catch (e) {
          try {
            const res = await NB_SUPABASE.from("nb2_coupons").delete().eq("code", code).select();
            if (!res.error && Array.isArray(res.data) && res.data.length > 0) deletedOnServer = true;
          } catch (e2) {}
        }
        if (!deletedOnServer) {
          const c = (State.coupons || []).find(x => x.code === code);
          if (c && c.active) {
            try {
              await nbRpc("nb2_save_coupon", {
                p: {
                  code: c.code,
                  kind: c.kind,
                  value: String(c.value),
                  min_subtotal: String(c.min_subtotal),
                  max_uses: c.max_uses === null ? "" : String(c.max_uses),
                  first_order_only: !!c.first_order_only,
                  active: false,
                  ends_at: c.ends_at || ""
                }
              });
            } catch (err) {}
          }
        }
      } catch (err) {
        console.warn("deleteCoupon server attempt error:", err);
      }
      if (!State.deletedCoupons) State.deletedCoupons = [];
      if (!State.deletedCoupons.includes(code)) {
        State.deletedCoupons.push(code);
      }
      try {
        localStorage.setItem("nb_deleted_coupons", JSON.stringify(State.deletedCoupons));
      } catch (e) {}
      State.coupons = (State.coupons || []).filter(c => c && c.code !== code);
      try {
        localStorage.setItem("nb_active_coupons_cache", JSON.stringify(State.coupons.filter(c => c.active)));
      } catch (e) {}
      renderAll();
      showToast(tr("Đã xóa mã giảm giá " + code, "Deleted coupon " + code), "success");
    }

    async function toggleCoupon(code) {
      const c = State.coupons.find(x => x.code === code);
      if (!c) return;
      try {
        await nbRpc("nb2_save_coupon", { p: { code: c.code, kind: c.kind, value: String(c.value), min_subtotal: String(c.min_subtotal), max_uses: c.max_uses === null ? "" : String(c.max_uses), first_order_only: c.first_order_only, active: !c.active, ends_at: c.ends_at || "" } });
        await nbLoadCoupons();
      } catch (err) { nbFail(err); }
    }
    async function nbLoadStaff() {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      try { State.staffList = (await nbRpc("nb2_list_staff")) || []; renderAll(); }
      catch (e) { console.error("Không tải được nhân viên:", e); }
    }

    async function inviteStaffEmail(e) {
      e.preventDefault();
      const inp = document.getElementById("stf_email");
      const email = (inp.value || "").trim().toLowerCase();
      if (!email) return;
      try {
        await nbRpc("nb2_invite_staff", { p_email: email });
        inp.value = "";
        await nbLoadStaff();
        showNotice(`Đã mời nhân viên ${email}.`, `Invited staff ${email}.`);
      } catch (err) { nbFail(err); }
    }

    async function revokeStaffEmail(email) {
      if (!window.confirm(tr(`Thu hồi quyền nhân viên của ${email}?`, `Revoke staff access for ${email}?`))) return;
      try {
        await nbRpc("nb2_revoke_staff", { p_email: email });
        await nbLoadStaff();
        showNotice(`Đã thu hồi quyền của ${email}.`, `Revoked ${email}.`);
      } catch (err) { nbFail(err); }
    }
    function renderSellerSettings() {
      const s = State.settings, b = State.payInfo || {};
      const inp = (id, label, val, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" value="${esc(val ?? "")}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>`;
      const kindName = k => ({ percent: tr("Giảm %", "Percent off"), fixed: tr("Giảm tiền", "Fixed amount"), freeship: tr("Miễn phí giao hàng", "Free delivery") }[k] || k);
      return `
    <section class="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Cài đặt cửa hàng", "Store settings")}</h1>
      <form onsubmit="saveStoreSettings(event)" class="mt-6 space-y-6 rounded-2xl border border-[#dce2d4] bg-white p-6 sm:p-8">
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('truck')} ${nbT("Giao hàng & hoa hồng", "Delivery & commission")}</h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
          ${inp("st_fee", nbT("Phí giao hàng (₫)", "Delivery fee (₫)"), s.shipping_fee, 'type="number" min="0" required')}
          ${inp("st_free", nbT("Miễn phí giao từ (₫)", "Free delivery from (₫)"), s.free_shipping_min, 'type="number" min="0" required')}
          ${inp("st_comm", nbT("Hoa hồng sàn (%) cho đơn mới", "Commission (%) for new orders"), (Number(s.commission_bps) / 100).toFixed(2), 'type="number" min="0" max="100" step="0.01" required')}
          <div>
            ${inp("st_expire_min", nbT("Hạn chuyển khoản (phút, mặc định 1440 = 24h)", "Transfer timeout (mins, default 1440 = 24h)"), s.bank_transfer_expire_minutes ?? 1440, 'type="number" min="1" max="43200" required')}
            <div class="mt-1.5 flex gap-2 text-xs">
              <button type="button" onclick="document.getElementById('st_expire_min').value=1440" class="underline text-[#234d38]">24h (1440p)</button>
              <button type="button" onclick="document.getElementById('st_expire_min').value=60" class="underline text-[#234d38]">1h (60p)</button>
            </div>
          </div>
        </div>
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('phone')} ${nbT("Liên hệ cửa hàng (hiện ở trang Chính sách & hóa đơn)", "Store contact (shown on the Policy page & invoices)")}</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          ${inp("st_phone", nbT("Điện thoại", "Phone"), s.store_phone)}${inp("st_email", "Email", s.store_email)}${inp("st_addr", nbT("Địa chỉ", "Address"), s.store_address)}
        </div>
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('bank')} ${nbT("Tài khoản nhận chuyển khoản", "Bank account for transfers")}</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          ${inp("st_bank", nbT("Ngân hàng", "Bank"), b.bank_name)}${inp("st_acc", nbT("Số tài khoản", "Account no."), b.bank_account_no)}${inp("st_holder", nbT("Chủ tài khoản", "Account holder"), b.bank_account_holder)}
        </div>
        <button class="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#234d38] px-7 py-3 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors">${nbT("Lưu cài đặt", "Save settings")}</button>
      </form>

      <div class="mt-8 rounded-2xl border border-[#dce2d4] bg-white p-6 sm:p-8">
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('tag')} ${nbT("Mã giảm giá", "Coupons")}</h2>
        <div class="mt-4 max-w-full overflow-x-auto no-scrollbar"><table class="w-full text-left text-xs min-w-[500px]">
          <thead class="text-[#526348]"><tr><th class="py-2">${nbT("Mã", "Code")}</th><th>${nbT("Loại", "Type")}</th><th>${nbT("Giá trị", "Value")}</th><th>${nbT("Đơn tối thiểu", "Min order")}</th><th>${nbT("Đã dùng", "Used")}</th><th>${nbT("Chỉ đơn đầu", "First order")}</th><th></th></tr></thead>
          <tbody>${State.coupons.map(c => `<tr class="border-t border-[#e3e7da]"><td class="py-2 font-semibold">${esc(c.code)}</td><td>${esc(kindName(c.kind))}</td><td>${c.kind === "percent" ? Number(c.value) + "%" : c.kind === "fixed" ? money(c.value) : "—"}</td><td>${money(c.min_subtotal)}</td><td>${Number(c.used_count)}${c.max_uses !== null ? " / " + Number(c.max_uses) : ""}</td><td>${c.first_order_only ? "✓" : "—"}</td><td><div class="flex items-center gap-1.5 flex-wrap"><button onclick="toggleCoupon('${esc(c.code)}')" class="inline-flex min-h-[38px] items-center justify-center rounded-full border px-3 py-1.5 text-xs transition-colors ${c.active ? "border-[#234d38] text-[#234d38] hover:bg-[#edf2e7]" : "border-red-300 text-red-700 hover:bg-red-50"}">${c.active ? nbT("Đang bật", "On") : nbT("Đã tắt", "Off")}</button><button type="button" onclick="deleteCoupon('${esc(c.code)}')" class="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer">${nbSvg('trash', 'size-3.5')} ${nbT("Xóa", "Delete")}</button></div></td></tr>`).join("")}</tbody></table></div>
        <form onsubmit="saveCoupon(event)" class="mt-5 grid grid-cols-2 items-end gap-3 sm:grid-cols-6">
          <div><label class="mb-1 block text-xs font-medium">${nbT("Mã", "Code")}</label><input id="cpn_code" required maxlength="30" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm uppercase"></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Loại", "Type")}</label><select id="cpn_kind" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"><option value="percent">${nbT("Giảm %", "Percent off")}</option><option value="fixed">${nbT("Giảm tiền", "Fixed amount")}</option><option value="freeship">${nbT("Miễn phí giao", "Free delivery")}</option></select></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Giá trị", "Value")}</label><input id="cpn_value" type="number" min="0" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Đơn tối thiểu", "Min order")}</label><input id="cpn_min" type="number" min="0" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Số lượt tối đa", "Max uses")}</label><input id="cpn_max" type="number" min="0" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
          <label class="inline-flex min-h-[44px] items-center gap-2 text-xs cursor-pointer"><input id="cpn_first" type="checkbox" class="size-4"> ${nbT("Chỉ đơn đầu", "First order only")}</label>
          <button class="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2.5 text-xs font-semibold text-white sm:col-span-6 sm:w-fit hover:bg-[#173a29] transition-colors">${nbT("Lưu mã", "Save coupon")}</button>
        </form>
      </div>

      <div class="mt-8 rounded-2xl border border-[#dce2d4] bg-white p-6 sm:p-8">
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('users')} ${nbT("Tài khoản nhân viên (Staff)", "Staff accounts")}</h2>
        <p class="mt-1 text-xs text-[#526348]">${nbT("Nhân viên chỉ được xử lý đơn, in phiếu và cập nhật tồn kho; không xem được giá vốn, lợi nhuận, khách quen hay cài đặt.", "Staff can process orders, print slips and update stock; cannot view costs, profit, customers or settings.")}</p>
        <form onsubmit="inviteStaffEmail(event)" class="mt-4 flex flex-wrap gap-2">
          <input id="stf_email" type="email" required placeholder="${nbT("Nhập email Google của nhân viên...", "Enter staff Google email...")}" class="min-h-[44px] min-w-[240px] flex-1 rounded-full border border-[#d8dfcf] px-4 py-2 text-sm">
          <button class="inline-flex min-h-[44px] items-center rounded-full bg-[#234d38] px-5 py-2 text-xs font-semibold text-white hover:bg-[#173a29]">+ ${nbT("Mời nhân viên", "Invite staff")}</button>
        </form>
        ${State.staffList.length ? `<div class="mt-4 overflow-x-auto"><table class="w-full text-left text-xs">
          <thead class="text-[#526348]"><tr><th class="py-2">Email</th><th>${nbT("Tên", "Name")}</th><th>${nbT("Trạng thái", "Status")}</th><th></th></tr></thead>
          <tbody>${State.staffList.map(s => `<tr class="border-t border-[#eef2e8]">
            <td class="py-2 font-semibold text-[#234d38]">${esc(s.email)}</td>
            <td>${esc(s.display_name || "—")}</td>
            <td>${s.status === "active" ? `<span class="rounded-full bg-[#dff0d8] px-2 py-0.5 text-[#234d38]">✓ ${nbT("Đang hoạt động", "Active")}</span>` : `<span class="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">${nbT("Chờ đăng nhập", "Pending sign-in")}</span>`}</td>
            <td class="text-right"><button type="button" onclick="revokeStaffEmail('${esc(s.email)}')" class="underline text-red-700">${nbT("Thu hồi", "Revoke")}</button></td>
          </tr>`).join("")}</tbody>
        </table></div>` : `<p class="mt-3 text-xs text-[#526348]">${nbT("Chưa có nhân viên nào.", "No staff accounts yet.")}</p>`}
      </div>
    </section>`;
    }

    // ---- Quản lý sản phẩm (người bán) -----------------------------------------
    async function nbLoadProductCosts() {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      try { State.productCosts = (await nbRpc("nb2_get_product_costs")) || {}; }
      catch (e) { console.error("Không tải được giá vốn:", e); }
    } async function nbLoadStockLogs() {
      if (!NB_SUPABASE_READY || (NB_AUTH_ROLE !== "seller" && NB_AUTH_ROLE !== "staff")) return;
      try {
        State.stockLogs = (await nbRpc("nb2_list_stock_logs", {
          p_product_id: State.stockFilterProd ? Number(State.stockFilterProd) : null,
          p_from: State.stockFilterFrom || null,
          p_to: State.stockFilterTo || null
        })) || [];
      } catch (e) { console.error("Không tải được nhật ký kho:", e); }
    }

    async function submitStockAdjust(e) {
      e.preventDefault();
      const pid = Number(document.getElementById("stk_prod").value);
      const kind = document.getElementById("stk_kind").value;
      const qty = Number(document.getElementById("stk_qty").value);
      const reason = (document.getElementById("stk_reason").value || "").trim();
      try {
        const after = await nbRpc("nb2_adjust_stock", {
          p_product_id: pid, p_kind: kind, p_qty: Math.round(qty), p_reason: reason
        });
        document.getElementById("stk_reason").value = "";
        await Promise.all([nbLoadProducts(), nbLoadStockLogs()]);
        renderAll();
        showNotice(`Đã cập nhật tồn kho thành ${after}.`, `Stock updated to ${after}.`);
      } catch (err) { nbFail(err); }
    }

    function renderStockTab() {
      const prods = State.products.filter(p => !isSample(p));
      const selId = State.stockModalProdId || (prods[0] ? prods[0].id : 0);
      const kindBadge = k => {
        if (k === "import") return `<span class="rounded-full bg-[#dff0d8] px-2.5 py-0.5 font-semibold text-[#234d38]">+ ${nbT("Nhập kho", "Import")}</span>`;
        if (k === "loss") return `<span class="rounded-full bg-red-100 px-2.5 py-0.5 font-semibold text-red-700">− ${nbT("Hao hụt", "Loss")}</span>`;
        return `<span class="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">⇄ ${nbT("Điều chỉnh", "Adjust")}</span>`;
      };
      return `
      <div class="mt-6 space-y-6">
        <form onsubmit="submitStockAdjust(event)" class="rounded-2xl border border-[#dce2d4] bg-white p-5 sm:p-6 space-y-4">
          <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('box')} ${nbT("Nhập kho / Hao hụt / Điều chỉnh tồn kho", "Stock import / loss / adjustment")}</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-medium">${nbT("Chọn sản phẩm *", "Product *")}</label>
              <select id="stk_prod" onchange="State.stockModalProdId=Number(this.value)" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
                ${prods.map(p => `<option value="${p.id}" ${p.id === selId ? "selected" : ""}>${pname(p)} (${nbT("hiện còn:", "current:")} ${p.stock_quantity})</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-medium">${nbT("Loại thao tác *", "Action type *")}</label>
              <select id="stk_kind" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
                <option value="import">${nbT("Nhập thêm (+)", "Import (+)")}</option>
                <option value="loss">${nbT("Hao hụt / Hỏng (−)", "Loss / Spoilage (−)")}</option>
                <option value="adjust">${nbT("Kiểm kê (đặt về số thực tế)", "Adjust (set exact qty)")}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-medium">${nbT("Số lượng *", "Quantity *")}</label>
              <input id="stk_qty" type="number" min="0" step="1" required value="1" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
            </div>
            <div class="sm:col-span-3">
              <label class="mb-1 block text-xs font-medium">${nbT("Lý do (bắt buộc) *", "Reason (required) *")}</label>
              <input id="stk_reason" required maxlength="300" placeholder="${nbT("VD: Nhập lô sáng 13/11, Hư hỏng 2 hộp do vận chuyển...", "e.g. Morning batch restock, 2 boxes damaged...")}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
            </div>
            <div class="flex items-end">
              <button class="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#234d38] px-5 py-2 text-xs font-semibold text-white hover:bg-[#173a29]">${nbT("Lưu thay đổi kho", "Save stock log")}</button>
            </div>
          </div>
        </form>

        <div class="rounded-2xl border border-[#dce2d4] bg-white p-5 sm:p-6">
          <div class="flex flex-wrap items-end gap-3 mb-4">
            <div class="mr-auto flex flex-wrap items-center gap-2.5">
              <h3 class="text-base font-semibold text-[#234d38]">${nbT("Lịch sử xuất / nhập / hao hụt", "Stock history")}</h3>
              <button type="button" onclick="exportStockLogsCsv()" class="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#234d38] bg-white px-3 py-1 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors shadow-xs">
                ${nbSvg("printer", "size-3.5")} ${tr("Xuất CSV Nhật ký kho", "Export Stock CSV", "导出库存日志CSV", "재고 로그 CSV 내보내기", "在庫ログCSV出力")}
              </button>
            </div>
            <div>
              <label class="mb-1 block text-xs font-medium">${nbT("Lọc theo món", "Product")}</label>
              <select onchange="State.stockFilterProd=this.value;nbLoadStockLogs().then(renderAll)" class="min-h-[40px] rounded-xl border border-[#d8dfcf] px-3 py-1.5 text-xs">
                <option value="">${nbT("Tất cả món", "All products")}</option>
                ${prods.map(p => `<option value="${p.id}" ${String(State.stockFilterProd) === String(p.id) ? "selected" : ""}>${pname(p)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs font-medium">${nbT("Từ ngày", "From")}</label>
              <input type="date" value="${esc(State.stockFilterFrom)}" onchange="State.stockFilterFrom=this.value;nbLoadStockLogs().then(renderAll)" class="min-h-[40px] rounded-xl border border-[#d8dfcf] px-3 py-1.5 text-xs">
            </div>
            <div>
              <label class="mb-1 block text-xs font-medium">${nbT("Đến ngày", "To")}</label>
              <input type="date" value="${esc(State.stockFilterTo)}" onchange="State.stockFilterTo=this.value;nbLoadStockLogs().then(renderAll)" class="min-h-[40px] rounded-xl border border-[#d8dfcf] px-3 py-1.5 text-xs">
            </div>
          </div>
          ${State.stockLogs.length ? `
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs min-w-[680px]">
                <thead class="bg-[#f4f7ef] text-[#526348]"><tr><th class="p-3">${nbT("Thời gian", "Time")}</th><th>${nbT("Món", "Product")}</th><th>${nbT("Loại", "Type")}</th><th>${nbT("Thay đổi", "Change")}</th><th>${nbT("Lý do", "Reason")}</th><th>${nbT("Người thao tác", "Actor")}</th></tr></thead>
                <tbody>${State.stockLogs.map(l => `<tr class="border-t border-[#eef2e8]">
                  <td class="p-3 text-[#526348]">${esc(l.created_at)}</td>
                  <td class="font-semibold text-[#234d38]">${esc(trf(l.name_vi, l.name_en))}</td>
                  <td>${kindBadge(l.kind)}</td>
                  <td><b>${l.delta_qty > 0 ? "+" + l.delta_qty : l.delta_qty}</b> <span class="text-[#526348]">(${l.before_qty} → ${l.after_qty})</span></td>
                  <td>${esc(l.reason)}</td>
                  <td class="text-[#526348]">${esc(l.actor_email || "—")}</td>
                </tr>`).join("")}</tbody>
              </table>
            </div>` : `<p class="py-6 text-center text-xs text-[#526348]">${nbT("Chưa có lịch sử kho nào khớp bộ lọc.", "No stock logs match the filter.")}</p>`}
        </div>
      </div>`;
    }
    function renderIngredientsTab() {
      const ie = State.ingEditId ? (State.ingredients.find(x => x.id === State.ingEditId) || {}) : {};
      const fInp = (id, label, val, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" value="${esc(val ?? "")}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>`;
      return `
      <div class="mt-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce2d4] bg-[#f4f7ef] p-4">
          <div class="text-xs text-[#434f3d]">
            <p class="font-semibold text-sm text-[#234d38]">${nbT("Kho nguyên liệu (tính trên 100g)", "Ingredients library (per 100g)")}</p>
            <p>${nbT("Nhập số liệu thực tế từ bảng thành phần hoặc nhãn nhà sản xuất. Tích “Đã kiểm chứng” khi có nguồn rõ ràng.", "Enter verified figures from food composition tables or manufacturer labels.")}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="downloadSampleIngredientsCsv()" class="inline-flex min-h-[40px] items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38]">${nbT("Tải CSV mẫu (3 dòng VÍ DỤ)", "Download sample CSV")}</button>
            <button type="button" onclick="exportIngredientsCsv()" class="inline-flex min-h-[40px] items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors shadow-xs">
              ${nbSvg("printer", "size-3.5 inline-block mr-1")} ${tr("Xuất CSV Nguyên liệu", "Export Ingredients CSV", "导出原料库CSV", "원재료 CSV 내보내기", "原材料CSV出力")}
            </button>
            <label class="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[#234d38] bg-white px-4 py-1.5 text-xs font-semibold text-[#234d38]">${nbT("Nhập từ CSV", "Import CSV")}<input type="file" accept=".csv,text/csv" class="hidden" onchange="handleIngredientsCsvUpload(this)"></label>
            <button type="button" onclick="State.ingEditorOpen=true;State.ingEditId=0;renderAll()" class="inline-flex min-h-[40px] items-center rounded-full bg-[#234d38] px-4 py-1.5 text-xs font-semibold text-white">+ ${nbT("Thêm nguyên liệu", "Add ingredient")}</button>
          </div>
        </div>

        ${State.ingEditorOpen ? `
          <form onsubmit="saveIngredientForm(event)" class="rounded-2xl border border-[#dce2d4] bg-white p-5 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-[#234d38]">${State.ingEditId ? nbT("Sửa nguyên liệu", "Edit ingredient") : nbT("Thêm nguyên liệu mới", "New ingredient")}</h3>
              <button type="button" onclick="State.ingEditorOpen=false;renderAll()" class="text-xs text-[#526348]">✕ ${nbT("Đóng", "Close")}</button>
            </div>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div class="col-span-2">${fInp("ing_name_vi", nbT("Tên tiếng Việt *", "Name (VI) *"), ie.name_vi, "required")}</div>
              <div class="col-span-2">${fInp("ing_name_en", nbT("Tên tiếng Anh", "Name (EN)"), ie.name_en)}</div>
              ${fInp("ing_kcal", "Kcal / 100g", ie.kcal_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_pro", nbT("Đạm (g)", "Protein (g)"), ie.protein_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_fat", nbT("Béo (g)", "Fat (g)"), ie.fat_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_carb", nbT("Tinh bột (g)", "Carbs (g)"), ie.carb_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_fib", nbT("Xơ (g)", "Fiber (g)"), ie.fiber_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_sug", nbT("Đường (g)", "Sugar (g)"), ie.sugar_100g ?? 0, 'type="number" step="any" min="0"')}
              ${fInp("ing_sod", nbT("Natri (mg)", "Sodium (mg)"), ie.sodium_100g ?? 0, 'type="number" step="any" min="0"')}
              <div>${fInp("ing_source", nbT("Nguồn dữ liệu", "Data source"), ie.source, `placeholder="${nbT("VD: Bảng TPTPVN", "e.g. Manufacturer label")}"`)}</div>
            </div>
            <label class="inline-flex items-center gap-2 text-xs cursor-pointer"><input id="ing_verified" type="checkbox" ${ie.is_verified ? "checked" : ""} class="size-4"> ✓ ${nbT("Đã kiểm chứng (phải có nguồn dữ liệu đi kèm)", "Verified (requires data source)")}</label>
            <div><button class="inline-flex min-h-[44px] items-center rounded-full bg-[#234d38] px-6 py-2 text-xs font-semibold text-white">${nbT("Lưu nguyên liệu", "Save ingredient")}</button></div>
          </form>` : ""}

        ${State.ingredients.length ? `
          <div class="overflow-x-auto rounded-2xl border border-[#dce2d4] bg-white">
            <table class="w-full text-left text-xs min-w-[650px]">
              <thead class="bg-[#f4f7ef] text-[#526348]"><tr><th class="p-3">${nbT("Nguyên liệu", "Ingredient")}</th><th>Kcal</th><th>${nbT("Đạm", "Pro")}</th><th>${nbT("Béo", "Fat")}</th><th>Carb</th><th>${nbT("Nguồn", "Source")}</th><th>${nbT("Trạng thái", "Status")}</th><th></th></tr></thead>
              <tbody>${State.ingredients.map(i => `<tr class="border-t border-[#eef2e8]">
                <td class="p-3 font-semibold text-[#234d38]">${esc(trf(i.name_vi, i.name_en))}</td>
                <td>${Number(i.kcal_100g)}</td><td>${Number(i.protein_100g)}g</td><td>${Number(i.fat_100g)}g</td><td>${Number(i.carb_100g)}g</td>
                <td class="max-w-[180px] truncate">${esc(i.source || "—")}</td>
                <td>${(i.is_verified && i.source) ? `<span class="rounded-full bg-[#dff0d8] px-2 py-0.5 text-[#234d38] font-semibold">✓ ${nbT("Đã kiểm chứng", "Verified")}</span>` : `<span class="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">${nbT("Chưa kiểm chứng", "Unverified")}</span>`}</td>
                <td class="p-2 flex gap-2"><button onclick="State.ingEditId=${i.id};State.ingEditorOpen=true;renderAll()" class="underline text-[#234d38]">${nbT("Sửa", "Edit")}</button><button onclick="deleteIngredientItem(${i.id})" class="underline text-red-700">${nbT("Xóa", "Delete")}</button></td>
              </tr>`).join("")}</tbody>
            </table>
          </div>` : `<div class="rounded-2xl border border-[#dce2d4] bg-white p-8 text-center text-sm text-[#526348]">${nbT("Chưa có nguyên liệu nào. Hãy bấm “Thêm nguyên liệu” hoặc “Nhập từ CSV”.", "No ingredients yet. Click “Add ingredient” or “Import CSV”.")}</div>`}
      </div>`;
    }

    function renderRecipeEditorModal() {
      if (!State.recipeOpen) return "";
      const prod = State.products.find(x => x.id === State.recipeProductId);
      const totals = { grams: 0, kcal: 0, pro: 0, fat: 0, carb: 0 };
      State.recipeRows.forEach(r => {
        const ing = State.ingredients.find(i => i.id === Number(r.ingredient_id));
        const g = Number(r.grams) || 0;
        totals.grams += g;
        if (ing) {
          totals.kcal += g * Number(ing.kcal_100g) / 100;
          totals.pro += g * Number(ing.protein_100g) / 100;
          totals.fat += g * Number(ing.fat_100g) / 100;
          totals.carb += g * Number(ing.carb_100g) / 100;
        }
      });
      return `
      <form onsubmit="saveProductRecipe(event)" class="my-6 rounded-2xl border-2 border-[#234d38] bg-white p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('beaker')} ${nbT("Công thức dinh dưỡng:", "Nutrition recipe:")} ${prod ? pname(prod) : ""}</h2>
          <button type="button" onclick="State.recipeOpen=false;renderAll()" class="text-sm text-[#526348]">✕ ${nbT("Đóng", "Close")}</button>
        </div>
        <div class="space-y-2">
          ${State.recipeRows.map((r, idx) => `
            <div class="flex flex-wrap items-center gap-2">
              <select onchange="State.recipeRows[${idx}].ingredient_id=Number(this.value);renderAll()" class="min-h-[44px] flex-1 rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
                ${State.ingredients.map(i => `<option value="${i.id}" ${Number(r.ingredient_id) === i.id ? "selected" : ""}>${esc(trf(i.name_vi, i.name_en))} (${i.is_verified && i.source ? "✓" : "⚠"})</option>`).join("")}
              </select>
              <input type="number" min="0.1" step="any" value="${Number(r.grams)}" oninput="State.recipeRows[${idx}].grams=Number(this.value)" class="min-h-[44px] w-28 rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm" placeholder="gram">
              <span class="text-xs text-[#526348]">g</span>
              <button type="button" onclick="State.recipeRows.splice(${idx},1);renderAll()" class="min-h-[44px] px-3 text-xs text-red-700">${nbSvg('trash')}</button>
            </div>`).join("")}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f4f7ef] p-3 text-xs">
          <span><b>${nbT("Tổng 1 phần:", "Total per serving:")}</b> ${totals.grams.toFixed(1)}g · ${nbSvg('flame')} ${totals.kcal.toFixed(1)} kcal · ${nbSvg('bicep')} ${totals.pro.toFixed(1)}g ${nbT("đạm", "pro")} · ${totals.fat.toFixed(1)}g ${nbT("béo", "fat")} · ${totals.carb.toFixed(1)}g carb</span>
          <button type="button" onclick="addRecipeRow()" class="rounded-full border border-[#234d38] bg-white px-3.5 py-1.5 font-semibold text-[#234d38]">+ ${nbT("Thêm nguyên liệu", "Add ingredient")}</button>
        </div>
        <button class="inline-flex min-h-[44px] items-center rounded-full bg-[#234d38] px-6 py-2.5 text-xs font-semibold text-white">${nbT("Lưu công thức & cập nhật món", "Save recipe & recalculate")}</button>
      </form>`;
    }

    
    async function nbLoadAllSellerReviews() {
      if (!NB_SUPABASE_READY || State.demo) return;
      State.reviewsLoading = true;
      const deleted = State.deletedReviews || [];
      try {
        let fetched = [];
        try {
          const { data, error } = await NB_SUPABASE.from("nb2_reviews")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(100);
          if (!error && Array.isArray(data)) fetched = data;
        } catch (e) {
          console.error("Lỗi tải nb2_reviews:", e);
        }

        const orderReviews = [];
        (State.orders || []).forEach(o => {
          if (Array.isArray(o.reviews)) {
            o.reviews.forEach(r => {
              orderReviews.push(nbNormalizeReview(r, o));
            });
          }
        });

        const combinedMap = new Map();
        fetched.forEach(r => {
          const norm = nbNormalizeReview(r);
          const key = norm.order_id ? `${norm.order_id}_${norm.product_id}` : String(norm.id);
          combinedMap.set(key, norm);
        });
        orderReviews.forEach(norm => {
          const key = norm.order_id ? `${norm.order_id}_${norm.product_id}` : String(norm.id);
          if (!combinedMap.has(key)) {
            combinedMap.set(key, norm);
          } else {
            const existing = combinedMap.get(key);
            combinedMap.set(key, { ...existing, ...norm, id: existing.id || norm.id });
          }
        });

        let list = Array.from(combinedMap.values());
        list = list.filter(r => {
          const idStr = String(r.id);
          const orderProdKey = r.order_id ? `${r.order_id}_${r.product_id}` : null;
          const prodKey = `prod_${r.product_id}`;
          if (deleted.includes(idStr)) return false;
          if (orderProdKey && deleted.includes(orderProdKey)) return false;
          if (deleted.includes(prodKey)) return false;
          return true;
        });

        State.allSellerReviews = list;
      } catch (err) {
        console.error("Lỗi tải bình luận:", err);
      } finally {
        State.reviewsLoading = false;
      }
    }

    async function sellerDeleteCustomerReview(reviewId, productId, orderId = null) {
      if (!confirm(tr("Bạn có chắc muốn xóa đánh giá này?", "Are you sure you want to delete this review?", "您确定要删除此评价吗？", "이 후기를 삭제하시겠습니까?", "このレビューを削除しますか？"))) return;
      const pId = productId ? Number(productId) : null;
      const oId = orderId ? Number(orderId) : null;
      const rId = (reviewId !== null && reviewId !== undefined && reviewId !== "null") ? String(reviewId) : null;

      try {
        let deletedOnServer = false;
        if (rId && !rId.startsWith("rv_") && !isNaN(Number(rId))) {
          try {
            await nbRpc("nb2_seller_delete_review", { p_review_id: Number(rId) });
            deletedOnServer = true;
          } catch (e1) {}
        }
        if (!deletedOnServer && oId && pId) {
          try {
            await nbRpc("nb2_delete_review", { p_order_id: oId, p_product_id: pId });
            deletedOnServer = true;
          } catch (e2) {}
        }
        if (!deletedOnServer && NB_SUPABASE_READY) {
          try {
            if (rId && !isNaN(Number(rId))) {
              await NB_SUPABASE.from("nb2_reviews").delete().eq("id", Number(rId));
            } else if (oId && pId) {
              await NB_SUPABASE.from("nb2_reviews").delete().eq("order_id", oId).eq("product_id", pId);
            }
          } catch (e3) {}
        }
      } catch (err) {
        console.warn("Lỗi khi xóa đánh giá trên máy chủ:", err);
      }

      if (!State.deletedReviews) State.deletedReviews = [];
      const keysToAdd = [];
      if (rId) keysToAdd.push(String(rId));
      if (oId && pId) keysToAdd.push(`${oId}_${pId}`);
      if (pId) {
        const curReviews = (State.reviews && State.reviews[pId]) || [];
        if (curReviews.length <= 1) {
          keysToAdd.push(`prod_${pId}`);
        }
      }
      keysToAdd.forEach(k => {
        if (k && !State.deletedReviews.includes(k)) State.deletedReviews.push(k);
      });
      try {
        localStorage.setItem("nb_deleted_reviews", JSON.stringify(State.deletedReviews));
      } catch (e) {}

      if (pId && State.reviews && State.reviews[pId]) {
        State.reviews[pId] = State.reviews[pId].filter(r => {
          if (rId && String(r.id) === rId) return false;
          if (oId && r.order_id === oId) return false;
          return true;
        });
      }

      if (State.allSellerReviews) {
        State.allSellerReviews = State.allSellerReviews.filter(r => {
          if (rId && String(r.id) === rId) return false;
          if (oId && pId && r.order_id === oId && Number(r.product_id) === pId) return false;
          return true;
        });
      }

      if (State.orders) {
        State.orders.forEach(o => {
          if ((!oId || o.id === oId) && Array.isArray(o.reviews)) {
            o.reviews = o.reviews.filter(r => {
              if (rId && String(r.id) === rId) return false;
              if (pId && Number(r.product_id) === pId) return false;
              return true;
            });
          }
        });
      }

      if (pId && State.products) {
        const prod = State.products.find(x => x.id === pId);
        if (prod) {
          const rem = (State.reviews && State.reviews[pId]) || [];
          prod.review_count = rem.length;
          prod.avg_rating = rem.length ? (rem.reduce((s, r) => s + (Number(r.rating) || 5), 0) / rem.length).toFixed(1) : 5;
        }
      }

      State.editingReviewKey = null;
      renderAll();
      showToast(tr("Đã xóa đánh giá thành công", "Review deleted successfully", "已成功删除评价", "후기가 삭제되었습니다", "レビューを削除しました"), "success");
    }

    async function handleSellerTabReply(e, reviewId, productId) {
      e.preventDefault();
      const inp = document.getElementById(`mng_reply_${reviewId}`);
      const text = (inp ? inp.value : "").trim();
      if (!text) return;
      try {
        await nbRpc("nb2_reply_review", { p_review_id: reviewId, p_reply: text });
        State.replyEditId = 0;
        await nbLoadAllSellerReviews();
        if (productId) await nbLoadReviews(productId);
        renderAll();
        showToast(tr("Đã gửi phản hồi thành công!", "Reply sent successfully!", "回复已发送！", "답글이 등록되었습니다!", "返信を送信しました！"), "success");
      } catch (err) {
        nbFail(err);
      }
    }

    function renderSellerReviewsTab() {
      const list = State.allSellerReviews || [];
      const filter = State.sellerReviewsFilter || "all";
      const unrepliedCount = list.filter(r => !r.seller_reply).length;
      
      const filtered = list.filter(r => {
        if (filter === "unreplied") return !r.seller_reply;
        if (filter === "low") return Math.round(Number(r.rating)) <= 3;
        return true;
      });

      return `
        <div class="mt-6 rounded-2xl border border-[#dce2d4] bg-white p-5 sm:p-7 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e3e7da] pb-4">
            <div>
              <h2 class="text-lg font-bold text-[#234d38] font-heading flex items-center gap-2">
                ${nbSvg('star')} <span>${tr("Quản lý bình luận & đánh giá", "Customer Reviews Management", "客户评价与评论管理", "고객 후기 관리", "顧客レビュー管理")}</span>
                <span class="rounded-full bg-[#edf4e7] px-2.5 py-0.5 text-xs font-semibold text-[#234d38]">${list.length}</span>
              </h2>
              <p class="mt-1 text-xs text-[#526348]">${tr("Theo dõi phản hồi từ người mua, trả lời nhanh theo mẫu câu hoặc xóa bình luận khi cần.", "Track customer feedback, reply quickly with suggestions or delete reviews if needed.", "查看买家反馈，使用预设话术快捷回复，或在必要时删除评价。")}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="State.sellerReviewsFilter='all';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'all' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-[#234d38] hover:bg-[#edf2e7]'}">
                ${tr("Tất cả", "All", "全部")} (${list.length})
              </button>
              <button type="button" onclick="State.sellerReviewsFilter='unreplied';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'unreplied' ? 'border-[#ea580c] bg-[#ea580c] text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-[#ea580c] hover:bg-[#fff7ed]'}">
                ${tr("Chưa trả lời", "Unreplied", "未回复")} (${unrepliedCount})
              </button>
              <button type="button" onclick="State.sellerReviewsFilter='low';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'low' ? 'border-amber-600 bg-amber-600 text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-amber-700 hover:bg-amber-50'}">
                ${tr("1–3 sao", "1–3 stars", "1–3星")} (${list.filter(r => Math.round(Number(r.rating)) <= 3).length})
              </button>
              <button type="button" onclick="nbLoadAllSellerReviews().then(renderAll)" class="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#dce2d4] bg-white px-3 py-1.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer" title="${tr("Tải lại", "Reload")}">
                ${nbSvg('refresh', 'size-3.5')}
              </button>
            </div>
          </div>

          ${State.reviewsLoading ? `<p class="py-8 text-center text-xs text-[#526348]">${tr("Đang tải danh sách bình luận...", "Loading reviews...", "正在加载评价列表...")}</p>` :
            !filtered.length ? `<div class="py-12 text-center text-xs text-[#526348]">${tr("Không có bình luận nào trong mục này.", "No reviews found in this view.", "暂无符合条件的评价。")}</div>` : `
            <div class="mt-4 space-y-4">
              ${filtered.map(r => {
                const prod = State.products.find(p => p.id === r.product_id) || {};
                const isEditingThis = State.replyEditId === r.id;
                return `
                  <article class="rounded-2xl border border-[#e3e7da] bg-[#fdfdfa] p-4 sm:p-5 text-sm transition-all hover:border-[#234d38]/30">
                    <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <!-- Thông tin sản phẩm & Người mua -->
                      <div class="flex items-start gap-3 min-w-0">
                        <img src="${imgSrc(prod, 'card')}" alt="${pname(prod)}" class="size-12 rounded-xl object-cover border border-[#e3e7da] shrink-0">
                        <div class="min-w-0">
                          <p class="font-bold text-[#234d38] truncate">${pname(prod)}</p>
                          <div class="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#526348]">
                            <span class="font-semibold text-[#30382e]">${esc(r.buyer_name || tr("Khách hàng", "Customer", "顾客"))}</span>
                            <span>·</span>
                            <span>${esc(nbDateVN(r.created_at))}</span>
                            ${r.order_id ? `<span>·</span><span>${tr("Đơn", "Order", "订单")} #${r.order_id}</span>` : ""}
                          </div>
                        </div>
                      </div>
                      
                      <!-- Đánh giá sao & nút xóa bình luận -->
                      <div class="flex items-center gap-3 shrink-0">
                        <span class="font-bold text-amber-600 text-sm">${nbStars(r.rating)} (${Number(r.rating)}/5)</span>
                        <button type="button" onclick="sellerDeleteCustomerReview('${esc(String(r.id))}', ${r.product_id}, ${r.order_id || 'null'})" class="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-red-200 bg-red-50/60 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer" title="${tr("Xóa bình luận này của khách", "Delete customer review", "删除该客户评价")}">
                          ${nbSvg('trash', 'size-3')} ${tr("Xóa bình luận", "Delete review", "删除评价", "후기 삭제", "レビュー削除")}
                        </button>
                      </div>
                    </div>

                    <!-- Nội dung nhận xét -->
                    ${r.comment ? `
                      <div class="mt-3 rounded-xl bg-white border border-[#e8ece0] p-3 text-xs sm:text-sm text-[#30382e]">
                        <p class="leading-relaxed">${esc(r.comment)}</p>
                      </div>
                    ` : `<p class="mt-2 text-xs italic text-[#8c9488]">${tr("(Khách không để lại nhận xét chữ)", "(No written comment)", "(无文字评价)")}</p>`}

                    <!-- Phản hồi của Shop -->
                    ${r.seller_reply ? `
                      <div class="mt-3 rounded-xl border border-[#cfe8d5] bg-[#f4f7ef] p-3 text-xs">
                        <div class="flex items-center justify-between gap-2 font-semibold text-[#234d38]">
                          <span class="flex items-center gap-1">${nbSvg('leaf', 'size-3.5')} ${tr("Phản hồi của Shop", "Shop reply", "店铺回复", "상점 답글", "ショップの返信")}</span>
                          <div class="flex items-center gap-2">
                            ${r.seller_replied_at ? `<span class="font-normal text-[#526348]">${esc(nbDateVN(r.seller_replied_at))}</span>` : ""}
                            <button type="button" onclick="State.replyEditId=${r.id};renderAll()" class="underline font-semibold text-[#234d38] cursor-pointer">${tr("Sửa", "Edit")}</button>
                            <button type="button" onclick="deleteSellerReviewReply(${r.id}, ${r.product_id}).then(() => nbLoadAllSellerReviews().then(renderAll))" class="underline text-red-700 cursor-pointer">${tr("Xóa trả lời", "Delete reply")}</button>
                          </div>
                        </div>
                        <p class="mt-1 text-[#30382e]">${esc(r.seller_reply)}</p>
                      </div>
                    ` : ""}

                    <!-- Form trả lời hoặc nút mở form trả lời -->
                    ${!r.seller_reply || isEditingThis ? `
                      <div class="mt-3 pt-3 border-t border-[#e3e7da]/70">
                        <!-- 3 mẫu câu trả lời nhanh -->
                        <div class="mb-2 flex flex-wrap items-center gap-1.5">
                          <span class="text-xs text-[#526348] font-medium mr-1">${tr("Mẫu câu gợi ý:", "Quick suggestions:", "快捷回复：", "추천 답변:", "おすすめ返信:")}</span>
                          ${[
                            "Cảm ơn bạn đã ủng hộ!",
                            "Shop đã ghi nhận góp ý ạ.",
                            "Rất mong được phục vụ bạn lần sau!"
                          ].map(tpl => `
                            <button type="button" onclick="const inp=document.getElementById('mng_reply_${r.id}');if(inp){inp.value='${tpl}';inp.focus();}" class="inline-flex items-center rounded-lg border border-[#d8dfcf] bg-white px-2.5 py-1 text-[11px] text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">
                              "${tpl}"
                            </button>
                          `).join("")}
                        </div>

                        <form onsubmit="handleSellerTabReply(event, ${r.id}, ${r.product_id})" class="flex flex-wrap gap-2">
                          <input id="mng_reply_${r.id}" required maxlength="500" value="${esc(r.seller_reply || "")}" placeholder="${tr("Nhập câu trả lời phản hồi khách hàng...", "Type shop reply to customer...", "输入回复客户内容...")}" class="min-h-[38px] min-w-0 flex-1 rounded-xl border border-[#d8dfcf] px-3.5 py-1.5 text-xs bg-white">
                          <button type="submit" class="inline-flex min-h-[38px] items-center rounded-xl bg-[#234d38] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#173a29] transition-colors cursor-pointer">
                            ${r.seller_reply ? tr("Cập nhật phản hồi", "Update reply", "更新回复") : tr("Gửi phản hồi", "Send reply", "发送回复", "답글 등록", "返信を送信")}
                          </button>
                          ${isEditingThis ? `
                            <button type="button" onclick="State.replyEditId=0;renderAll()" class="inline-flex min-h-[38px] items-center rounded-xl border border-[#d8dfcf] px-3 text-xs text-[#526348] hover:bg-[#edf2e7] cursor-pointer">${tr("Hủy", "Cancel")}</button>
                          ` : ""}
                        </form>
                      </div>
                    ` : ""}
                  </article>
                `;
              }).join("")}
            </div>
          `}
        </div>
      `;
    }

    function renderManage() {
      const blank = { id: 0, name_vi: "", name_en: "", category: "meals", image_url: "", price_vnd: "", original_price_vnd: null, stock_quantity: 0, is_active: true, allergens_declared: null, manufactured_at: "", expires_at: "", near_expiry_days: 2, near_expiry_discount_pct: 20, near_expiry_discount_enabled: true };
      const e = State.editorId ? (State.products.find(x => x.id === State.editorId) || blank) : blank;
      const text = (id, label, val, extra = "", span = "") => `<div class="${span}"><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" value="${esc(val ?? "")}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>`;
      const num = (id, label, val, step = "any") => text(id, label, val === null || val === undefined ? "" : val, `type="number" step="${step}" min="0"`);
      const area = (id, label, val) => `<div class="sm:col-span-3"><label class="mb-1 block text-xs font-medium">${label}</label><textarea id="${id}" rows="2" class="w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">${esc(val ?? "")}</textarea></div>`;
      const declared = Array.isArray(e.allergens_declared);
      const expAlerts = State.products.filter(p => { const s = nbExpiryInfo(p).status; return s === "expired" || s === "near"; });
      return `
    <div class="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-16">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Quản lý sản phẩm", "Manage products")}</h1>
       <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar w-full sm:w-auto">
          ${NB_AUTH_ROLE === "seller" ? `
            <button onclick="State.manageTab='products';renderAll()" class="inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-semibold ${State.manageTab === 'products' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbSvg('bag')} ${nbT("Sản phẩm", "Products")}</button>
            <button onclick="State.manageTab='stock';nbLoadStockLogs().then(renderAll)" class="inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-semibold ${State.manageTab === 'stock' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbSvg('box')} ${nbT("Nhật ký kho", "Stock log")}</button>
            <button onclick="State.manageTab='ingredients';nbLoadIngredients().then(renderAll)" class="inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-semibold ${State.manageTab === 'ingredients' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbT("Kho nguyên liệu", "Ingredients")}</button>
            <button onclick="State.manageTab='reviews';nbLoadAllSellerReviews().then(renderAll)" class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold ${State.manageTab === 'reviews' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white text-[#234d38]'}">${nbSvg('star')} ${tr("Bình luận", "Reviews", "评价管理", "후기 관리", "レビュー管理")}</button>
            ${State.products.length === 0 ? `<button onclick="importSampleProducts()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] bg-white px-5 py-2.5 text-sm font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbT("Nạp sản phẩm mẫu ban đầu", "Import starter products")}</button>` : ""}
            <button onclick="State.manageTab='products';State.editorOpen=true;State.editorId=0;renderAll()" class="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors">+ ${nbT("Thêm sản phẩm mới", "Add new product")}</button>
          ` : `<span class="rounded-full bg-[#edf4e7] px-4 py-2 text-xs font-semibold text-[#234d38]">${nbSvg('box')} ${nbT("Cập nhật tồn kho (Nhân viên)", "Stock management (Staff)")}</span>`}
        </div>
      </div>

      ${expAlerts.length ? `<div class="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-6 text-amber-900">
        <b>${nbSvg('clock')} ${nbT("Cảnh báo hạn dùng (Món sắp hết hạn / đã hết hạn):", "Expiry alerts (Near expiry / Expired):")}</b>
        ${expAlerts.map(p => {
        const ex = nbExpiryInfo(p);
        return `<span class="ml-2 inline-block rounded-full px-2.5 py-0.5 font-semibold ${ex.status === "expired" ? "bg-red-100 text-red-800" : "bg-amber-200 text-amber-900"}">${pname(p)}: ${ex.status === "expired" ? nbT("Hết hạn", "Expired") : nbT("Sắp hết hạn", "Near expiry")} (${esc(nbFormatDateDMY(p.expires_at))})</span>`;
      }).join("")}
      </div>` : ""}

     ${State.manageTab === "ingredients" ? renderIngredientsTab() : State.manageTab === "stock" ? renderStockTab() : State.manageTab === "reviews" ? renderSellerReviewsTab() : `
      ${renderRecipeEditorModal()}
      ${State.editorOpen ? `
        <form onsubmit="saveManagedProduct(event)" class="my-8 space-y-5 rounded-2xl border border-[#dce2d4] bg-white p-6">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-[#234d38]">${State.editorId === 0 ? nbT("Thêm sản phẩm mới", "Add product") : nbT("Chỉnh sửa sản phẩm", "Edit product")}</h2>
            <button type="button" onclick="State.editorOpen=false;renderAll()" class="inline-flex min-h-[44px] items-center text-sm text-[#526348] hover:text-[#234d38]">✕ ${nbT("Đóng", "Close")}</button>
          </div>
          <!-- Hàng tên sản phẩm: 3 cột cân đối -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            ${text("ed_name_vi", nbT("Tên tiếng Việt *", "Vietnamese name *"), e.name_vi, "required maxlength=200")}
            ${text("ed_name_en", nbT("Tên tiếng Anh", "English name"), e.name_en === e.name_vi ? "" : e.name_en, "maxlength=200")}
            ${text("ed_name_zh", nbT("Tên tiếng Trung", "Chinese name", "商品中文名"), e.name_zh || "", "maxlength=200")}
          </div>
          <!-- Hàng danh mục, huy hiệu, giá & kho -->
          <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div><label class="mb-1 block text-xs font-medium">${nbT("Nhóm sản phẩm", "Category")}</label>
              <select id="ed_cat" class="w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">${["meals", "snacks", "supplements", "ingredients"].map(c => `<option value="${c}" ${e.category === c ? "selected" : ""}>${esc(categoryName(c))}</option>`).join("")}</select></div>
            <div><label class="mb-1 block text-xs font-medium">${nbT("Huy hiệu nhãn", "Tag badge", "标签徽章", "태그 배지", "タグバッジ")}</label>
              <select id="ed_tag_badge" class="w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
                <option value="" ${!e.tag_badge ? "selected" : ""}>${tr("-- Không gắn --", "-- None --", "-- 无标签 --", "-- 없음 --", "-- なし --")}</option>
                <option value="bestseller" ${e.tag_badge === "bestseller" ? "selected" : ""}>🔥 ${tr("Bán chạy", "Best Seller", "热销", "베스트셀러", "ベストセラー")}</option>
                <option value="new" ${e.tag_badge === "new" ? "selected" : ""}>✨ ${tr("Món mới", "New Arrival", "新品", "신메뉴", "新商品")}</option>
                <option value="near_expiry" ${e.tag_badge === "near_expiry" ? "selected" : ""}>⏳ ${tr("Sắp hết hạn", "Near Expiry", "临期特惠", "마감 임박", "賞味期限間近")}</option>
                <option value="discount" ${e.tag_badge === "discount" ? "selected" : ""}>🏷️ ${tr("Giảm giá", "Discount", "特价优惠", "할인", "割引")}</option>
              </select></div>
            ${num("ed_price", nbT("Giá bán (₫) *", "Price (₫) *"), e.price_vnd, "1")}
            ${num("ed_orig", nbT("Giá gốc (₫)", "Original price (₫)"), e.original_price_vnd, "1")}
            ${State.editorId === 0
              ? num("ed_stock", nbT("Tồn kho ban đầu *", "Initial stock *"), e.stock_quantity, "1")
              : text("ed_stock", nbT("Tồn kho (chỉ sửa ở tab Nhật ký kho)", "Stock (use Stock log tab)"), e.stock_quantity, "disabled")}
            ${num("ed_cost", nbT("Giá vốn (₫ — chỉ chủ shop thấy)", "Cost price (₫ — seller only)"), State.editorId ? (State.productCosts[String(State.editorId)] ?? 0) : 0, "1")}
          </div>
          <!-- Link ảnh, Link mô hình 3D (.glb/.gltf) & Mô tả -->
          <div class="space-y-4">
            ${text("ed_img", nbT("Link ảnh (bắt buộc bắt đầu bằng https://)", "Image URL (must start with https://)"), e.image_url, 'maxlength=500 placeholder="https://..."')}
            ${text("ed_model_3d_url", tr("Link mô hình 3D (.glb/.gltf — tùy chọn)", "3D Model URL (.glb/.gltf — optional)", "3D 模型链接（.glb/.gltf — 可选）", "3D 모델 링크 (.glb/.gltf — 선택)", "3DモデルURL（.glb/.gltf — 任意）"), e.model_3d_url || "", 'maxlength=500 placeholder="https://.../model.glb"')}
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              ${area("ed_desc_vi", nbT("Mô tả (tiếng Việt)", "Description (Vietnamese)"), e.description_vi)}
              ${area("ed_desc_en", nbT("Mô tả (tiếng Anh)", "Description (English)"), e.description_en === e.description_vi ? "" : e.description_en)}
              ${area("ed_desc_zh", nbT("Mô tả (tiếng Trung)", "Description (Chinese)", "中文商品描述"), e.description_zh || "")}
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              ${area("ed_ing_vi", nbT("Thành phần (tiếng Việt)", "Ingredients (Vietnamese)"), e.ingredients_vi)}
              ${area("ed_ing_en", nbT("Thành phần (tiếng Anh)", "Ingredients (English)"), e.ingredients_en === e.ingredients_vi ? "" : e.ingredients_en)}
              ${area("ed_ing_zh", nbT("Thành phần (tiếng Trung)", "Ingredients (Chinese)", "中文配料表"), e.ingredients_zh || "")}
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              ${area("ed_vit_vi", nbT("Vitamin & khoáng chất (VI)", "Vitamins & minerals (VI)"), e.vitamins_vi)}
              ${area("ed_vit_en", nbT("Vitamin & khoáng chất (EN)", "Vitamins & minerals (EN)"), e.vitamins_en === e.vitamins_vi ? "" : e.vitamins_en)}
            </div>

            <!-- Bản dịch bổ sung: Tiếng Hàn (KO) & Tiếng Nhật (JA) -->
            <details class="rounded-xl border border-[#dce2d4] bg-[#f9faf6] p-4">
              <summary class="cursor-pointer text-xs font-bold text-[#234d38] select-none hover:underline">
                ${nbT("Bản dịch bổ sung: Tiếng Hàn (KO) & Tiếng Nhật (JA) — Tùy chọn", "Additional translations: Korean (KO) & Japanese (JA) — Optional", "其他语言翻译：韩语 (KO) 与日语 (JA) — 可选", "추가 번역: 한국어 (KO) & 일본어 (JA) — 선택사항", "追加の翻訳：韓国語 (KO) & 日本語 (JA) — 任意")}
              </summary>
              <div class="mt-4 space-y-4">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  ${text("ed_name_ko", nbT("Tên sản phẩm (Tiếng Hàn)", "Product name (Korean)", "商品名称 (韩文)", "상품명 (한국어)", "商品名（韓国語）"), e.name_ko || "", "maxlength=200")}
                  ${text("ed_name_ja", nbT("Tên sản phẩm (Tiếng Nhật)", "Product name (Japanese)", "商品名称 (日文)", "상품명 (일본어)", "商品名（日本語）"), e.name_ja || "", "maxlength=200")}
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  ${area("ed_desc_ko", nbT("Mô tả (Tiếng Hàn)", "Description (Korean)", "商品描述 (韩文)", "설명 (한국어)", "説明（韓国語）"), e.description_ko || "")}
                  ${area("ed_desc_ja", nbT("Mô tả (Tiếng Nhật)", "Description (Japanese)", "商品描述 (日文)", "설명 (일본어)", "説明（日本語）"), e.description_ja || "")}
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  ${area("ed_ing_ko", nbT("Thành phần (Tiếng Hàn)", "Ingredients (Korean)", "配料成分 (韩文)", "원재료 (한국어)", "原材料（韓国語）"), e.ingredients_ko || "")}
                  ${area("ed_ing_ja", nbT("Thành phần (Tiếng Nhật)", "Ingredients (Japanese)", "配料成分 (日文)", "원재료 (일본어)", "原材料（日本語）"), e.ingredients_ja || "")}
                </div>
              </div>
            </details>
          </div>
          <div>
            <h3 class="mb-2 text-sm font-semibold text-[#234d38]">${nbT("Dinh dưỡng mỗi khẩu phần (để trống nếu CHƯA có số liệu đã kiểm chứng)", "Nutrition per serving (leave blank if NOT verified)")}</h3>
            <div class="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
              ${num("ed_serv", nbT("Khẩu phần (g)", "Serving (g)"), e.serving_size_g)}${num("ed_kcal", "Kcal", e.calories_kcal)}${num("ed_pro", nbT("Đạm (g)", "Protein (g)"), e.protein_g)}${num("ed_carb", nbT("Tinh bột (g)", "Carbs (g)"), e.carbohydrate_g)}
              ${num("ed_fat", nbT("Béo (g)", "Fat (g)"), e.fat_g)}${num("ed_fib", nbT("Xơ (g)", "Fiber (g)"), e.fiber_g)}${num("ed_sug", nbT("Đường (g)", "Sugar (g)"), e.sugar_g)}${num("ed_sod", nbT("Natri (mg)", "Sodium (mg)"), e.sodium_mg)}
            </div>
            <div class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              ${text("ed_notes_vi", nbT("Ghi chú dinh dưỡng (VI)", "Nutrition note (VI)"), e.nutrition_notes_vi)}${text("ed_notes_en", nbT("Ghi chú dinh dưỡng (EN)", "Nutrition note (EN)"), e.nutrition_notes_en === e.nutrition_notes_vi ? "" : e.nutrition_notes_en)}
            </div>
          </div>
         <div>
            <h3 class="mb-2 text-sm font-semibold text-[#234d38]">${nbT("Xuất xứ, hạn dùng, bảo quản", "Origin, shelf life, storage")}</h3>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              ${text("ed_origin_vi", nbT("Xuất xứ / nguồn nguyên liệu (VI)", "Origin (VI)"), e.origin_vi)}${text("ed_origin_en", nbT("Xuất xứ (EN)", "Origin (EN)"), e.origin_en === e.origin_vi ? "" : e.origin_en)}${num("ed_shelf", nbT("Hạn dùng (ngày)", "Shelf life (days)"), e.shelf_life_days, '1" oninput="nbSyncExpiryDate()')}
              ${text("ed_mfg_date", nbT("Ngày sản xuất", "Manufactured date"), e.manufactured_at || "", 'type="date" onchange="nbSyncExpiryDate()"')}
              ${text("ed_exp_date", nbT("Ngày hết hạn (để trống nếu không có)", "Expiry date (optional)"), e.expires_at || "", 'type="date"')}
              ${num("ed_near_days", nbT("Ngưỡng sắp hết hạn (ngày)", "Near-expiry threshold (days)"), e.near_expiry_days ?? 2, "1")}
              ${num("ed_near_pct", nbT("% giảm giá khi sắp hết hạn", "Near-expiry discount (%)"), e.near_expiry_discount_pct ?? 20, "1")}
              <label class="sm:col-span-2 inline-flex min-h-[44px] items-center gap-2 text-xs cursor-pointer"><input id="ed_near_enabled" type="checkbox" class="size-4" ${e.near_expiry_discount_enabled !== false ? "checked" : ""}> ${nbT("Tự động giảm giá khi sắp hết hạn", "Enable automatic near-expiry discount")}</label>
              ${text("ed_stor_vi", nbT("Hướng dẫn bảo quản (VI)", "Storage (VI)"), e.storage_vi, "", "sm:col-span-2")}${text("ed_stor_en", nbT("Bảo quản (EN)", "Storage (EN)"), e.storage_en === e.storage_vi ? "" : e.storage_en)}
            </div>
          </div>
          <fieldset class="rounded-xl border border-[#ecd9b0] bg-[#fbf5e4] p-4">
            <legend class="px-2 text-sm font-semibold text-[#6b5320]">${nbSvg('warn')} ${nbT("Chất gây dị ứng", "Allergens")}</legend>
            <label class="mb-3 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[#6b5320]"><input id="ed_al_declared" type="checkbox" ${declared ? "checked" : ""} class="size-4"> ${nbT("Tôi đã kiểm tra thành phần và XÁC NHẬN danh sách bên dưới (không tick: hệ thống chỉ đoán tự động từ chữ trong thành phần, có thể sai)", "I checked the recipe and CONFIRM the list below (unchecked: the system only guesses from the ingredient text and may be wrong)")}</label>
            <div class="flex flex-wrap gap-2">${Object.entries(NB_ALLERGENS).map(([k, a]) => `<label class="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#dccb97] bg-white px-3.5 py-2 text-xs"><input type="checkbox" class="ed_allergen size-4" value="${k}" ${(declared ? e.allergens_declared : nbAllergens(e)).includes(k) ? "checked" : ""}> ${esc(tr(a.vi, a.en))}</label>`).join("")}</div>
          </fieldset>
          <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm"><input id="ed_active" type="checkbox" class="size-4" ${e.is_active !== false ? "checked" : ""}> ${nbT("Đang bán (hiện trên cửa hàng)", "Active (visible in the shop)")}</label>
          <button type="submit" class="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#234d38] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors">${nbT("Lưu sản phẩm", "Save product")}</button>
        </form>` : ""}

      <!-- Tìm kiếm & Bộ lọc nhanh cho Seller -->
      <div class="mt-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-[#dce2d4] bg-[#f7f9f4] p-3.5">
        <div class="relative flex-1">
          <input type="search" id="manageSearchInput" value="${esc(State.manageSearch || '')}" oninput="State.manageSearch=this.value;renderAll()" placeholder="${nbT("Tìm sản phẩm theo tên...", "Search products by name...", "按商品名称搜索...")}" class="w-full rounded-full border border-[#d8dfcf] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#234d38] focus:border-[#234d38] focus:outline-hidden">
          <div class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526348]">${nbSvg('search', 'size-4')}</div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${[
            ['all', 'Tất cả', 'All', '全部', '전체', 'すべて'],
            ['active', 'Đang bán', 'Active', '在售', '판매 중', '販売中'],
            ['low_stock', 'Sắp hết (≤5)', 'Low stock (≤5)', '库存紧张 (≤5)', '품절 임박 (≤5)', '在庫わずか (≤5)'],
            ['near_expiry', 'Sắp hết hạn', 'Near expiry', '临期特惠', '임박 특가', '賞味期限間近'],
            ['low_margin', 'Biên LN thấp (<30%)', 'Low margin (<30%)', '低毛利 (<30%)', '낮은 마진 (<30%)', '低利益率 (<30%)']
          ].map(([k, vi, en, zh, ko, ja]) => `<button type="button" onclick="State.manageFilter='${k}';renderAll()" class="inline-flex min-h-[34px] items-center rounded-full px-3 py-1 text-xs font-semibold transition-colors ${(State.manageFilter || 'all') === k ? 'bg-[#234d38] text-white shadow-xs' : 'border border-[#dce2d4] bg-white text-[#234d38] hover:bg-[#eef2e7]'}">${nbT(vi, en, zh, ko, ja)}</button>`).join('')}
        </div>
      </div>

      <div class="mt-4 space-y-4">
        ${(() => {
          let prods = State.products.slice();
          if (State.manageSearch) {
            const q = State.manageSearch.toLowerCase().trim();
            prods = prods.filter(p => (p.name_vi && p.name_vi.toLowerCase().includes(q)) || (p.name_en && p.name_en.toLowerCase().includes(q)) || (p.name_zh && p.name_zh.toLowerCase().includes(q)) || (p.name_ko && p.name_ko.toLowerCase().includes(q)) || (p.name_ja && p.name_ja.toLowerCase().includes(q)));
          }
          if (State.manageFilter === "active") prods = prods.filter(p => p.is_active);
          else if (State.manageFilter === "low_stock") prods = prods.filter(p => p.stock_quantity <= 5);
          else if (State.manageFilter === "near_expiry") prods = prods.filter(p => { const ex = nbExpiryInfo(p); return ex.status === "near" || ex.status === "expired"; });
          else if (State.manageFilter === "low_margin") {
            prods = prods.filter(p => {
              const sellP = nbExpiryInfo(p).effectivePrice;
              const cost = Number(State.productCosts[String(p.id)] || 0);
              const margin = sellP > 0 ? ((sellP - cost) / sellP) * 100 : 0;
              return margin < 30;
            });
          }
          if (!prods.length) return `<div class="rounded-2xl border border-[#dce2d4] bg-white p-8 text-center text-sm text-[#526348]">${nbT("Không tìm thấy sản phẩm nào khớp bộ lọc.", "No products match your filter criteria.", "未找到符合条件的商品。")}</div>`;
          return prods.map(p => `
          <article class="flex flex-col flex-wrap justify-between gap-4 rounded-2xl border ${State.lastUpdatedProductId === p.id ? 'nb-flash-updated ring-2 ring-emerald-500/50' : 'border-[#dce2d4]'} bg-white p-5 sm:flex-row sm:items-center transition-all">
            <div class="flex items-center gap-4">
              <img src="${imgSrc(p, 'thumb')}" alt="" loading="lazy" decoding="async" class="size-16 rounded-xl object-cover">
              <div>
                <h3 class="text-base font-semibold text-[#234d38]">${pname(p)}</h3>
                <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#526348]">
                  <span class="rounded-full bg-[#edf2e7] px-2.5 py-0.5 text-[#234d38]">${p.is_active ? nbT("Đang bán", "Active") : nbT("Đã ẩn", "Hidden")}</span>
                  ${isSample(p) ? `<span class="rounded-full border border-[#dce2d4] px-2.5 py-0.5">SAMPLE</span>` : ""}
                  ${p.model_3d_url ? `<span class="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">3D .glb</span>` : ""}
                  ${p.calories_kcal === null ? `<span class="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-amber-800">${nbT("Chưa có dinh dưỡng", "No nutrition data")}</span>` : ""}
                ${(() => { const ex = nbExpiryInfo(p); return ex.effectivePrice < p.price_vnd ? `<s class="text-[#526348]">${money(p.price_vnd)}</s> <b class="text-[#ea580c]">${money(ex.effectivePrice)}</b>` : `<b>${money(p.price_vnd)}</b>`; })()} · <span class="text-[#526348]">${nbT("Giá vốn:", "Cost:")} ${money(State.productCosts[String(p.id)] || 0)}</span> · <span class="${p.stock_quantity <= 5 ? "font-semibold text-amber-700" : ""}">${nbT("Tồn kho:", "Stock:")} ${p.stock_quantity}</span>${NB_AUTH_ROLE === "seller" ? (() => {
                    const sellP = nbExpiryInfo(p).effectivePrice;
                    const cost = Number(State.productCosts[String(p.id)] || 0);
                    const marginPct = sellP > 0 ? Math.round(((sellP - cost) / sellP) * 100) : 0;
                    return ` · <span class="rounded-full px-2 py-0.5 text-xs font-semibold ${marginPct >= 30 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}">${tr("Biên LN:", "Margin:", "毛利率:", "마진율:", "粗利益率:")} ${marginPct}%</span>`;
                  })() : ""}
                  ${(() => { const ex = nbExpiryInfo(p); return ex.status === "expired" ? `<span class="rounded-full bg-red-100 px-2.5 py-0.5 font-semibold text-red-700">${nbSvg('warn')} ${nbT("Hết hạn", "Expired")}</span>` : ex.status === "near" ? `<span class="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">${nbSvg('clock')} ${nbT("Sắp hết hạn", "Near expiry")}${ex.discountPct > 0 ? ` · -${ex.discountPct}%` : ""}</span>` : ""; })()}
                </div>
              </div>
            </div>
          <div class="flex flex-wrap items-center gap-2">
              ${p.stock_quantity <= 5 && !isSample(p) ? `
                <button type="button" onclick="quickRestockProduct(${p.id}, 10)" class="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 shadow-2xs transition-colors cursor-pointer" title="${tr("Nhập bổ sung nhanh +10 sản phẩm", "Quick restock +10 items", "快速补货 +10 件", "재고 +10개 빠른 입고", "+10点クイック補充")}">
                  ${nbSvg('box', 'size-3.5 text-amber-700')}
                  <span>${tr("+10 Kho", "+10 Stock", "+10 库存", "+10 재고", "+10 在庫")}</span>
                </button>
              ` : ''}
              ${p.stock_quantity > 0 && !isSample(p) ? `
                <button type="button" onclick="markProductSoldOutToday(${p.id})" class="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer" title="${tr("Đánh dấu hết món hôm nay", "Mark sold out today", "今日售罄", "오늘 품절 처리", "本日売切")}">
                  ${nbSvg('warn', 'size-3.5 text-red-600')}
                  <span>${tr("Hết hôm nay", "Sold Out Today", "今日售罄", "오늘 품절", "本日売切")}</span>
                </button>
              ` : ''}
              <button onclick="State.manageTab='stock';State.stockModalProdId=${p.id};nbLoadStockLogs().then(renderAll);window.scrollTo({top:0,behavior:'smooth'})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7]">${nbSvg('box')} ${nbT("Kho", "Stock")}</button>
              <button onclick="openRecipeModal(${p.id});window.scrollTo({top:0,behavior:'smooth'})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7]">${nbSvg('beaker')} ${nbT("Công thức", "Recipe")}</button>
              <button onclick="printNutritionLabel(${p.id})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7]">${nbSvg('tag')} ${nbT("In nhãn", "Print label")}</button>
              ${NB_AUTH_ROLE === "seller" ? `
                <button type="button" onclick="State.quickPriceEditId = (State.quickPriceEditId === ${p.id} ? 0 : ${p.id}); renderAll();" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#ea580c] bg-white px-3.5 py-2 text-xs font-semibold text-[#ea580c] hover:bg-[#fff7ed] transition-colors">
                  ₫ ${tr("Sửa giá nhanh", "Quick price", "快速改价", "가격 빠른 수정", "クイック価格変更")}
                </button>
              ` : ""}
              ${NB_AUTH_ROLE === "seller" ? `<button type="button" onclick="duplicateManagedProduct(${p.id})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] px-3.5 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbSvg('copy', 'size-3.5 mr-1')} ${tr("Nhân bản", "Duplicate", "复制商品", "복제", "複製")}</button>` : ""}
              <button onclick="State.editorId=${p.id};State.editorOpen=true;renderAll();window.scrollTo({top:0,behavior:'smooth'})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbT("Chỉnh sửa", "Edit")}</button>
              <button onclick="toggleArchiveProduct(${p.id})" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#d8dfcf] px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors">${p.is_active ? nbT("Ẩn", "Hide") : nbT("Hiện lại", "Show")}</button>
            </div>
            ${State.quickPriceEditId === p.id && NB_AUTH_ROLE === "seller" ? `
              <form onsubmit="saveQuickProductPrice(event, ${p.id})" class="w-full mt-3.5 rounded-2xl border border-[#ea580c]/30 bg-[#fffaf5] p-3.5 flex flex-wrap items-end gap-3">
                <div class="flex-1 min-w-[130px]">
                  <label class="block text-[11px] font-semibold text-[#526348] mb-1">${tr("Giá bán (₫) *", "Sale price (₫) *", "售价 (₫) *", "판매가 (₫) *", "販売価格 (₫) *")}</label>
                  <input id="qp_price_${p.id}" type="number" min="0" step="1000" value="${p.price_vnd}" required class="min-h-[40px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-xs font-bold text-[#ea580c]">
                </div>
                <div class="flex-1 min-w-[130px]">
                  <label class="block text-[11px] font-semibold text-[#526348] mb-1">${tr("Giá vốn (₫) *", "Cost price (₫) *", "成本价 (₫) *", "원가 (₫) *", "原価 (₫) *")}</label>
                  <input id="qp_cost_${p.id}" type="number" min="0" step="1000" value="${State.productCosts[String(p.id)] || 0}" required class="min-h-[40px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-xs font-bold text-[#234d38]">
                </div>
                <div class="flex items-center gap-2">
                  <button type="submit" class="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#234d38] px-4 py-2 text-xs font-bold text-white hover:bg-[#173a29] transition-colors shadow-xs">
                    ${nbSvg('check', 'size-3.5 inline-block mr-1')} ${tr("Lưu giá", "Save", "保存", "저장", "保存")}
                  </button>
                  <button type="button" onclick="State.quickPriceEditId = 0; renderAll();" class="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#dce2d4] bg-white px-3 py-2 text-xs font-medium text-[#526348] hover:bg-[#f4f6f0] transition-colors">
                    ${tr("Hủy", "Cancel", "取消", "취소", "キャンセル")}
                  </button>
                </div>
              </form>
            ` : ""}
          </article>`).join("")
            ;
        })()}
      </div>`}
    </div>`;
    }

    async function saveQuickProductPrice(e, productId) {
      e.preventDefault();
      const p = State.products.find(x => x.id === productId);
      if (!p) return;
      const newPrice = Number((document.getElementById(`qp_price_${productId}`) || {}).value);
      const newCost = Number((document.getElementById(`qp_cost_${productId}`) || {}).value);
      if (isNaN(newPrice) || newPrice < 0) {
        showNotice("Giá bán không hợp lệ", "Invalid price", true);
        return;
      }
      try {
        const COLS = ["id", "name_vi", "name_en", "category", "price_vnd", "original_price_vnd", "stock_quantity", "is_active", "image_url", "avg_rating", "review_count"];
        const data = {};
        Object.keys(p).forEach(k => { if (!COLS.includes(k)) data[k] = p[k]; });
        const payload = {
          id: p.id,
          name_vi: p.name_vi,
          name_en: p.name_en,
          category: p.category,
          price_vnd: newPrice,
          original_price_vnd: p.original_price_vnd,
          stock_quantity: p.stock_quantity,
          is_active: p.is_active,
          image_url: p.image_url,
          manufactured_at: p.manufactured_at || null,
          expires_at: p.expires_at || null,
          near_expiry_days: p.near_expiry_days ?? 2,
          near_expiry_discount_pct: p.near_expiry_discount_pct ?? 20,
          near_expiry_discount_enabled: p.near_expiry_discount_enabled !== false,
          data
        };
        await nbRpc("nb2_save_product", { p: payload });
        await nbRpc("nb2_save_product_cost", {
          p_product_id: p.id,
          p_cost_vnd: Math.max(0, Math.round(newCost || 0))
        });
        await Promise.all([nbLoadProducts(), nbLoadProductCosts()]);
        State.quickPriceEditId = 0;
        State.lastUpdatedProductId = productId;
        renderAll();
        setTimeout(() => {
          if (State.lastUpdatedProductId === productId) {
            State.lastUpdatedProductId = 0;
            renderAll();
          }
        }, 2000);
        showNotice("Đã cập nhật giá bán & giá vốn!", "Price & cost updated successfully!");
      } catch (err) {
        nbFail(err);
      }
    }

        function duplicateManagedProduct(id) {
      const src = State.products.find(x => x.id === id);
      if (!src) return;
      State.manageTab = "products";
      State.editorId = 0;
      State.editorOpen = true;
      renderAll();
      setTimeout(() => {
        const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = v ?? ""; };
        const setChecked = (elId, v) => { const el = document.getElementById(elId); if (el) el.checked = !!v; };
        setVal("ed_name_vi", src.name_vi + " (Bản sao)");
        setVal("ed_name_en", (src.name_en || src.name_vi) + " (Copy)");
        setVal("ed_name_zh", src.name_zh || "");
        setVal("ed_name_ko", src.name_ko || "");
        setVal("ed_name_ja", src.name_ja || "");
        setVal("ed_cat", src.category || "meals");
        setVal("ed_tag_badge", src.tag_badge || "");
        setVal("ed_price", src.price_vnd);
        setVal("ed_orig", src.original_price_vnd);
        setVal("ed_stock", src.stock_quantity);
        setVal("ed_cost", State.productCosts[String(src.id)] ?? 0);
        setVal("ed_img", src.image_url);
        setVal("ed_desc_vi", src.description_vi);
        setVal("ed_desc_en", src.description_en);
        setVal("ed_desc_zh", src.description_zh);
        setVal("ed_desc_ko", src.description_ko || "");
        setVal("ed_desc_ja", src.description_ja || "");
        setVal("ed_ing_vi", src.ingredients_vi);
        setVal("ed_ing_en", src.ingredients_en);
        setVal("ed_ing_zh", src.ingredients_zh);
        setVal("ed_ing_ko", src.ingredients_ko || "");
        setVal("ed_ing_ja", src.ingredients_ja || "");
        setVal("ed_vit_vi", src.vitamins_vi);
        setVal("ed_vit_en", src.vitamins_en);
        setVal("ed_notes_vi", src.nutrition_notes_vi || "");
        setVal("ed_notes_en", src.nutrition_notes_en || "");
        setVal("ed_origin_vi", src.origin_vi || "");
        setVal("ed_origin_en", src.origin_en || "");
        setVal("ed_shelf", src.shelf_life_days);
        setVal("ed_mfg_date", src.manufactured_at || "");
        setVal("ed_exp_date", src.expires_at || "");
        setVal("ed_near_days", src.near_expiry_days ?? 2);
        setVal("ed_near_pct", src.near_expiry_discount_pct ?? 20);
        setVal("ed_stor_vi", src.storage_vi || "");
        setVal("ed_stor_en", src.storage_en || "");
        setVal("ed_serv", src.serving_size_g);
        setVal("ed_kcal", src.calories_kcal);
        setVal("ed_pro", src.protein_g);
        setVal("ed_carb", src.carbohydrate_g);
        setVal("ed_fat", src.fat_g);
        setVal("ed_fib", src.fiber_g);
        setVal("ed_sug", src.sugar_g);
        setVal("ed_sod", src.sodium_mg);
        setChecked("ed_near_enabled", src.near_expiry_discount_enabled !== false);
        setChecked("ed_al_declared", Array.isArray(src.allergens_declared));
        setChecked("ed_active", src.is_active !== false);
        const declaredList = Array.isArray(src.allergens_declared) ? src.allergens_declared : nbAllergens(src);
        document.querySelectorAll(".ed_allergen").forEach(cb => {
          cb.checked = declaredList.includes(cb.value);
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 30);
    }

    async function saveManagedProduct(e) {
      e.preventDefault();
      const val = id => (document.getElementById(id).value || "").trim();
      const num = id => val(id) !== "" ? Number(val(id)) : null;
      const base = State.editorId ? (State.products.find(x => x.id === State.editorId) || {}) : {};
      const COLS = ["id", "name_vi", "name_en", "category", "price_vnd", "original_price_vnd", "stock_quantity", "is_active", "image_url", "avg_rating", "review_count"];
      const data = {};
      Object.keys(base).forEach(k => { if (!COLS.includes(k)) data[k] = base[k]; });
      const vi = val("ed_name_vi");
      const set = (k, v) => { data[k] = v; };
      set("description_vi", val("ed_desc_vi")); set("description_en", val("ed_desc_en") || val("ed_desc_vi"));
      set("description_zh", val("ed_desc_zh") || val("ed_desc_en") || val("ed_desc_vi"));
      set("ingredients_vi", val("ed_ing_vi")); set("ingredients_en", val("ed_ing_en") || val("ed_ing_vi"));
      set("ingredients_zh", val("ed_ing_zh") || val("ed_ing_en") || val("ed_ing_vi"));
      set("ingredients_ko", val("ed_ing_ko") || val("ed_ing_en") || val("ed_ing_vi"));
      set("ingredients_ja", val("ed_ing_ja") || val("ed_ing_en") || val("ed_ing_vi"));
      set("description_ko", val("ed_desc_ko") || val("ed_desc_en") || val("ed_desc_vi"));
      set("description_ja", val("ed_desc_ja") || val("ed_desc_en") || val("ed_desc_vi"));
      set("name_zh", val("ed_name_zh") || val("ed_name_en") || vi);
      set("name_ko", val("ed_name_ko") || val("ed_name_en") || vi);
      set("name_ja", val("ed_name_ja") || val("ed_name_en") || vi);
      set("vitamins_vi", val("ed_vit_vi")); set("vitamins_en", val("ed_vit_en") || val("ed_vit_vi"));
      set("nutrition_notes_vi", val("ed_notes_vi")); set("nutrition_notes_en", val("ed_notes_en") || val("ed_notes_vi"));
      set("origin_vi", val("ed_origin_vi")); set("origin_en", val("ed_origin_en") || val("ed_origin_vi"));
      set("storage_vi", val("ed_stor_vi")); set("storage_en", val("ed_stor_en") || val("ed_stor_vi"));
      set("tag_badge", val("ed_tag_badge") || null);
      set("serving_size_g", num("ed_serv")); set("calories_kcal", num("ed_kcal")); set("protein_g", num("ed_pro"));
      set("carbohydrate_g", num("ed_carb")); set("fat_g", num("ed_fat")); set("fiber_g", num("ed_fib"));
      set("sugar_g", num("ed_sug")); set("sodium_mg", num("ed_sod")); set("shelf_life_days", num("ed_shelf"));
      if (document.getElementById("ed_al_declared").checked) data.allergens_declared = Array.from(document.querySelectorAll(".ed_allergen:checked")).map(x => x.value);
      else delete data.allergens_declared;
      const img = val("ed_img");
      if (img && !/^https:\/\//i.test(img)) { showNotice("Link ảnh phải bắt đầu bằng https://", "Image URL must start with https://", true); return; }
      const model3d = val("ed_model_3d_url");
      if (model3d && !/^https:\/\//i.test(model3d)) { showNotice("Link mô hình 3D phải bắt đầu bằng https://", "3D Model URL must start with https://", true); return; }
      set("model_3d_url", model3d);
      const payload = {
        id: State.editorId || null, name_vi: vi, name_en: val("ed_name_en") || vi, category: document.getElementById("ed_cat").value,
        price_vnd: num("ed_price"), original_price_vnd: num("ed_orig"), stock_quantity: num("ed_stock") ?? 0,
        is_active: document.getElementById("ed_active").checked, image_url: img,
        manufactured_at: val("ed_mfg_date") || null,
        expires_at: val("ed_exp_date") || null,
        near_expiry_days: num("ed_near_days") ?? 2,
        near_expiry_discount_pct: num("ed_near_pct") ?? 20,
        near_expiry_discount_enabled: document.getElementById("ed_near_enabled").checked,
        tag_badge: val("ed_tag_badge") || null,
        data
      };
      try {
        const savedId = await nbRpc("nb2_save_product", { p: payload });
        await nbRpc("nb2_save_product_cost", {
          p_product_id: savedId,
          p_cost_vnd: Math.max(0, Math.round(num("ed_cost") ?? 0))
        });
        await Promise.all([nbLoadProducts(), nbLoadProductCosts()]);
        State.editorOpen = false;
        renderAll();
        showNotice("Đã lưu sản phẩm.", "Product saved.");
      } catch (err) { nbFail(err); }
    }

    async function toggleArchiveProduct(id) {
      const p = State.products.find(x => x.id === id);
      if (!p) return;
      try { await nbRpc("nb2_set_product_active", { p_id: id, p_active: !p.is_active }); await nbLoadProducts(); renderAll(); }
      catch (err) { nbFail(err); }
    }

    async function importSampleProducts() {
      try {
        const n = await nbRpc("nb2_import_products", { p: INITIAL_PRODUCTS.map(({ id, ...rest }) => rest) });
        await nbLoadProducts(); renderAll();
        showNotice(`Đã nạp ${n} sản phẩm mẫu. Hãy kiểm tra giá, tồn kho và số liệu dinh dưỡng trước khi bán.`, `Imported ${n} starter products. Verify prices, stock and nutrition before selling.`);
      } catch (err) { nbFail(err); }
    }

    // ============================================================================
    // V2-D. ĐIỀU HƯỚNG, GIỎ HÀNG, NHẬT KÝ ĂN UỐNG, CHÍNH SÁCH, TÀI KHOẢN, VẼ TRANG
    // ============================================================================

    // Phân tích và đồng bộ hash trên URL (#/policy, #/health, #/orders, #/cart...)
    function nbRouteFromHash() {
      const hash = (window.location.hash || "").replace(/^#\/?/, "").trim();
      if (!hash) return { route: "shop", param: null };
      const parts = hash.split("/");
      if (parts[0] === "products") {
        return { route: "detail", param: parts[1] || null };
      }
      const route = parts[0] || "shop";
      const param = parts[1] || null;
      return { route, param };
    }

    function nbSyncHashRoute() {
      const { route, param } = nbRouteFromHash();
      if (route && route !== State.route) {
        navigate(route, param);
      }
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("hashchange", nbSyncHashRoute);
    }

    function nbPublicRoute(route) { return ["shop", "detail", "compare", "policy"].includes(route); }
    function nbBuyerRoute(route) { return ["cart", "checkout", "orders", "health", "advice", "account", "diary"].includes(route); }
    function nbSellerRoute(route) { return ["manage", "seller_orders", "seller_settings"].includes(route); }

    function navigate(route, param = null) {
      const loggedIn = !!NB_AUTH_USER;
      const isSeller = loggedIn && NB_AUTH_ROLE === "seller";
      const isStaff = loggedIn && NB_AUTH_ROLE === "staff";
      const isBuyer = loggedIn && !isSeller && !isStaff;

      if (!loggedIn && !nbPublicRoute(route)) {
        State.route = "shop"; renderAll();
        nbShowAuthMessage();
        return;
      }
      if ((isSeller || isStaff) && nbBuyerRoute(route) && route !== "account") {
        State.route = "shop"; renderAll();
        showNotice("Chức năng này dành cho Buyer.", "This feature is for Buyer accounts.", true);
        return;
      }
      if (isBuyer && nbSellerRoute(route)) {
        State.route = "shop"; renderAll();
        showNotice("Chức năng này dành cho Seller.", "This feature is for Seller accounts.", true);
        return;
      }
      if (isStaff && route === "seller_settings") {
        State.route = "shop"; renderAll();
        showNotice("Chỉ chủ cửa hàng mới xem được Cài đặt.", "Only the store owner can access Settings.", true);
        return;
      }
      if (isStaff && route === "manage") State.manageTab = "stock";
      if (nbSellerRoute(route)) nbEnsureSellerOps().catch(() => {});
      State.route = route;
      if (route === "detail" && param !== null) {
        State.selectedProductId = Number(param);
        State.detailQuantity = 1;
        nbTrackRecentView(param);
      }
      const targetHash = route === "shop" ? "#/" : ("#/" + route + (param !== null ? "/" + param : ""));
      if (window.location.hash !== targetHash) {
        try { history.replaceState(null, "", targetHash); } catch (e) { window.location.hash = targetHash; }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      renderAll();

      const rootEl = document.getElementById("appRoot");
      if (rootEl) {
        rootEl.classList.remove("nb-view-enter");
        void rootEl.offsetWidth;
        rootEl.classList.add("nb-view-enter");
      }

      const still = fn => () => { if (State.route === route) fn(); };
      if (route === "detail") nbLoadReviews(State.selectedProductId);
      else if (route === "orders") nbLoadOrders().then(still(renderAll));
      else if (route === "seller_orders") (isStaff ? nbLoadOrders() : nbLoadSellerOrdersView()).then(still(renderAll));
      else if (route === "manage") (isStaff ? Promise.all([nbLoadProducts(), nbLoadStockLogs()]) : Promise.all([nbLoadProducts(), nbLoadIngredients(), nbLoadProductCosts()])).then(still(renderAll));
      else if (route === "seller_settings") nbLoadSettings().then(still(renderAll)).then(nbLoadCoupons).then(nbLoadStaff);
      else if (route === "diary") nbLoadDiary();
    }

    function nbGetStorageUid() {
      return (typeof NB_AUTH_USER !== "undefined" && NB_AUTH_USER && NB_AUTH_USER.id) ? String(NB_AUTH_USER.id) : "guest";
    }

    function nbScopedKey(base, uid = nbGetStorageUid()) {
      return base + "_" + (uid || "guest");
    }

    function nbLoadUserScopedStorage(uid = nbGetStorageUid()) {
      try {
        State.cart = JSON.parse(localStorage.getItem(nbScopedKey("nb_cart", uid)) || "{}");
        State.cartSelection = JSON.parse(localStorage.getItem(nbScopedKey("nb_cart_sel", uid)) || "{}");
        State.cartNotes = JSON.parse(localStorage.getItem(nbScopedKey("nb_cart_notes", uid)) || "{}");
        State.wishlist = JSON.parse(localStorage.getItem(nbScopedKey("nb_wish", uid)) || "[]");
        State.coupon = null;
        State.couponInfo = null;
      } catch (e) {
        console.warn("nbLoadUserScopedStorage error:", e);
      }
    }

    function saveCartNote() {
      try {
        localStorage.setItem(nbScopedKey("nb_cart_notes"), JSON.stringify(State.cartNotes || {}));
        localStorage.removeItem("nb_cart_notes");
      } catch (e) { console.warn("saveCartNote error", e); }
    }

    function saveStorage() {
      // Chỉ lưu sở thích cục bộ. Sản phẩm, đơn hàng, hồ sơ đều do máy chủ (Supabase) quản lý.
      try {
        localStorage.setItem("nourish_language", State.language);
        localStorage.setItem(nbScopedKey("nb_cart"), JSON.stringify(State.cart));
        localStorage.setItem(nbScopedKey("nb_cart_sel"), JSON.stringify(State.cartSelection));
        localStorage.setItem(nbScopedKey("nb_cart_notes"), JSON.stringify(State.cartNotes || {}));
        localStorage.setItem(nbScopedKey("nb_wish"), JSON.stringify(State.wishlist));
        localStorage.setItem("nb_recent_views", JSON.stringify(State.recentViews || []));
        localStorage.removeItem("nb_cart");
        localStorage.removeItem("nb_cart_sel");
        localStorage.removeItem("nb_cart_notes");
        localStorage.removeItem("nb_wish");
      } catch (e) { console.warn("localStorage unavailable", e); }
    }

        function nbTriggerCartBump() {
      const btn = document.getElementById("headerCartButton");
      const cnt = document.getElementById("headerCartCount");
      if (btn) {
        btn.classList.remove("nb-cart-bump");
        void btn.offsetWidth;
        btn.classList.add("nb-cart-bump");
        setTimeout(() => btn.classList.remove("nb-cart-bump"), 450);
      }
      if (cnt) {
        cnt.classList.remove("nb-cart-bump", "nb-badge-pop");
        void cnt.offsetWidth;
        cnt.classList.add("nb-badge-pop");
        setTimeout(() => cnt.classList.remove("nb-badge-pop"), 450);
      }
    }

    /**
     * Hiệu ứng Pháo giấy chúc mừng (nbSpawnConfetti)
     * Tạo 18 hạt màu bay tỏa ra theo vận tốc ngẫu nhiên và tự xóa sau 950ms
     */
    function nbSpawnConfetti(originEl) {
      if (typeof window === "undefined" || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      const colors = ["#234d38", "#ea580c", "#16a34a", "#ca8a04", "#be185d"];
      const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      const count = 18;
      for (let i = 0; i < count; i++) {
        const p = document.createElement("div");
        p.className = "fixed pointer-events-none z-[99999]";
        const size = Math.random() * 6 + 6;
        p.style.width = `${size}px`;
        p.style.height = `${size * (Math.random() > 0.5 ? 1 : 1.6)}px`;
        p.style.backgroundColor = colors[i % colors.length];
        p.style.borderRadius = Math.random() > 0.5 ? "9999px" : "2px";
        p.style.left = `${originX}px`;
        p.style.top = `${originY}px`;
        document.body.appendChild(p);

        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const distance = Math.random() * 120 + 70;
        const destX = Math.cos(angle) * distance;
        const destY = Math.sin(angle) * distance + 35;
        const rot = Math.random() * 720 - 360;

        const anim = p.animate([
          { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1 },
          { transform: `translate3d(${destX * 0.6}px, ${destY * 0.4 - 30}px, 0) scale(1.1) rotate(${rot * 0.5}deg)`, opacity: 0.9, offset: 0.4 },
          { transform: `translate3d(${destX}px, ${destY}px, 0) scale(0.4) rotate(${rot}deg)`, opacity: 0 }
        ], {
          duration: 950,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards'
        });

        anim.onfinish = () => p.remove();
        setTimeout(() => { if (p.parentNode) p.remove(); }, 1000);
      }
    }

    /**
     * Kích hoạt IntersectionObserver cuộn xuất hiện mượt (.nb-scroll-reveal)
     */
    function nbInitScrollReveal() {
      if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll(".nb-scroll-reveal").forEach(el => el.classList.add("nb-revealed"));
        return;
      }
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("nb-revealed");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

      document.querySelectorAll(".nb-scroll-reveal:not(.nb-revealed)").forEach(el => observer.observe(el));
    }

    /**
     * Hiệu ứng Bay vào giỏ hàng (Fly-to-Cart)
     * Tạo một ảnh thu nhỏ tròn 44x44px bay từ nút bấm tới icon giỏ hàng header
     */
    function nbFlyToCart(sourceEl, imgUrl) {
      if (window.NB3D && typeof window.NB3D.flyToCart3D === "function") {
        window.NB3D.flyToCart3D(sourceEl, imgUrl, nbTriggerCartBump);
        return;
      }
      if (typeof window === "undefined" || !sourceEl) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        nbTriggerCartBump();
        return;
      }
      const cartBtn = document.getElementById("headerCartButton");
      if (!cartBtn) return;

      const sourceRect = sourceEl.getBoundingClientRect();
      const targetRect = cartBtn.getBoundingClientRect();

      const flyer = document.createElement("img");
      flyer.src = imgUrl || "";
      flyer.alt = "";
      flyer.className = "fixed pointer-events-none rounded-full object-cover border-2 border-white shadow-xl z-[9999]";
      flyer.style.width = "44px";
      flyer.style.height = "44px";

      const startX = sourceRect.left + sourceRect.width / 2 - 22;
      const startY = sourceRect.top + sourceRect.height / 2 - 22;
      const targetX = targetRect.left + targetRect.width / 2 - 22;
      const targetY = targetRect.top + targetRect.height / 2 - 22;

      const dx = targetX - startX;
      const dy = targetY - startY;

      flyer.style.left = startX + "px";
      flyer.style.top = startY + "px";
      flyer.style.transform = "translate3d(0, 0, 0) scale(1)";
      flyer.style.opacity = "1";
      flyer.style.transition = "transform 0.58s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.58s ease";

      document.body.appendChild(flyer);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.18) rotate(360deg)`;
          flyer.style.opacity = "0.15";
        });
      });

      setTimeout(() => {
        flyer.remove();
        nbTriggerCartBump();
      }, 560);
    }

    /**
     * Thêm vào giỏ kèm hiệu ứng bay và phản hồi "✓" xanh trong ~800ms
     */
    function nbAddToCartWithFeedback(btn, id, imgUrl) {
      if (btn) {
        try {
          const rect = btn.getBoundingClientRect();
          const circle = document.createElement("span");
          const size = Math.max(rect.width, rect.height) * 1.2;
          circle.className = "nb-ripple-circle";
          circle.style.width = circle.style.height = `${size}px`;
          circle.style.left = `${(rect.width - size) / 2}px`;
          circle.style.top = `${(rect.height - size) / 2}px`;
          btn.style.position = btn.style.position || "relative";
          btn.style.overflow = "hidden";
          btn.appendChild(circle);
          setTimeout(() => circle.remove(), 600);
        } catch (e) {}
      }

      if (imgUrl && typeof nbFlyToCart === "function") {
        nbFlyToCart(btn, imgUrl);
      }
      addToCart(id, 1);
      try {
        window.dispatchEvent(new CustomEvent("nb:cart-added", { detail: { productId: id, quantity: 1 } }));
      } catch (_) {}

      if (btn && !btn._nbAdding) {
        btn._nbAdding = true;
        const oldHtml = btn.innerHTML;
        const oldCls = btn.className;
        btn.innerHTML = `<span class="inline-flex items-center gap-1 font-bold text-white text-xs sm:text-sm">✓ ${tr("Đã thêm", "Added", "已加入", "담김", "追加済")}</span>`;
        btn.classList.add("!bg-[#16a34a]", "!border-[#16a34a]", "scale-105");
        setTimeout(() => {
          if (btn) {
            btn.innerHTML = oldHtml;
            btn.className = oldCls;
            btn._nbAdding = false;
          }
        }, 850);
      }
    }

    /**
     * Theo dõi các món vừa xem gần nhất (lưu tối đa 6 sản phẩm)
     */
    function nbTrackRecentView(id) {
      if (!id) return;
      const numId = Number(id);
      const cur = (State.recentViews || []).filter(x => Number(x) !== numId);
      State.recentViews = [numId, ...cur].slice(0, 6);
      try {
        localStorage.setItem("nb_recent_views", JSON.stringify(State.recentViews));
      } catch (e) {}
    }

    /**
     * Chuyển đổi nhanh pill ghi chú chế biến từng món trong giỏ hàng
     */
    function nbToggleCartNote(id, noteText) {
      if (!State.cartNotes) State.cartNotes = {};
      let cur = State.cartNotes[id] || "";
      let parts = cur ? cur.split(", ").filter(Boolean) : [];
      if (parts.includes(noteText)) {
        parts = parts.filter(p => p !== noteText);
      } else {
        parts.push(noteText);
      }
      if (parts.length > 0) {
        State.cartNotes[id] = parts.join(", ");
      } else {
        delete State.cartNotes[id];
      }
      saveCartNote();
      renderAll();
    }

    /**
     * Xuất dữ liệu nhật ký ăn uống ra file CSV (UTF-8 BOM)
     */
    function exportDiaryCsv() {
      if (!State.diary || !State.diary.length) {
        showNotice("Ngày này chưa có món ăn nào trong nhật ký để xuất CSV.", "No entries logged for this date to export.", true);
        return;
      }
      const csvCell = v => {
        let s = String(v ?? "").replace(/\r?\n/g, " ");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const lines = [
        ["Ngày", "Bữa ăn", "Tên món", "Số lượng", "Kcal", "Đạm (g)", "Carb (g)", "Béo (g)"].map(csvCell).join(",")
      ];
      const mealTypeLabels = {
        breakfast: "Bữa sáng",
        lunch: "Bữa trưa",
        dinner: "Bữa tối",
        snack: "Bữa phụ"
      };
      State.diary.forEach(r => {
        const mealText = mealTypeLabels[r.meal_type] || r.meal_type || "";
        lines.push([
          csvCell(r.log_date || State.diaryDate),
          csvCell(mealText),
          csvCell(r.name || ""),
          csvCell(r.quantity || 1),
          csvCell(r.kcal || 0),
          csvCell(r.protein_g || 0),
          csvCell(r.carb_g || 0),
          csvCell(r.fat_g || 0)
        ].join(","));
      });
      const csvContent = "\uFEFF" + lines.join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nhat_ky_an_uong_${State.diaryDate || "data"}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(tr("Đã xuất file CSV nhật ký thành công!", "Diary CSV exported successfully!", "饮食日记CSV导出成功！", "식단 일기 CSV 내보내기 완료!", "食事記録CSVのエクスポートが完了しました！"), "success");
    }

    /**
     * Đánh dấu hết hàng trong ngày cho Seller ở Quản lý sản phẩm
     */
    async function markProductSoldOutToday(productId) {
      const p = State.products.find(x => x.id === productId);
      if (!p || p.stock_quantity <= 0) return;
      const name = pname(p);
      const ok = confirm(tr(
        `Bạn có chắc chắn muốn đánh dấu hết hàng hôm nay cho "${name}" không? Toàn bộ số lượng tồn (${p.stock_quantity}) sẽ được điều chỉnh về 0.`,
        `Mark "${name}" as sold out for today? Current stock (${p.stock_quantity}) will be reduced to 0.`,
        `确定要将 "${name}" 标记为今日已售罄吗？当前库存（${p.stock_quantity}）将清零。`,
        `"${name}" 메뉴를 오늘 품절 처리하시겠습니까? 현재 재고(${p.stock_quantity}개)가 0으로 조정됩니다.`,
        `「${name}」を本日売切にしますか？現在の在庫（${p.stock_quantity}点）が0になります。`
      ));
      if (!ok) return;
      try {
        await nbRpc("nb2_adjust_stock", {
          p_product_id: productId,
          p_kind: "loss",
          p_qty: p.stock_quantity,
          p_reason: "Hết món trong ngày"
        });
        await Promise.all([nbLoadProducts(), nbLoadStockLogs()]);
        State.lastUpdatedProductId = productId;
        renderAll();
        setTimeout(() => {
          if (State.lastUpdatedProductId === productId) {
            State.lastUpdatedProductId = 0;
            renderAll();
          }
        }, 2000);
        showToast(tr(`Đã đánh dấu "${name}" hết món hôm nay!`, `Marked "${name}" sold out today!`, `已将 "${name}" 标记为今日售罄！`, `"${name}" 오늘 품절 처리 완료!`, `「${name}」を本日売切に設定しました！`), "info");
      } catch (err) {
        console.error("Lỗi khi điều chỉnh hết món:", err);
        showNotice("Không thể cập nhật trạng thái hết món.", "Could not mark as sold out.", true);
      }
    }

    /**
     * Hiệu ứng ăn mừng đạt Freeship (Sparkle Burst)
     * Tạo 8-10 hạt chấm màu xanh lá/cam nhỏ bung nhẹ xung quanh banner trong 1s
     */
    function nbSparkleBurst(targetEl) {
      if (!targetEl || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      const rect = targetEl.getBoundingClientRect();
      const count = 10;
      const colors = ['#234d38', '#4ade80', '#ea580c', '#f59e0b', '#10b981', '#16a34a'];
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const container = document.createElement('div');
      container.className = 'pointer-events-none fixed inset-0 z-[9999] overflow-hidden';
      document.body.appendChild(container);

      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        const size = Math.floor(Math.random() * 4) + 6;
        const angle = (i / count) * 2 * Math.PI + (Math.random() * 0.4 - 0.2);
        const dist = 50 + Math.random() * 40;
        const endX = Math.cos(angle) * dist;
        const endY = Math.sin(angle) * dist;
        const color = colors[i % colors.length];

        dot.style.position = 'fixed';
        dot.style.left = centerX + 'px';
        dot.style.top = centerY + 'px';
        dot.style.width = size + 'px';
        dot.style.height = size + 'px';
        dot.style.borderRadius = '50%';
        dot.style.backgroundColor = color;
        dot.style.boxShadow = `0 0 8px ${color}88`;
        dot.style.transform = 'translate(-50%, -50%) scale(0.5)';
        dot.style.opacity = '1';
        dot.style.transition = 'transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.85s ease';
        dot.style.pointerEvents = 'none';

        container.appendChild(dot);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            dot.style.transform = `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(1.2)`;
            dot.style.opacity = '0';
          });
        });
      }

      setTimeout(() => {
        container.remove();
      }, 1000);
    }

    function addToCart(id, qty) {
      const p = State.products.find(x => x.id === id);
      if (State.demo) { showNotice("Cửa hàng đang ở chế độ xem thử, chưa đặt mua được.", "The shop is in preview mode; ordering is not available yet.", true); return; }
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") { showNotice("Tài khoản chủ cửa hàng không đặt mua được. Hãy dùng tài khoản khách để thử mua hàng.", "Seller accounts cannot place orders. Use a buyer account to test purchasing.", true); return; }
      if (!p || !p.is_active || isSample(p) || p.stock_quantity <= 0 || nbExpiryInfo(p).status === "expired") {
        showNotice("Sản phẩm này không thể đặt mua (mẫu, hết hạn hoặc hết hàng).", "This item cannot be purchased (sample, expired or out of stock).", true);
        return;
      }
      const cur = State.cart[id] || 0;
      if (cur >= p.stock_quantity) { showNotice("Bạn đã chọn hết số lượng còn trong kho.", "You already have all remaining stock in your bag.", true); return; }
      const isNewInCart = !(id in State.cart) || !State.cart[id];
      State.cart[id] = Math.min(p.stock_quantity, cur + qty);
      if (isNewInCart || State.cartSelection[id] === undefined) State.cartSelection[id] = true;
      saveStorage();
      renderAll();
      showNotice(`Đã thêm "${p.name_vi}" vào giỏ hàng.`, `Added "${p.name_en}" to your bag.`);
      showToast(tr(`Đã thêm "${pname(p)}" vào giỏ hàng`, `Added "${pname(p)}" to bag`, `已加入购物车："${pname(p)}"`), "success");
      nbTriggerCartBump();
    }

    function updateCartQty(id, delta) {
      const p = State.products.find(x => x.id === Number(id));
      let next = (State.cart[id] || 0) + delta;
      if (p) next = Math.min(next, p.stock_quantity);
      if (next <= 0) { delete State.cart[id]; delete State.cartSelection[id]; }
      else State.cart[id] = next;
      saveStorage();
      renderAll();
      if (window.NB3D && typeof window.NB3D.pulseCartVisual === "function") {
        window.NB3D.pulseCartVisual(delta);
      }
    }

    // ---- Nhật ký ăn uống --------------------------------------------------------
    async function nbLoadDiary() {
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) return;
      if (!State.diaryDate) State.diaryDate = nbTodayVN();
      const dEnd = State.diaryDate;
      const dObj = new Date(dEnd + "T00:00:00Z");
      dObj.setUTCDate(dObj.getUTCDate() - 6);
      const dStart = dObj.toISOString().slice(0, 10);

      const { data, error } = await NB_SUPABASE.from("nb2_food_log").select("*")
        .gte("log_date", dStart)
        .lte("log_date", dEnd)
        .order("id", { ascending: true });
      if (error) { console.error("Không tải được nhật ký:", error); return; }
      const allLogs = data || [];
      State.diary7Days = allLogs;
      State.diary = allLogs.filter(r => r.log_date === State.diaryDate);
      if (State.route === "diary") renderAll();
    }

    async function nbAddDiary(entry) {
      if (!NB_AUTH_USER) return;
      const row = { user_id: NB_AUTH_USER.id, log_date: State.diaryDate || nbTodayVN(), ...entry };
      const { error } = await NB_SUPABASE.from("nb2_food_log").insert(row);
      if (error) { nbFail(error); return; }
      await nbLoadDiary();
      showNotice("Đã thêm vào nhật ký.", "Added to your diary.");
    }

    function nbDefaultMealByHour() {
      const d = new Date();
      const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
      const vnDate = new Date(utc + (7 * 3600000));
      const h = vnDate.getHours();
      if (h < 10) return "breakfast";
      if (h < 14) return "lunch";
      if (h < 17) return "snack";
      return "dinner";
    }

    function diaryFromProduct(id) {
      const p = State.products.find(x => x.id === Number(id));
      if (!p) return;
      if (p.calories_kcal === null) { showNotice("Món này chưa có dữ liệu dinh dưỡng; hãy nhập tay ở form bên dưới.", "This item has no nutrition data; please enter it manually below.", true); return; }
      nbAddDiary({
        meal_type: nbDefaultMealByHour(),
        name: trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja) || p.name_vi, product_id: p.id, quantity: 1,
        kcal: Number(p.calories_kcal) || 0, protein_g: Number(p.protein_g) || 0,
        carb_g: Number(p.carbohydrate_g) || 0, fat_g: Number(p.fat_g) || 0
      });
    }

    function diaryCustom(e) {
      e.preventDefault();
      const v = id => (document.getElementById(id).value || "").trim();
      const n = id => Math.max(0, Number(v(id)) || 0);
      const name = v("dy_name");
      if (!name) return;
      const mealType = (document.getElementById("dy_meal") || {}).value || "lunch";
      nbAddDiary({ meal_type: mealType,  name: name.slice(0, 200), product_id: null, quantity: Math.min(99, Math.max(0.25, Number(v("dy_qty")) || 1)), kcal: n("dy_kcal"), protein_g: n("dy_pro"), carb_g: n("dy_carb"), fat_g: n("dy_fat") });
    }

    async function deleteDiary(id) {
      const { error } = await NB_SUPABASE.from("nb2_food_log").delete().eq("id", id);
      if (error) { nbFail(error); return; }
      await nbLoadDiary();
    }

    async function updateDiaryEntryQty(id, delta) {
      const row = State.diary.find(r => Number(r.id) === Number(id));
      if (!row) return;
      const nextQty = Math.round(((Number(row.quantity) || 1) + delta) * 100) / 100;
      if (nextQty <= 0) {
        return deleteDiary(id);
      }
      if (NB_SUPABASE_READY && NB_SUPABASE && NB_AUTH_USER) {
        const { error } = await NB_SUPABASE.from("nb2_food_log")
          .update({ quantity: Math.min(99, nextQty) })
          .eq("id", id)
          .eq("user_id", NB_AUTH_USER.id);
        if (error) { nbFail(error); return; }
        await nbLoadDiary();
      } else {
        row.quantity = Math.min(99, nextQty);
        renderAll();
      }
    }


    function setDiaryDate(v) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
      State.diaryDate = v > nbTodayVN() ? nbTodayVN() : v;
      nbLoadDiary();
    }
    function shiftDiaryDate(delta) {
      const d = new Date((State.diaryDate || nbTodayVN()) + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() + delta);
      setDiaryDate(d.toISOString().slice(0, 10));
    }

    async function copyYesterdayDiary() {
      if (!NB_AUTH_USER || !NB_SUPABASE_READY) return;
      const curDate = State.diaryDate || nbTodayVN();
      const d = new Date(curDate + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() - 1);
      const prevDate = d.toISOString().slice(0, 10);
      try {
        const { data, error } = await NB_SUPABASE.from("nb2_food_log")
          .select("*")
          .eq("user_id", NB_AUTH_USER.id)
          .eq("log_date", prevDate);
        if (error) throw error;
        if (!data || !data.length) {
          showNotice(tr("Ngày hôm trước chưa có món ăn nào được ghi.", "No food entries found for the previous day.", "前一天没有记录的饮食。", "전날 기록된 식단이 없습니다.", "前日の食事記録がありません。"));
          return;
        }
        const rows = data.map(r => ({
          user_id: NB_AUTH_USER.id,
          log_date: curDate,
          name: r.name,
          product_id: r.product_id,
          meal_type: r.meal_type || "lunch",
          quantity: Number(r.quantity) || 1,
          kcal: Number(r.kcal || r.calories_kcal) || 0,
          protein_g: Number(r.protein_g) || 0,
          carb_g: Number(r.carb_g || r.carbohydrate_g) || 0,
          fat_g: Number(r.fat_g) || 0
        }));
        const { error: insErr } = await NB_SUPABASE.from("nb2_food_log").insert(rows);
        if (insErr) throw insErr;
        await nbLoadDiary();
        renderAll();
        showToast(trf(
          `Đã chép ${rows.length} món từ hôm trước (${prevDate}) sang hôm nay!`,
          `Copied ${rows.length} items from previous day (${prevDate}) to today!`,
          `已复制前一天 (${prevDate}) 的 ${rows.length} 道餐食到今天！`,
          `전날(${prevDate}) 식단 ${rows.length}개를 오늘로 복사했습니다!`,
          `前日 (${prevDate}) の ${rows.length} 品を今日にコピーしました！`
        ), "success");
      } catch (e) {
        console.warn("copyYesterdayDiary error:", e);
        showNotice(tr("Không thể sao chép nhật ký: ", "Failed to copy diary: ", "无法复制日记：", "다이어리 복사 실패: ", "記録をコピーできませんでした: ") + (e.message || e));
      }
    }


    function nbGetWaterMl(dateStr) {
      const d = dateStr || State.diaryDate || nbTodayVN();
      return Math.max(0, Number(localStorage.getItem("nb_water_" + d) || 0));
    }
    function nbAddWaterMl(deltaMl) {
      const d = State.diaryDate || nbTodayVN();
      const next = Math.max(0, Math.min(6000, nbGetWaterMl(d) + deltaMl));
      try { localStorage.setItem("nb_water_" + d, String(next)); } catch(e) {}
      renderAll();
    }

    function renderDiary() {
      if (!State.diaryDate) State.diaryDate = nbTodayVN();
      const rows = State.diary;
      const tot = rows.reduce((a, r) => { const q = Number(r.quantity) || 1; a.kcal += Number(r.kcal) * q; a.pro += Number(r.protein_g) * q; a.carb += Number(r.carb_g) * q; a.fat += Number(r.fat_g) * q; return a; }, { kcal: 0, pro: 0, carb: 0, fat: 0 });
      const h = State.health || {};
      const target = Number(h.target) || null;
      const proTarget = h.weight ? Math.round(Number(h.weight) * ({ lose: 1.4, keep: 1.0, gain: 1.8 }[h.goal] || 1.0)) : null;
      const bar = (label, cur, goal, unit) => {
        const pct = goal ? Math.min(100, Math.round(cur / goal * 100)) : 0;
        const over = goal && cur > goal * 1.1;
        return `<div><div class="flex justify-between text-xs"><span class="font-semibold text-[#234d38]">${label}</span><span class="text-[#526348] font-medium tabular-nums">${Math.round(cur)}${goal ? " / " + goal : ""} ${unit}</span></div>
          <div class="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#e3e7da]"><div class="h-full rounded-full ${over ? "bg-amber-500" : "bg-[#234d38]"} transition-all duration-500 nb-bar-grow" style="width:${goal ? pct : 0}%; transition-timing-function: var(--nb-ease, cubic-bezier(0.22, 1, 0.36, 1));"></div></div></div>`;
      };
      // Món trong các đơn đã giao gần đây: thêm vào nhật ký bằng một lần bấm
      const recent = [];
      const seen = new Set();
      State.orders.filter(o => o.status === "delivered").forEach(o => o.items.forEach(i => {
        const p = State.products.find(x => x.id === Number(i.id));
        if (p && !seen.has(p.id) && p.calories_kcal !== null) { seen.add(p.id); recent.push(p); }
      }));
      const inp = (id, label, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>`;
      return `
    <section class="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
      <h1 class="text-3xl font-medium text-[#234d38]">${nbSvg('book')} ${nbT("Nhật ký ăn uống", "Food diary")}</h1>
      <p class="mt-2 text-sm text-[#526348]">${nbT("Ghi lại bữa ăn trong ngày và so với mục tiêu bạn đã lưu ở trang BMI/TDEE.", "Log what you eat and compare it to the goal saved in the BMI/TDEE tool.")}</p>

      <!-- Thẻ tóm tắt tổng kết hôm nay (3D Spatial Glass Card + Vòng tiến độ nổi khối) -->
      ${(() => {
        const dayCount = rows.length;
        const dayKcal = tot.kcal;
        const targetPct = target ? Math.round(dayKcal / target * 100) : null;
        const ringColor = targetPct === null ? "#648358" : targetPct > 110 ? "#dc2626" : targetPct >= 85 ? "#ea580c" : "#16a34a";
        const ringGlow = targetPct === null ? "rgba(35,77,56,0.2)" : targetPct > 110 ? "rgba(220,38,38,0.28)" : targetPct >= 85 ? "rgba(234,88,12,0.26)" : "rgba(22,163,74,0.26)";
        return `
          <div class="nb-glass-card nb-specular-edge mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-3xl border border-[#234d38]/10 bg-[#fafaf5] p-4 sm:p-5">
            <div class="nb-metric-card-3d rounded-2xl p-4 flex flex-col justify-center">
              <p class="text-xs font-medium text-[#526348]">${nbT("Số món đã ghi", "Items logged", "已记录菜品")}</p>
              <p class="mt-1.5 text-2xl font-bold text-[#234d38] font-heading tabular-nums"><span data-nb-animate-num="${dayCount}" data-nb-decimals="0">${dayCount}</span> <span class="text-xs font-normal text-[#526348]">${nbT("món", "items", "道")}</span></p>
            </div>
            <div class="nb-spatial-ring-card rounded-2xl p-4 flex items-center gap-3.5" style="--nb-ring-glow:${ringGlow}">
              ${nbSpatialRingSvg(targetPct ?? 0, ringColor, ringGlow, targetPct !== null ? `${targetPct}%` : "—", "Kcal")}
              <div class="min-w-0">
                <p class="text-xs font-medium text-[#526348]">${nbT("Tiến độ Kcal hôm nay", "Today's Kcal Progress", "今日热量进度")}</p>
                <p class="mt-1 text-sm font-bold text-[#173727] tabular-nums">${target ? `<span data-nb-animate-num="${Math.round(dayKcal)}" data-nb-decimals="0">${Math.round(dayKcal)}</span> / ${target}` : nbT("Chưa đặt mục tiêu", "No goal set", "未设目标")}</p>
              </div>
            </div>
            <div class="nb-metric-card-3d flex flex-col justify-center rounded-2xl p-4">
              <p class="text-xs font-medium text-[#526348]">${nbT("Chỉ số dinh dưỡng", "Health profile", "健康画像")}</p>
              <button data-nb-magnetic onclick="navigate('health')" class="nb-tactile-btn mt-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#234d38] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#193c2a] cursor-pointer">
                ${nbSvg('scale', 'size-3.5')} ${nbT("Tính lại BMI/TDEE", "Recalculate BMI/TDEE", "重新测算 BMI/TDEE")}
              </button>
            </div>
          </div>
        `;
      })()}

      <div class="mt-5 flex flex-wrap items-center gap-2">
        <button onclick="shiftDiaryDate(-1)" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#dce2d4] bg-white px-4 py-2 text-sm hover:bg-[#edf2e7] transition-colors" aria-label="prev">←</button>
        <input type="date" value="${esc(State.diaryDate)}" max="${nbTodayVN()}" onchange="setDiaryDate(this.value)" class="min-h-[44px] rounded-full border border-[#dce2d4] bg-white px-4 py-2 text-sm">
        <button onclick="shiftDiaryDate(1)" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#dce2d4] bg-white px-4 py-2 text-sm hover:bg-[#edf2e7] transition-colors" aria-label="next">→</button>
        <button type="button" onclick="copyYesterdayDiary()" class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#234d38] bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">
          ${nbSvg("copy", "size-3.5")} ${tr("Sao chép từ hôm qua", "Copy from yesterday", "复制昨日饮食", "어제 식단 복사", "昨日の記録をコピー")}
        </button>
        <button type="button" onclick="exportDiaryCsv()" class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#234d38] bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">
          ${nbSvg("printer", "size-3.5")} ${tr("Xuất CSV", "Export CSV", "导出CSV", "CSV 내보내기", "CSVエクスポート")}
        </button>
      </div>
      <!-- Biểu đồ cột mini 7 ngày gần nhất so sánh với mục tiêu TDEE -->
      ${(() => {
        const curDateStr = State.diaryDate || nbTodayVN();
        const days = [];
        const dObj = new Date(curDateStr + "T00:00:00Z");
        for (let i = 6; i >= 0; i--) {
          const d = new Date(dObj);
          d.setUTCDate(d.getUTCDate() - i);
          const iso = d.toISOString().slice(0, 10);
          const label = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
          const dayRows = (State.diary7Days || []).filter(r => r.log_date === iso);
          const sumKcal = (dayRows.length ? dayRows : (iso === State.diaryDate ? State.diary : [])).reduce((acc, r) => acc + (Number(r.kcal) || 0) * (Number(r.quantity) || 1), 0);
          days.push({ iso, label, kcal: Math.round(sumKcal), isCur: iso === State.diaryDate });
        }
        const maxVal = Math.max(target || 2000, ...days.map(d => d.kcal), 1000);
        const targetPct = target ? Math.min(95, Math.round((target / maxVal) * 100)) : null;

        return `
          <div class="mt-5 rounded-2xl border border-[#dce2d4] bg-white p-5 shadow-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 class="text-sm font-bold text-[#234d38] flex items-center gap-1.5 font-heading">
                  ${nbSvg("chart", "size-4 text-[#234d38]")}
                  <span>${tr("Xu hướng năng lượng 7 ngày gần nhất", "7-Day Calorie Trend", "近7天卡路里摄入趋势", "최근 7일 칼로리 추이", "直近7日間の摂取カロリー推移")}</span>
                </h3>
                <p class="text-xs text-[#526348] mt-0.5">${target ? tr(`Đường nét đứt màu cam là mục tiêu ${target} kcal/ngày`, `Dashed orange line is your ${target} kcal/day target`, `橙色虚线为您设定的 ${target} kcal/日 目标`) : tr("Chưa lưu mục tiêu TDEE hàng ngày", "No daily TDEE target set")}</p>
              </div>
              <span class="text-xs font-semibold text-[#526348]">${tr("Bấm cột để xem ngày đó", "Click a bar to view date", "点击柱状图切换日期")}</span>
            </div>

            <div class="relative h-44 pt-6 pb-6 flex items-end justify-between gap-2 border-b border-[#e3e7da]">
              ${targetPct !== null ? `
                <div class="absolute left-0 right-0 border-b-2 border-dashed border-[#ea580c]/60 pointer-events-none z-10" style="bottom: calc(24px + ${targetPct * 0.9}%);">
                  <span class="absolute right-0 -top-4 text-[10px] font-bold text-[#ea580c] bg-white/90 px-1 rounded shadow-2xs">${target} kcal</span>
                </div>
              ` : ""}

              ${days.map(d => {
                const hPct = Math.min(100, Math.round((d.kcal / maxVal) * 100));
                const isOver = target && d.kcal > target * 1.1;
                const barColor = d.isCur 
                  ? (isOver ? 'bg-[#ea580c]' : 'bg-[#234d38]') 
                  : (isOver ? 'bg-amber-400 hover:bg-amber-500' : (d.kcal > 0 ? 'bg-[#557448] hover:bg-[#234d38]' : 'bg-[#e5eadf]'));
                return `
                  <div class="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group" onclick="setDiaryDate('${d.iso}')" title="${d.iso}: ${d.kcal} kcal">
                    <span class="text-[10px] font-semibold text-[#526348] mb-1 group-hover:text-[#234d38] transition-colors">${d.kcal > 0 ? d.kcal : ""}</span>
                    <div class="w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${barColor} ${d.isCur ? 'ring-2 ring-offset-1 ring-[#234d38]' : ''}" style="height: ${Math.max(6, hPct * 0.9)}%"></div>
                    <span class="absolute bottom-0 text-[11px] ${d.isCur ? 'font-bold text-[#234d38]' : 'text-[#8c9488]'} mt-1.5">${d.label}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      })()}

      <div class="nb-glass-card nb-specular-edge mt-5 grid grid-cols-1 gap-4 rounded-3xl border border-[#dce2d4] bg-white/90 p-6 sm:grid-cols-2">
        ${bar(nbT("Năng lượng", "Energy"), tot.kcal, target, "kcal")}
        ${bar(nbT("Chất đạm", "Protein"), tot.pro, proTarget, "g")}
        ${bar(nbT("Tinh bột", "Carbs"), tot.carb, null, "g")}
        ${bar(nbT("Chất béo", "Fat"), tot.fat, null, "g")}
        ${target ? "" : `<p class="text-xs text-[#526348] sm:col-span-2">${nbT("Chưa có mục tiêu kcal. Hãy tính và lưu hồ sơ ở trang “Tính BMI & TDEE”.", "No calorie goal yet. Calculate and save your profile in the “Health tools” page.")} <a href="#/health" onclick="navigate('health')" class="font-semibold underline">${nbT("Mở công cụ", "Open tool")}</a></p>`}
      </div>

      <!-- Khối Theo dõi nước uống hằng ngày (Daily Water Tracker) -->
      ${(() => {
        const curWater = nbGetWaterMl(State.diaryDate);
        const waterGoalMl = State.health && State.health.weight ? Math.round(Number(State.health.weight) * 33) : 2000;
        const waterPct = Math.min(100, Math.round((curWater / waterGoalMl) * 100));
        const cups = (curWater / 250).toFixed(1);
        return `
          <div class="nb-glass-card nb-specular-edge mt-4 rounded-3xl border border-sky-200 bg-sky-50/80 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div class="flex items-center gap-2">
                <span class="flex size-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  ${nbSvg('droplet', 'size-5')}
                </span>
                <div>
                  <h3 class="text-sm font-bold text-[#234d38] font-heading">${tr("Lượng nước uống trong ngày", "Daily Water Intake", "每日饮水记录", "하루 수분 섭취량", "本日の水分摂取量")}</h3>
                  <p class="text-xs text-[#526348]">${tr("Mục tiêu khuyến nghị theo cân nặng", "Recommended target by body weight", "根据体重推荐的健康饮水量", "체중 기준 권장 목표", "体重に基づく推奨目標")}</p>
                </div>
              </div>
              <div class="text-right">
                <span class="text-base font-extrabold text-sky-700 tabular-nums">${curWater}</span>
                <span class="text-xs font-semibold text-[#526348] tabular-nums"> / ${waterGoalMl} ml (${cups} ${tr("cốc", "cups", "杯", "잔", "杯")})</span>
                <span class="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800 tabular-nums">${waterPct}%</span>
              </div>
            </div>

            <!-- Thanh tiến trình nước -->
            <div class="h-3 w-full overflow-hidden rounded-full bg-sky-100/80 border border-sky-200/50">
              <div class="h-full rounded-full bg-gradient-to-r from-sky-400 to-sky-600 transition-all duration-500 nb-bar-grow shadow-2xs" style="width: ${waterPct}%; transition-timing-function: var(--nb-ease, cubic-bezier(0.22, 1, 0.36, 1));"></div>
            </div>

            <!-- Nút cộng trừ nước nhanh -->
            <div class="mt-3.5 flex flex-wrap items-center gap-2">
              <button type="button" onclick="nbAddWaterMl(250)" class="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-sky-300 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 active:scale-95 transition-all shadow-xs">
                + 250ml (${tr("1 cốc", "1 cup", "1杯", "1잔", "1杯")})
              </button>
              <button type="button" onclick="nbAddWaterMl(500)" class="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-sky-300 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 active:scale-95 transition-all shadow-xs">
                + 500ml (${tr("1 chai", "1 bottle", "1瓶", "1병", "1本")})
              </button>
              <button type="button" onclick="nbAddWaterMl(-250)" class="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#dce2d4] bg-white px-3 py-1.5 text-xs font-medium text-[#526348] hover:bg-[#f4f6f0] active:scale-95 transition-all">
                − 250ml
              </button>
            </div>
          </div>
        `;
      })()}

      <!-- Gợi ý món ăn bù đắp dinh dưỡng còn thiếu hôm nay -->
      ${(() => {
        if (!target) return "";
        const remainKcal = Math.round(target - tot.kcal);
        if (remainKcal < 100 || remainKcal > 1500) return "";
        const userAllergens = nbUserAllergens();
        const cand = State.products
          .filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && nbExpiryInfo(p).status !== "expired" && p.calories_kcal > 0 && p.calories_kcal <= remainKcal + 80)
          .filter(p => {
            const pa = nbAllergens(p);
            return !userAllergens.some(a => pa.includes(a));
          })
          .sort((a, b) => {
            const diffA = Math.abs(remainKcal - a.calories_kcal);
            const diffB = Math.abs(remainKcal - b.calories_kcal);
            if (Math.abs(diffA - diffB) > 50) return diffA - diffB;
            return (b.protein_g || 0) - (a.protein_g || 0);
          })
          .slice(0, 3);
        if (!cand.length) return "";
        return `
          <div class="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6 shadow-xs">
            <div class="flex items-center justify-between gap-2 mb-3">
              <div class="flex items-center gap-2">
                <span class="flex size-8 items-center justify-center rounded-xl bg-emerald-100 text-[#234d38]">
                  ${nbSvg("sparkles", "size-4 text-[#234d38]")}
                </span>
                <div>
                  <h3 class="text-sm font-bold text-[#234d38] font-heading">
                    ${tr("Gợi ý món ăn bù đắp năng lượng còn thiếu hôm nay", "Suggested meals to meet your calorie goal", "今日热量缺口补充推荐", "오늘 부족한 칼로리 맞춤 추천 메뉴", "本日のおすすめエネルギー補給メニュー")}
                  </h3>
                  <p class="text-xs text-[#526348]">
                    ${tr("Bạn còn thiếu khoảng", "You need about", "您还需要约", "약", "あと約")} <b class="text-[#ea580c]">${remainKcal} kcal</b> ${tr("để đạt mục tiêu trong ngày", "to reach today's target", "达到今日目标", "더 섭취하여 목표 달성", "で本日の目標達成")}
                  </p>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${cand.map(p => `
                <div class="flex flex-col justify-between rounded-xl border border-[#dce2d4] bg-white p-3 shadow-2xs hover:shadow-sm transition-shadow">
                  <div class="flex items-center gap-3">
                    <img src="${imgSrc(p, 'thumb')}" alt="${pname(p)}" class="size-14 rounded-lg object-cover shrink-0 bg-[#f4f6f0]">
                    <div class="min-w-0 flex-1">
                      <div class="text-xs font-bold text-[#234d38] truncate">${esc(pname(p))}</div>
                      <div class="mt-0.5 text-[11px] text-[#526348] flex items-center gap-2">
                        <span class="font-bold text-[#ea580c]">${p.calories_kcal} kcal</span>
                        <span>·</span>
                        <span>${p.protein_g}g ${tr("đạm", "protein", "蛋白质", "단백질", "タンパク質")}</span>
                      </div>
                      <div class="text-xs font-extrabold text-[#234d38] mt-0.5">${money(nbExpiryInfo(p).effectivePrice)}</div>
                    </div>
                  </div>
                  <div class="mt-2.5 pt-2 border-t border-[#f0f3e8] flex items-center gap-1.5">
                    <button type="button" onclick="diaryFromProduct(${p.id})" class="flex-1 inline-flex min-h-[32px] items-center justify-center rounded-lg bg-[#f4f6f0] px-2 py-1 text-[11px] font-semibold text-[#234d38] hover:bg-[#e8f5e9] transition-colors cursor-pointer">
                      + ${tr("Ghi nhật ký", "Log diary", "记录日记", "식단 기록", "日記に記録")}
                    </button>
                    <button type="button" onclick="addToCart(${p.id}, 1)" class="inline-flex min-h-[32px] items-center justify-center rounded-lg bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#193a2a] transition-colors cursor-pointer">
                      + ${tr("Đặt mua", "Order", "购买", "주문", "注文")}
                    </button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      })()}

      <h2 class="mt-8 text-lg font-semibold text-[#234d38]">${nbT("Đã ăn hôm nay", "Eaten")}</h2>
      ${(() => {
        if (!rows.length) {
          return `<p class="mt-3 text-sm text-[#526348]">${nbT("Chưa ghi món nào cho ngày này.", "Nothing logged for this day.")}</p>`;
        }
        const mealGroups = [
          { id: "breakfast", label: tr("Bữa sáng", "Breakfast", "早餐", "아침", "朝食"), badgeCls: "bg-amber-100 text-amber-800" },
          { id: "lunch", label: tr("Bữa trưa", "Lunch", "午餐", "점심", "昼食"), badgeCls: "bg-emerald-100 text-emerald-800" },
          { id: "snack", label: tr("Bữa xế / Bữa phụ", "Snack", "加餐", "간식", "間食"), badgeCls: "bg-purple-100 text-purple-800" },
          { id: "dinner", label: tr("Bữa tối", "Dinner", "晚餐", "저녁", "夕食"), badgeCls: "bg-blue-100 text-blue-800" },
          { id: "other", label: tr("Bữa khác", "Other meal", "其他", "기타", "その他"), badgeCls: "bg-gray-100 text-gray-800" }
        ];

        return `
          <div class="mt-4 space-y-4">
            ${mealGroups.map(g => {
              const gRows = rows.filter(r => (r.meal_type || "other") === g.id || (g.id === "other" && !["breakfast", "lunch", "snack", "dinner"].includes(r.meal_type)));
              if (!gRows.length) return "";
              const gKcal = gRows.reduce((sum, r) => sum + Math.round((Number(r.kcal) || 0) * (Number(r.quantity) || 1)), 0);
              const gPro = gRows.reduce((sum, r) => sum + ((Number(r.protein_g) || 0) * (Number(r.quantity) || 1)), 0);
              const gCarb = gRows.reduce((sum, r) => sum + ((Number(r.carb_g) || 0) * (Number(r.quantity) || 1)), 0);
              const gFat = gRows.reduce((sum, r) => sum + ((Number(r.fat_g) || 0) * (Number(r.quantity) || 1)), 0);

              return `
                <div class="rounded-2xl border border-[#dce2d4] bg-[#fafbf7] p-3.5 sm:p-4 shadow-2xs">
                  <div class="flex items-center justify-between border-b border-[#e5eadd] pb-2.5 mb-2.5">
                    <div class="flex items-center gap-2">
                      <span class="rounded-lg px-2.5 py-1 text-xs font-bold ${g.badgeCls}">${g.label}</span>
                      <span class="text-xs text-[#526348]">(${gRows.length} ${tr("món", "items", "道")})</span>
                    </div>
                    <div class="text-right">
                      <span class="text-sm font-bold text-[#ea580c]">${gKcal} kcal</span>
                      <span class="hidden sm:inline-block ml-2 text-xs text-[#526348]">(${Math.round(gPro)}g P · ${Math.round(gCarb)}g C · ${Math.round(gFat)}g F)</span>
                    </div>
                  </div>
                  <ul class="space-y-2">
                    ${gRows.map(r => `
                      <li class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e7da] bg-white px-3.5 py-2.5 text-sm">
                        <div>
                          <b>${esc(r.name)}</b> <span class="text-xs font-semibold text-[#ea580c]">× ${Number(r.quantity)}</span>
                          <span class="block text-xs text-[#526348]">${Math.round(Number(r.kcal) * Number(r.quantity))} kcal · ${Math.round(Number(r.protein_g) * Number(r.quantity))}g ${nbT("đạm", "protein")} · ${Math.round(Number(r.carb_g) * Number(r.quantity))}g carb · ${Math.round(Number(r.fat_g) * Number(r.quantity))}g ${nbT("béo", "fat")}</span>
                        </div>
                        <div class="flex items-center gap-1.5">
                          <button type="button" onclick="updateDiaryEntryQty(${Number(r.id)}, -0.5)" class="inline-flex size-8 items-center justify-center rounded-lg border border-[#dce2d4] bg-[#f4f6f0] text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer" title="-0.5">−0.5</button>
                          <button type="button" onclick="updateDiaryEntryQty(${Number(r.id)}, 0.5)" class="inline-flex size-8 items-center justify-center rounded-lg border border-[#dce2d4] bg-[#f4f6f0] text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer" title="+0.5">+0.5</button>
                          <button type="button" onclick="deleteDiary(${Number(r.id)})" class="inline-flex min-h-[36px] items-center px-2.5 text-xs text-red-700 hover:underline cursor-pointer">${nbSvg('trash')} ${nbT("Xóa", "Remove")}</button>
                        </div>
                      </li>
                    `).join("")}
                  </ul>
                </div>
              `;
            }).join("")}
          </div>
        `;
      })()}

      ${recent.length ? `<h2 class="mt-8 text-lg font-semibold text-[#234d38]">${nbSvg('bag')} ${nbT("Từ các đơn đã giao của bạn", "From your delivered orders")}</h2>
        <div class="mt-3 flex flex-wrap gap-2">${recent.slice(0, 12).map(p => `<button onclick="diaryFromProduct(${p.id})" class="inline-flex min-h-[44px] items-center rounded-full border border-[#b9c9aa] bg-white px-4 py-2 text-xs font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors">+ ${pname(p)} (${fmtNum(p.calories_kcal)} kcal)</button>`).join("")}</div>` : ""}

      <h2 class="mt-8 text-lg font-semibold text-[#234d38]">${nbT("Thêm món khác", "Add something else")}</h2>
      <form onsubmit="diaryCustom(event)" class="mt-3 grid grid-cols-2 items-end gap-3 rounded-2xl border border-[#dce2d4] bg-white p-5 sm:grid-cols-7">
        <div class="col-span-2">${inp("dy_name", nbT("Tên món *", "Food name *"), "required maxlength=200")}</div>
        <div>
          <label class="mb-1 block text-xs font-medium">${tr("Bữa ăn", "Meal", "餐别", "식사", "食事")}</label>
          <select id="dy_meal" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] bg-white px-2.5 py-2 text-xs text-[#234d38] focus:outline-none focus:border-[#234d38]">
            <option value="breakfast">${tr("Bữa sáng", "Breakfast", "早餐", "아침", "朝食")}</option>
            <option value="lunch" selected>${tr("Bữa trưa", "Lunch", "午餐", "점심", "昼食")}</option>
            <option value="dinner">${tr("Bữa tối", "Dinner", "晚餐", "저녁", "夕食")}</option>
            <option value="snack">${tr("Bữa phụ", "Snack", "加餐", "간식", "間食")}</option>
          </select>
        </div>
        ${inp("dy_qty", nbT("Số phần", "Portions"), 'type="number" min="0.25" max="99" step="0.25" value="1"')}
        ${inp("dy_kcal", "kcal", 'type="number" min="0" max="10000" step="any" required')}
        ${inp("dy_pro", nbT("Đạm (g)", "Protein (g)"), 'type="number" min="0" max="1000" step="any"')}
        ${inp("dy_carb", nbT("Tinh bột (g)", "Carbs (g)"), 'type="number" min="0" max="1000" step="any"')}
        ${inp("dy_fat", nbT("Béo (g)", "Fat (g)"), 'type="number" min="0" max="1000" step="any"')}
        <button class="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2.5 text-xs font-semibold text-white sm:col-span-1 hover:bg-[#173a29] transition-colors">${nbT("Thêm", "Add")}</button>
      </form>
      <p class="mt-4 text-xs leading-5 text-[#526348]">${nbT("Nhật ký chỉ mang tính tham khảo cá nhân, không thay thế tư vấn của bác sĩ hoặc chuyên gia dinh dưỡng.", "The diary is for personal reference only and is not a substitute for medical or dietitian advice.")}</p>
    </section>`;
    }

    // ---- Chính sách & liên hệ ----------------------------------------------------
        // ============================================================================
    // TRANG CHÍNH SÁCH & LIÊN HỆ KÈM GOOGLE MAPS VÀ BIỂU MẪU LIÊN HỆ
    // ============================================================================
    function handleContactSubmit(e) {
      e.preventDefault();
      const name = (document.getElementById("ct_name") || {}).value || "";
      showToast(tr("Cảm ơn " + name + "! Cửa hàng đã nhận thông tin và sẽ phản hồi trong 15 phút.", "Thank you " + name + "! We received your message and will reply in 15 minutes.", "感谢 " + name + "！我们已收到您的留言，将在15分钟内回复。"), "success");
      e.target.reset();
    }

    // ---- Trang Chính sách, Liên hệ & Google Maps trực quan ----
    function copyStoreAddress() {
      const addr = (State.settings && State.settings.store_address) || "123 Đường Hữu Cơ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => {
          showToast(tr("Đã sao chép địa chỉ cửa hàng vào bộ nhớ tạm!", "Store address copied to clipboard!", "已复制门店地址至剪贴板！"), "success");
        }).catch(() => {
          showToast(addr, "success");
        });
      } else {
        showToast(addr, "success");
      }
    }

    function renderPolicy() {
      const s = State.settings;
      const storeAddr = s.store_address || "123 Đường Hữu Cơ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh";
      const storePhone = s.store_phone || "0987.654.321";
      const storeEmail = s.store_email || "organics@nourishbitfe.vn";

      // Tính trạng thái Đang mở cửa / Đã đóng cửa theo giờ Việt Nam (UTC+7, 08:00 - 21:00)
      const nowVN = new Date(Date.now() + 7 * 3600 * 1000);
      const curHour = nowVN.getUTCHours();
      const curMin = nowVN.getUTCMinutes();
      const curMinutes = curHour * 60 + curMin;
      const isOpen = curMinutes >= 480 && curMinutes < 1260; // 08:00 (480) - 21:00 (1260)

      return `
    <div class="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <!-- Tiêu đề trang -->
      <div class="text-center max-w-2xl mx-auto mb-10">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-3.5 py-1 text-xs font-bold text-[#234d38] uppercase tracking-wider mb-2.5">
          ${nbSvg("leaf", "size-3.5")}
          <span>${tr("Chăm sóc & Phục vụ", "Care & Service", "贴心服务与支持", "고객 케어 및 서비스", "サポート＆サービス")}</span>
        </span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-[#234d38] font-heading tracking-tight">${tr("Chính sách & Liên hệ", "Policies & Contact", "服务政策与联系我们", "정책 및 문의하기", "ポリシー＆お問い合わせ")}</h1>
        <p class="mt-2 text-sm text-[#526348] leading-relaxed">
          ${tr("NourishBitfe Organics cam kết mang tới cho bạn thực phẩm sạch, an toàn, minh bạch dinh dưỡng và trải nghiệm mua sắm an tâm nhất.", "NourishBitfe Organics is committed to bringing you clean, transparent nutrition and peace of mind every day.", "NourishBitfe Organics 致力于为您提供安全、透明、新鲜的高品质有机轻食。", "NourishBitfe Organics는 깨끗하고 투명한 영양 정보와 안전한 유기농 식품을 매일 전해드립니다.", "NourishBitfe Organicsは、安心・透明な栄養設計と新鮮なオーガニック食材を毎日お届けします。")}
        </p>
      </div>

      <!-- Khối Thông tin liên hệ & Bản đồ Google Maps -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <!-- Thông tin cửa hàng -->
        <div class="lg:col-span-5 flex flex-col justify-between space-y-6 rounded-3xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-6 sm:p-8 nb-reveal-3d">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="text-xl font-bold text-[#234d38] font-heading flex items-center gap-2">
                <span class="flex size-8 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                  ${nbSvg("pin", "size-4.5")}
                </span>
                <span>${tr("Cửa hàng thực phẩm", "Our Store", "线下门店与服务", "오프라인 매장", "店舗のご案内")}</span>
              </h2>
              ${isOpen 
                ? `<span class="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"><span class="size-2 rounded-full bg-emerald-500 animate-pulse"></span>${tr("Đang mở cửa", "Open now", "营业中", "영업 중", "営業中")}</span>`
                : `<span class="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800"><span class="size-2 rounded-full bg-amber-500"></span>${tr("Đã đóng cửa", "Closed now", "已打烊", "영업 종료", "営業時間外")}</span>`}
            </div>

            <div class="space-y-4 text-xs sm:text-sm text-[#526348]">
              <div class="flex items-start gap-3">
                <span class="text-[#234d38] mt-0.5 shrink-0">${nbSvg("pin", "size-4")}</span>
                <div class="flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <strong class="text-[#232d20] block">${tr("Địa chỉ cửa hàng:", "Store Address:", "门店地址：", "매장 주소:", "店舗住所：")}</strong>
                    <button type="button" onclick="copyStoreAddress()" class="inline-flex items-center gap-1 rounded-md bg-[#edf4e7] px-2 py-0.5 text-[11px] font-semibold text-[#234d38] hover:bg-[#d8e8ce] transition-colors" title="${tr("Sao chép địa chỉ", "Copy address", "复制地址", "주소 복사", "住所をコピー")}">
                      ${nbSvg("note", "size-3")}
                      <span>${tr("Sao chép", "Copy", "复制", "복사", "コピー")}</span>
                    </button>
                  </div>
                  <span class="block mt-0.5 leading-relaxed">${esc(storeAddr)}</span>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <span class="text-[#234d38] mt-0.5 shrink-0">${nbSvg("clock", "size-4")}</span>
                <div>
                  <strong class="text-[#232d20] block">${tr("Giờ mở cửa:", "Opening Hours:", "营业时间：", "영업 시간:", "営業時間：")}</strong>
                  <span>${tr("08:00 - 21:00 hàng ngày (Thứ 2 – Chủ Nhật)", "08:00 - 21:00 daily (Mon – Sun)", "每日 08:00 - 21:00（周一至周日）", "매일 08:00 - 21:00 (월~일)", "毎日 08:00〜21:00（月〜日）")}</span>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <span class="text-[#234d38] mt-0.5 shrink-0">${nbSvg("phone", "size-4")}</span>
                <div>
                  <strong class="text-[#232d20] block">${tr("Hotline / Zalo hỗ trợ:", "Hotline & Zalo:", "服务热线与Zalo：", "고객센터 / Zalo:", "ホットライン / Zalo：")}</strong>
                  <a href="https://zalo.me" target="_blank" rel="noopener" class="font-bold text-[#ea580c] hover:underline">${esc(storePhone)}</a>
                  <span class="text-xs text-[#526348] block">${tr("(Hỗ trợ trực tuyến 24/7)", "(24/7 Online Support)", "（全天24小时在线支持）", "(연중무휴 24시간 온라인 지원)", "（24時間オンラインサポート）")}</span>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <span class="text-[#234d38] mt-0.5 shrink-0">${nbSvg("mail", "size-4")}</span>
                <div>
                  <strong class="text-[#232d20] block">Email:</strong>
                  <span>${esc(storeEmail)}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-[#dce2d4] flex flex-col gap-2">
            <a href="https://maps.google.com/?q=${encodeURIComponent(storeAddr)}" target="_blank" rel="noopener" data-nb-magnetic
               class="nb-tactile-btn nb-btn-shine inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#234d38] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#173727] transition-all">
              ${nbSvg("pin", "size-4")}
              <span>${tr("Mở trong Google Maps", "Open in Google Maps", "在Google地图中打开导航", "Google 지도에서 열기", "Googleマップで開く")} ↗</span>
            </a>
          </div>
        </div>

        <!-- Khung nhúng Google Maps trực quan đồng bộ storeAddr & language -->
        <div class="lg:col-span-7 overflow-hidden rounded-3xl border border-[#dce2d4] nb-glass-card nb-specular-edge flex flex-col nb-reveal-3d" style="--nb-stagger:1">
          <div class="p-3.5 bg-[#f4f6f0] border-b border-[#dce2d4] flex items-center justify-between text-xs text-[#526348]">
            <span class="font-bold text-[#234d38] flex items-center gap-1.5">
              ${nbSvg("pin", "size-3.5")}
              <span>${tr("Bản đồ vị trí cửa hàng", "Interactive Map", "互动地图定位", "매장 위치 지도", "店舗アクセスマップ")}</span>
            </span>
            <span class="text-[11px] font-medium text-[#234d38]">${isOpen ? tr("● Đang mở cửa đón khách", "● Open now for visitors", "● 正在营业中", "● 현재 영업 중", "● ただいま営業中") : tr("○ Đã đóng cửa", "○ Closed", "○ 已打烊", "○ 영업 종료", "○ 営業時間外")}</span>
          </div>
          <div class="w-full flex-1 min-h-[320px] bg-[#eef4ea]">
            <iframe
              src="https://maps.google.com/maps?q=${encodeURIComponent(storeAddr)}&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=${State.language || 'vi'}"
              width="100%"
              height="100%"
              style="min-height:340px;border:0;"
              allowfullscreen=""
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="${tr("Bản đồ cửa hàng NourishBitfe Organics", "NourishBitfe Organics Store Map", "NourishBitfe 门店地图")}">
            </iframe>
          </div>
        </div>
      </div>

      <!-- Biểu mẫu liên hệ & phản hồi nhanh -->
      <section class="mb-14 rounded-3xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-6 sm:p-10 nb-reveal-3d">
        <div class="max-w-xl mx-auto text-center mb-8">
          <h2 class="text-xl sm:text-2xl font-bold text-[#234d38] font-heading">${tr("Gửi tin nhắn cho chúng tôi", "Send us a Message", "在线留言咨询", "문의 메시지 보내기", "お問い合わせフォーム")}</h2>
          <p class="mt-1.5 text-xs sm:text-sm text-[#526348]">${tr("Đội ngũ chuyên viên dinh dưỡng luôn sẵn sàng lắng nghe và giải đáp mọi thắc mắc của bạn.", "Our nutrition team is always here to listen and answer your questions.", "我们的营养与客服团队时刻倾听您的需求并提供专业解答。", "영양 전문 팀이 언제든 친절하게 답변해 드립니다.", "栄養専門チームがいつでも丁寧にお答えいたします。")}</p>
        </div>
        <form onsubmit="handleContactSubmit(event)" class="max-w-2xl mx-auto space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-[#232d20] mb-1">${tr("Họ và tên *", "Your Name *", "您的姓名 *", "성함 *", "お名前 *")}</label>
              <input id="ct_name" type="text" required placeholder="${tr("Nguyễn Văn A", "Jane Doe", "张三", "홍길동", "山田 太郎")}" 
                     class="min-h-[44px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#232d20] focus:border-[#234d38] focus:ring-1 focus:ring-[#234d38]">
            </div>
            <div>
              <label class="block text-xs font-bold text-[#232d20] mb-1">${tr("Số điện thoại *", "Phone Number *", "联系电话 *", "연락처 *", "電話番号 *")}</label>
              <input id="ct_phone" type="tel" required placeholder="09xx xxx xxx" 
                     class="min-h-[44px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#232d20] focus:border-[#234d38] focus:ring-1 focus:ring-[#234d38]">
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-[#232d20] mb-1">Email</label>
            <input id="ct_email" type="email" placeholder="email@example.com" 
                   class="min-h-[44px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#232d20] focus:border-[#234d38] focus:ring-1 focus:ring-[#234d38]">
          </div>
          <div>
            <label class="block text-xs font-bold text-[#232d20] mb-1">${tr("Chủ đề liên hệ", "Subject", "咨询主题", "문의 주제", "お問い合わせ種別")}</label>
            <select id="ct_subject" class="min-h-[44px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#232d20] focus:border-[#234d38] focus:ring-1 focus:ring-[#234d38]">
              <option value="order">${tr("Tư vấn đặt hàng & giao nhận", "Ordering & Delivery", "订单与配送咨询", "주문 및 배송 문의", "ご注文・配送について")}</option>
              <option value="nutrition">${tr("Tư vấn dinh dưỡng & thực đơn", "Nutrition advice & menus", "营养摄入与食谱建议", "영양 및 식단 상담", "栄養・メニュー相談")}</option>
              <option value="refund">${tr("Hỗ trợ đổi trả & hoàn tiền", "Returns & refunds", "售后退换与退款", "교환 및 환불 지원", "返品・返金について")}</option>
              <option value="partnership">${tr("Hợp tác cung cấp nông sản hữu cơ", "Organic supplier partnership", "有机农场供销合作", "유기농 공급 파트너십", "オーガニック取引提携")}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-[#232d20] mb-1">${tr("Nội dung tin nhắn *", "Message *", "详细内容 *", "문의 내용 *", "お問い合わせ内容 *")}</label>
            <textarea id="ct_msg" required rows="4" placeholder="${tr("Nhập nội dung bạn cần hỗ trợ...", "Type your message here...", "请详细写下您的咨询或建议...", "문의하실 내용을 입력해 주세요...", "お問い合わせ内容をご入力ください...")}" 
                      class="w-full rounded-xl border border-[#dce2d4] bg-white p-4 text-sm text-[#232d20] focus:border-[#234d38] focus:ring-1 focus:ring-[#234d38]"></textarea>
          </div>
          <div class="text-center pt-2">
            <button type="submit" data-nb-magnetic class="nb-tactile-btn nb-btn-shine inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#234d38] px-8 py-3 text-sm font-bold text-white shadow-md hover:bg-[#173727] active:scale-[0.98] transition-all cursor-pointer">
              <span>${tr("Gửi tin nhắn liên hệ", "Send Message", "提交并发送留言", "메시지 보내기", "メッセージを送信")}</span>
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </form>
      </section>

      <!-- 5 Khối chính sách dạng Accordion (<details>) & Khối FAQ -->
      <section class="space-y-4 mb-10">
        <div class="text-center mb-6">
          <h2 class="text-xl sm:text-2xl font-bold text-[#234d38] font-heading">${tr("Chính sách & Cam kết dịch vụ", "Store Policies & Commitments", "服务条款与保障承诺", "스토어 정책 및 서비스 약속", "ご利用規約・サービス保証")}</h2>
          <p class="mt-1 text-xs sm:text-sm text-[#526348]">${tr("Bấm vào từng mục để xem quy định chi tiết và quyền lợi của bạn", "Click each policy to view full details and customer guarantees", "点击展开各项详细政策与客户权益说明", "각 항목을 눌러 상세 정책과 혜택을 확인하세요", "各項目をクリックして詳細な保証内容をご覧ください")}</p>
        </div>

        <!-- Accordion 1: Giao hàng -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20" open>
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("truck", "size-4.5")}
              </span>
              <span>${tr("1. Chính sách Giao hàng hỏa tốc 2 giờ & Giữ nhiệt", "1. 2-Hour Express Delivery & Thermal Storage", "1. 同城2小时极速配送与恒温包装", "1. 2시간 특급 배송 및 보온 포장", "1. 2時間スピード配送＆保温パック")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>• <strong>${tr("Giao nhanh 2 giờ:", "2-Hour Express:", "同城2小时极速达：")}</strong> ${tr("Áp dụng trong nội thành cho các món nấu chín ăn ngay để giữ nguyên độ tươi nóng và dinh dưỡng.", "Available in urban districts for hot meals to preserve full freshness and nutrition.", "市内核心区域现做热食专享，保证最佳适口温感与营养。")}</p>
            <p>• <strong>${tr("Phí giao hàng:", "Delivery Fee:", "配送费用：")}</strong> ${tr("Đồng giá 30.000 ₫; Miễn phí giao hàng cho tất cả đơn từ 300.000 ₫ toàn quốc.", "Flat 30,000 ₫; Free delivery on all orders from 300,000 ₫ nationwide.", "常规运费 30,000 ₫；全场订单满 300,000 ₫ 即享免费包邮。")}</p>
            <p>• <strong>${tr("Đóng gói sinh học:", "Eco Thermal Pack:", "环保保温包材：")}</strong> ${tr("Sử dụng hộp bã mía tự phân hủy và túi cách nhiệt giữ trọn hương vị món ăn.", "Eco-friendly sugarcane boxes and thermal bags.", "采用甘蔗渣生物环保餐盒与锁温包装，安全环保。")}</p>
          </div>
        </details>

        <!-- Accordion 2: Đổi trả -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("check", "size-4.5")}
              </span>
              <span>${tr("2. Chính sách Đổi trả & Hoàn tiền trong 24 giờ", "2. 24-Hour Return & Instant Refund", "2. 24小时品质无忧退换与极速退款", "2. 24시간 교환 및 즉시 환불", "2. 24時間返品・即時返金保証")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>• <strong>${tr("Cam kết 100% hài lòng:", "100% Satisfaction:", "品质满意承诺：")}</strong> ${tr("Nếu món ăn không tươi ngon, bị dập nát do vận chuyển hoặc sai định lượng, bạn được đổi món mới ngay lập tức.", "If the food is damaged during delivery or wrong portioned, we replace it immediately.", "若收到商品存在损毁、错漏或品质不符，我们第一时间安排重送。")}</p>
            <p>• <strong>${tr("Thời gian yêu cầu:", "Window:", "受理时限：")}</strong> ${tr("Vui lòng chụp ảnh và gửi phản hồi trong vòng 24 giờ sau khi nhận hàng để được giải quyết nhanh nhất.", "Please snap a photo and message us within 24 hours of receiving.", "请在签收后24小时内拍照并通过在线客服联系我们处理。")}</p>
            <p>• <strong>${tr("Hoàn tiền tiện lợi:", "Instant Refund:", "原路退款：")}</strong> ${tr("Hoàn lại qua tài khoản ngân hàng hoặc ví điện tử trong 30 phút làm việc.", "Refunded to your bank account within 30 business minutes.", "审核确认后款项将在30个工作分钟内原路退回。")}</p>
          </div>
        </details>

        <!-- Accordion 3: Nguồn gốc thực phẩm -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("leaf", "size-4.5")}
              </span>
              <span>${tr("3. Tiêu chuẩn Nguồn gốc Hữu cơ & An toàn vệ sinh", "3. Organic Origin & Food Safety Standards", "3. 100%源头有机认证与食品安全标准", "3. 100% 유기농 원산지 및 식품 안전 기준", "3. オーガニック原産地・食品安全基準")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>• <strong>${tr("100% Nguyên liệu kiểm định:", "Certified Organic:", "100%源头认证食材：")}</strong> ${tr("Rau củ hữu cơ từ nông trường Đà Lạt đạt chuẩn VietGAP và GlobalGAP, không tồn dư thuốc bảo vệ thực vật.", "Organic veggies from Da Lat certified with VietGAP & GlobalGAP.", "蔬菜严选自大叻有机合作社，符合VietGAP与GlobalGAP无农残标准。")}</p>
            <p>• <strong>${tr("Minh bạch dinh dưỡng:", "Transparent Nutrition:", "数据透明可溯：")}</strong> ${tr("Toàn bộ chỉ số Kcal, Protein, Carb, Fat được tính toán theo bảng thành phần thực phẩm chuẩn.", "Every nutrient stat is calculated from lab and official food databases.", "卡路里、蛋白质及微量元素均经由国家食品营养成分数据库专业测定。")}</p>
            <p>• <strong>${tr("Cảnh báo chất dị ứng:", "Allergen Warnings:", "清晰防敏警示：")}</strong> ${tr("Ghi rõ trên từng món nếu có chứa hạt, hải sản, gluten hoặc sữa.", "Clearly labeled for nuts, shellfish, gluten or dairy.", "清晰标示坚果、海鲜、麸质及乳制品等致敏物质，保障食用安全。")}</p>
          </div>
        </details>

        <!-- Accordion 4: Thanh toán -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("card", "size-4.5")}
              </span>
              <span>${tr("4. Chính sách Thanh toán đa kênh & Xuất hóa đơn VAT", "4. Multi-Channel Payment & VAT Invoicing", "4. 多元安全支付与增值税发票申请", "4. 다양한 결제 수단 및 세금계산서 발급", "4. マルチ決済＆電子領収書発行")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>• <strong>${tr("Linh hoạt đa phương thức:", "Multiple Methods:", "多元便捷结算：")}</strong> ${tr("Thanh toán tiền mặt khi nhận hàng (COD) hoặc quét mã VietQR ngân hàng bảo mật.", "Cash on delivery (COD) or instant secure VietQR bank transfer.", "支持货到现金付款 (COD) 或通过银联VietQR码免密安全转账。")}</p>
            <p>• <strong>${tr("Hóa đơn điện tử VAT:", "VAT Invoices:", "发票支持：")}</strong> ${tr("Hỗ trợ xuất hóa đơn điện tử cho doanh nghiệp và cá nhân ngay khi hoàn tất đơn.", "Electronic VAT invoices available upon order completion.", "企业与个人订单均可在送达后申请开具正规增值税电子发票。")}</p>
            <p>• <strong>${tr("Bảo mật tuyệt đối:", "Bank-Level Security:", "信息加密：")}</strong> ${tr("Chúng tôi không lưu số thẻ tín dụng hay mật khẩu ngân hàng của quý khách.", "We never store raw credit card credentials.", "绝不在系统服务器端留存任何银行密码或信用卡原始数据。")}</p>
          </div>
        </details>

        <!-- Accordion 5: Bảo mật thông tin -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("lock", "size-4.5")}
              </span>
              <span>${tr("5. Bảo mật Thông tin Cá nhân & Hồ sơ Sức khỏe", "5. Privacy & Health Profile Protection", "5. 个人信息保密与健康档案安全", "5. 개인정보 및 건강 프로필 보호", "5. プライバシー・健康データ保護")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>${tr(
              "Chúng tôi chỉ thu thập họ tên, số điện thoại, địa chỉ và thông tin BMI/nhật ký ăn uống để hỗ trợ cá nhân hóa bữa ăn và thực hiện đơn hàng. Toàn bộ hồ sơ sức khỏe chỉ duy nhất bạn có quyền xem. Chúng tôi cam kết tuyệt đối không bán hoặc chia sẻ thông tin khách hàng cho bên thứ ba vì bất kỳ mục đích quảng cáo nào.",
              "We only collect your name, phone, address, and BMI/diary records to personalize your meals and fulfill orders. Health data is strictly confidential and visible only to you. We never sell or share user data with third-party advertisers.",
              "我们仅收集您的姓名、联系方式、地址及BMI健康档案以用于个性化餐品推荐与履约配送。您的身体指标数据严格保密仅本人可见，平台承诺绝不向任何第三方机构泄露或出售客户隐私。"
            )}</p>
          </div>
        </details>

        <!-- Accordion 6: FAQ Câu hỏi thường gặp -->
        <details class="group rounded-2xl border-2 border-[#234d38]/20 nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/30">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#234d38] text-white">
                ${nbSvg("info", "size-4.5")}
              </span>
              <span>${tr("Câu hỏi thường gặp (FAQ) về Giao nhận, Bảo quản & Đổi trả", "Frequently Asked Questions (FAQ)", "常见问题解答 (FAQ)：配送、保温与退换", "자주 묻는 질문 (FAQ) — 배송, 보관 및 교환", "よくあるご質問（FAQ）— 配送・保存・返品")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#dce2d4] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-4">
            <div>
              <h4 class="font-bold text-[#232d20] mb-1">Q1: ${tr("Giao hàng 2 giờ hoạt động như thế nào?", "How does 2-hour express delivery work?", "同城2小时配送是如何运作的？")}</h4>
              <p>${tr("Sau khi bạn đặt hàng thành công, bếp sẽ bắt đầu nấu nóng và đóng hộp trong vòng 30 phút. Tài xế chuyên biệt với túi giữ nhiệt sẽ giao tới bạn trong tối đa 90 phút tiếp theo.", "Once ordered, kitchen cooks and packs in 30 minutes. Express courier with insulated bag delivers within 90 minutes.", "下单确认后后厨30分钟内烹饪出餐并封盒，配备专业保温箱的专职骑手在随后90分钟内送达。")}</p>
            </div>
            <div>
              <h4 class="font-bold text-[#232d20] mb-1">Q2: ${tr("Nếu thức ăn bị đổ vỡ hoặc nguội lạnh khi nhận thì xử lý ra sao?", "What if food arrives cold or damaged?", "餐品如果受损或变凉如何处理？")}</h4>
              <p>${tr("Bạn chỉ cần chụp ảnh tình trạng đơn hàng và bấm 'Hỗ trợ' hoặc nhắn qua Zalo/Hotline trong vòng 24 giờ. Cửa hàng sẽ lập tức giao bù phần mới miễn phí hoặc hoàn tiền 100% trong 30 phút.", "Snap a photo and contact support within 24 hours. We will redeliver for free or issue a full refund within 30 minutes.", "只需拍摄实物照片并在24小时内联系客服，我们将免费重配一份或在30分钟内全额退款。")}</p>
            </div>
            <div>
              <h4 class="font-bold text-[#232d20] mb-1">Q3: ${tr("Cách bảo quản đồ ăn Eat Clean nếu chưa dùng ngay?", "How to store Eat Clean meals if not eaten immediately?", "轻食未及时食用应如何妥善保存？")}</h4>
              <p>${tr("Với món nấu chín, nên bảo quản ngăn mát tủ lạnh (2–5°C) và dùng trong ngày; khi ăn hâm nóng bằng lò vi sóng 1–2 phút. Với salad và sốt, nên để riêng sốt và chỉ trộn ngay trước khi ăn.", "Keep refrigerated (2–5°C) and consume within 24h; microwave 1–2 minutes before serving. Keep dressings separated until serving.", "冷藏保鲜（2-5°C）并在24小时内食用，微波加热1-2分钟。沙拉酱料请于食用前现拌以保爽脆。")}</p>
            </div>
          </div>
        </details>
      </section>
    </div>
      `;
    }

    // ---- Tài khoản ----------------------------------------------------------------
    function nbHealthSummary() {
      const h = State.health || {};
      if (!h.target) return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#526348]">${nbSvg('stethoscope')} ${nbT("Bạn chưa lưu hồ sơ sức khỏe.", "You have not saved a health profile.")} <a href="#/health" onclick="navigate('health')" class="font-semibold text-[#234d38] underline">${nbT("Tính BMI & TDEE", "Open health tools")}</a></div>`;
      const goal = { lose: tr("Giảm cân nhẹ", "Gentle fat loss"), keep: tr("Giữ cân", "Maintain"), gain: tr("Tăng cơ", "Build muscle") }[h.goal] || "";
      const al = Array.isArray(h.allergens) ? h.allergens.filter(k => NB_ALLERGENS[k]) : [];
      return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#434f3d]"><h3 class="text-lg font-semibold text-[#234d38]">${nbSvg('stethoscope')} ${nbT("Hồ sơ sức khỏe đã lưu", "Saved health profile")}</h3>
        <p class="mt-2">${nbT("Mục tiêu", "Goal")}: <b>${esc(goal)}</b> · ${nbT("Năng lượng", "Calorie target")}: <b>${Number(h.target)} kcal</b> · BMI: <b>${Number(h.bmi) || "—"}</b></p>
        <p class="mt-1">${nbT("Dị ứng / cần tránh", "Allergies / avoid")}: <b>${al.length ? nbAllergenNames(al) : nbT("không khai báo", "none listed")}</b></p>
        <a href="#/health" onclick="navigate('health')" class="mt-2 inline-flex min-h-[44px] items-center text-xs font-semibold text-[#234d38] underline">${nbT("Cập nhật", "Update")}</a></div>`;
    }
    function nbSellerAccountNote() {
      return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#434f3d]">${nbSvg('bank')} ${nbT("Số tài khoản nhận chuyển khoản, phí giao hàng, hoa hồng và mã giảm giá được quản lý ở", "Bank details, delivery fee, commission and coupons are managed in")} <a href="#/seller_settings" onclick="navigate('seller_settings')" class="font-semibold underline">${nbT("Cài đặt cửa hàng", "Store settings")}</a>.</div>`;
    }

    async function saveProfile(e) {
      e.preventDefault();
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) {
        showNotice("Bạn cần đăng nhập để lưu hồ sơ.", "Please sign in to save your profile.", true);
        return;
      }
      const btn = document.getElementById("pf_save_btn");
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = tr("Đang lưu...", "Saving...");
      const v = id => document.getElementById(id).value.trim();
      const fields = {
        display_name: v("pf_name").slice(0, 100),
        phone: v("pf_phone").slice(0, 20) || null,
        shipping_address_line1: v("pf_addr1").slice(0, 200) || null,
        shipping_ward: v("pf_ward").slice(0, 100) || null,
        shipping_district: v("pf_dist").slice(0, 100) || null,
        shipping_city: v("pf_city").slice(0, 100) || null,
        shipping_postal_code: v("pf_postal").slice(0, 10) || null
      };
      const { error } = await NB_SUPABASE.from("nb2_profiles")
        .update({ ...fields, updated_at: new Date().toISOString() }).eq("id", NB_AUTH_USER.id);
      btn.disabled = false;
      btn.textContent = originalText;
      if (error) { nbFail(error); return; }
      Object.keys(fields).forEach(k => { State.profile[k] = fields[k] || ""; });
      showNotice("Đã lưu hồ sơ thành công.", "Profile saved successfully.");
      renderAll();
    }

    // ---- Vẽ trang ---------------------------------------------------------------------
    
    // Thanh điều hướng đáy cố định trên di động (< 640px)
    // Thanh điều hướng đáy cố định trên di động (< 640px) phân quyền theo Role
        function toggleSupportMenu() {
      State.supportOpen = !State.supportOpen;
      renderFloatingSupport();
    }

    function renderFloatingSupport() {
      const box = document.getElementById("nbFloatingSupport");
      if (!box) return;
      const isOpen = !!State.supportOpen;
      const hasCompareBar = State.compare && State.compare.length > 0 && !["compare", "cart", "checkout"].includes(State.route);
      const popupBottom = hasCompareBar ? "bottom-[204px] sm:bottom-24" : "bottom-[140px] sm:bottom-24";
      const btnBottom = hasCompareBar ? "bottom-36 sm:bottom-6" : "bottom-20 sm:bottom-6";
      const bttBottom = hasCompareBar ? "bottom-52 sm:bottom-24" : "bottom-36 sm:bottom-24";
      box.innerHTML = `
        ${isOpen ? `<div onclick="toggleSupportMenu()" class="fixed inset-0 z-30 bg-black/15 backdrop-blur-[1px]"></div>` : ""}
        <!-- Nút cuộn lên đầu trang -->
        <button id="nbBackToTop" type="button" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })" class="nb-glass-card nb-specular-edge fixed right-4 ${bttBottom} z-30 inline-flex size-10 sm:size-11 items-center justify-center rounded-full border border-[#dce2d4] bg-white/90 text-[#234d38] shadow-md hover:bg-[#edf4e7] hover:scale-105 active:scale-95 transition-all duration-300 opacity-0 pointer-events-none translate-y-2 focus-visible:outline-2 focus-visible:outline-[#234d38] focus-visible:outline-offset-2" title="${tr("Cuộn lên đầu trang", "Back to top", "返回顶部", "맨 위로", "トップに戻る")}" aria-label="Back to top">
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m18 15-6-6-6 6"/></svg>
        </button>
        <!-- Menu popup -->
        <div class="fixed right-4 ${popupBottom} z-40 transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-95 opacity-0 pointer-events-none'}">
          <div class="nb-glass-card nb-specular-edge w-60 rounded-3xl border border-[#dce2d4] bg-white/95 p-3 shadow-2xl space-y-1.5">
            <div class="px-2 py-1 border-b border-[#f0f3eb] pb-2">
              <p class="text-xs font-bold text-[#234d38] font-heading">${tr("Hỗ trợ khách hàng", "Customer Support", "客服中心", "고객 지원", "カスタマーサポート")}</p>
              <p class="text-[11px] text-[#526348]">${tr("Phản hồi nhanh trong giờ mở cửa", "Fast response during store hours", "营业时间内实时响应", "영업시간 내 빠른 응답", "営業時間内に迅速対応")}</p>
            </div>
            <a href="https://zalo.me" target="_blank" rel="noopener noreferrer" class="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors">
              <span class="flex size-7 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                ${nbSvg("chat", "size-4 text-sky-600")}
              </span>
              <span>${tr("Chat Zalo tư vấn", "Chat on Zalo", "Zalo 客服咨询", "Zalo 상담 채팅", "Zaloで相談する")}</span>
            </a>
            <a href="tel:19006868" class="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors">
              <span class="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                ${nbSvg("phone", "size-4 text-emerald-600")}
              </span>
              <span>${tr("Hotline: 1900 6868", "Hotline: 1900 6868", "热线电话：1900 6868", "핫라인: 1900 6868", "お電話：1900 6868")}</span>
            </a>
            <button type="button" onclick="toggleSupportMenu(); navigate('policy')" class="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors text-left cursor-pointer">
              <span class="flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                ${nbSvg("pin", "size-4 text-amber-600")}
              </span>
              <span>${tr("Chính sách & Bản đồ", "Policies & Map", "服务政策与门店地图", "정책 및 매장 위치", "ポリシー・店舗マップ")}</span>
            </button>
          </div>
        </div>

        <!-- Nút tròn nổi -->
        <button type="button" onclick="toggleSupportMenu()" class="nb-tactile-btn fixed right-4 ${btnBottom} z-30 inline-flex size-12 sm:size-14 items-center justify-center rounded-full bg-[#234d38] text-white shadow-lg ring-1 ring-white/25 hover:bg-[#193a2a] hover:scale-105 active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-[#234d38] focus-visible:outline-offset-2 cursor-pointer" title="${tr("Hỗ trợ nhanh", "Quick Support", "快速支持", "빠른 지원", "クイックサポート")}" aria-label="Support">
          ${isOpen ? `
            <svg class="size-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
          ` : `
            ${nbSvg("chat", "size-6 text-white")}
            <span class="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ea580c] opacity-75"></span>
              <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#ea580c]"></span>
            </span>
          `}
        </button>
      `;
    }

    function renderMobileBottomNav() {
      const box = document.getElementById("nbMobileBottomNav");
      if (!box) return;
      // Tự ẩn khi đang ở giỏ hàng hoặc thanh toán để không đụng thanh tổng tiền
      const hiddenRoutes = ["cart", "checkout"];
      if (hiddenRoutes.includes(State.route)) {
        box.innerHTML = "";
        box.classList.add("hidden");
        return;
      }
      box.classList.remove("hidden");
      const r = State.route;
      const role = NB_AUTH_ROLE;
      const isSeller = !!NB_AUTH_USER && role === "seller";
      const isStaff = !!NB_AUTH_USER && role === "staff";

      let navItems = [];
      if (isSeller) {
        navItems = [
          { route: "shop", vi: "Cửa hàng", en: "Shop", zh: "商城", ko: "상점", ja: "ショップ", icon: "bowl" },
          { route: "manage", vi: "Sản phẩm", en: "Products", zh: "商品", ko: "상품", ja: "商品管理", icon: "tag" },
          { route: "seller_orders", vi: "Đơn bán", en: "Orders", zh: "销售", ko: "주문 관리", ja: "注文管理", icon: "box", badge: State.orders.filter(o => o.status === "pending" || o.status === "confirmed").length },
          { route: "seller_settings", vi: "Cài đặt", en: "Settings", zh: "设置", ko: "설정", ja: "設定", icon: "scale" },
          { route: "account", vi: "Tài khoản", en: "Account", zh: "我的", ko: "내 계정", ja: "アカウント", icon: "users" }
        ];
      } else if (isStaff) {
        navItems = [
          { route: "shop", vi: "Cửa hàng", en: "Shop", zh: "商城", ko: "상점", ja: "ショップ", icon: "bowl" },
          { route: "manage", vi: "Tồn kho", en: "Stock", zh: "库存", ko: "재고", ja: "在庫管理", icon: "box" },
          { route: "seller_orders", vi: "Xử lý đơn", en: "Orders", zh: "订单", ko: "주문 처리", ja: "注文処理", icon: "truck", badge: State.orders.filter(o => o.status === "pending" || o.status === "confirmed").length },
          { route: "account", vi: "Tài khoản", en: "Account", zh: "我的", ko: "내 계정", ja: "アカウント", icon: "users" }
        ];
      } else {
        // Buyer hoặc chưa đăng nhập
        navItems = [
          { route: "shop", vi: "Cửa hàng", en: "Shop", zh: "商城", ko: "상점", ja: "ショップ", icon: "bowl" },
          { route: "health", vi: "BMI/TDEE", en: "Health", zh: "健康", ko: "건강 계산기", ja: "健康管理", icon: "scale" },
          { route: "orders", vi: "Đơn mua", en: "Orders", zh: "订单", ko: "주문 내역", ja: "注文履歴", icon: "box", badge: State.orders.length },
          { route: "policy", vi: "Chính sách", en: "Policy", zh: "政策", ko: "정책/약관", ja: "ポリシー", icon: "book" },
          { route: "account", vi: "Tài khoản", en: "Account", zh: "我的", ko: "내 계정", ja: "アカウント", icon: "users" }
        ];
      }

      box.innerHTML = `
        <nav aria-label="Mobile Navigation" class="fixed bottom-0 left-0 right-0 z-40 flex sm:hidden items-center justify-around border-t border-[#234d38]/10 bg-[#fafaf5]/90 backdrop-blur-md px-1.5 py-1.5 shadow-lg pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
          ${navItems.map(item => {
            const active = r === item.route;
            return `
              <button onclick="navigate('${item.route}')" class="relative flex flex-col items-center justify-center flex-1 py-1 text-center transition-all duration-200 ${active ? "text-[#234d38] font-bold" : "text-[#526348] hover:text-[#234d38]"}">
                <span class="relative inline-flex items-center justify-center ${active ? 'bg-[#e8f5e9] px-3 py-1 rounded-full shadow-2xs' : 'p-1'} transition-all duration-200">
                  ${nbSvg(item.icon, "size-5 " + (active ? "text-[#234d38]" : "text-[#526348]"))}
                  ${item.badge ? `<span class="absolute -top-1 -right-1.5 flex size-4 items-center justify-center rounded-full bg-[#ea580c] text-[10px] font-bold text-white shadow-xs nb-badge-pop">${item.badge}</span>` : ""}
                </span>
                <span class="text-[10px] sm:text-[11px] mt-0.5 tracking-tight truncate max-w-[62px] ${active ? 'font-bold text-[#234d38]' : 'font-medium text-[#526348]'}">${tr(item.vi, item.en, item.zh, item.ko, item.ja)}</span>
              </button>
            `;
          }).join("")}
        </nav>
      `;
    }

    function renderAll() {
      const activeEl = document.activeElement;
      const activeId = activeEl && activeEl.id ? activeEl.id : null;
      const selStart = activeEl && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;
      const selEnd = activeEl && typeof activeEl.selectionEnd === "number" ? activeEl.selectionEnd : null;

      renderHeader();
      renderMobileBottomNav();
      renderFloatingSupport();
      nbRefreshFooter();
      const root = document.getElementById("appRoot");
      if (State.loading) {
        if (State.route === "shop") {
          root.innerHTML = renderShop();
        } else {
          root.innerHTML = `
            <div class="mx-auto max-w-xl px-5 py-24 text-center">
              <div class="inline-flex size-12 items-center justify-center rounded-full bg-[#e5edde] text-[#234d38] text-2xl animate-bounce mb-4">${nbSvg('leaf')}</div>
              <p class="text-base font-medium text-[#234d38]">${nbT("Đang tải dữ liệu...", "Loading data...")}</p>
              <div class="mt-6 mx-auto max-w-xs space-y-3">
                <div class="h-3 w-full rounded-full bg-[#e5edde] animate-pulse"></div>
                <div class="h-3 w-4/5 mx-auto rounded-full bg-[#eef2e8] animate-pulse"></div>
              </div>
            </div>`;
        }
        renderCompareBar();
        if (activeId) {
          const nextEl = document.getElementById(activeId);
          if (nextEl && document.activeElement !== nextEl) {
            nextEl.focus({ preventScroll: true });
            if (selStart !== null && typeof nextEl.setSelectionRange === "function") {
              try { nextEl.setSelectionRange(selStart, selEnd); } catch (e) {}
            }
          }
        }
        return;
      }
      const views = {
        shop: renderShop, detail: renderDetail, cart: renderCart, checkout: renderCheckout,
        orders: renderBuyerOrders, seller_orders: renderSellerOrders, seller_settings: renderSellerSettings,
        manage: renderManage, health: renderHealth, advice: renderAdvice, account: renderAccount,
        compare: renderCompare, diary: renderDiary, policy: renderPolicy
      };
      const banner = State.demo
        ? `<div class="mx-auto mt-4 max-w-[1440px] px-5 sm:px-8"><div role="status" class="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">${nbSvg('warn')} ${nbT("Chế độ xem thử: chưa kết nối được dữ liệu cửa hàng nên chỉ hiển thị sản phẩm mẫu và chưa đặt mua được.", "Preview mode: the shop data could not be loaded, so only sample products are shown and ordering is unavailable.")}</div></div>`
        : "";
      try {
        root.innerHTML = banner + (views[State.route] || renderShop)();
      } catch (err) {
        console.error("Lỗi khi vẽ trang:", err);
        root.innerHTML = `<div class="mx-auto max-w-xl px-5 py-20 text-center"><h1 class="text-2xl font-medium text-[#234d38]">${nbT("Rất tiếc, trang này gặp lỗi", "Sorry, this page hit an error")}</h1><button onclick="navigate('shop')" class="mt-6 rounded-full bg-[#234d38] px-6 py-3 text-sm font-semibold text-white">${nbT("Về cửa hàng", "Back to the shop")}</button></div>`;
      }
      renderCompareBar();

      // Xử lý ảnh cached đã tải xong để kích hoạt hiệu ứng blur-up reveal ngay lập tức
      document.querySelectorAll("img.nb-img-reveal").forEach(img => {
        if (img.complete) img.classList.add("nb-img-loaded");
      });

      if (activeId) {
        const nextEl = document.getElementById(activeId);
        if (nextEl && document.activeElement !== nextEl) {
          nextEl.focus({ preventScroll: true });
          if (selStart !== null && typeof nextEl.setSelectionRange === "function") {
            try { nextEl.setSelectionRange(selStart, selEnd); } catch (e) {}
          }
        }
      }
      nbInitScrollReveal();
      if (window.NB3D && typeof window.NB3D.onRouteRender === "function") {
        window.NB3D.onRouteRender(State.route);
      }
      try {
        window.dispatchEvent(new CustomEvent("nb:products-rendered", {
          detail: { route: State.route, count: (State.products || []).length, language: State.language || "vi" }
        }));
      } catch (_) {}
    }

    // ============================================================================
    // V2-E. CHÂN TRANG
    // ============================================================================
    function nbRefreshFooter() {
      const l = State.language || "vi";
      document.querySelectorAll("[data-vi]").forEach(el => {
        if (l === "ja") {
          el.textContent = el.getAttribute("data-ja") || el.getAttribute("data-en") || el.getAttribute("data-vi");
        } else if (l === "ko") {
          el.textContent = el.getAttribute("data-ko") || el.getAttribute("data-en") || el.getAttribute("data-vi");
        } else if (l === "zh") {
          el.textContent = el.getAttribute("data-zh") || el.getAttribute("data-en") || el.getAttribute("data-vi");
        } else if (l === "en") {
          el.textContent = el.getAttribute("data-en") || el.getAttribute("data-vi");
        } else {
          el.textContent = el.getAttribute("data-vi");
        }
      });
      const c = document.getElementById("footerContact");
      if (c) { const s = State.settings; c.textContent = [s.store_phone, s.store_email].filter(Boolean).join(" · "); }
    }
