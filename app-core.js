
    let _nbSellerOpsLoaded = false;
    let _nbSellerOpsPromise = null;
    function nbLoadClassicScript(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => resolve(true);
        s.onerror = (err) => reject(err);
        document.head.appendChild(s);
      });
    }
    function nbEnsureSellerOps() {
      if ((_nbSellerOpsLoaded || window.__nbSellerOpsLoaded) && window.__nbSellerCoreLoaded) {
        _nbSellerOpsLoaded = true;
        return Promise.resolve(true);
      }
      if (_nbSellerOpsPromise) return _nbSellerOpsPromise;
      _nbSellerOpsPromise = (async () => {
        if (!window.__nbSellerCoreLoaded) {
          await nbLoadClassicScript("./app-seller-core.js?v=20261219i");
        }
        if (!window.__nbSellerOpsLoaded) {
          await nbLoadClassicScript("./features/nb-seller-ops.js?v=20261219i");
        }
        _nbSellerOpsLoaded = true;
        window.__nbSellerOpsLoaded = true;
        if (typeof window.renderAll === "function") {
          try { window.renderAll(); } catch (_) {}
        }
        return true;
      })().catch((err) => {
        _nbSellerOpsPromise = null;
        throw err;
      });
      return _nbSellerOpsPromise;
    }
    window.nbEnsureSellerOps = nbEnsureSellerOps;

    let _nbNutritionAiLoaded = false;
    let _nbNutritionAiPromise = null;
    function nbEnsureNutritionAi() {
      const hasPlanHashNow = (window.location.hash || "").includes("nb_plan=");
      if (_nbNutritionAiLoaded || window.__nbNutritionAiLoaded) {
        _nbNutritionAiLoaded = true;
        if (hasPlanHashNow && typeof State !== "undefined" && State.route === "shop" && typeof window.nbMountSharedPlanBannerIfNeeded === "function") {
          try { window.nbMountSharedPlanBannerIfNeeded(); } catch (_) {}
        }
        return Promise.resolve(true);
      }
      if (_nbNutritionAiPromise) return _nbNutritionAiPromise;
      _nbNutritionAiPromise = nbLoadClassicScript("./features/nb-nutrition-ai.js?v=20261219i")
        .then(() => {
          _nbNutritionAiLoaded = true;
          window.__nbNutritionAiLoaded = true;
          const r = typeof State !== "undefined" ? State.route : "";
          const hasPlanHash = (window.location.hash || "").includes("nb_plan=");
          if (["diary", "advice", "account", "policy", "cart"].includes(r)) {
            if (typeof window.renderAll === "function") {
              try { window.renderAll(); } catch (_) {}
            }
          } else if (r === "shop" && hasPlanHash) {
            if (typeof window.nbMountSharedPlanBannerIfNeeded === "function") {
              try { window.nbMountSharedPlanBannerIfNeeded(); } catch (_) {}
            }
          }
          return true;
        })
        .catch((err) => {
          _nbNutritionAiPromise = null;
          throw err;
        });
      return _nbNutritionAiPromise;
    }
    window.nbEnsureNutritionAi = nbEnsureNutritionAi;

    let _nbCheckoutFlowLoaded = false;
    let _nbCheckoutFlowPromise = null;
    function nbEnsureCheckoutFlow() {
      if (_nbCheckoutFlowLoaded || window.__nbCheckoutFlowLoaded) {
        _nbCheckoutFlowLoaded = true;
        return Promise.resolve(true);
      }
      if (_nbCheckoutFlowPromise) return _nbCheckoutFlowPromise;
      _nbCheckoutFlowPromise = nbLoadClassicScript("./features/nb-checkout-flow.js?v=20261219i")
        .then(() => {
          _nbCheckoutFlowLoaded = true;
          window.__nbCheckoutFlowLoaded = true;
          const r = typeof State !== "undefined" ? State.route : "";
          if (["cart", "checkout", "orders", "account"].includes(r) && typeof window.renderAll === "function") {
            try { window.renderAll(); } catch (_) {}
          }
          return true;
        })
        .catch((err) => {
          _nbCheckoutFlowPromise = null;
          throw err;
        });
      return _nbCheckoutFlowPromise;
    }
    window.nbEnsureCheckoutFlow = nbEnsureCheckoutFlow;
    if (typeof window.nbOpenQuickBagDrawer !== "function") {
      window.nbOpenQuickBagDrawer = function () {
        nbEnsureCheckoutFlow().then(() => {
          if (typeof window.nbOpenQuickBagDrawer === "function" && !window.nbOpenQuickBagDrawer.__isLazyStub) {
            window.nbOpenQuickBagDrawer();
          }
        }).catch(() => {});
      };
      window.nbOpenQuickBagDrawer.__isLazyStub = true;
    }

    let _nb3dViewerLoaded = false;
    let _nb3dViewerPromise = null;
    function nbEnsure3dViewer() {
      if (_nb3dViewerLoaded || window.NBFood3D) {
        _nb3dViewerLoaded = true;
        return Promise.resolve(window.NBFood3D || true);
      }
      if (_nb3dViewerPromise) return _nb3dViewerPromise;
      _nb3dViewerPromise = nbLoadClassicScript("./food-3d-viewer.js?v=20261219i")
        .then(() => {
          _nb3dViewerLoaded = true;
          return window.NBFood3D || true;
        })
        .catch((err) => {
          _nb3dViewerPromise = null;
          throw err;
        });
      return _nb3dViewerPromise;
    }
    window.nbEnsure3dViewer = nbEnsure3dViewer;

    let _nbTraceQrLoaded = false;
    let _nbTraceQrPromise = null;
    function nbEnsureTraceQr() {
      if (_nbTraceQrLoaded || window.__nbTraceQrLoaded) {
        _nbTraceQrLoaded = true;
        return Promise.resolve(true);
      }
      if (_nbTraceQrPromise) return _nbTraceQrPromise;
      _nbTraceQrPromise = nbLoadClassicScript("./features/nb-trace-qr.js?v=20261219i")
        .then(() => {
          _nbTraceQrLoaded = true;
          return true;
        })
        .catch((err) => {
          _nbTraceQrPromise = null;
          throw err;
        });
      return _nbTraceQrPromise;
    }
    window.nbOpenTracePassportLazy = function (productId) {
      nbEnsureTraceQr().then(() => {
        if (typeof window.nbOpenTracePassport === "function") {
          window.nbOpenTracePassport(productId);
        }
      }).catch(() => {
        if (typeof window.showToast === "function") {
          window.showToast(tr("Không thể mở Hộ chiếu QR lúc này.", "Could not open QR Passport right now.", "暂无法打开溯源二维码。", "QR 패스포트를 열 수 없습니다.", "QRパスポートを開けませんでした。"), "error");
        }
      });
    };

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
        image_url: "https://images.unsplash.com/photo-1682622110332-d50f50b7146d?auto=format&fit=crop&w=1000&q=85",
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
        category: "snacks",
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
        image_url: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=1000&q=85",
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
        image_url: "https://images.unsplash.com/photo-1649127473471-6c6b78919415?auto=format&fit=crop&w=1000&q=85",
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
    window.NB_SUPABASE = NB_SUPABASE;
    let NB_AUTH_USER = null;
    let NB_AUTH_ROLE = null;
    window.NB_AUTH_USER = null;
    window.NB_AUTH_ROLE = null;
    let NB_AUTH_BUSY = false;

    function nbSafeJsonParse(raw, fallback) {
      if (!raw || typeof raw !== "string") return fallback;
      try {
        const parsed = JSON.parse(raw);
        return parsed === null || parsed === undefined ? fallback : parsed;
      } catch (_) {
        return fallback;
      }
    }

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
      showcaseTab: "best",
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
      recentViews: nbSafeJsonParse(localStorage.getItem("nb_recent_views"), []),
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
      deletedCoupons: nbSafeJsonParse(localStorage.getItem("nb_deleted_coupons"), []),
      deletedReviews: nbSafeJsonParse(localStorage.getItem("nb_deleted_reviews"), []),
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
      diet: [], avoid: [], sort: "default", onlyWish: false, inStock: false, onlyFit: false, onlyRescue: false, deliverySlot: "lunch", supportOpen: false, coupon: null,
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
      _nbDictInflight[lang] = fetch(`./i18n/${lang}.json?v=20261219i`)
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
    const NB_BROKEN_OR_MISMATCHED_IMG_MAP = {
      "photo-1517673132405-a56a62b18caf": "https://images.unsplash.com/photo-1682622110332-d50f50b7146d",
      "photo-1565557623262-b51c2513a641": "https://images.unsplash.com/photo-1559737558-2f5a35f4523b",
      "photo-1581441363689-1f3c3c414635": "https://images.unsplash.com/photo-1649127473471-6c6b78919415"
    };
    function safeImgUrl(url, size = 'card') {
      let s = String(url || "").trim();
      if (!s || !/^https?:\/\//i.test(s)) return NB_PLACEHOLDER_IMG;
      if (/^https?:\/\/lh\d*\.google(?:usercontent)?\.com\//i.test(s)) {
        s = "https://images.unsplash.com/photo-1540420828642-fca2c5c18abe";
      } else {
        for (const badId in NB_BROKEN_OR_MISMATCHED_IMG_MAP) {
          if (s.includes(badId)) {
            s = NB_BROKEN_OR_MISMATCHED_IMG_MAP[badId];
            break;
          }
        }
      }
      if (s.includes("images.unsplash.com")) {
        const base = s.split("?")[0];
        if (size === 'thumb') return `${base}?auto=format&fit=crop&w=160&q=75`;
        if (size === 'card') {
          return (typeof window !== "undefined" && window.innerWidth < 768)
            ? `${base}?auto=format&fit=crop&w=360&q=75`
            : `${base}?auto=format&fit=crop&w=500&q=80`;
        }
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
    window.porigin = porigin;
    window.pstorage = pstorage;
    Object.assign(window, {
      tr, trf, money, isSample, fmtNum, esc, nbT,
      safeImgUrl, safeUrl, imgSrc, pname, pdesc, pingr, pvit, pnotes, porigin, pstorage
    });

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
        note: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
        cube: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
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
        <div class="absolute bottom-0 left-0 h-1 ${esc(barColor)}" style="width: 100%; animation: nbToastProgress 3.2s linear forwards;"></div>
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
      const nbCloseSvg = `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
      box.innerHTML = isError
        ? `<div role="alert" class="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>${nbSvg('warn')} ${esc(tr(vi, en))}</span><button onclick="this.parentElement.remove()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full hover:bg-red-100 cursor-pointer" aria-label="${esc(tr("Đóng thông báo", "Close notice", "关闭通知", "알림 닫기", "通知を閉じる"))}">${nbCloseSvg}</button></div>`
        : `<div role="status" class="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#d4dfcb] bg-[#edf4e7] p-3.5 text-sm text-[#234d38]"><span>✓ ${esc(tr(vi, en))}</span><div class="flex items-center gap-3">${hideCartLink ? '' : `<a href="#/cart" onclick="event.preventDefault(); navigate('cart')" class="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">${tr("Xem giỏ hàng", "View bag")}</a>`}<button onclick="this.parentElement.parentElement.remove()" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full hover:bg-[#dce8d2] cursor-pointer" aria-label="${esc(tr("Đóng thông báo", "Close notice", "关闭通知", "알림 닫기", "通知を閉じる"))}">${nbCloseSvg}</button></div></div>`;
    }

    async function selectLanguage(lang) {
      const next = ["vi", "en", "zh", "ko", "ja"].includes(lang) ? lang : "vi";
      State.language = next;
      if (document.documentElement) document.documentElement.lang = next;
      saveStorage();
      if (["zh", "ko", "ja"].includes(next) && !_nbLoadedDicts[next]) {
        await nbLoadLangDict(next);
        if (State.language !== next) return;
      }
      // Clear stale search dropdown, stale notice banner, live a11y region & footer cache
      const searchDd = document.getElementById("nbSearchDropdown");
      if (searchDd) searchDd.classList.add("hidden");
      const feedbackBox = document.getElementById("globalFeedback");
      if (feedbackBox) feedbackBox.innerHTML = "";
      const a11yLive = document.getElementById("nbA11yLive");
      if (a11yLive) a11yLive.textContent = "";
      _nbLastFooterSig = "";
      renderAll();
      // Refresh open overlays (AI Fridge Chef / Quick View) into the newly selected language
      if (window.NBM2 && typeof window.NBM2.refreshFridgeChef === "function") {
        try { window.NBM2.refreshFridgeChef(); } catch (_) {}
      }
      const qvModal = document.getElementById("nbQuickViewModal");
      if (qvModal && !qvModal.classList.contains("hidden") && State.quickViewId) {
        try { openQuickView(State.quickViewId, State.quickViewMode || "2d"); } catch (_) {}
      }
    }

    // ============================================================================
    // 4. NAVIGATE — logic phân quyền chuẩn (duy nhất, không bọc trùng)
    // ============================================================================
    function nbShowAuthMessage() {
      showNotice("Bạn cần đăng nhập bằng Google để sử dụng tính năng này.", "Sign in with Google to use this feature.", true);
    }

    function categoryName(cat) {
      const map = {
        all: tr("Tất cả sản phẩm", "All products", "全部商品", "전체 상품", "すべての商品"),
        meals: tr("Món nấu chín", "Ready meals", "熟食便当", "간편 식사", "調理済みメニュー"),
        snacks: tr("Đồ ăn nhẹ", "Healthy snacks", "健康零食", "건강 간식", "ヘルシースナック"),
        supplements: tr("Thực phẩm bổ sung", "Supplements", "营养补充", "영양 보충제", "栄養補助食品"),
        ingredients: tr("Gia vị & nguyên liệu", "Pantry & spices", "原料与调味", "식재료 및 양념", "調味料・食材")
      };
      return map[cat] || cat;
    }

    // ============================================================================
    // 5. RENDER HEADER — menu theo vai trò + đồng bộ ô tìm kiếm & bảng màu danh mục
    // ============================================================================
    function handleHeaderSearch(val) {
      const prevTrimmed = (State.search || "").trim();
      const nextTrimmed = (val || "").trim();
      State.search = val;
      const dd = document.getElementById("nbSearchDropdown");
      const q = nextTrimmed.toLowerCase();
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
      } else if (document.getElementById("nbShopGridArea")) {
        const clearingSearch = prevTrimmed !== "" && !nextTrimmed;
        const prevY = window.scrollY || window.pageYOffset || 0;
        const docEl = document.documentElement;
        if (docEl) docEl.style.overflowAnchor = "none";
        nbRefreshShopGrid();
        if (clearingSearch) {
          window.scrollTo({ top: prevY, behavior: "auto" });
        }
        requestAnimationFrame(() => {
          if (clearingSearch) window.scrollTo({ top: prevY, behavior: "auto" });
          if (docEl) docEl.style.overflowAnchor = "";
        });
      } else {
        renderAll();
      }
    }

    function nbSyncLangSelectorLabels() {
      const langSel = document.getElementById("langSelector");
      if (!langSel) return;
      const isMob = typeof window !== "undefined" && window.innerWidth < 640;
      const labels = {
        vi: isMob ? "VI" : "Tiếng Việt (VI)",
        en: isMob ? "EN" : "English (EN)",
        zh: isMob ? "ZH" : "简体中文 (ZH)",
        ko: isMob ? "KO" : "한국어 (KO)",
        ja: isMob ? "JA" : "日本語 (JA)"
      };
      Array.from(langSel.options || []).forEach(opt => {
        if (labels[opt.value] && opt.textContent !== labels[opt.value]) {
          opt.textContent = labels[opt.value];
        }
      });
    }
    if (typeof window !== "undefined" && !window._nbLangLabelResizeBound) {
      window._nbLangLabelResizeBound = true;
      window.addEventListener("resize", () => { nbSyncLangSelectorLabels(); }, { passive: true });
    }

    var _nbHeaderNavSig = "";
    function renderHeader() {
      const langSel = document.getElementById("langSelector");
      if (langSel) {
        langSel.value = State.language || "vi";
        nbSyncLangSelectorLabels();
      }
      if (document.documentElement) document.documentElement.lang = State.language || "vi";

      const searchInput = document.getElementById("headerSearch");
      if (searchInput) {
        searchInput.placeholder = tr(
          "Tìm món ăn, thành phần, dinh dưỡng (quinoa, cá hồi...)",
          "Search meals, ingredients, nutrition (quinoa, salmon...)",
          "搜索餐品、食材成分、营养指标（藜麦、三文鱼...）"
        );
        if (document.activeElement !== searchInput && searchInput.value !== State.search) {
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
          <a href="#/${route === 'shop' ? '' : route}" onclick="event.preventDefault(); navigate('${route}')" class="inline-flex min-h-[34px] sm:min-h-[40px] items-center rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-xs sm:text-sm whitespace-nowrap transition-all duration-200 cursor-pointer select-none ${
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

      const navSig = `${State.route}|${isLoggedIn ? (NB_AUTH_ROLE || "buyer") : "guest"}|${curLang}`;
      if (nav && (navSig !== _nbHeaderNavSig || !nav.childElementCount)) {
        _nbHeaderNavSig = navSig;
        if (!isLoggedIn) nav.innerHTML = shopLink + buyerLinks;
        else if (isSeller) nav.innerHTML = shopLink + sellerLinks;
        else if (isStaff) nav.innerHTML = shopLink + staffLinks;
        else nav.innerHTML = shopLink + buyerLinks;
      }

      const cartButton = document.getElementById("headerCartButton");
      if (cartButton) cartButton.style.display = (isSeller || isStaff) ? "none" : "";

      const authButton = document.getElementById("authButton");
      if (authButton) {
        if (isLoggedIn) {
          const rawName = (NB_AUTH_USER.user_metadata && (NB_AUTH_USER.user_metadata.full_name || NB_AUTH_USER.user_metadata.name)) || "";
          const shortLabel = rawName
            ? String(rawName).trim().split(/\s+/).slice(-1)[0].slice(0, 12)
            : tr("Tài khoản", "Account", "账号", "계정", "アカウント");
          authButton.textContent = shortLabel;
          authButton.setAttribute("onclick", "navigate('account')");
          authButton.title = `${tr("Tài khoản", "Account", "当前账号", "현재 계정", "アカウント")}: ${NB_AUTH_USER.email || ""} (${tr("Bấm để mở trang tài khoản / đăng xuất", "Open account / sign out", "打开个人中心或退出登录", "계정/로그아웃 열기", "アカウント・ログアウト")})`;
        } else {
          authButton.textContent = tr("Đăng nhập", "Sign in", "登录", "로그인", "ログイン");
          authButton.setAttribute("onclick", "handleGoogleAuth()");
          authButton.title = tr("Đăng nhập để mở giỏ hàng và các chức năng cá nhân", "Sign in to access your cart and personal features", "登录以使用购物车与个人专属功能", "장바구니 및 개인 기능을 이용하려면 로그인하세요", "カートや個人機能を利用するにはログインしてください");
        }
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
    var _nbTodayCache = { ts: 0, str: "", ms: 0 };
    var _nbExpiryCache = typeof WeakMap === "function" ? new WeakMap() : null;
    function nbGetRescueDiscount(p) {
      if (!p || isSample(p) || p.near_expiry_discount_enabled === false) {
        return { active: false, pct: 0, daysLeft: null, effectivePrice: p ? (Number(p.price_vnd) || 0) : 0, reason: "none" };
      }
      const basePrice = Number(p.price_vnd) || 0;
      let daysLeft = null;
      if (p.expires_at) {
        const now = Date.now();
        if (!_nbTodayCache.str || (now - _nbTodayCache.ts) > 60000) {
          _nbTodayCache.str = nbTodayVN();
          _nbTodayCache.ms = new Date(_nbTodayCache.str + "T00:00:00Z").getTime();
          _nbTodayCache.ts = now;
        }
        const expMs = new Date(String(p.expires_at).slice(0, 10) + "T00:00:00Z").getTime();
        if (Number.isFinite(expMs)) {
          daysLeft = Math.round((expMs - _nbTodayCache.ms) / 86400000);
        }
      }
      if (daysLeft !== null && daysLeft < 0) {
        return { active: false, pct: 0, daysLeft, effectivePrice: basePrice, reason: "expired" };
      }
      let pct = 0;
      let reason = "none";
      if ((daysLeft !== null && daysLeft <= 2) || p.tag_badge === "near_expiry") {
        pct = 30;
        reason = "urgent_2d";
      } else if (daysLeft !== null && daysLeft <= 5) {
        pct = 15;
        reason = "soon_5d";
      }
      if (pct <= 0) {
        return { active: false, pct: 0, daysLeft, effectivePrice: basePrice, reason: "none" };
      }
      const effectivePrice = Math.round(basePrice * (100 - pct) / 100);
      return { active: true, pct, daysLeft, effectivePrice, reason };
    }
    window.nbGetRescueDiscount = nbGetRescueDiscount;

    function nbExpiryInfo(p) {
      if (!p) return { status: "none", daysLeft: null, effectivePrice: 0, discountPct: 0, rescue: false };
      if (!p.expires_at && p.tag_badge !== "near_expiry") {
        return { status: "none", daysLeft: null, effectivePrice: p.price_vnd, discountPct: 0, rescue: false };
      }
      const now = Date.now();
      if (!_nbTodayCache.str || (now - _nbTodayCache.ts) > 60000) {
        _nbTodayCache.str = nbTodayVN();
        _nbTodayCache.ms = new Date(_nbTodayCache.str + "T00:00:00Z").getTime();
        _nbTodayCache.ts = now;
      }
      const todayMs = _nbTodayCache.ms;
      const sig = `${todayMs}|${p.expires_at || ""}|${p.tag_badge || ""}|${p.price_vnd}|${p.near_expiry_days}|${p.near_expiry_discount_enabled}|${p.near_expiry_discount_pct}`;
      if (_nbExpiryCache) {
        const cached = _nbExpiryCache.get(p);
        if (cached && cached.sig === sig) return cached.val;
      }
      const rescue = nbGetRescueDiscount(p);
      let val;
      if (rescue.reason === "expired") {
        val = { status: "expired", daysLeft: rescue.daysLeft, effectivePrice: p.price_vnd, discountPct: 0, rescue: false };
      } else if (rescue.active) {
        val = { status: "near", daysLeft: rescue.daysLeft, effectivePrice: rescue.effectivePrice, discountPct: rescue.pct, rescue: true };
      } else {
        val = { status: p.expires_at ? "ok" : "none", daysLeft: rescue.daysLeft, effectivePrice: p.price_vnd, discountPct: 0, rescue: false };
      }
      if (_nbExpiryCache) _nbExpiryCache.set(p, { sig, val });
      return val;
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

    function nbNormText(s) {
      return String(s ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
    }

    function getFilteredProducts() {
      const q = nbNormText(State.search);
      const vit = nbNormText(State.vitaminQuery);
      const maxCal = (State.maxCalories !== "" && State.maxCalories !== null && State.maxCalories !== undefined) ? Number(State.maxCalories) : null;

      return State.products.filter(p => {
        if (!p.is_active) return false;
        if (nbExpiryInfo(p).status === "expired") return false;
        if (State.category !== "all" && p.category !== State.category) return false;
        if (q) {
          const hay = nbNormText(`${p.name_vi || ""} ${p.name_en || ""} ${p.name_zh || ""} ${p.name_ko || ""} ${p.name_ja || ""} ${p.description_vi || ""} ${p.description_en || ""} ${p.description_zh || ""} ${p.description_ko || ""} ${p.description_ja || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""} ${p.ingredients_zh || ""} ${p.ingredients_ko || ""} ${p.ingredients_ja || ""} ${p.vitamins_vi || ""} ${p.vitamins_en || ""} ${p.vitamins_zh || ""}`);
          if (!hay.includes(q)) return false;
        }
        if (vit) {
          if (isSample(p)) return false;
          const vHay = nbNormText(`${p.vitamins_vi || ""} ${p.vitamins_en || ""}`);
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
        <div class="relative z-10 mb-6 overflow-hidden rounded-2xl border border-[#dce2d4] nb-specular-edge bg-gradient-to-r from-[#e8f5e9] via-[#fff3e0] to-[#f4f6f0] p-3.5 sm:px-6 sm:py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 min-h-[72px] sm:min-h-[80px] transition-all duration-300 nb-promo-animate">
          <div class="flex items-center gap-3 min-w-0">
            <div class="nb-cat-orb-3d flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xs">
              ${cur.icon}
            </div>
            <p class="text-xs sm:text-sm text-[#122c20] font-medium leading-snug">
              ${trf(cur.text_vi, cur.text_en, cur.text_zh, cur.text_ko, cur.text_ja)}
            </p>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
            ${cur.isCoupon ? `
              <button type="button" data-nb-magnetic onclick="navigator.clipboard?.writeText('${cur.badge}'); State.coupon='${cur.badge}'; showToast('${tr("Đã sao chép & lưu mã ưu đãi: ", "Coupon copied & saved: ", "已复制并保存优惠码: ", "쿠폰 코드 복사 및 저장 완료: ", "クーポンコードをコピー＆保存しました: ")}${cur.badge}', 'success')" 
                      class="nb-tactile-btn-light inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#122c20]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#122c20] hover:border-[#b6914c] hover:bg-[#fbfaf6] shadow-xs transition-colors cursor-pointer nb-btn-shine" title="${tr("Sao chép mã", "Copy code", "复制优惠码", "코드 복사", "コードをコピー")}">
                <span>${cur.badge}</span>
                <svg class="size-3.5 text-[#122c20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              </button>
            ` : `
              <button type="button" data-nb-magnetic onclick="navigate('policy')" 
                      class="nb-tactile-btn-light inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#122c20]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#122c20] hover:border-[#b6914c] hover:bg-[#fbfaf6] shadow-xs transition-colors cursor-pointer" title="${tr("Xem chính sách giao hàng", "View delivery policy", "查看配送政策", "배송 정책 보기", "配送ポリシーを見る")}">
                <span>${cur.badge}</span>
                <svg class="size-3.5 text-[#122c20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            ` }
            <div class="flex items-center gap-1.5 shrink-0">
              <!-- Dots Indicator -->
              <div class="flex items-center gap-1.5 px-1.5">
                ${promoMessages.map((_, dotIdx) => `
                  <button type="button" onclick="State.promoIndex=${dotIdx};const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="size-2 rounded-full transition-all ${dotIdx === (idx % promoMessages.length) ? 'bg-[#122c20] w-4' : 'bg-[#122c20]/30 hover:bg-[#122c20]/60'}" aria-label="Slide ${dotIdx+1}"></button>
                `).join("")}
              </div>
              <div class="flex items-center gap-1">
                <button type="button" onclick="State.promoIndex=((${idx}-1+${promoMessages.length})%${promoMessages.length});const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="flex size-8 items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#122c20] border border-[#122c20]/10 shadow-xs cursor-pointer" aria-label="Previous">
                  ‹
                </button>
                <button type="button" onclick="State.promoIndex=((${idx}+1)%${promoMessages.length});const b=document.getElementById('nbPromoBannerBox');if(b)b.innerHTML=renderSlimPromoBanner();else renderAll()" class="flex size-8 items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#122c20] border border-[#122c20]/10 shadow-xs cursor-pointer" aria-label="Next">
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function nbAdvancePromoBanner() {
      if (document.hidden || State.route !== "shop") return;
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

    function nbGetShowcaseData(tab) {
      const activeValid = State.products.filter(p => p.is_active && !isSample(p) && nbExpiryInfo(p).status !== "expired");
      const bestSellers = activeValid.filter(p => p.tag_badge === 'bestseller' || [1, 3, 8, 10].includes(p.id));
      const todayDeals = activeValid.filter(p => (p.original_price_vnd && p.original_price_vnd > p.price_vnd) || p.tag_badge === 'near_expiry' || nbExpiryInfo(p).discountPct > 0 || [2, 5, 7].includes(p.id));
      const newArrivals = activeValid.filter(p => p.tag_badge === 'new' || [4, 6, 9].includes(p.id));
      const groups = {
        best: {
          title: tr("Bán chạy tuần này", "Best Sellers This Week", "本周热销榜", "이번 주 베스트", "今週のベストセラー"),
          subtitle: tr("Các món dinh dưỡng được khách hàng yêu thích và đặt nhiều nhất", "Top nutrition picks ordered most by our community", "最受健康食客喜爱的复购口碑美味", "가장 많이 주문된 인기 건강 식단", "最もリピートされている人気メニュー"),
          items: bestSellers
        },
        deals: {
          title: tr("Giảm giá hôm nay", "Today's Hot Deals", "今日特惠秒杀", "오늘의 특가", "本日のセール"),
          subtitle: tr("Ưu đãi đặc biệt và món sắp hết hạn với giá tiết kiệm", "Special discounts and near-expiry food saving opportunities", "限时折扣与临期特惠，美味不浪费", "특별 할인 및 마감 임박 특가 메뉴", "特別割引＆お得なフードロス削減メニュー"),
          items: todayDeals
        },
        new: {
          title: tr("Món mới cập nhật", "Fresh Arrivals", "全新上市菜品", "신메뉴 업데이트", "新着メニュー"),
          subtitle: tr("Thực đơn bổ sung mới, thanh lành và giàu dinh dưỡng", "Newly crafted healthy meals and snacks for your diet", "主厨精制健康新菜单，尝鲜正当时", "새롭게 선보이는 건강한 신메뉴", "新しく登場したヘルシーメニュー"),
          items: newArrivals
        }
      };
      const key = groups[tab] ? tab : "best";
      return { key, ...groups[key], groups };
    }

    function nbSwitchShowcaseTab(tab) {
      const data = nbGetShowcaseData(tab);
      State.showcaseTab = data.key;
      const track = document.getElementById("nbShowcaseCarouselTrack");
      if (track) {
        track.innerHTML = data.items.map(p => `
          <div class="w-[230px] sm:w-[250px] flex-shrink-0 snap-start flex">
            ${renderProductCard(p, 10)}
          </div>
        `).join("");
        track.scrollLeft = 0;
        track.querySelectorAll("img.nb-img-reveal").forEach(img => {
          if (img.complete) img.classList.add("nb-img-loaded");
        });
        track.querySelectorAll(".nb-reveal-3d").forEach(el => {
          el.classList.add("nb-revealed", "nb-reveal-settled");
        });
      }
      const subEl = document.getElementById("nbShowcaseCarouselSubtitle");
      if (subEl) subEl.textContent = data.subtitle;
      document.querySelectorAll("[data-nb-showcase-tab]").forEach(btn => {
        const active = btn.getAttribute("data-nb-showcase-tab") === data.key;
        btn.setAttribute("aria-selected", String(active));
        btn.classList.toggle("is-active", active);
      });
      if (window.NB3D && typeof window.NB3D.syncSlidingPills === "function") {
        window.NB3D.syncSlidingPills();
      }
    }
    window.nbSwitchShowcaseTab = nbSwitchShowcaseTab;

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
              <button type="button" onclick="const c=document.getElementById('${id}');if(c)c.scrollBy({left:-280,behavior:'smooth'})" class="flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors cursor-pointer" aria-label="${esc(tr("Cuộn danh sách sang trái", "Scroll list left", "向左滚动列表", "목록 왼쪽으로 스크롤", "リストを左へスクロール"))}">
                ‹
              </button>
              <button type="button" onclick="const c=document.getElementById('${id}');if(c)c.scrollBy({left:280,behavior:'smooth'})" class="flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors cursor-pointer" aria-label="${esc(tr("Cuộn danh sách sang phải", "Scroll list right", "向右滚动列表", "목록 오른쪽으로 스크롤", "リストを右へスクロール"))}">
                ›
              </button>
            </div>
          </div>
          <div id="${id}" class="flex gap-4 overflow-x-auto pb-6 pt-2 px-1 no-scrollbar scroll-smooth snap-x nb-carousel-mask">
            ${products.map(p => `
              <div class="w-[230px] sm:w-[250px] flex-shrink-0 snap-start flex">
                ${renderProductCard(p, 10)}
              </div>
            `).join("")}
          </div>
        </section>
      `;
    }

        // Bộ gợi ý "Combo Bữa Ăn Thông Minh 1 Chạm"
    function renderSmartCombos() {
      const allAvail = State.products.filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && nbExpiryInfo(p).status !== "expired");
      const userAl = nbUserAllergens();
      const hasAl = (p) => (window.NBM2 && typeof window.NBM2.productHasUserAllergen === "function")
        ? window.NBM2.productHasUserAllergen(p)
        : (userAl.length > 0 && nbAllergens(p).some(k => userAl.includes(k)));
      const safeAvail = allAvail.filter(p => !hasAl(p));
      const avail = safeAvail.length >= 3 ? safeAvail : allAvail;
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
          badgeCls: "nb-lux-pill-sage",
          items: c1Items
        },
        {
          id: "combo_protein",
          title: tr("Combo Tăng Cơ Giàu Đạm", "High-Protein Power Combo", "增肌高蛋白能量套餐", "고단백 벌크업 파워 콤보", "高タンパク筋力アップセット"),
          sub: tr("Tối ưu phục hồi cơ bắp với lượng đạm dồi dào từ thực phẩm sạch", "Maximum muscle recovery with clean lean protein", "精选优质蛋白质，高效赋能运动增肌", "신선한 클린 식단으로 근육 회복과 성장 지원", "クリーンな食材から良質タンパク質をたっぷり補給"),
          badge: tr("Giàu Đạm", "High Protein", "高蛋白", "고단백", "高タンパク"),
          badgeCls: "nb-lux-pill-pine",
          items: c2Items
        },
        {
          id: "combo_office",
          title: tr("Combo Bữa Sáng & Văn Phòng", "Office Morning Boost Combo", "元气早餐与办公赋能套餐", "모닝 부스트 & 오피스 콤보", "朝食＆オフィスエナジーセット"),
          sub: tr("Tập trung năng lượng làm việc suốt ngày dài, tiện lợi nhanh gọn", "All-day focus and clean energy for busy workdays", "提神赋能、饱腹少负担，职场白领首选", "바쁜 일상과 업무 집중을 위한 활력 충전 간편식", "忙しい毎日の集中力と活力を支える手軽な朝食セット"),
          badge: tr("Năng Lượng", "Office Boost", "元气满满", "활력 충전", "エネルギー補給"),
          badgeCls: "nb-lux-pill-champagne",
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
        <div id="nbSmartCombosSection" class="nb-glass-card nb-specular-edge nb-reveal-3d relative z-10 mt-12 mb-12 rounded-3xl border border-[#122c20]/10 bg-[#fbfaf6] p-5 sm:p-7">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <p class="nb-eyebrow text-[#7c6a46] mb-1">${tr("Tuyển chọn dinh dưỡng · 1 chạm", "Curated Nutrition · 1-Tap", "甄选营养套装 · 一键配齐", "맞춤 영양 큐레이션 · 원터치", "厳選栄養セット・ワンタップ")}</p>
              <h2 class="nb-editorial-serif text-xl sm:text-2xl font-bold text-[#122c20] flex items-center gap-2">
                ${nbSvg('bowl', 'size-5 text-[#122c20]')}
                <span>${tr("Combo Bữa Ăn ", "1-Tap ", "一键加购 ", "1터치 ", "ワンタップ ")}<em class="nb-editorial-italic font-semibold text-[#183929]">${tr("Thông Minh", "Smart Meal Combos", "智能轻食组合", "스마트 식단 콤보", "スマートミールセット")}</em>${tr(" 1 Chạm", "", "", "", "")}</span>
              </h2>
              <p class="text-xs text-[#526348] mt-0.5">${tr("Gợi ý bữa ăn trọn bộ tiện lợi, đủ chất dinh dưỡng và tối ưu chi phí", "Convenient, nutrient-balanced full meal combos", "便捷营养、高性价比的健康轻食套装", "영양 균형과 실속을 모두 갖춘 든든한 세트", "栄養バランスとコスパを両立したお得なセット")}</p>
            </div>
            <span class="nb-pill-3d hidden md:inline-flex items-center gap-1 rounded-full bg-[#122c20] border border-[#b6914c]/35 px-3 py-1 text-xs font-semibold text-[#e8d5a8]">
              ${nbSvg('leaf', 'size-3.5 text-[#d4b572]')} 3D Combo Tray
            </span>
          </div>

          <!-- Khay thực phẩm 3D tương tác (Woven Rattan / Oak Tray với spring drop-bounce physics) -->
          <div id="nbCombo3dStage" class="nb-combo-3d-stage">
            <canvas id="nbCombo3dCanvas" class="nb-combo-3d-canvas" aria-label="Interactive 3D Smart Combo Tray"></canvas>
            <div id="nbComboMobilePreview" class="grid grid-cols-3 gap-2 w-full md:hidden py-1.5">
              ${activeCombo.items.slice(0, 3).map(p => `
                <div class="min-w-0 text-center">
                  <img src="${imgSrc(p, 'thumb')}" alt="${pname(p)}" loading="lazy" decoding="async" class="mx-auto size-16 sm:size-24 rounded-2xl object-cover border border-white shadow-sm">
                  <p class="mt-1 text-[10px] sm:text-xs font-semibold text-[#234d38] line-clamp-2 leading-tight">${pname(p)}</p>
                </div>
              `).join("")}
            </div>
            <div class="pointer-events-none absolute inset-x-3 top-2.5 z-10 hidden md:flex items-center justify-between gap-2">
              <div class="min-w-0 inline-flex items-center gap-1.5 rounded-full bg-[#122c20] border border-[#b6914c]/30 px-3 py-1 text-[11px] font-semibold text-[#fbfaf6] shadow-md">
                <span class="size-1.5 shrink-0 rounded-full bg-[#d4b572]"></span>
                <span id="nbCombo3dTitle" class="truncate">${activeCombo.title}</span>
              </div>
              ${nbRenderMoodToggleBtn("combo")}
            </div>
            <div class="pointer-events-none absolute right-3 bottom-2.5 hidden md:inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#234d38]/20 px-3 py-1 text-[11px] font-semibold text-[#173727] shadow-xs">
              <span>${tr("Kéo xoay khay 360° · Chọn combo để bày món", "Drag tray to spin 360° · Tap combo to swap", "拖动托盘 360° 旋转 · 点击套餐切换", "트레이 360° 드래그 · 콤보 선택 미리보기", "トレイを360°ドラッグ・セット切替")}</span>
            </div>
          </div>

          <div id="nbSmartCombosGrid" class="grid grid-cols-1 md:grid-cols-3 gap-5">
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

    window.nbRefreshSmartCombosSection = function () {
      if (State.route !== "shop") return;
      const grid = document.getElementById("nbSmartCombosGrid");
      const fn = (typeof window.renderSmartCombos === "function") ? window.renderSmartCombos : renderSmartCombos;
      const html = fn();
      if (!html) return;
      if (grid) {
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        const nextGrid = tmp.querySelector("#nbSmartCombosGrid");
        if (nextGrid) {
          grid.innerHTML = nextGrid.innerHTML;
          grid.querySelectorAll(".nb-reveal-3d").forEach(el => el.classList.add("nb-revealed", "nb-reveal-settled"));
          nbSelectCombo3d(State.activeComboId);
          return;
        }
      }
      const box = document.getElementById("nbSmartCombosSection");
      if (box) {
        box.outerHTML = html;
        const nextBox = document.getElementById("nbSmartCombosSection");
        if (nextBox) {
          nextBox.classList.add("nb-revealed", "nb-reveal-settled");
          nextBox.querySelectorAll(".nb-reveal-3d").forEach(el => el.classList.add("nb-revealed", "nb-reveal-settled"));
        }
        nbSelectCombo3d(State.activeComboId);
      }
    };

    function nbSelectCombo3d(comboId) {
      const cat = window._nbComboCatalog;
      if (!cat || !cat[comboId]) return;
      State.activeComboId = comboId;
      const cb = cat[comboId];
      window._nbActiveComboPayload = { id: cb.id, items: cb.items };
      const titleEl = document.getElementById("nbCombo3dTitle");
      if (titleEl) titleEl.textContent = cb.title;
      const mobilePreview = document.getElementById("nbComboMobilePreview");
      if (mobilePreview && Array.isArray(cb.items)) {
        mobilePreview.innerHTML = cb.items.slice(0, 3).map(p => `
          <div class="min-w-0 text-center">
            <img src="${imgSrc(p, 'thumb')}" alt="${pname(p)}" loading="lazy" decoding="async" class="mx-auto size-16 sm:size-24 rounded-2xl object-cover border border-white shadow-sm">
            <p class="mt-1 text-[10px] sm:text-xs font-semibold text-[#234d38] line-clamp-2 leading-tight">${pname(p)}</p>
          </div>
        `).join("");
      }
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
      const hasProSort = !!(window.NBValueSorter && typeof window.NBValueSorter.getMode === "function" && window.NBValueSorter.getMode() !== "default");
      const hasExtraFilters =
        (State.diet && State.diet.length > 0) ||
        (State.avoid && State.avoid.length > 0) ||
        !!State.inStock ||
        !!State.onlyWish ||
        !!State.onlyFit ||
        !!State.onlyRescue ||
        (State.sort && State.sort !== "default") ||
        (State.m2CalRange && State.m2CalRange !== "all") ||
        (State.m2PriceRange && State.m2PriceRange !== "all") ||
        !!State.m2OnlyOrganic ||
        (State.m2DietGoal && State.m2DietGoal !== "all") ||
        (Number(State.m2MinProtein) > 0) ||
        (State.m2QuickSort && State.m2QuickSort !== "default") ||
        !!State.visualSearch ||
        hasProSort;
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
                if (State.onlyRescue) chips.push({ label: tr("Giải cứu cận hạn", "Near-expiry rescue", "临期抢救特惠", "임박 특가 구출", "賞味期限間近レスキュー"), act: "State.onlyRescue=false;nbRefreshShopGrid()" });
                if (State.m2CalRange && State.m2CalRange !== "all") {
                  const calLbl = State.m2CalRange === "lt300" ? "< 300 kcal" : (State.m2CalRange === "300_500" ? "300–500 kcal" : "< 600 kcal");
                  chips.push({ label: calLbl, act: "nbM2SetFilter('m2CalRange','all')" });
                }
                if (State.m2PriceRange && State.m2PriceRange !== "all") {
                  const prLbl = State.m2PriceRange === "lt60k" ? "< 60k" : (State.m2PriceRange === "60_120k" ? "60–120k" : "> 120k");
                  chips.push({ label: prLbl, act: "nbM2SetFilter('m2PriceRange','all')" });
                }
                if (State.m2OnlyOrganic) chips.push({ label: tr("100% Hữu cơ", "100% Organic", "100% 有机", "100% 유기농", "100%有機"), act: "nbM2SetFilter('m2OnlyOrganic')" });
                if (State.m2DietGoal && State.m2DietGoal !== "all") chips.push({ label: `${tr("Mục tiêu:", "Goal:", "目标:", "목표:", "目標:")} ${State.m2DietGoal}`, act: "nbM2SetFilter('m2DietGoal','all')" });
                if (Number(State.m2MinProtein) > 0) chips.push({ label: `≥ ${State.m2MinProtein}g ${tr("đạm", "protein", "蛋白", "단백질", "P")}`, act: `nbM2SetFilter('m2MinProtein', ${Number(State.m2MinProtein)})` });
                if (State.m2QuickSort && State.m2QuickSort !== "default") chips.push({ label: `${tr("Sắp xếp:", "Sort:", "排序:", "정렬:", "並び:")} ${State.m2QuickSort}`, act: "nbM2SetQuickSort('default')" });
                const proMode = (window.NBValueSorter && typeof window.NBValueSorter.getMode === "function") ? window.NBValueSorter.getMode() : "default";
                if (proMode !== "default") chips.push({ label: `${tr("Chỉ số:", "Rank:", "排序:", "정렬:", "指標:")} ${proMode}`, act: "nbSetProSortMode('default')" });
                if (State.visualSearch) chips.push({ label: tr("Tìm bằng ảnh", "Visual search", "以图搜餐", "이미지 검색", "画像検索"), act: "nbClearVisualSearch()" });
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
      <div id="nbMenuGridHeading" class="relative z-10 mb-3.5 px-1 sm:px-2 flex items-center justify-between scroll-mt-28">
        <h2 class="text-lg sm:text-xl font-bold text-[#173727] font-heading">
          ${State.category === "all" ? tr("Tất cả thực đơn", "All Menu Items", "所有菜单商品", "전체 메뉴", "すべてのメニュー") : categoryName(State.category)}
          <span class="ml-1 text-xs font-medium text-[#3c4d35]">(${filtered.length} ${tr("món", "items", "款", "개", "品")})</span>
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
      const prevY = window.scrollY || window.pageYOffset || 0;
      const docEl = document.documentElement;
      const morphWrap = document.getElementById("nbIntroMorphWrap");
      const wasDefaultHidden = !!(morphWrap && morphWrap.classList.contains("hidden"));
      const filtered = getFilteredProducts();
      const { hasExtraFilters, isDefaultView } = nbComputeShopFilterFlags();
      if (wasDefaultHidden && isDefaultView && docEl) {
        docEl.style.overflowAnchor = "none";
      }
      const defHero = document.getElementById("nbShopDefaultSections");
      if (morphWrap) morphWrap.classList.toggle("hidden", !isDefaultView);
      const defCar = document.getElementById("nbShopDefaultCarousels");
      if (defHero) defHero.classList.toggle("hidden", !isDefaultView);
      if (defCar) defCar.classList.toggle("hidden", !isDefaultView);

      gridBox.innerHTML = renderShopGridAreaHtml(filtered, hasExtraFilters);
      if (wasDefaultHidden && isDefaultView) {
        window.scrollTo({ top: prevY, behavior: "auto" });
        requestAnimationFrame(() => {
          window.scrollTo({ top: prevY, behavior: "auto" });
          if (docEl) docEl.style.overflowAnchor = "";
        });
      }

      // Update active category, diet pills, wish pill & quick-search button highlights without full DOM rebuild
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
          lbl.classList.toggle("border-[#234d38]", active);
          lbl.classList.toggle("bg-[#234d38]", active);
          lbl.classList.toggle("text-white", active);
          lbl.classList.toggle("border-[#dce2d4]", !active);
          lbl.classList.toggle("bg-white/95", !active);
          lbl.classList.toggle("text-[#173727]", !active);
        }
      });

      document.querySelectorAll("[data-nb-diet-pill]").forEach(btn => {
        const key = btn.getAttribute("data-nb-diet-pill");
        const active = Array.isArray(State.diet) && State.diet.includes(key);
        btn.classList.toggle("border-[#234d38]", active);
        btn.classList.toggle("bg-[#234d38]", active);
        btn.classList.toggle("text-white", active);
        btn.classList.toggle("shadow-xs", active);
        btn.classList.toggle("scale-[1.02]", active);
        btn.classList.toggle("border-[#dce2d4]", !active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-[#434f3d]", !active);
        const chk = btn.querySelector("[data-nb-pill-chk]");
        if (chk) chk.classList.toggle("hidden", !active);
      });

      document.querySelectorAll("[data-nb-wish-pill]").forEach(btn => {
        const active = !!State.onlyWish;
        btn.classList.toggle("border-[#234d38]", active);
        btn.classList.toggle("bg-[#234d38]", active);
        btn.classList.toggle("text-white", active);
        btn.classList.toggle("shadow-xs", active);
        btn.classList.toggle("scale-[1.02]", active);
        btn.classList.toggle("border-[#dce2d4]", !active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-[#434f3d]", !active);
        const chk = btn.querySelector("[data-nb-pill-chk]");
        if (chk) chk.classList.toggle("hidden", !active);
        const lbl = btn.querySelector("[data-nb-pill-lbl]");
        if (lbl) lbl.textContent = tr(`Món yêu thích ♥ (${State.wishlist.length})`, `Favorites ♥ (${State.wishlist.length})`, `我的收藏 ♥ (${State.wishlist.length})`, `관심 메뉴 ♥ (${State.wishlist.length})`, `お気に入り ♥ (${State.wishlist.length})`);
      });

      const curSearchLow = (State.search || "").trim().toLowerCase();
      document.querySelectorAll("[data-nb-qsearch]").forEach(btn => {
        const q = (btn.getAttribute("data-nb-qsearch") || "").trim().toLowerCase();
        btn.classList.toggle("nb-chip-active", !!curSearchLow && curSearchLow === q);
      });

      const hfb = document.getElementById("nbHealthyFiltersBox");
      if (hfb) hfb.innerHTML = renderHealthyFilters();
      document.querySelectorAll("[data-nb-cat-clear]").forEach(el => {
        el.classList.toggle("hidden", !(State.search !== "" || State.vitaminQuery !== "" || State.maxCalories !== "" || hasExtraFilters));
      });

      gridBox.querySelectorAll("img.nb-img-reveal").forEach(img => {
        if (img.complete) img.classList.add("nb-img-loaded");
      });
      gridBox.querySelectorAll(".nb-reveal-3d").forEach(el => {
        el.classList.add("nb-revealed", "nb-reveal-settled");
      });
      if (typeof nbMeasureScrollCache === "function") nbMeasureScrollCache();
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
      State.onlyRescue = false;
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

    function nbPageBannerHtml(_bgFile, innerHtml, extraCls = "mb-6 p-5 sm:p-7") {
      return `<div class="nb-page-hero-banner ${extraCls}">${innerHtml}</div>`;
    }

    var _nbHeroVidIO = null;
    var _nbHeroMorphCleanup = null;
    window.nbReplayHeroVideo = function () {
      const vid = document.getElementById("nbHeroBgVideo");
      const replayBtn = document.getElementById("nbHeroReplayBtn");
      const toggleBtn = document.getElementById("nbHeroVidToggleBtn");
      State.heroVideoPaused = false;
      State.heroVideoEnded = false;
      const hero = document.getElementById("nbHero3d");
      if (hero) hero.classList.remove("nb-hero-video-paused");
      if (replayBtn) replayBtn.classList.add("hidden");
      if (toggleBtn) toggleBtn.textContent = `⏸ ${tr("Tắt nền động", "Pause background", "暂停视频背景", "배경 일시정지", "背景停止")}`;
      if (vid) {
        try {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } catch (_) {}
      }
    };

    window.nbToggleHeroVideo = function () {
      const vid = document.getElementById("nbHeroBgVideo");
      const hero = document.getElementById("nbHero3d");
      const btn = document.getElementById("nbHeroVidToggleBtn");
      const off = !!State.heroVideoPaused;
      State.heroVideoPaused = !off;
      if (hero) hero.classList.toggle("nb-hero-video-paused", State.heroVideoPaused);
      if (vid) {
        if (State.heroVideoPaused) {
          try { vid.pause(); } catch (_) {}
        } else {
          try {
            if (State.heroVideoEnded || vid.ended) {
              vid.currentTime = 0;
              State.heroVideoEnded = false;
              const replayBtn = document.getElementById("nbHeroReplayBtn");
              if (replayBtn) replayBtn.classList.add("hidden");
            }
            vid.play().catch(() => {});
          } catch (_) {}
        }
      }
      if (btn) {
        btn.textContent = State.heroVideoPaused
          ? `▶ ${tr("Bật nền động", "Play background", "开启视频背景", "배경 재생", "背景再生")}`
          : `⏸ ${tr("Tắt nền động", "Pause background", "暂停视频背景", "배경 일시정지", "背景停止")}`;
      }
    };

    function nbInitHeroMorphScroll() {
      if (_nbHeroMorphCleanup) {
        try { _nbHeroMorphCleanup(); } catch (_) {}
        _nbHeroMorphCleanup = null;
      }
      const wrap = document.getElementById("nbIntroMorphWrap");
      const sheet = document.getElementById("nbMenuMorphPanel");
      if (!wrap && !sheet) return;
      if (window.innerWidth < 1024 || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        if (wrap) wrap.style.setProperty("--nb-morph", "0");
        if (sheet) sheet.style.setProperty("--nb-morph", "1");
        return;
      }
      let rafId = 0;
      const updateMorph = () => {
        rafId = 0;
        if (!wrap || wrap.classList.contains("hidden")) {
          if (sheet) sheet.style.setProperty("--nb-morph", "1");
          return;
        }
        const range = Math.max(260, Math.min(480, window.innerHeight * 0.56));
        const p = Math.max(0, Math.min(1, (window.scrollY || window.pageYOffset || 0) / range));
        wrap.style.setProperty("--nb-morph", p.toFixed(4));
        if (sheet) sheet.style.setProperty("--nb-morph", p.toFixed(4));
      };
      const onScroll = () => {
        if (!rafId) rafId = requestAnimationFrame(updateMorph);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateMorph();
      _nbHeroMorphCleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    }

    function nbInitHeroVideoObserver() {
      if (_nbHeroVidIO) {
        try { _nbHeroVidIO.disconnect(); } catch (_) {}
        _nbHeroVidIO = null;
      }
      nbInitHeroMorphScroll();
      const vid = document.getElementById("nbHeroBgVideo");
      if (!vid) return;
      vid.loop = false;
      if (!vid.dataset.nbEndedBound) {
        vid.dataset.nbEndedBound = "1";
        vid.addEventListener("ended", () => {
          State.heroVideoEnded = true;
          try { vid.pause(); } catch (_) {}
          const replayBtn = document.getElementById("nbHeroReplayBtn");
          if (replayBtn) replayBtn.classList.remove("hidden");
        });
      }
      const isMobileVideo = window.innerWidth < 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      if (isMobileVideo || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        vid.removeAttribute("autoplay");
        vid.preload = "none";
        try { vid.pause(); } catch (_) {}
        return;
      }
      if ("IntersectionObserver" in window) {
        _nbHeroVidIO = new IntersectionObserver((entries) => {
          entries.forEach(en => {
            if (en.isIntersecting && !State.heroVideoPaused && !State.heroVideoEnded && !vid.ended) {
              try { vid.play().catch(() => {}); } catch (_) {}
            } else if (!en.isIntersecting) {
              try { vid.pause(); } catch (_) {}
            }
          });
        }, { threshold: 0.12 });
        _nbHeroVidIO.observe(vid);
      }
    }

    let _nbFridgeChefDirectPromise = null;
    let _nbFridgeChefBusy = false;
    let _nbFridgeChefBusySince = 0;
    function nbWaitForOpenFridgeChef(maxMs) {
      return new Promise((resolve, reject) => {
        if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
          resolve();
          return;
        }
        const deadline = Date.now() + (maxMs || 4000);
        const timer = setInterval(() => {
          if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
            clearInterval(timer);
            resolve();
          } else if (Date.now() >= deadline) {
            clearInterval(timer);
            reject(new Error("Timed out waiting for NBM2.openFridgeChef"));
          }
        }, 40);
      });
    }

    function nbWaitForNbm2(maxMs) {
      return new Promise((resolve, reject) => {
        if (window.NBM2 && window.NBM2.modules) {
          resolve();
          return;
        }
        const deadline = Date.now() + (maxMs || 4000);
        const timer = setInterval(() => {
          if (window.NBM2 && window.NBM2.modules) {
            clearInterval(timer);
            resolve();
          } else if (Date.now() >= deadline) {
            clearInterval(timer);
            reject(new Error("Timed out waiting for window.NBM2"));
          }
        }, 40);
      });
    }

    window.nbTriggerFridgeChef = function (btnEl) {
      const btn = btnEl || document.getElementById("nbTopFridgeChefBtn") || document.getElementById("nbOpenFridgeChefBtn");
      if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
        window.NBM2.openFridgeChef();
        return;
      }
      if (typeof window.nbOpenFridgeChef === "function") {
        window.nbOpenFridgeChef();
        return;
      }
      if (_nbFridgeChefBusy && (Date.now() - _nbFridgeChefBusySince) < 5000) return;
      _nbFridgeChefBusy = true;
      _nbFridgeChefBusySince = Date.now();
      if (btn) btn.setAttribute("aria-busy", "true");
      if (!_nbFridgeChefDirectPromise) {
        _nbFridgeChefDirectPromise = nbWaitForNbm2(4000)
          .then(() => {
            if (typeof window.nbOpenFridgeChef === "function") {
              return window.nbEnsureFridgeChef();
            }
            const stale = document.querySelector('script[src*="nb-fridge-chef.js"]');
            if (stale && (!window.NBM2 || typeof window.NBM2.openFridgeChef !== "function")) {
              stale.remove();
            }
            return nbLoadClassicScript("./features/nb-fridge-chef.js?v=20261219i")
              .then(() => nbWaitForOpenFridgeChef(4000));
          })
          .catch((err) => {
            _nbFridgeChefDirectPromise = null;
            throw err;
          });
      }
      _nbFridgeChefDirectPromise
        .then(() => {
          _nbFridgeChefBusy = false;
          if (btn) btn.removeAttribute("aria-busy");
          if (window.NBM2 && typeof window.NBM2.openFridgeChef === "function") {
            window.NBM2.openFridgeChef();
          } else if (typeof window.nbOpenFridgeChef === "function") {
            window.nbOpenFridgeChef();
          }
        })
        .catch(() => {
          _nbFridgeChefBusy = false;
          if (btn) btn.removeAttribute("aria-busy");
          if (typeof window.showToast === "function") {
            window.showToast(tr("Không thể tải Đầu bếp AI, bạn thử bấm lại nhé.", "Could not load AI Chef, please try again.", "无法加载 AI 大厨，请重试。", "AI 셰프를 불러올 수 없습니다. 다시 시도해 주세요.", "AIシェフを読み込めませんでした。もう一度お試しください。"), "error");
          }
        });
    };

    if (!window._nbFridgeChefDelegationBound) {
      window._nbFridgeChefDelegationBound = true;
      document.addEventListener("click", (e) => {
        const target = e.target && e.target.closest ? e.target.closest("#nbTopFridgeChefBtn, #nbOpenFridgeChefBtn") : null;
        if (!target) return;
        e.preventDefault();
        e.stopPropagation();
        window.nbTriggerFridgeChef(target);
      }, true);
    }

    function renderShop() {
      const filtered = getFilteredProducts();
      const hasNutrientFilter = State.search !== "" || State.vitaminQuery !== "" || State.maxCalories !== "";

      // Định nghĩa 5 danh mục hình tròn botanical Quiet Luxury với biểu tượng SVG nét mảnh
      const CATEGORY_CIRCLES = [
        {
          id: "all",
          vi: "Tất cả món", en: "All items", zh: "全部菜单", ko: "전체 메뉴", ja: "全メニュー",
          bg: "#f5f3ec",
          border: "#e0dbce",
          icon: `<svg class="size-6 text-[#122c20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`
        },
        {
          id: "meals",
          vi: "Món nấu chín", en: "Ready meals", zh: "熟食便当", ko: "식사 도시락", ja: "お弁当・主食",
          bg: "#edf2ec",
          border: "#d3dfd0",
          icon: `<svg class="size-6 text-[#183929]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 8v2"/><path d="M12 7v3"/><path d="M17 8v2"/></svg>`
        },
        {
          id: "snacks",
          vi: "Đồ ăn nhẹ", en: "Snacks", zh: "健康零食", ko: "간식", ja: "スナック",
          bg: "#f7f1e6",
          border: "#e5d8c0",
          icon: `<svg class="size-6" style="color:#9a5b2c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><circle cx="10" cy="15" r="1" fill="currentColor"/><circle cx="14" cy="14" r="1.5" fill="currentColor"/></svg>`
        },
        {
          id: "supplements",
          vi: "Bổ sung", en: "Supplements", zh: "营养补充", ko: "영양 보충", ja: "サプリメント",
          bg: "#eef1f0",
          border: "#d3dad7",
          icon: `<svg class="size-6" style="color:#2c4e43" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`
        },
        {
          id: "ingredients",
          vi: "Gia vị", en: "Spices", zh: "烹饪佐料", ko: "양념/소스", ja: "調味料",
          bg: "#f6f2e4",
          border: "#e3d9b8",
          icon: `<svg class="size-6 text-[#7c6a46]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
        }
      ];

      // Dữ liệu cho 3 hàng cuộn ngang Shopee (chỉ lấy món đang bán, không phải hàng mẫu và chưa hết hạn)
      const activeValid = State.products.filter(p => p.is_active && !isSample(p) && nbExpiryInfo(p).status !== "expired");
      const bestSellers = activeValid.filter(p => p.tag_badge === 'bestseller' || [1, 3, 8, 10].includes(p.id));
      const todayDeals = activeValid.filter(p => (p.original_price_vnd && p.original_price_vnd > p.price_vnd) || p.tag_badge === 'near_expiry' || nbExpiryInfo(p).discountPct > 0 || [2, 5, 7].includes(p.id));
      const newArrivals = activeValid.filter(p => p.tag_badge === 'new' || [4, 6, 9].includes(p.id));

      const { hasExtraFilters, isDefaultView } = nbComputeShopFilterFlags();
      const isMobileHero = window.innerWidth < 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      const heroFeatured = activeValid[0] || State.products[0] || (typeof INITIAL_PRODUCTS !== "undefined" ? INITIAL_PRODUCTS[0] : null);
      const heroFeaturedExp = heroFeatured ? nbExpiryInfo(heroFeatured) : null;

      return `
    <section id="catalog" class="relative overflow-x-clip mx-auto w-full max-w-[1440px] scroll-mt-28 px-4 pb-12 pt-4 sm:px-8 sm:pt-6 lg:px-16">
      <!-- Nền đồ họa mesh gradient hữu cơ động siêu nhẹ (Visual Craft) -->
      <div class="nb-organic-mesh-bg" aria-hidden="true"></div>
      <!-- Họa tiết lá & hoa hữu cơ mảnh nhẹ ở 2 bên rìa (không che nội dung) -->
      <svg class="nb-leaf-bg pointer-events-none select-none absolute -right-6 top-2 size-36 text-[#88b394] opacity-25 transition-transform duration-75" viewBox="0 0 180 180" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M150 25 C85 25, 35 75, 35 145 C105 145, 150 95, 150 25 Z" fill="#e8f5e9"/>
        <circle cx="118" cy="54" r="10" fill="#fef3c7" stroke="#ca8a04" stroke-width="1.2" opacity="0.65"/>
      </svg>
      <svg class="nb-leaf-bg pointer-events-none select-none absolute -left-6 top-28 size-32 text-[#88b394] opacity-25 transition-transform duration-75" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M20 140 C20 60, 80 20, 140 20 C140 80, 100 140, 20 140 Z" fill="#e8f5e9"/>
        <circle cx="52" cy="108" r="8" fill="#fce7f3" stroke="#be185d" stroke-width="1.2" opacity="0.55"/>
      </svg>

      <!-- Màn hình Intro Video mở màn chạy 1 lần (Cuộn Morph như PowerPoint, tự ẩn khi tìm kiếm/lọc) -->
      <div id="nbIntroMorphWrap" class="nb-intro-morph-wrap ${isDefaultView ? '' : 'hidden'}">
        <div id="nbShopDefaultSections">
          <div id="nbHero3d" class="nb-hero-3d nb-intro-morph-card nb-specular-edge relative z-10 overflow-hidden p-4 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
            <div class="nb-hero-video-wrap" aria-hidden="true">
              <video id="nbHeroBgVideo" class="hidden" muted playsinline preload="none"></video>
              <div class="nb-hero-video-scrim"></div>
            </div>
            <canvas id="nbHeroCanvas" class="nb-hero-canvas" aria-hidden="true"></canvas>

            <div class="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
              <div class="nb-hero-layer-text nb-intro-morph-text nb-hero-glass-panel p-5 sm:p-8 lg:col-span-7 space-y-4">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="nb-eyebrow text-[#7c6a46] flex items-center gap-2">
                    <span class="nb-hero-live-dot" aria-hidden="true"></span>
                    <span>${tr("NourishBitfe Organics · Ăn lành, sống nhẹ", "NourishBitfe Organics · Eat well, live light", "NourishBitfe 有机轻食 · 健康生活", "NourishBitfe 오가닉 · 건강한 매일", "NourishBitfe オーガニック・健やかな毎日")}</span>
                  </p>
                </div>

                <h1 class="text-2xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#122c20] font-heading leading-[1.12]">
                  ${tr("Thực phẩm hữu cơ tươi ngon,", "Fresh organic meals,", "新鲜有机健康轻食，", "신선한 유기농 클린 식단,", "新鮮なオーガニック食で、")}
                  <em class="nb-editorial-serif nb-editorial-italic font-semibold block mt-0.5 text-[#183929]">${tr("ăn lành, sống vui mỗi ngày", "eat clean, live joyful every day", "健康美味，乐享每一天", "가볍고 즐거운 매일을 시작하세요", "軽やかで楽しい毎日を")}</em>
                </h1>

                <p class="max-w-xl text-xs sm:text-sm text-[#3c4d35] leading-relaxed">
                  ${tr(
                    "Chế biến tươi mới trong ngày từ nông sản hữu cơ tuyển chọn, tính chuẩn Kcal & Protein theo mục tiêu BMI/TDEE của riêng bạn và giao nhanh 2 giờ.",
                    "Freshly prepared daily from traceable organic produce, calorie & protein matched to your BMI/TDEE goals, delivered warm in 2 hours.",
                    "每日甄选可溯源有机农产现做，依据您的 BMI/TDEE 目标精准配比热量与蛋白质，2小时鲜温直达。",
                    "엄선된 유기농 식재료로 매일 신선하게 조리하며, 나만의 BMI/TDEE 목표에 맞춘 영양 밸런스를 2시간 안에 배송합니다.",
                    "厳選オーガニック食材で毎日手作り。あなたのBMI/TDEE目標に寄り添う栄養バランスを2時間でお届けします。"
                  )}
                </p>

                <div class="flex flex-wrap items-center gap-3 pt-1">
                  <button type="button" data-nb-magnetic onclick="const el=document.getElementById('nbMenuMorphPanel');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});"
                          class="nb-tactile-btn nb-btn-shine nb-card-add-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold cursor-pointer">
                    ${nbSvg('bowl', 'size-4')}
                    <span>${tr("Khám phá thực đơn ↓", "Explore Menu ↓", "探索精选菜单 ↓", "추천 메뉴 보기 ↓", "メニューを見る ↓")}</span>
                  </button>
                  <button type="button" data-nb-magnetic onclick="navigate('health')"
                          class="nb-tactile-btn-light inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#143324]/20 bg-white px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-[#143324] hover:border-[#143324]/45 cursor-pointer">
                    ${nbSvg('target', 'size-4 text-[#ea580c]')}
                    <span>${tr("Tính BMI & TDEE", "BMI & TDEE Tool", "计算 BMI & TDEE", "BMI & TDEE 계산", "BMI・TDEE計算")}</span>
                  </button>
                </div>

                <div class="nb-hero-trust-strip">
                  <span class="nb-hero-trust-item">
                    <span class="nb-hero-trust-icon" aria-hidden="true">${nbSvg('leaf', 'size-3.5')}</span>
                    <span>${tr("100% Hữu cơ · QR Truy xuất", "100% Organic · QR Trace", "100%有机 · 扫码溯源", "100% 유기농 · QR 이력", "100%有機・QRトレーサビリティ")}</span>
                  </span>
                  <span class="nb-hero-trust-item">
                    <span class="nb-hero-trust-icon" aria-hidden="true">${nbSvg('scale', 'size-3.5')}</span>
                    <span>${tr("Minh bạch Kcal & Macro", "Exact Kcal & Macro", "透明热量与营养", "투명한 칼로리·영양", "明朗カロリー・栄養")}</span>
                  </span>
                  <span class="nb-hero-trust-item">
                    <span class="nb-hero-trust-icon" aria-hidden="true">${nbSvg('truck', 'size-3.5')}</span>
                    <span>${tr("Giao tươi nóng 2 giờ", "2h Fresh Delivery", "2小时鲜温直达", "2시간 신선 배송", "2時間フレッシュ配送")}</span>
                  </span>
                </div>
              </div>

              <div class="nb-hero-layer-stage lg:col-span-5 flex justify-center lg:justify-end">
                <div id="nbHeroFoodStage" class="nb-hero-food-stage" title="${tr("Rê chuột để nghiêng · Bấm để nhún 3D", "Hover to parallax · Click to bounce 3D", "移动鼠标互动 · 点击弹跳 3D", "마우스 패럴랙스 · 클릭 3D 바운스", "ホバー連動・クリックで3Dバウンス")}">
                  ${heroFeatured && heroFeatured.calories_kcal !== null ? `
                    <span class="nb-hero-macro-chip tabular-nums">
                      ${nbSvg('sparkles', 'size-3')}
                      <span>${fmtNum(heroFeatured.calories_kcal)} kcal · ${fmtNum(heroFeatured.protein_g)}g P</span>
                    </span>
                  ` : ''}
                  <canvas id="nbHeroFoodCanvas" class="nb-hero-food-canvas" aria-label="${tr("Mô hình 3D thực phẩm hữu cơ nổi bật", "Featured 3D Organic Food Showcase", "精选3D有机美食展示", "3D 유기농 푸드 쇼케이스", "3Dオーガニックフードショーケース")}"></canvas>
                  ${heroFeatured ? `
                    <div class="nb-hero-food-fallback">
                      <img src="${imgSrc(heroFeatured, 'detail')}" alt="${pname(heroFeatured)}" loading="eager" fetchpriority="high" decoding="async" class="h-[240px] sm:h-full w-full object-cover">
                    </div>
                  ` : ''}
                  <div class="relative z-10 flex items-center justify-between gap-2.5 border-t border-[#143324]/10 bg-white px-4 py-3">
                    <div class="min-w-0">
                      <p class="text-xs sm:text-sm font-bold text-[#143324] font-heading truncate">${heroFeatured ? pname(heroFeatured) : "NourishBitfe Organic Set"}</p>
                      <p class="text-[11px] text-[#526348] truncate">${tr("Chạm để bật 3D 360° tương tác", "Tap to launch interactive 3D", "点击开启互动 3D", "탭하여 3D 열기", "タップで3Dを表示")}</p>
                    </div>
                    ${heroFeatured ? `
                      <button type="button" data-nb-magnetic onclick="event.stopPropagation(); openQuickView(${heroFeatured.id}, '3d')"
                              class="nb-tactile-btn nb-card-add-btn shrink-0 inline-flex min-h-[36px] items-center gap-1 rounded-full px-3.5 py-1 text-[11px] font-bold cursor-pointer">
                        <span>3D 360°</span> →
                      </button>
                    ` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Khối Tìm kiếm & Thực đơn trượt Morph mượt lên trên Intro Video -->
      <div id="nbMenuMorphPanel" class="nb-menu-morph-sheet scroll-mt-24 mt-10 sm:mt-14">
      <!-- Dải tiêu đề Thực đơn gọn nhẹ (1 thanh tìm kiếm duy nhất trên Header) -->
      ${nbPageBannerHtml("menu.webp", `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="min-w-0">
            <p class="nb-eyebrow text-[#7c6a46] flex items-center gap-1.5">
              ${nbSvg('leaf', 'size-3 shrink-0 text-[#b6914c]')}
              <span>${tr("Thực đơn tươi mỗi ngày · Minh bạch Kcal", "Fresh Daily Menu · Transparent Kcal", "每日新鲜轻食 · 透明热量", "매일 신선한 메뉴 · 투명한 칼로리", "毎日新鮮メニュー・明朗カロリー")}</span>
            </p>
            <h2 class="mt-1.5 text-lg sm:text-2xl font-extrabold text-[#122c20] font-heading tracking-tight">
              ${tr("Chọn nhanh món sạch hợp mục tiêu", "Pick clean meals for your goal", "快速挑选符合目标的健康餐", "목표에 맞는 클린 식단 선택", "目標に合うヘルシーメニュー")}
            </h2>
          </div>
          ${nbIsStaffOrSeller() ? "" : `<div class="flex items-center gap-2 shrink-0">
            <button id="nbTopFridgeChefBtn" type="button"
                    class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#b6914c]/40 bg-[#122c20] px-4 py-1.5 text-xs font-semibold text-[#fbfaf6] shadow-xs hover:bg-[#0c2017] active:scale-95 transition-all cursor-pointer whitespace-nowrap">
              ${nbSvg('sparkles', 'size-3.5 text-[#d4b572]')} <span>${tr("Đầu bếp AI", "AI Chef", "AI 冰箱大厨", "AI 셰프", "AIシェフ")}</span>
            </button>
          </div>`}
        </div>
      `, "relative z-10 mb-5 px-4 py-4 sm:px-6 sm:py-5")}

      <!-- Hàng biểu tượng danh mục tròn màu pastel với hình bên trong -->
      <div class="relative z-10 mb-3 sm:mb-4 flex items-center justify-start sm:justify-center gap-2.5 sm:gap-4 overflow-x-auto pb-2 pt-1 px-1 no-scrollbar">
        ${CATEGORY_CIRCLES.map(cat => {
          const active = State.category === cat.id;
          return `
            <button type="button" data-nb-cat-btn="${cat.id}" onclick="State.category='${cat.id}';nbRefreshShopGrid()" 
                    class="group flex flex-col items-center gap-2 focus:outline-none flex-shrink-0 cursor-pointer">
              <div class="nb-cat-orb-3d nb-cat-lux-circle size-16 sm:size-20 rounded-full flex items-center justify-center border ${active ? 'scale-105' : ''}" 
                   style="background-color: ${cat.bg}; border-color: ${active ? '#122c20' : cat.border};${active ? ' box-shadow: 0 0 0 2px rgba(182,145,76,0.42);' : ''}">
                ${cat.icon}
              </div>
              <span data-nb-cat-lbl class="inline-block rounded-full border px-2.5 py-0.5 text-xs sm:text-sm font-bold transition-colors shadow-2xs ${active ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-white/95 text-[#173727] group-hover:border-[#234d38] group-hover:bg-white'}">
                ${tr(cat.vi, cat.en, cat.zh, cat.ko, cat.ja)}
              </span>
            </button>
          `;
        }).join("")}
          <button type="button" data-nb-cat-clear onclick="resetAllShopFilters()" 
                  class="${(hasNutrientFilter || hasExtraFilters) ? '' : 'hidden '}flex flex-col items-center gap-2 focus:outline-none flex-shrink-0">
            <div class="size-16 sm:size-20 rounded-full flex items-center justify-center bg-[#fde8d8] border-2 border-[#f0925a] shadow-xs hover:scale-105 transition-all text-[#ea580c]">
              <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </div>
            <span class="inline-block rounded-full border border-[#f0925a] bg-white/95 px-2.5 py-0.5 text-xs font-bold text-[#c2410c] shadow-2xs">${tr("Xóa lọc", "Clear", "清除筛选", "초기화", "解除")}</span>
          </button>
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
          { key: 'rescue', vi: '🌿 Giải cứu cận hạn', en: '🌿 Near-expiry rescue', zh: '🌿 临期抢救特惠', ko: '🌿 임박 특가 구출', ja: '🌿 賞味期限間近レスキュー', on: State.onlyRescue, act: "State.onlyRescue = !State.onlyRescue; nbRefreshShopGrid()" },
          { key: 'wish', vi: `Yêu thích ♥ (${State.wishlist.length})`, en: `Favorites ♥ (${State.wishlist.length})`, zh: `我的收藏 ♥ (${State.wishlist.length})`, ko: `관심 메뉴 ♥ (${State.wishlist.length})`, ja: `お気に入り ♥ (${State.wishlist.length})`, on: State.onlyWish, act: "State.onlyWish = !State.onlyWish; nbRefreshShopGrid()" }
        ].map(p => `
          <button type="button" ${p.key === 'wish' ? 'data-nb-wish-pill="1"' : `data-nb-diet-pill="${p.key}"`} onclick="${p.act}" class="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${p.on ? 'border-[#1b4d2e] bg-[#1b4d2e] text-white shadow-xs scale-[1.02]' : 'border-[#dce2d4] bg-white/95 text-[#434f3d] hover:border-[#648358] hover:bg-[#f9faf7]'}">
            <span data-nb-pill-chk class="text-xs ${p.on ? '' : 'hidden'}">✓</span>
            <span data-nb-pill-lbl>${tr(p.vi, p.en, p.zh, p.ko, p.ja)}</span>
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

      <!-- Bộ lọc nâng cao & từ khóa nhanh (thu gọn gọn gàng trước lưới món ăn) -->
      <details class="nb-glass-card nb-specular-edge relative z-10 mb-5 rounded-2xl border border-[#e6ede0] bg-white/95 px-4 py-3 transition-shadow hover:shadow-sm">
        <summary class="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#173727] font-heading">
          <span class="flex items-center gap-2">
            <svg class="size-4 text-[#1b4d2e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="1" x2="7" y1="14" y2="14"/><line x1="9" x2="15" y1="8" y2="8"/><line x1="17" x2="23" y1="16" y2="16"/></svg>
            ${tr("Bộ lọc nâng cao (dinh dưỡng, calo, sắp xếp & từ khóa)", "Advanced filters (nutrition, kcal, sort & keywords)", "高级筛选（营养、热量、排序与关键词）", "상세 필터 (영양성분, 칼로리, 정렬 & 키워드)", "詳細フィルター（栄養・カロリー・並び替え）")}
          </span>
          <span class="text-xs font-normal text-[#526348]">${tr("Mở / Thu gọn ▾", "Expand / Collapse ▾", "展开 / 折叠 ▾", "펼치기 / 접기 ▾", "展開 / 折りたたみ ▾")}</span>
        </summary>
        <div class="mt-3.5 space-y-3.5 border-t border-[#e8ece2] pt-3.5">
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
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
              return `<button type="button" data-nb-qsearch="${item.q}" onclick="State.search=State.search==='${item.q}'?'':'${item.q}';const s=document.getElementById('headerSearch');if(s)s.value=State.search;nbRefreshShopGrid()" class="nb-quick-chip-3d ${isActive ? 'nb-chip-active' : ''}">${tr(item.vi, item.en, item.zh, item.ko, item.ja)}</button>`;
            }).join("")}
          </div>
          <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label for="vitamin-query" class="mb-1 block text-xs font-medium text-[#434f3d]">${tr("Vitamin cần tìm", "Vitamin statement query", "所需维生素/微量元素")}</label>
              <input id="vitamin-query" type="search" value="${esc(State.vitaminQuery)}" oninput="const v=this.value;nbDebounceShopFilter(()=>{State.vitaminQuery=v;nbRefreshShopGrid();})" placeholder="Vitamin C / Vitamin B12 / Omega-3" class="min-h-[42px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#30382e]">
            </div>
            <div>
              <label for="max-calories" class="mb-1 block text-xs font-medium text-[#434f3d]">${tr("Kcal tối đa / khẩu phần", "Maximum kcal / serving", "最高热量 / 每份 (Kcal)")}</label>
              <input id="max-calories" type="number" min="0" step="1" inputmode="numeric" data-nb-pos-num="1" value="${esc(State.maxCalories)}" oninput="const v=this.value;nbDebounceShopFilter(()=>{State.maxCalories=v;nbRefreshShopGrid();})" placeholder="${tr("Không giới hạn (VD: 260)", "No limit (e.g. 260)", "不限 (如: 260)")}" class="min-h-[42px] w-full rounded-xl border border-[#dce2d4] bg-white px-4 py-2 text-sm text-[#30382e]">
            </div>
          </div>
          <div id="nbHealthyFiltersBox">${renderHealthyFilters()}</div>
        </div>
      </details>

      <!-- Lưới sản phẩm chính hiển thị ngay trong màn hình đầu tiên -->
      <div id="nbShopGridArea">
        ${renderShopGridAreaHtml(filtered, hasExtraFilters)}
      </div>

      <!-- Dải khuyến mãi mỏng (~80px) -->
      <div id="nbPromoBannerBox" class="mt-8">${renderSlimPromoBanner()}</div>

      <!-- Hàng cuộn ngang 3 Tab Khám phá & Smart Combos (ẩn/hiện bằng CSS để không phá hủy 3D Tray) -->
      <div id="nbShopDefaultCarousels" class="mt-12 sm:mt-16 ${isDefaultView ? '' : 'hidden'}">
        ${(() => {
          const sc = nbGetShowcaseData(State.showcaseTab);
          if (!bestSellers.length && !todayDeals.length && !newArrivals.length) return "";
          const tabs = [
            { id: "best", icon: "flame", label: tr("Bán chạy tuần này", "Best Sellers", "本周热销", "주간 베스트", "今週の人気") },
            { id: "deals", icon: "tag", label: tr("Giảm giá hôm nay", "Today's Deals", "今日特惠", "오늘의 특가", "本日のセール") },
            { id: "new", icon: "sparkles", label: tr("Món mới cập nhật", "Fresh Arrivals", "新品上架", "신메뉴", "新着メニュー") }
          ];
          return `
            <section id="nbShowcaseCarouselSection" class="nb-reveal-3d relative z-10 mb-12">
              <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div class="space-y-2">
                  <p class="nb-eyebrow text-[#7c6a46] pl-1">${tr("Bộ sưu tập nổi bật", "Featured Showcase", "精选专题展示", "추천 쇼케이스", "ピックアップ")}</p>
                  <div role="tablist" aria-label="${tr("Khám phá thực đơn", "Explore menu", "探索菜单", "메뉴 둘러보기", "メニューを探す")}" class="nb-showcase-tab-rail">
                    ${tabs.map(t => {
                      const active = sc.key === t.id;
                      return `<button type="button" role="tab" aria-selected="${active}" data-nb-showcase-tab="${t.id}" onclick="nbSwitchShowcaseTab('${t.id}')" class="nb-showcase-tab-btn ${active ? 'is-active' : ''}">${nbSvg(t.icon, "size-3.5 shrink-0")}<span>${t.label}</span></button>`;
                    }).join("")}
                  </div>
                  <p id="nbShowcaseCarouselSubtitle" class="text-xs text-[#3c4d35] font-medium pl-1">${sc.subtitle}</p>
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="const c=document.getElementById('nbShowcaseCarouselTrack');if(c)c.scrollBy({left:-280,behavior:'smooth'})" class="flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors cursor-pointer" aria-label="${tr("Cuộn danh sách sang trái", "Scroll left")}">‹</button>
                  <button type="button" onclick="const c=document.getElementById('nbShowcaseCarouselTrack');if(c)c.scrollBy({left:280,behavior:'smooth'})" class="flex size-10 items-center justify-center rounded-full border border-[#dce2d4] bg-white text-[#234d38] shadow-xs hover:bg-[#e8f5e9] transition-colors cursor-pointer" aria-label="${tr("Cuộn danh sách sang phải", "Scroll right")}">›</button>
                </div>
              </div>
              <div id="nbShowcaseCarouselTrack" class="flex gap-4 overflow-x-auto pb-6 pt-2 px-1 no-scrollbar scroll-smooth snap-x nb-carousel-mask">
                ${sc.items.map(p => `
                  <div class="w-[230px] sm:w-[250px] flex-shrink-0 snap-start flex">
                    ${renderProductCard(p, 10)}
                  </div>
                `).join("")}
              </div>
            </section>
          `;
        })()}
      <!-- Bộ gợi ý Combo Bữa Ăn Thông Minh 1 Chạm -->
      ${renderSmartCombos()}
      </div>
      </div>

      <div class="nb-surface-sheet relative z-10 mt-8 flex items-start gap-3 rounded-2xl p-4 text-xs leading-5 text-[#143324]">
        <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#e8f5e9] text-[#143324] font-bold">${nbSvg("info", "size-3.5 inline-block align-middle")}</span>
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
    <div class="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-16 mt-2">
      <div class="nb-surface-sheet flex flex-wrap items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-semibold text-[#143324]">
        <svg class="size-4 text-[#1d4732] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
        <span>${tr("Giao hàng tận nơi toàn quốc", "Nationwide express delivery", "全国快捷送达", "전국 신속 배송", "全国スピード配送")}</span>
        <span class="mx-1.5 text-[#88b394]" aria-hidden="true">·</span>
        <span>${(() => {
          const sFee = money(Number((State.settings && State.settings.shipping_fee) ?? 30000));
          const fMin = money(Number((State.settings && State.settings.free_shipping_min) ?? 300000));
          return tr(`Phí ${sFee} · Miễn phí giao từ ${fMin}`, `${sFee} fee · Free on orders over ${fMin}`, `基础运费 ${sFee} · 订单满 ${fMin} 享包邮`, `배송비 ${sFee} · ${fMin} 이상 무료배송`, `配送料 ${sFee}・${fMin}以上で送料無料`);
        })()}</span>
      </div>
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

    const NB_KITCHEN_NOTE_PRESETS = [
      { id: "less_sauce", vi: "Ít sốt", en: "Less sauce", zh: "少酱", ko: "소스 적게", ja: "ソース少なめ" },
      { id: "sauce_side", vi: "Để riêng sốt", en: "Sauce on side", zh: "酱料分装", ko: "소스 따로", ja: "ソース別添え" },
      { id: "no_onion", vi: "Không hành/tỏi", en: "No onion/garlic", zh: "去葱蒜", ko: "파/마늘 제외", ja: "ネギ・ニンニク抜き" },
      { id: "no_cutlery", vi: "Không lấy dao nĩa nhựa", en: "No plastic cutlery", zh: "不用塑料餐具", ko: "일회용품 제외", ja: "プラスチックカトラリー不要" }
    ];
    window.NB_KITCHEN_NOTE_PRESETS = NB_KITCHEN_NOTE_PRESETS;

    function nbParseCartNoteParts(raw) {
      return String(raw || "").split(/\s*(?:,|·)\s*/).map(s => s.trim()).filter(Boolean);
    }

    function nbPresetVariants(preset) {
      return [preset.vi, preset.en, preset.zh, preset.ko, preset.ja].filter(Boolean);
    }

    function nbHasNotePreset(rawNote, preset) {
      const parts = nbParseCartNoteParts(rawNote);
      const variants = nbPresetVariants(preset);
      return parts.some(part => variants.includes(part));
    }

    function nbGetProductVideoUrl(p) {
      if (!p) return "";
      const direct = p.video_3d_url || p.video_url || "";
      if (typeof direct === "string" && /\.(mp4|webm)(\?.*)?$/i.test(direct.trim())) return direct.trim();
      if (window.NBFood3D && typeof window.NBFood3D.getVideoUrlForProduct === "function") {
        return window.NBFood3D.getVideoUrlForProduct(p) || "";
      }
      return "";
    }

    function nbRevealVideoTabIfAvailable(p, tabId, playerId) {
      if (!p || !window.NBFood3D || typeof window.NBFood3D.getMediaManifest !== "function") return;
      window.NBFood3D.getMediaManifest().then((m) => {
        const url = (m && m.videos && m.videos[String(p.id)]) || nbGetProductVideoUrl(p);
        if (!url) return;
        const tab = document.getElementById(tabId);
        const player = document.getElementById(playerId);
        if (tab) tab.classList.remove("hidden");
        if (player && !player.getAttribute("src")) player.src = url;
      }).catch(() => {});
    }

    function nbGetProductGlbUrl(p) {
      if (!p) return "";
      const direct = String(p.model_3d_url || p.model_url || p.glb_url || "").trim();
      if (/\.(glb|gltf)(\?.*)?$/i.test(direct)) return direct;
      if (window.NBFood3D && typeof window.NBFood3D.getGlbUrlForProduct === "function") {
        return window.NBFood3D.getGlbUrlForProduct(p) || "";
      }
      return "";
    }

    function nbRevealArBtnIfAvailable(p, wrapId) {
      if (!p || !window.NBFood3D || typeof window.NBFood3D.getMediaManifest !== "function") return;
      window.NBFood3D.getMediaManifest().then(() => {
        if (!nbGetProductGlbUrl(p)) return;
        const wrap = document.getElementById(wrapId);
        if (wrap) wrap.classList.remove("hidden");
      }).catch(() => {});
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
      const dVideoUrl = nbGetProductVideoUrl(p);
      const dMode = (State.detailViewMode === "3d" || (State.detailViewMode === "video" && dVideoUrl)) ? State.detailViewMode : "2d";
      const model3dUrl = nbGetProductGlbUrl(p);
      const hasArGlb = !!model3dUrl;
      if (!dVideoUrl) setTimeout(() => nbRevealVideoTabIfAvailable(p, "nbDetailTabVideo", "nbDetailVideoPlayer"), 60);
      if (!hasArGlb) setTimeout(() => nbRevealArBtnIfAvailable(p, "nbDetailArWrap"), 60);
      return `
    <div class="mx-auto w-full max-w-[1440px] px-3 py-6 sm:px-8 sm:py-10 lg:px-16 pb-28 sm:pb-12">
      <div class="nb-surface-sheet rounded-3xl p-4 sm:p-8">
      ${nbBackBtnHtml('shop', 'mb-5 sm:mb-7')}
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
              <button id="nbDetailTabVideo" type="button" role="tab" aria-selected="${dMode === 'video'}" onclick="switchDetailViewMode('video')" class="nb-qv-mode-tab ${dVideoUrl ? '' : 'hidden'} ${dMode === 'video' ? 'nb-tab-active' : ''}">
                <span>🎬 ${tr("Video 3D", "3D Video", "3D 视频", "3D 비디오", "3D動画")}</span>
              </button>
            </div>
            <span class="text-[11px] font-semibold text-[#526348]">${tr("Studio Soft-PBR 360°", "Studio Soft-PBR 360°", "工作室 Soft-PBR 360°", "스튜디오 Soft-PBR 360°", "スタジオ Soft-PBR 360°")}</span>
          </div>

          <!-- Pane 1: Tactile 2D Photo with 1-tap 3D 360° Launch Pill -->
          <div id="nbDetailPane2d" class="${dMode === '2d' ? '' : 'hidden'}">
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
                <div data-nb-3d-only class="absolute right-3 top-3 z-10">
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
              <div id="nbDetailArWrap" class="${hasArGlb ? '' : 'hidden'} flex justify-center border-t border-[#234d38]/10 bg-white/85 px-3 py-2.5">
                <button type="button" onclick="nbOpenQuickViewAR(${p.id}, 'nbDetail3dViewport', 'nbDetailHotspotsLayer')" class="nb-ar-btn-3d">
                  <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 7 7 10l5 3 5-3-5-3Z"/><path d="M7 10v4l5 3 5-3v-4"/></svg>
                  <span>${tr("Xem AR trên bàn ăn", "View AR on Table", "在餐桌上 AR 预览", "테이블 위 AR 보기", "テーブルでAR表示")}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Pane 3: 3D Showcase Video (if manifest/product has video) -->
          <div id="nbDetailPaneVideo" class="${dMode === 'video' ? '' : 'hidden'}">
            <div class="overflow-hidden rounded-3xl border border-[#dce2d4] bg-black/95 aspect-square max-h-[520px] flex items-center justify-center shadow-sm">
              <video id="nbDetailVideoPlayer" class="w-full h-full object-contain" muted loop playsinline controls preload="metadata" ${dVideoUrl ? `src="${esc(dVideoUrl)}"` : ""}></video>
            </div>
          </div>

          <p class="mt-3 text-center text-xs text-[#526348]">${tr("Hình minh họa & mô hình 3D trực quan; sản phẩm thực tế có thể khác đôi chút.", "Illustrative photo & 3D preview; actual product may vary slightly.", "示意图片与3D模型仅供参考，请以实物为准。", "참고 이미지 및 3D 미리보기이며 실제 상품과 다를 수 있습니다.", "画像および3Dプレビューはイメージです。実物と多少異なる場合があります。")}</p>
        </div>
        <div>
          <p class="nb-eyebrow text-[#7c6a46]">${categoryName(p.category)}</p>
          <h1 class="nb-editorial-serif mt-2.5 text-3xl font-bold tracking-tight text-[#122c20] sm:text-4xl"><em class="nb-editorial-italic font-semibold">${pname(p)}</em></h1>
       <div class="mt-5 text-2xl font-semibold text-[#b94d1e] tabular-nums">
            ${hasOrig ? `<s class="block text-sm font-normal text-[#7c6a46] tabular-nums">${money(crossedPrice)}</s>` : ''}
            ${money(sellPrice)}
          </div>
          ${exp.status === "near" ? `<p class="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#b6914c]/35 bg-[#f8f4ec] px-3 py-1 text-xs font-semibold text-[#183929]">${nbSvg('leaf', 'size-3.5 text-[#7c6a46] shrink-0')} ${tr("Giải cứu thực phẩm", "Food Rescue", "临期抢救", "푸드 레스큐", "フードレスキュー")}${exp.discountPct > 0 ? ` -${exp.discountPct}%` : ""}${p.expires_at ? ` · ${tr("HSD:", "Exp:", "保质期:", "유통기한:", "賞味期限:")} ${nbFormatDateDMY(p.expires_at)}` : ""}${exp.daysLeft !== null && exp.daysLeft >= 0 ? ` (${exp.daysLeft} ${tr("ngày", "days", "天", "일", "日")})` : ""}</p>` : ""}
          ${isExpired ? `<p class="mt-2 inline-block rounded-full border border-red-300 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">${nbSvg('warn')} ${nbT("Sản phẩm đã hết hạn", "Product expired")}</p>` : ""}
          <p class="mt-5 text-sm leading-7 text-[#526348]">${pdesc(p)}</p>
          ${nbDetailExtras(p)}

          <div class="mt-7 flex flex-wrap items-center gap-3 sm:gap-5">
            <span class="text-sm font-medium text-[#526348]">${tr("Số lượng", "Quantity")}</span>
            <div class="flex items-center rounded-full border border-[#dce2d4] bg-white">
              <button type="button" onclick="updateDetailQty(-1, ${p.stock_quantity || 0}, ${p.id})" class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-lg text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer" aria-label="decrease">−</button>
              <span id="nbDetailQtyVal" class="w-10 text-center text-sm font-semibold text-[#234d38] tabular-nums">${State.detailQuantity}</span>
              <button id="nbDetailQtyIncBtn" type="button" onclick="updateDetailQty(1, ${p.stock_quantity || 0}, ${p.id})" ${((State.cart[p.id] || 0) + (State.detailQuantity || 1)) >= p.stock_quantity ? "disabled" : ""} class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-lg text-[#234d38] hover:bg-[#edf2e7] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer" aria-label="increase">+</button>
            </div>
            ${nbStockBadgeHtml(p)}
          </div>

        <button data-nb-magnetic onclick="nbAddToCartWithFly(this, ${p.id}, State.detailQuantity, '${imgSrc(p, 'card')}')" ${(p.stock_quantity <= 0 || sample || isExpired) ? 'disabled' : ''} class="nb-tactile-btn nb-btn-shine mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full bg-[#234d38] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors disabled:opacity-40 cursor-pointer">
            ${nbSvg('bag')} ${tr("Thêm vào giỏ hàng", "Add to bag")}
          </button>

          ${sample ? `<p class="mt-3 text-xs text-[#526348]">${tr("SẢN PHẨM MẪU — Giá/số lượng chỉ minh họa, chưa xác nhận hàng thực hay giao hàng.", "SAMPLE INVENTORY — Illustrative price/quantity only.")}</p>` : ""}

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
                ${(() => {
                  const pct = Math.min(100, Math.round(((Number(p.calories_kcal) || 0) / Number(State.health.target)) * 100));
                  const tgt = fmtNum(State.health.target);
                  return tr(
                    `Món này chiếm ${pct}% mục tiêu năng lượng ${tgt} kcal/ngày của bạn.`,
                    `This item accounts for ${pct}% of your ${tgt} kcal/day target.`,
                    `该餐品占您每日 ${tgt} kcal 目标的 ${pct}%。`,
                    `이 메뉴는 하루 목표 ${tgt} kcal의 ${pct}%를 차지합니다.`,
                    `このメニューは1日の目標 ${tgt} kcal の ${pct}% に相当します。`
                  );
                })()}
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
      </div>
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
      const pr = nbPricing(selected);
      const subtotal = pr.subtotal;
      const fee = pr.fee;
      const allSelected = items.length > 0 && items.every(i => i.selected);

      return `
    <div class="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-16 pb-24 sm:pb-12">
      ${nbBackBtnHtml('shop', 'mb-4')}
      <!-- Thanh tiến trình 3 bước -->
      ${renderCheckoutSteps(1)}

      <div class="nb-surface-sheet nb-cart-header-flex mb-5 rounded-2xl px-4 py-4 sm:px-6 sm:py-5">
        <div class="min-w-0">
          <h1 class="nb-editorial-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#143324]">${tr("Giỏ hàng của bạn", "Your shopping bag", "您的购物车", "장바구니", "ショッピングバッグ")}</h1>
          <p class="mt-1 text-xs sm:text-sm text-[#3c4d35]">${tr("Kiểm tra sản phẩm, khẩu phần dinh dưỡng và tổng tiền trước khi đặt hàng.", "Review items, nutrition facts and totals before ordering.", "在下单前核对餐品清单、营养成分与应付金额。", "주문 전 상품, 영양 성분 및 총 금액을 확인하세요.", "ご注文前に商品・栄養成分・合計金額をご確認ください。")}</p>
        </div>
        <div id="nbCartShareSlot"></div>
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
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e7da] py-3.5">
              <button onclick="toggleAllCart(${!allSelected})" class="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#dce2d4] bg-[#f4f6f0] px-3 py-1.5 text-xs font-semibold text-[#143324] hover:bg-[#e8f5e9] transition-colors cursor-pointer whitespace-nowrap">
                <span class="flex size-4 shrink-0 items-center justify-center rounded border ${allSelected ? 'border-[#143324] bg-[#143324] text-white' : 'border-[#526348] bg-white'}">
                  ${allSelected ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </span>
                <span>${tr("Chọn tất cả", "Select all", "全选", "전체 선택", "すべて選択")}</span>
              </button>
              <div class="flex items-center gap-2 shrink-0">
                ${selected.length > 0 ? `
                  <button type="button" onclick="deleteSelectedCartItems()" class="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-red-200 bg-red-50/80 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap" title="${tr("Xóa các món đang được tick chọn", "Delete selected items", "删除已选商品", "선택 항목 삭제", "選択項目を削除")}">
                    ${nbSvg("trash", "size-3.5 shrink-0")}
                    <span>${tr("Xóa", "Delete", "删除", "삭제", "削除")} (${selected.length})</span>
                  </button>
                ` : ""}
                <span class="text-xs font-medium text-[#526348] whitespace-nowrap tabular-nums">${selected.length}/${items.length}</span>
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
                  <a href="#/products/${item.id}" onclick="event.preventDefault(); navigate('detail', ${item.id})" class="text-sm sm:text-base font-bold text-[#234d38] font-heading hover:text-[#ea580c] transition-colors">${pname(item)}</a>
                  <p class="mt-1 text-xs text-[#526348] flex flex-wrap items-center gap-1.5">
                    <span class="font-bold text-[#ea580c]">${money(item.price_vnd)}</span> · 
                    <span class="inline-flex items-center gap-1 rounded-full bg-[#fff3e0] px-2 py-0.2 text-xs font-semibold text-[#c2410c]">${item.calories_kcal || 0} kcal</span>
                    <span class="inline-flex items-center rounded-full bg-[#f4f6f0] border border-[#dce2d4] px-2 py-0.2 text-[11px] font-semibold text-[#526348] tabular-nums">
                      ${tr(`Còn ${item.stock_quantity} phần`, `${item.stock_quantity} left`, `仅剩 ${item.stock_quantity} 份`, `재고 ${item.stock_quantity}개`, `残り${item.stock_quantity}点`)}
                    </span>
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
                      ${NB_KITCHEN_NOTE_PRESETS.map(pill => {
                        const curNote = (State.cartNotes && State.cartNotes[item.id]) || "";
                        const isActive = nbHasNotePreset(curNote, pill);
                        return `
                          <button type="button" onclick="nbToggleCartNote(${item.id}, '${pill.id}')" class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-all cursor-pointer ${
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
            <!-- Gợi ý thêm nhanh 2 món để đạt Miễn phí giao hàng (thanh tiến trình đã có trên #nbCartVisual3d) -->
            ${(() => {
              const freeMin = Number(State.settings.free_shipping_min ?? 300000);
              const shipFee = Number(State.settings.shipping_fee ?? 30000);
              const missing = (shipFee === 0 || freeMin <= 0 || fee === 0) ? 0 : Math.max(0, freeMin - subtotal);
              if (missing <= 0) return "";
              const inCartIds = new Set(Object.keys(State.cart).map(Number));
              const upsells = State.products
                .filter(p => p.is_active && !isSample(p) && p.stock_quantity > 0 && !inCartIds.has(p.id) && nbExpiryInfo(p).status !== "expired")
                .sort((a, b) => Math.abs(nbExpiryInfo(a).effectivePrice - missing) - Math.abs(nbExpiryInfo(b).effectivePrice - missing))
                .slice(0, 2);
              if (!upsells.length) return "";
              return `
                <div class="mb-5 rounded-2xl border border-[#dce2d4] bg-white p-3.5 shadow-xs">
                  <p class="text-[11px] font-semibold text-[#234d38] mb-2">${tr(`Thêm ${money(missing)} nữa để được freeship (${money(shipFee)}):`, `Add ${money(missing)} more for free shipping (${money(shipFee)}):`, `再凑单 ${money(missing)} 即享免运费 (${money(shipFee)})：`, `무료배송까지 ${money(missing)} 더 담기 (${money(shipFee)} 절약):`, `あと ${money(missing)} で送料無料 (${money(shipFee)} お得):`)}</p>
                  <div class="flex flex-col gap-1.5">
                    ${upsells.map(up => `
                      <div class="flex items-center justify-between gap-2 rounded-xl bg-[#f9faf6] p-2 hover:bg-[#edf2e7] transition-colors">
                        <img src="${imgSrc(up, 'thumb')}" alt="" class="size-9 rounded-lg object-cover shrink-0">
                        <div class="min-w-0 flex-1">
                          <p class="text-xs font-semibold text-[#234d38] truncate">${pname(up)}</p>
                          <p class="text-[11px] font-bold text-[#ea580c]">${money(nbExpiryInfo(up).effectivePrice)}</p>
                        </div>
                        <button type="button" onclick="addToCart(${up.id}, 1); nbTriggerCartBump();" class="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[#234d38] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#173727] active:scale-95 transition-all shrink-0 cursor-pointer">
                          + ${tr("Thêm", "Add", "加购", "추가", "追加")}
                        </button>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `;
            })()}

            <h2 class="text-lg font-bold text-[#234d38] font-heading">${tr("Tóm tắt đơn hàng", "Order summary", "订单明细")}</h2>
            <div class="mt-4 space-y-2.5 text-xs sm:text-sm text-[#526348]">
              <div class="flex justify-between"><span>${tr("Tạm tính", "Subtotal", "商品小计")}</span><span class="font-semibold text-[#234d38]">${money(pr.subtotal)}</span></div>
              <div class="flex justify-between">
                <span>${tr("Phí giao hàng", "Delivery", "运费")}</span>
                ${pr.fee === 0 && State.coupon && State.couponInfo && State.couponInfo.kind === "freeship"
                  ? `<span class="font-semibold text-[#2f7d4f]">${tr("Miễn phí", "Free", "免运费", "무료", "無料")} (${esc(State.coupon)})</span>`
                  : `<span class="font-semibold text-[#234d38]">${money(pr.fee)}</span>`}
              </div>
              ${pr.discount > 0 ? `<div class="flex justify-between text-[#2f7d4f]"><span>${tr("Giảm giá", "Discount", "优惠抵扣", "할인", "割引")} (${esc(State.coupon)})</span><span class="font-semibold">− ${money(pr.discount)}</span></div>` : ""}
            </div>
            <div class="mt-4 flex justify-between border-t border-[#dce2d4] pt-4 text-base sm:text-lg font-bold text-[#234d38]">
              <span>${tr("Tổng cộng", "Total", "应付总额")}</span>
              <span class="text-xl font-extrabold text-[#ea580c]">${money(pr.total)}</span>
            </div>
            ${nbCartNutrition(selected)}
            <p class="mt-3 text-xs leading-5 text-[#526348] flex items-center gap-1.5">
              <svg class="size-4 text-[#234d38] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
              <span>${nbT(
                "Phí giao hàng " + money(State.settings.shipping_fee) + "; miễn phí từ " + money(State.settings.free_shipping_min) + ".",
                money(State.settings.shipping_fee) + " delivery; free over " + money(State.settings.free_shipping_min) + ".",
                "运费 " + money(State.settings.shipping_fee) + "；满 " + money(State.settings.free_shipping_min) + " 享包邮。",
                "배송비 " + money(State.settings.shipping_fee) + " · " + money(State.settings.free_shipping_min) + " 이상 무료배송.",
                "配送料 " + money(State.settings.shipping_fee) + "（" + money(State.settings.free_shipping_min) + "以上で送料無料）。"
              )}</span>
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
            <span class="text-xs text-[#526348] block">${tr(
              "Tổng cộng (" + selected.length + " món):",
              "Total (" + selected.length + " items):",
              "合计 (" + selected.length + " 件)：",
              "총 합계 (" + selected.length + "개):",
              "合計 (" + selected.length + "点):"
            )}</span>
            <span class="text-lg font-extrabold text-[#ea580c] leading-tight">${money(pr.total)}</span>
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
      ${nbPageBannerHtml("ai.webp", `<h1 class="text-2xl sm:text-3xl font-bold text-[#173727] font-heading">${tr("Trợ lý Tư vấn Thực đơn & Vận động", "Bilingual Nutrition & Exercise Advice Chat", "营养与运动智能顾问", "영양 및 식단 상담 어시스턴트", "栄養・メニュー相談アシスタント")}</h1>`)}
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div class="lg:col-span-4 space-y-4">
          <div class="nb-glass-card nb-specular-edge nb-reveal-3d rounded-3xl border border-[#dce2d4] bg-[#eef2e8]/85 p-5">
            <h2 class="text-base font-semibold text-[#234d38] font-heading">${tr("Gợi ý câu hỏi nhanh", "Suggested prompts", "快捷提问", "추천 질문", "おすすめの質問")}</h2>
            <div class="mt-3 flex flex-col gap-2.5">
              <button onclick="sendQuickAdvice('${tr("Gợi ý thực đơn giàu Protein tăng cơ trên 25g đạm", "Suggest high-protein muscle building meals over 25g protein", "推荐每份超过25克蛋白质的高蛋白增肌餐", "단백질 25g 이상의 고단백 근성장 식단을 추천해 주세요", "タンパク質25g以上の高タンパク筋力アップメニューを提案してください").replace(/'/g, "\\'")}')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('bicep')} <span>${tr("Thực đơn giàu Protein tăng cơ (≥ 25g đạm)", "High-protein muscle building meals (≥ 25g protein)", "高蛋白增肌推荐（≥ 25g 蛋白）", "고단백 근성장 식단 (≥ 25g 단백질)", "高タンパク筋力アップ食（≥ 25g）")}</span></button>
              <button onclick="sendQuickAdvice('${tr("Gợi ý bữa ăn nhẹ nhàng dưới 260 kcal giàu chất xơ", "Suggest light high-fiber meals under 260 kcal", "推荐260大卡以下的高纤维轻食", "260kcal 이하의 고식이섬유 가벼운 식단을 추천해 주세요", "260kcal以下で食物繊維豊富な軽食を提案してください").replace(/'/g, "\\'")}')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('bowl')} <span>${tr("Bữa ăn nhẹ dưới 260 kcal giàu chất xơ", "Light meals under 260 kcal rich in fiber", "260大卡以下高纤维轻食", "260kcal 이하 고식이섬유 식단", "260kcal以下の高食物繊維メニュー")}</span></button>
              <button onclick="sendQuickAdvice('${tr("Món ăn thuần chay Vegan bổ sung sắt và vitamin C", "Suggest Vegan meals rich in iron and vitamin C", "推荐富含铁和维生素C的纯素轻食", "철분과 비타민 C가 풍부한 비건 식단을 추천해 주세요", "鉄分とビタミンCが豊富なヴィーガン食を提案してください").replace(/'/g, "\\'")}')" class="nb-metric-card-3d min-h-[44px] flex items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold text-[#234d38] cursor-pointer">${nbSvg('leaf')} <span>${tr("Món thuần thực vật (Vegan) giàu Vitamin C & Sắt", "Vegan options with Vitamin C & Iron", "富含维C与铁的纯素轻食", "비타민C·철분 풍부한 비건 메뉴", "ビタミンC・鉄分豊富なヴィーガン食")}</span></button>
            </div>
          </div>
          <p class="nb-glass-card rounded-2xl border border-[#dce2d4] p-4 text-xs leading-5 text-[#526348]">
            ${tr("Lưu ý: Nội dung tư vấn chỉ dựa trên thông tin dinh dưỡng do cửa hàng công bố, không thay thế chẩn đoán hay chỉ định y khoa cá nhân.", "Note: Advice is for general wellness guidance based on store nutrition facts, not medical advice.", "提示：建议仅基于本店公开营养数据，不替代专业医疗诊断。", "참고: 매장 영양 정보 기반의 건강 가이드이며 의학적 진단을 대체하지 않습니다.", "ご注意：当店の栄養表示に基づく参考情報であり、医療診断の代わりにはなりません。")}
          </p>
        </div>

        <div class="nb-glass-card nb-specular-edge nb-reveal-3d lg:col-span-8 flex flex-col rounded-3xl border border-[#dce2d4] bg-white/90 p-5 sm:p-6">
          <div class="flex-1 space-y-4 max-h-[420px] overflow-y-auto pr-2">
            ${State.adviceMessages.map((m, idx) => `
              <div class="flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}">
                <div class="max-w-xl rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === 'user' ? 'bg-[#1b4d2e] text-white shadow-md' : (idx === 0 ? 'bg-[#1b4d2e] text-white shadow-md' : 'nb-metric-card-3d bg-white/95 text-[#30382e]')}">
                  ${tr(m.vi, m.en, m.zh, m.ko, m.ja)}
                </div>
              </div>
            `).join("")}
          </div>
          <form onsubmit="submitAdviceChat(event)" class="mt-4 flex gap-3 border-t border-[#dce2d4] pt-4">
            <input id="adviceInput" required placeholder="${tr("Nhập mục tiêu dinh dưỡng hoặc câu hỏi của bạn...", "Ask about meals, calories, protein, or exercise...", "输入您的营养目标或问题...", "영양 목표나 궁금한 점을 입력해 주세요...", "栄養目標やご質問を入力してください...")}" class="min-h-[44px] flex-1 rounded-full border border-[#dce2d4] bg-white/95 px-5 py-3 text-sm focus:border-[#1b4d2e] focus:outline-none">
            <button data-nb-magnetic type="submit" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#d4f259] px-6 py-3 text-sm font-extrabold text-[#173727] hover:brightness-95 shadow-xs cursor-pointer">${tr("Gửi", "Send", "发送", "전송", "送信")}</button>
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

        ${isSeller ? nbSellerAccountNote() : (NB_AUTH_ROLE === "staff" ? nbStaffAccountNote() : nbHealthSummary())}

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
      fish: { vi: "Cá", en: "Fish", zh: "鱼类", ko: "생선류", ja: "魚類", kw: ["cá", "fish", "salmon", "nước mắm", "anchovy", "鱼", "생선", "연어", "어류", "魚", "サーモン", "鮭"] },
      shellfish: { vi: "Tôm/hải sản", en: "Shellfish", zh: "甲壳类海鲜", ko: "갑각류/해산물", ja: "甲殻類・魚介", kw: ["tôm", "shrimp", "cua", "crab", "mực", "squid", "ngao", "sò", "hàu", "oyster", "clam", "虾", "蟹", "贝", "새우", "게", "갑각류", "조개", "えび", "海老", "カニ", "貝"] },
      nuts: { vi: "Hạt/đậu phộng", en: "Nuts", zh: "坚果/花生", ko: "견과류/땅콩", ja: "ナッツ・落花生", kw: ["hạnh nhân", "almond", "almonds", "óc chó", "walnut", "đậu phộng", "peanut", "hạt điều", "cashew", "nuts", "hạt dẻ", "macadamia", "pistachio", "hazelnut", "hạt phỉ", "坚果", "杏仁", "腰果", "花生", "아몬드", "호두", "견과", "땅콩", "캐슈넛", "アーモンド", "くるみ", "ナッツ", "ピーナッツ"] },
      dairy: { vi: "Sữa", en: "Dairy", zh: "乳制品", ko: "유제품", ja: "乳製品", kw: ["sữa", "milk", "whey", "phô mai", "cheese", "butter", "bơ nhạt", "bơ lạt", "kem tươi", "cream", "yogurt", "牛奶", "乳", "奶", "우유", "버터", "치즈", "유제품", "牛乳", "バター", "チーズ"] },
      egg: { vi: "Trứng", en: "Egg", zh: "蛋类", ko: "달걀", ja: "卵", kw: ["trứng", "egg", "mayonnaise", "鸡蛋", "蛋", "계란", "달걀", "난류", "卵", "たまご"] },
      soy: { vi: "Đậu nành", en: "Soy", zh: "大豆", ko: "대두(콩)", ja: "大豆", kw: ["đậu nành", "soy", "tofu", "đậu hũ", "đậu phụ", "miso", "tương", "大豆", "黄豆", "豆", "대두", "두부", "콩", "豆腐"] },
      gluten: { vi: "Gluten", en: "Gluten", zh: "麸质", ko: "글루텐", ja: "グルテン", kw: ["gluten", "lúa mì", "wheat", "bột mì", "lúa mạch", "barley", "麸质", "面筋", "小麦", "글루텐", "밀가루", "밀", "グルテン"] }
    };
    const NB_ALLERGEN_PATTERNS = Object.fromEntries(
      Object.entries(NB_ALLERGENS).map(([k, info]) => [
        k,
        info.kw.map(w => {
          if (/[\u3040-\u30ff\u4e00-\u9fa5\uac00-\ud7af]/.test(w)) {
            return { isCjk: true, needle: w.toLowerCase(), regex: null };
          }
          return { isCjk: false, needle: "", regex: new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u") };
        })
      ])
    );
    var _nbAllergensCache = typeof WeakMap === "function" ? new WeakMap() : null;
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
      return `<span title="${tr("Điểm dinh dưỡng ước tính (tham khảo): trừ điểm khi nhiều calo/đường/natri, cộng điểm khi nhiều đạm/chất xơ.", "Estimated grade (reference only): penalizes calories/sugar/sodium, rewards protein/fiber.")}" class="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${col}">${g}</span>`;
    }
    function toggleWish(id) {
      const i = State.wishlist.indexOf(id);
      if (i >= 0) State.wishlist.splice(i, 1); else State.wishlist.push(id);
      saveStorage();
      if (State.route === "shop" && !State.onlyWish && typeof nbRefreshShopGrid === "function") {
        const wished = State.wishlist.includes(id);
        document.querySelectorAll(`[data-nb-wish-btn="${id}"]`).forEach(btn => {
          btn.innerHTML = wished ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]");
        });
        document.querySelectorAll("[data-nb-wish-pill] [data-nb-pill-lbl]").forEach(lbl => {
          lbl.textContent = tr(`Món yêu thích ♥ (${State.wishlist.length})`, `Favorites ♥ (${State.wishlist.length})`, `我的收藏 ♥ (${State.wishlist.length})`, `관심 메뉴 ♥ (${State.wishlist.length})`, `お気に入り ♥ (${State.wishlist.length})`);
        });
        renderHeader();
        renderMobileBottomNav();
        return;
      }
      if (State.route === "shop" && typeof nbRefreshShopGrid === "function") {
        renderHeader();
        renderMobileBottomNav();
        nbRefreshShopGrid();
        return;
      }
      if (State.route === "detail") {
        const wished = State.wishlist.includes(id);
        document.querySelectorAll(`[data-nb-detail-wish="${id}"]`).forEach(btn => {
          btn.innerHTML = `${wished ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]")} ${nbT("Yêu thích", "Wishlist")}`;
        });
        renderHeader();
        renderMobileBottomNav();
        return;
      }
      renderAll();
    }
    function nbToggle(key, v) { const a = State[key], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); if (State.route === "shop" && typeof nbRefreshShopGrid === "function") nbRefreshShopGrid(); else renderAll(); }
    function nbExtraFilter(p) {
      if (State.inStock && p.stock_quantity <= 0) return false;
      if (State.onlyWish && !State.wishlist.includes(p.id)) return false;
      if (State.onlyRescue && !nbGetRescueDiscount(p).active) return false;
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
        <div class="flex flex-wrap items-center gap-2">${chip(State.inStock, "State.inStock=!State.inStock;nbRefreshShopGrid()", tr("Còn hàng", "In stock"))}${chip(State.onlyWish, "State.onlyWish=!State.onlyWish;nbRefreshShopGrid()", `${nbSvg("heart", "size-3.5 inline-block mr-1 text-rose-500 fill-rose-500")} ${tr("Yêu thích", "Wishlist")} (${State.wishlist.length})`)}${(!nbIsStaffOrSeller() && State.health && State.health.target) ? chip(State.onlyFit, "State.onlyFit=!State.onlyFit;nbRefreshShopGrid()", `${nbSvg("check", "size-3.5 inline-block mr-1")} ${tr("Hợp TDEE & An toàn của tôi", "Fits my TDEE & Allergens", "符合我的TDEE热量与防敏")}`) : ""}
          <label class="w-full sm:w-auto sm:ml-auto flex items-center gap-2 text-xs text-[#526348] pt-1 sm:pt-0">${tr("Sắp xếp", "Sort")}<select onchange="State.sort=this.value;if(this.value!=='default'){if(window.NBValueSorter&&typeof window.NBValueSorter.setMode==='function')window.NBValueSorter.setMode('default',{silent:true});State.m2QuickSort='default';}if(typeof window.nbInvalidateFilterCache==='function')window.nbInvalidateFilterCache();nbRefreshShopGrid()" class="min-h-[44px] rounded-full border border-[#dce2d4] bg-white px-3.5 py-2 text-xs">${sorts.map(o => `<option value="${o[0]}" ${State.sort === o[0] ? "selected" : ""}>${tr(o[1], o[2])}</option>`).join("")}</select></label></div>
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
          window.NB_AUTH_USER = null;
          window.NB_AUTH_ROLE = null;
          NB_LAST_UID = null;
          State.signedIn = false;
          State.currentRole = "buyer";
          State.cart = {};
          State.cartSelection = {};
          State.cartNotes = {};
          State.coupon = null;
          State.couponInfo = null;
          if (window._nbLiveOrderTimer) {
            clearInterval(window._nbLiveOrderTimer);
            window._nbLiveOrderTimer = null;
          }
          State.liveOrderWatch = false;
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
      const id = Number(r.id);
      const rNameVi = String(r.name_vi || "").trim().toLowerCase();
      const rNameEn = String(r.name_en || "").trim().toLowerCase();
      const seed = INITIAL_PRODUCTS.find(x =>
        Number(x.id) === id ||
        (rNameVi && String(x.name_vi || "").trim().toLowerCase() === rNameVi) ||
        (rNameEn && String(x.name_en || "").trim().toLowerCase() === rNameEn)
      ) || {};
      const pickLang = (dbVal, seedVal, enVal, cjkRe) => {
        const s = String(dbVal || "").trim();
        if (s && (!enVal || s !== enVal) && (!cjkRe || cjkRe.test(s))) return s;
        return String(seedVal || s || enVal || "");
      };
      ["description", "ingredients", "vitamins", "nutrition_notes", "origin", "storage"].forEach(k => {
        const enFallback = String(out[k + "_en"] || seed[k + "_en"] || out[k + "_vi"] || seed[k + "_vi"] || "");
        if (!out[k + "_en"]) out[k + "_en"] = enFallback;
        out[k + "_zh"] = pickLang(out[k + "_zh"], seed[k + "_zh"], enFallback, /[\u4e00-\u9fff]/);
        out[k + "_ko"] = pickLang(out[k + "_ko"], seed[k + "_ko"], enFallback, /[\uac00-\ud7af]/);
        out[k + "_ja"] = pickLang(out[k + "_ja"], seed[k + "_ja"], enFallback, /[\u3040-\u30ff\u4e00-\u9fff]/);
      });
      out.allergens_declared = Array.isArray(d.allergens_declared)
        ? d.allergens_declared.filter(k => Object.prototype.hasOwnProperty.call(NB_ALLERGENS, k)) : null;
      const rt = ratings ? ratings[id] : null;
      return {
        ...out,
        id,
        name_vi: String(r.name_vi || seed.name_vi || ""),
        name_en: String(r.name_en || seed.name_en || r.name_vi || ""),
        name_zh: pickLang(r.name_zh || r.data?.name_zh, seed.name_zh, r.name_en || r.name_vi, /[\u4e00-\u9fff]/),
        name_ko: pickLang(r.name_ko || r.data?.name_ko, seed.name_ko, r.name_en || r.name_vi, /[\uac00-\ud7af]/),
        name_ja: pickLang(r.name_ja || r.data?.name_ja, seed.name_ja, r.name_en || r.name_vi, /[\u3040-\u30ff\u4e00-\u9fff]/),
        category: r.category,
        price_vnd: Number(r.price_vnd) || 0,
        original_price_vnd: r.original_price_vnd === null || r.original_price_vnd === undefined ? null : Number(r.original_price_vnd),
        stock_quantity: Number(r.stock_quantity) || 0,
        tag_badge: r.tag_badge || d.tag_badge || seed.tag_badge || "",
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

    const NB_SWR_KEY = "nb_swr_catalog_v1";
    const NB_SWR_TTL_MS = 5 * 60 * 1000;
    function nbComputeCatalogSig(products, settings) {
      const pSig = (Array.isArray(products) ? products : []).map(p =>
        `${p.id}:${p.price_vnd}:${p.original_price_vnd || ""}:${p.stock_quantity}:${p.is_active ? 1 : 0}:${p.tag_badge || ""}:${p.expiry_date || ""}`
      ).join("|");
      const s = settings || {};
      const sSig = `${s.commission_bps || ""}:${s.store_name || ""}:${s.store_phone || ""}:${s.free_ship_threshold_vnd || ""}`;
      return `${pSig}#${sSig}`;
    }
    function nbReadSwrCache() {
      try {
        const raw = localStorage.getItem(NB_SWR_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.products) || !parsed.products.length) return null;
        if (Date.now() - Number(parsed.ts || 0) > NB_SWR_TTL_MS) return null;
        return parsed;
      } catch (_) { return null; }
    }
    function nbWriteSwrCache() {
      try {
        if (!Array.isArray(State.products) || !State.products.length || State.demo) return;
        localStorage.setItem(NB_SWR_KEY, JSON.stringify({
          ts: Date.now(),
          products: State.products,
          settings: State.settings || null
        }));
      } catch (_) {}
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
      try {
        if (window.NBM2 && typeof window.NBM2.invalidateSearchIndex === "function") window.NBM2.invalidateSearchIndex();
        if (typeof window.nbInvalidateFilterCache === "function") window.nbInvalidateFilterCache();
      } catch (_) {}
      nbWriteSwrCache();
    }

    var _nbOrdersInflight = null;
    async function nbLoadOrders() {
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) { State.orders = []; State.orderMeta = {}; return; }
      if (_nbOrdersInflight) return _nbOrdersInflight;
      _nbOrdersInflight = (async () => {
        try {
          const [orders, meta] = await Promise.all([
            nbRpc("nb2_my_orders"),
            nbRpc("nb2_orders_meta").catch(() => ({}))
          ]);
          State.orders = orders || [];
          State.orderMeta = meta || {};
        } catch (e) {
          console.error("Không tải được đơn hàng:", e);
        } finally {
          _nbOrdersInflight = null;
        }
      })();
      return _nbOrdersInflight;
    }

    async function nbLoadPaymentInfo() {
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) return;
      const b = await NB_SUPABASE.from("nb2_payment_info").select("*").eq("id", 1).maybeSingle();
      if (b.data) State.payInfo = b.data;
    }

    async function nbLoadSettings() {
      if (!NB_SUPABASE_READY) return;
      const s = await NB_SUPABASE.from("nb2_settings").select("*").eq("id", 1).maybeSingle();
      if (s.data) {
        State.settings = s.data;
        State.commissionBps = Number(s.data.commission_bps);
        nbWriteSwrCache();
      }
      if (NB_AUTH_USER) await nbLoadPaymentInfo();
    }

    function nbApplyHealthToFilters() {
      if (State._avoidInit) return;
      State._avoidInit = true;
      const a = State.health && Array.isArray(State.health.allergens) ? State.health.allergens : [];
      State.avoid = a.filter(k => Object.prototype.hasOwnProperty.call(NB_ALLERGENS, k));
    }

    function nbIsStaffOrSeller() {
      return NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff" || State.currentRole === "owner" || State.currentRole === "staff";
    }
    window.nbIsStaffOrSeller = nbIsStaffOrSeller;

    async function nbLoadAuthState() {
      NB_AUTH_USER = null; NB_AUTH_ROLE = null;
      window.NB_AUTH_USER = null; window.NB_AUTH_ROLE = null;
      State.signedIn = false; State.currentRole = "buyer";
      // Luôn dọn sạch dữ liệu sức khỏe/dị ứng cá nhân cũ khi chuyển đổi hoặc đăng xuất tài khoản
      State.health = {}; State.healthForm = null; State.healthResult = null; State.weekPlan = null;
      State._avoidInit = false; State.avoid = []; State.onlyFit = false;
      if (!NB_SUPABASE_READY) return;
      const { data: { session }, error } = await NB_SUPABASE.auth.getSession();
      if (error) console.error("Could not get session:", error);
      NB_AUTH_USER = session?.user || null;
      window.NB_AUTH_USER = NB_AUTH_USER;
      State.signedIn = !!NB_AUTH_USER;
      if (!NB_AUTH_USER) {
        State.profile = { display_name: "", email: "", phone: "", shipping_address_line1: "", shipping_ward: "", shipping_district: "", shipping_city: "", shipping_postal_code: "" };
        State.orders = []; State.diary = []; State.diary7Days = []; State.coupon = null; State.couponInfo = null;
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
        window.NB_AUTH_ROLE = NB_AUTH_ROLE;
        State.profile = { ...State.profile, display_name: NB_AUTH_USER.email || "", email: NB_AUTH_USER.email || "" };
        return;
      }
      NB_AUTH_ROLE = (data.role === "seller" || data.role === "staff") ? data.role : "buyer";
      window.NB_AUTH_ROLE = NB_AUTH_ROLE;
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
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") {
        State.health = {};
        State.healthForm = null;
        State.healthResult = null;
        State.weekPlan = null;
        State.avoid = [];
        State.onlyFit = false;
      } else {
        State.health = (data.health && typeof data.health === "object" && !Array.isArray(data.health)) ? data.health : {};
        State._avoidInit = false;
        nbApplyHealthToFilters();
      }
    }

    async function nbReloadAll() {
      const prodPromise = nbLoadProducts();
      const settingsPromise = nbLoadSettings();
      await Promise.all([prodPromise, settingsPromise, nbLoadAuthState()]);
      const bgTasks = [];
      bgTasks.push(
        nbLoadOrders().then(() => {
          if (State.route === "orders" || State.route === "seller_orders") renderAll();
          else {
            renderHeader();
            renderMobileBottomNav();
          }
        }).catch(() => {})
      );
      if (NB_AUTH_USER) {
        bgTasks.push(nbLoadPaymentInfo().catch(() => {}));
        bgTasks.push(
          nbLoadCoupons({ silent: true }).then(() => {
            if (State.route === "checkout" || State.route === "cart") renderAll();
          }).catch(() => {})
        );
      } else {
        nbLoadCoupons({ silent: true, cacheOnly: true }).catch(() => {});
      }
      Promise.allSettled(bgTasks);
    }

    let NB_LAST_UID = undefined;
    if (typeof window !== "undefined" && !window._nbPromoTimer) {
      window._nbPromoTimer = setInterval(() => {
        if (State.route === "shop" && typeof document !== "undefined" && !document.hidden && typeof nbAdvancePromoBanner === "function") {
          const pb = document.getElementById("nbPromoBannerBox");
          if (!pb) return;
          const r = pb.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            nbAdvancePromoBanner();
          }
        }
      }, 6000);
    }

    let _nbDocScrollable = 1;
    let _nbLeafEls = null;
    let _nbScrollProgressEl = null;
    let _nbBackToTopEl = null;
    let _nbMeasureRaf = 0;
    let _nbBttShown = null;
    function nbMeasureScrollCache() {
      if (typeof document === "undefined" || _nbMeasureRaf) return;
      _nbMeasureRaf = requestAnimationFrame(() => {
        _nbMeasureRaf = 0;
        _nbDocScrollable = Math.max(1, (document.documentElement.scrollHeight || 0) - window.innerHeight);
        _nbLeafEls = document.querySelectorAll(".nb-leaf-bg");
        _nbScrollProgressEl = document.getElementById("nbScrollProgress");
        _nbBackToTopEl = document.getElementById("nbBackToTop");
      });
    }
    if (typeof window !== "undefined") window.nbMeasureScrollCache = nbMeasureScrollCache;

    if (typeof window !== "undefined" && !window._nbScrollListener) {
      window._nbScrollListener = true;
      let _nbScrollTicking = false;
      const updateOnFrame = () => {
        _nbScrollTicking = false;
        const sy = window.scrollY || window.pageYOffset || 0;
        const ratio = _nbDocScrollable > 0 ? Math.min(1, Math.max(0, sy / _nbDocScrollable)) : 0;
        if (!_nbScrollProgressEl || !_nbScrollProgressEl.isConnected) {
          _nbScrollProgressEl = document.getElementById("nbScrollProgress");
        }
        if (_nbScrollProgressEl) _nbScrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;

        const showBtt = sy > 450;
        if (showBtt !== _nbBttShown) {
          _nbBttShown = showBtt;
          if (!_nbBackToTopEl || !_nbBackToTopEl.isConnected) {
            _nbBackToTopEl = document.getElementById("nbBackToTop");
          }
          if (_nbBackToTopEl) {
            if (showBtt) {
              _nbBackToTopEl.classList.remove("opacity-0", "pointer-events-none", "translate-y-2");
              _nbBackToTopEl.classList.add("opacity-100", "pointer-events-auto", "translate-y-0");
            } else {
              _nbBackToTopEl.classList.add("opacity-0", "pointer-events-none", "translate-y-2");
              _nbBackToTopEl.classList.remove("opacity-100", "pointer-events-auto", "translate-y-0");
            }
          }
        }

        const isMobileOrCoarse = window.innerWidth < 768 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
        const reduced = isMobileOrCoarse || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains("nb-eco-mode");
        if (!reduced && sy < 600 && _nbLeafEls && _nbLeafEls.length) {
          const offset = sy * 0.04;
          for (let i = 0; i < _nbLeafEls.length; i++) {
            const dir = (i % 2 === 0 ? 1 : -0.7);
            _nbLeafEls[i].style.transform = `translate3d(0, ${offset * dir}px, 0)`;
          }
        }
      };

      window.addEventListener("scroll", () => {
        if (!_nbScrollTicking) {
          _nbScrollTicking = true;
          requestAnimationFrame(updateOnFrame);
        }
      }, { passive: true });
      window.addEventListener("resize", () => { nbMeasureScrollCache(); }, { passive: true });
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
        if (e.target && e.target.id === "headerSearch" && e.key === "Enter" && !e.isComposing) {
          e.preventDefault();
          if (window.__nbSearchGridTimer) {
            clearTimeout(window.__nbSearchGridTimer);
            window.__nbSearchGridTimer = null;
          }
          const sdd = document.getElementById("nbSearchDropdown");
          if (sdd) sdd.classList.add("hidden");
          const val = e.target.value || "";
          State.search = val;
          if (State.route !== "shop") {
            navigate("shop");
          } else if (typeof nbRefreshShopGrid === "function" && document.getElementById("nbShopGridArea")) {
            nbRefreshShopGrid();
          } else {
            handleHeaderSearch(val);
          }
          requestAnimationFrame(() => {
            const targetEl = document.getElementById("nbMenuMorphPanel") || document.getElementById("nbMenuGridHeading");
            if (targetEl) {
              const hdr = document.querySelector("header");
              const hdrH = hdr ? Math.ceil(hdr.getBoundingClientRect().height) + 12 : 136;
              const topY = Math.max(0, Math.round(targetEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - hdrH));
              window.scrollTo({ top: topY, behavior: "smooth" });
            }
          });
          return;
        }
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
        }
      });
    }


    (async function nbBoot() {
      nbLoadUserScopedStorage();
      // Hydrate guest quick health profile into State.health so Shop "Hợp mục tiêu" & Diary sync across reloads
      if (!nbIsStaffOrSeller() && !State.health) {
        try {
          const qh = JSON.parse(localStorage.getItem("nb_m2_quick_health_v1") || "null");
          if (qh && typeof qh === "object" && (qh.target || qh.tdee || qh.bmi)) {
            State.health = qh;
          }
        } catch (_) {}
      }
      State.route = "shop";
      let swrBootSig = null;
      const swr = nbReadSwrCache();
      if (swr && swr.products && swr.products.length) {
        State.products = swr.products;
        if (swr.settings) {
          State.settings = swr.settings;
          if (swr.settings.commission_bps !== undefined) State.commissionBps = Number(swr.settings.commission_bps);
        }
        State.loading = false;
        State.demo = false;
        swrBootSig = nbComputeCatalogSig(State.products, State.settings);
      }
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
      const rawHash = window.location.hash || "";
      if (["diary", "advice", "account", "policy", "cart"].includes(initialHash.route) || rawHash.includes("nb_plan=")) {
        nbEnsureNutritionAi().catch(() => {});
      }
      if (["cart", "checkout", "orders", "account"].includes(initialHash.route)) {
        nbEnsureCheckoutFlow().catch(() => {});
      }
      if (initialHash.route === "detail" && initialHash.param && /[?&]passport=1\b/.test(rawHash)) {
        setTimeout(() => window.nbOpenTracePassportLazy(Number(initialHash.param)), 320);
      }
      if (initialHash.route && initialHash.route !== "shop") {
        navigate(initialHash.route, initialHash.param);
      } else {
        const freshSig = nbComputeCatalogSig(State.products, State.settings);
        if (!swrBootSig || freshSig !== swrBootSig || NB_AUTH_USER) {
          renderAll();
        }
      }
    })();

    // ============================================================================
    // V2-B. DANH MỤC SẢN PHẨM: dị ứng, thẻ sản phẩm, so sánh, đánh giá, BMI, thực đơn, trợ lý
    // ============================================================================
    function nbUserAllergens() {
      if (nbIsStaffOrSeller()) return [];
      return State.health && Array.isArray(State.health.allergens) ? State.health.allergens.filter(k => NB_ALLERGENS[k]) : [];
    }

    // Ưu tiên danh sách dị ứng do NGƯỜI BÁN xác nhận; nếu chưa có thì mới đoán từ thành phần.
    function nbAllergens(p) {
      if (!p) return [];
      const sig = Array.isArray(p.allergens_declared) ? p.allergens_declared.join(",") : "_";
      if (_nbAllergensCache) {
        const cached = _nbAllergensCache.get(p);
        if (cached && cached.sig === sig) return cached.val;
      }
      let val;
      if (Array.isArray(p.allergens_declared)) {
        val = p.allergens_declared.filter(k => NB_ALLERGENS[k]);
      } else {
        const text = `${p.name_vi || ""} ${p.name_en || ""} ${p.name_zh || ""} ${p.name_ko || ""} ${p.name_ja || ""} ${p.ingredients_vi || ""} ${p.ingredients_en || ""} ${p.ingredients_zh || ""} ${p.ingredients_ko || ""} ${p.ingredients_ja || ""}`.toLowerCase();
        val = Object.keys(NB_ALLERGENS).filter(k => NB_ALLERGEN_PATTERNS[k].some(pat => (
          pat.isCjk ? text.includes(pat.needle) : pat.regex.test(text)
        )));
      }
      if (_nbAllergensCache) _nbAllergensCache.set(p, { sig, val });
      return val;
    }
    const nbAllergenDeclared = p => Array.isArray(p.allergens_declared);
    const nbAllergenNames = list => esc(list.map(k => {
      const a = NB_ALLERGENS[k];
      return a ? tr(a.vi, a.en, a.zh, a.ko, a.ja) : k;
    }).join(", "));
    window.nbAllergens = nbAllergens;
    window.nbAllergenNames = nbAllergenNames;

    function nbFit(p) {
      if (nbIsStaffOrSeller()) return { kind: "none" };
      const conflicts = nbAllergens(p).filter(k => nbUserAllergens().includes(k));
      if (conflicts.length) return { kind: "warn", conflicts };
      const h = State.health;
      if (!h || !h.target || nbNutri(p) === null) return { kind: "none" };
      const per = Number(h.target) / 3;
      const kcal = Number(p.calories_kcal), pro = Number(p.protein_g) || 0, fib = Number(p.fiber_g) || 0;
      if (h.goal === "lose" && kcal <= per && fib >= 3) {
        return kcal <= 350
          ? { kind: "fit", vi: "Hợp mục tiêu giảm cân", en: "Fits your weight-loss goal", zh: "契合减脂目标", ko: "체중 감량 목표에 적합", ja: "減量目標にぴったり" }
          : { kind: "fit", vi: "Hợp ngân sách calo giảm cân", en: "Fits your calorie budget", zh: "符合减脂热量预算", ko: "감량 칼로리 예산에 적합", ja: "減量カロリー予算に適合" };
      }
      if (h.goal === "gain" && pro >= 20) return { kind: "fit", vi: "Giàu đạm cho mục tiêu tăng cơ", en: "High protein for muscle gain", zh: "高蛋白助增肌", ko: "근성장용 고단백 식단", ja: "筋力アップ向け高タンパク" };
      if (h.goal === "keep" && kcal <= per * 1.25 && kcal >= per * 0.5) return { kind: "fit", vi: "Hợp mục tiêu giữ cân", en: "Fits your maintenance goal", zh: "契合体重维持目标", ko: "체중 유지 목표에 적합", ja: "体型維持目標にぴったり" };
      return { kind: "none" };
    }
    function nbFitBadge(p) {
      if (nbIsStaffOrSeller()) return "";
      const f = nbFit(p);
      if (f.kind === "warn") return `<span class="rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-800">${nbSvg('warn')} ${nbT("Có chất bạn dị ứng", "Contains your allergen", "含有您过敏的成分", "알레르기 유발 성분 포함", "アレルゲンを含みます")}: ${nbAllergenNames(f.conflicts)}</span>`;
      if (f.kind === "fit") return `<span class="rounded-full bg-[#dff0d8] px-2 py-0.5 font-semibold text-[#2f6b3f]">✓ ${nbT(f.vi, f.en, f.zh, f.ko, f.ja)}</span>`;
      return "";
    }

    function nbRatingHtml(p) {
      if (!p.review_count) return `<span class="text-xs text-[#526348]">${nbT("Chưa có đánh giá", "No reviews yet")}</span>`;
      return `<span class="text-[12px] font-semibold text-amber-600" title="${p.avg_rating}/5">${nbStars(p.avg_rating)}</span> <span class="text-xs text-[#526348]">${p.avg_rating} (${p.review_count})</span>`;
    }

        // Quick View Modal & Detail Stock Warnings (Check 13)
        function nbWarnStockCap(maxStock, inCart = 0, requested = 0) {
      const cap = Math.max(0, Number(maxStock) || 0);
      const cur = Math.max(0, Number(inCart) || 0);
      const rem = Math.max(0, cap - cur);
      if (cur > 0 && rem > 0 && requested > rem) {
        showToast(tr(
          `Kho còn ${cap} phần (giỏ đã có ${cur}). Bạn chỉ có thể thêm tối đa ${rem} phần nữa.`,
          `Stock has ${cap} (${cur} already in bag). You can add at most ${rem} more.`,
          `库存共 ${cap} 份（购物车已有 ${cur} 份）。最多还能添加 ${rem} 份。`,
          `재고 ${cap}개 (장바구니 ${cur}개). 최대 ${rem}개까지만 추가할 수 있습니다.`,
          `在庫は${cap}点（カートに${cur}点）です。あと最大${rem}点まで追加できます。`
        ), "warn");
        return;
      }
      if (cur > 0 && rem === 0) {
        showToast(tr(
          `Bạn đã đạt tối đa tồn kho (${cur}/${cap} phần trong giỏ).`,
          `You already have the maximum stock in your bag (${cur}/${cap}).`,
          `已达库存上限（购物车 ${cur}/${cap} 份）。`,
          `장바구니에 재고 최대 수량(${cur}/${cap}개)이 담겼습니다.`,
          `カート内の数量が在庫上限（${cur}/${cap}点）に達しています。`
        ), "warn");
        return;
      }
      showToast(tr(
        `Món này chỉ còn ${cap} phần trong kho.`,
        `Only ${cap} left in stock.`,
        `该菜品库存仅剩 ${cap} 份。`,
        `이 메뉴는 재고가 ${cap}개만 남았습니다.`,
        `こちらの商品は残り${cap}点です。`
      ), "warn");
    }
        function nbStockBadgeHtml(p) {
      if (!p || isSample(p) || State.demo) return "";
      const stock = Math.max(0, Number(p.stock_quantity) || 0);
      const inCart = Math.max(0, Number((State.cart && State.cart[p.id]) || 0));
      if (stock <= 0) {
        return `<p class="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">${nbSvg("warn", "size-3 shrink-0")} <span>${tr("Hết hàng", "Out of stock", "已售罄", "품절", "在庫切れ")}</span></p>`;
      }
      if (inCart >= stock) {
        return `<p class="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">${nbSvg("warn", "size-3 shrink-0")} <span>${tr(`Đã đạt tối đa trong giỏ (${inCart}/${stock})`, `Max in bag (${inCart}/${stock})`, `已达上限 (${inCart}/${stock})`, `최대 수량 담김 (${inCart}/${stock})`, `上限到達 (${inCart}/${stock})`)}</span></p>`;
      }
      if (stock <= 5) {
        return `<div class="mt-1.5">
          <div class="flex items-center justify-between gap-1 text-[11px] font-semibold text-amber-800 mb-0.5">
            <span class="inline-flex items-center gap-1">${nbSvg("flame", "size-3 text-[#ea580c] shrink-0")} <span>${tr(`Sắp hết · còn ${stock} phần`, `Low stock · ${stock} left`, `仅剩 ${stock} 份`, `품절 임박 · ${stock}개`, `残りわずか · ${stock}点`)}${inCart > 0 ? ` · ${tr(`giỏ ${inCart}`, `bag ${inCart}`, `已加 ${inCart}`, `담김 ${inCart}`, `カート${inCart}`)}` : ""}</span></span>
          </div>
          <div class="h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
            <div class="h-full rounded-full bg-amber-500" style="width:${Math.min(100, stock * 18)}%"></div>
          </div>
        </div>`;
      }
      return `<p class="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10.5px] sm:text-[11px] font-medium text-[#2f5b42] tabular-nums"><span class="inline-flex items-center gap-1 whitespace-nowrap">${nbSvg("box", "size-3 shrink-0 text-[#4f7258]")} ${tr(`Còn ${stock} phần`, `${stock} left`, `剩余 ${stock} 份`, `재고 ${stock}개`, `残り${stock}点`)}</span>${inCart > 0 ? `<span class="whitespace-nowrap">· ${tr(`trong giỏ: ${inCart}`, `in bag: ${inCart}`, `购物车: ${inCart}`, `장바구니: ${inCart}`, `カート: ${inCart}`)}</span>` : ""}</p>`;
    }
        function updateDetailQty(delta, maxStock, productId) {
      const pid = Number(productId || State.detailId || 0);
      const inCart = pid ? Math.max(0, Number((State.cart && State.cart[pid]) || 0)) : 0;
      const cap = Math.max(0, Number(maxStock) || 0);
      const rem = Math.max(0, cap - inCart);
      const cur = Number(State.detailQuantity) || 1;
      if (delta > 0 && cur >= rem) {
        nbWarnStockCap(cap, inCart, cur + delta);
        const incBtn = document.getElementById("nbDetailQtyIncBtn");
        if (incBtn) incBtn.disabled = true;
        return;
      }
      State.detailQuantity = rem > 0 ? Math.max(1, Math.min(rem, cur + delta)) : 0;
      const q = document.getElementById("nbDetailQtyVal");
      if (q) q.textContent = State.detailQuantity;
      const incBtn = document.getElementById("nbDetailQtyIncBtn");
      if (incBtn) incBtn.disabled = rem <= 0 || State.detailQuantity >= rem;
    }
        function updateQuickViewQty(delta, maxStock, productId) {
      const pid = Number(productId || State.quickViewId || 0);
      const inCart = pid ? Math.max(0, Number((State.cart && State.cart[pid]) || 0)) : 0;
      const cap = Math.max(0, Number(maxStock) || 0);
      const rem = Math.max(0, cap - inCart);
      const cur = Number(State.quickViewQty) || 1;
      if (delta > 0 && cur >= rem) {
        nbWarnStockCap(cap, inCart, cur + delta);
        const incBtn = document.getElementById("qvQtyIncBtn");
        if (incBtn) incBtn.disabled = true;
        return;
      }
      State.quickViewQty = rem > 0 ? Math.max(1, Math.min(rem, cur + delta)) : 0;
      const el = document.getElementById("qvQtyValue");
      if (el) el.textContent = State.quickViewQty;
      const incBtn = document.getElementById("qvQtyIncBtn");
      if (incBtn) incBtn.disabled = rem <= 0 || State.quickViewQty >= rem;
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
      if (window.NBM2 && typeof window.NBM2.closeFridgeChef === "function") {
        try { window.NBM2.closeFridgeChef(); } catch (_) {}
      }
      const searchDd = document.getElementById("nbSearchDropdown");
      if (searchDd) searchDd.classList.add("hidden");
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
      const arMv = document.getElementById("nbQvArViewer");
      if (arMv) {
        try { arMv.removeAttribute("src"); arMv.remove(); } catch (_) {}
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
      const qvVideoUrl = nbGetProductVideoUrl(p);
      if (initialMode === "video" && qvVideoUrl) State.quickViewMode = "video";
      const model3dUrl = nbGetProductGlbUrl(p);
      const hasArGlb = !!model3dUrl;
      if (!qvVideoUrl) setTimeout(() => nbRevealVideoTabIfAvailable(p, "nbQvTabVideo", "nbQvVideoPlayer"), 50);
      if (!hasArGlb) setTimeout(() => nbRevealArBtnIfAvailable(p, "nbQvArWrap"), 50);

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
                    <button id="nbQvTabVideo" type="button" role="tab" aria-selected="${State.quickViewMode === 'video'}" onclick="switchQuickViewMode('video')" class="nb-qv-mode-tab ${qvVideoUrl ? '' : 'hidden'} ${State.quickViewMode === 'video' ? 'nb-tab-active' : ''}">
                      <span>🎬 ${tr("Video 3D", "3D Video", "3D 视频", "3D 비디오", "3D動画")}</span>
                    </button>
                  </div>
                </div>

                <!-- Chế độ 1: Ảnh 2D tương tác nghiêng chiều sâu -->
                <div id="nbQvPane2d" class="${State.quickViewMode === '2d' ? '' : 'hidden'}">
                  <div id="nbQv3dStage" class="nb-qv-stage">
                    <div id="nbQvCard3d" class="nb-qv-card-3d">
                      <div class="nb-qv-card-frame">
                        <img src="${imgSrc(p, 'detail')}" alt="${pname(p)}" loading="lazy" decoding="async" draggable="false" class="aspect-[4/3] w-full object-cover select-none">
                        <div class="nb-qv-glare" aria-hidden="true"></div>
                      </div>
                      ${sample ? `<span class="nb-qv-float-badge absolute left-3 top-3 rounded-lg bg-[#4b5563] px-2.5 py-0.5 text-xs font-bold text-white pointer-events-none">${tr("SẢN PHẨM MẪU", "SAMPLE", "样品展示", "샘플", "サンプル")}</span>` : ''}
                      ${hasOrig ? `<span class="nb-qv-float-badge nb-badge-discount absolute right-3 top-3 rounded-lg px-2.5 py-0.5 text-xs font-bold pointer-events-none tabular-nums">-${Math.round((1 - sellPrice / crossedPrice) * 100)}%</span>` : ''}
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
                    <div id="nbQvArWrap" class="${hasArGlb ? '' : 'hidden'} flex justify-center border-t border-[#234d38]/10 bg-white/85 px-3 py-2">
                      <button type="button" onclick="nbOpenQuickViewAR(${p.id})" class="nb-ar-btn-3d">
                        <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M12 7 7 10l5 3 5-3-5-3Z"/><path d="M7 10v4l5 3 5-3v-4"/></svg>
                        <span>${tr("Xem AR trên bàn ăn", "View AR on Table", "在餐桌上 AR 预览", "테이블 위 AR 보기", "テーブルでAR表示")}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <!-- Chế độ 3: Video 3D giới thiệu món -->
                <div id="nbQvPaneVideo" class="${State.quickViewMode === 'video' ? '' : 'hidden'}">
                  <div class="overflow-hidden rounded-2xl border border-[#dce2d4] bg-black/95 aspect-[4/3] flex items-center justify-center">
                    <video id="nbQvVideoPlayer" class="w-full h-full object-contain" muted loop playsinline controls preload="metadata" ${qvVideoUrl ? `src="${esc(qvVideoUrl)}"` : ""}></video>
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
                <span class="inline-block w-fit rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#143324] uppercase tracking-wider mb-1.5">${esc(categoryName(p.category))}</span>
                <h2 class="nb-editorial-serif text-xl sm:text-2xl font-bold text-[#143324] leading-snug">${pname(p)}</h2>
                <div class="mt-1.5 flex items-center gap-2">
                  ${nbRatingHtml(p)}
                </div>

                <div class="mt-3 flex items-baseline gap-2.5">
                  <span class="nb-price-main text-2xl sm:text-3xl font-extrabold">${money(sellPrice)}</span>
                  ${hasOrig ? `<span class="nb-price-crossed text-sm text-[#526348] line-through font-medium">${money(crossedPrice)}</span>` : ''}
                </div>

                <div class="mt-3.5 border-t border-[#e6e4da] pt-3.5 space-y-3">
                  <div>
                    <h4 class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-1">${tr("Mô tả món ăn", "Description", "餐品介绍", "메뉴 소개", "メニュー説明")}</h4>
                    <p class="text-xs leading-relaxed text-[#3c4d35]">${pdesc(p)}</p>
                  </div>

                  ${p.ingredients_vi ? `
                    <div>
                      <h4 class="text-[11px] font-bold uppercase tracking-wider text-[#526348] mb-1">${tr("Thành phần nguyên liệu", "Ingredients", "配料成分", "원재료", "原材料")}</h4>
                      <p class="text-xs text-[#526348] leading-relaxed">${pingr(p)}</p>
                    </div>
                  ` : ''}
                </div>

                ${al.length ? `
                  <div class="mt-3 rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-800">
                    <span class="font-bold">${nbSvg('warn')} ${tr("Dị ứng", "Allergens", "致敏成分", "알레르기", "アレルゲン")}:</span> ${nbAllergenNames(al)}
                  </div>
                ` : ''}

                <div class="mt-auto pt-4 mt-5 border-t border-[#e6e4da] space-y-2.5">
                  <div class="flex flex-wrap items-center gap-2.5">
                    <!-- Bộ chọn số lượng -->
                    <div class="inline-flex items-center rounded-xl border border-[#dce2d4] bg-[#f4f6f0] p-1 shadow-2xs shrink-0">
                      <button type="button" onclick="updateQuickViewQty(-1, ${p.stock_quantity || 0}, ${p.id})" class="flex size-8 items-center justify-center rounded-lg bg-white text-[#143324] font-bold shadow-2xs hover:bg-[#e8f5e9] cursor-pointer" aria-label="Decrease">−</button>
                      <span id="qvQtyValue" class="w-8 text-center text-xs font-bold text-[#143324] tabular-nums">${State.quickViewQty || 1}</span>
                      <button id="qvQtyIncBtn" type="button" onclick="updateQuickViewQty(1, ${p.stock_quantity || 0}, ${p.id})" ${((State.cart[p.id] || 0) + (State.quickViewQty || 1)) >= p.stock_quantity ? "disabled" : ""} class="flex size-8 items-center justify-center rounded-lg bg-white text-[#143324] font-bold shadow-2xs hover:bg-[#e8f5e9] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer" aria-label="Increase">+</button>
                    </div>
                    <!-- Nút thêm vào giỏ -->
                    <button data-nb-magnetic onclick="nbAddToCartWithFly(this, ${p.id}, State.quickViewQty || 1, '${imgSrc(p, 'card')}', true)" ${unavailable ? 'disabled' : ''} 
                            class="nb-tactile-btn nb-btn-shine nb-card-add-btn flex-1 min-w-[150px] inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                      <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
                      <span>${tr("Thêm vào giỏ", "Add to Bag", "加入购物车", "장바구니 담기", "カートに追加")}</span>
                    </button>
                  </div>
                  ${nbStockBadgeHtml(p)}
                  <div class="flex items-center gap-2 pt-0.5">
                    <button type="button" onclick="closeQuickView(); navigate('detail', ${p.id});" 
                            class="flex-1 inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[#dce2d4] bg-[#fbfaf6] px-3.5 py-2 text-xs font-bold text-[#143324] hover:bg-[#e8f5e9] transition-colors cursor-pointer">
                      <span>${tr("Xem chi tiết đầy đủ", "Full Product Details", "查看完整详情", "상세 정보 보기", "詳細ページを見る")}</span> →
                    </button>
                    <button type="button" onclick="toggleCompare(${p.id}); closeQuickView();" 
                            class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#dce2d4] bg-white text-[#526348] hover:bg-[#e8f5e9] hover:text-[#143324] transition-colors cursor-pointer" 
                            title="${tr("So sánh dinh dưỡng", "Compare nutrition", "对比营养", "영양 성분 비교", "栄養成分を比較")}" aria-label="${esc(tr("So sánh dinh dưỡng", "Compare nutrition", "对比营养", "영양 성분 비교", "栄養成分を比較"))}">
                      ${nbSvg("scale", "size-4 text-[#143324]")}
                    </button>
                    <button type="button" onclick="shareProduct(${p.id})" class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#dce2d4] bg-white text-[#526348] hover:bg-[#e8f5e9] hover:text-[#143324] transition-colors cursor-pointer" title="${tr("Chia sẻ món ăn", "Share item", "分享餐品", "상품 공유", "商品を共有")}" aria-label="${esc(tr("Chia sẻ món ăn", "Share item", "分享餐品", "상품 공유", "商品を共有"))}">
                      ${nbSvg("share", "size-4 text-[#143324]")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      modal.classList.remove("hidden");
      if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") {
        window.NBM2.syncBodyScrollLock();
      } else {
        document.body.style.overflow = "hidden";
      }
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

    async function nbOpenQuickViewAR(productId, viewportId = "nbQv3dViewport", hotspotId = "nbQvHotspotsLayer") {
      const p = State.products.find(x => x.id === Number(productId));
      if (!p) return;
      let modelUrl = nbGetProductGlbUrl(p);
      if (!modelUrl && window.NBFood3D && typeof window.NBFood3D.getMediaManifest === "function") {
        await window.NBFood3D.getMediaManifest().catch(() => null);
        modelUrl = nbGetProductGlbUrl(p);
      }
      if (!/\.(glb|gltf)(\?.*)?$/i.test(modelUrl)) return;
      const viewport = document.getElementById(viewportId);
      if (!viewport || !viewport.isConnected) return;
      if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
      const arMv = document.getElementById("nbQvArViewer");
      if (arMv) {
        try { arMv.removeAttribute("src"); arMv.remove(); } catch (_) {}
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
          loading="lazy"
          reveal="auto"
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

    function nbSet3dControlsVisible(pane3d, visible) {
      if (!pane3d) return;
      pane3d.querySelectorAll(".nb-qv-controls, .nb-qv-hotspots, .nb-qv-presets, #nbQvMoodWrap, [data-nb-3d-only]").forEach((el) => {
        el.classList.toggle("hidden", !visible);
      });
    }

    function nbRender3dFallback2d(viewport, p, switchFnName, isLoadError) {
      if (!viewport || !viewport.isConnected || !p) return;
      const pane3d = viewport.closest("#nbQvPane3d, #nbDetailPane3d");
      nbSet3dControlsVisible(pane3d, false);
      const src = imgSrc(p, "card");
      const alt = esc(pname(p));
      const note = isLoadError
        ? tr("Không thể tải trình xem 3D — đang hiển thị Ảnh 2D.", "Could not load 3D viewer — showing 2D Photo.", "无法加载 3D 视图 — 已切换为 2D 图片。", "3D 뷰어를 불러올 수 없어 2D 사진으로 표시합니다.", "3Dビューアーを読み込めないため2D写真を表示しています。")
        : tr("Chế độ Ảnh 2D (WebGL không khả dụng).", "2D Photo mode (WebGL unavailable).", "2D 图片模式（WebGL 不可用）。", "2D 사진 모드 (WebGL 미지원).", "2D写真モード（WebGL非対応）。");
      const btnLabel = tr("Tab Ảnh 2D", "2D Tab", "2D 标签", "2D 탭", "2Dタブ");
      viewport.innerHTML = `
        <div class="relative w-full h-full flex flex-col items-center justify-center p-3 pb-12">
          <img src="${esc(src)}" alt="${alt}" class="max-h-full max-w-full h-full w-full object-contain rounded-xl">
          <div class="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#dce2d4] bg-white/95 px-3 py-1.5 text-[11px] text-[#3c4d35] shadow-xs">
            <span class="truncate font-medium">${note}</span>
            <button type="button" onclick="${switchFnName}('2d')" class="shrink-0 rounded-lg bg-[#e8f5e9] px-2.5 py-1 font-bold text-[#173727] hover:bg-[#d1fae5] cursor-pointer">${btnLabel}</button>
          </div>
        </div>`;
    }

    function switchQuickViewMode(mode) {
      const targetMode = mode === "3d" ? "3d" : (mode === "video" ? "video" : "2d");
      State.quickViewMode = targetMode;
      const p = State.products.find(x => x.id === State.quickViewId);
      const tab2d = document.getElementById("nbQvTab2d");
      const tab3d = document.getElementById("nbQvTab3d");
      const tabVideo = document.getElementById("nbQvTabVideo");
      const pane2d = document.getElementById("nbQvPane2d");
      const pane3d = document.getElementById("nbQvPane3d");
      const paneVideo = document.getElementById("nbQvPaneVideo");
      const qvVid = document.getElementById("nbQvVideoPlayer");
      if (!pane2d || !pane3d) return;

      if (tab2d) {
        tab2d.classList.toggle("nb-tab-active", targetMode === "2d");
        tab2d.setAttribute("aria-selected", String(targetMode === "2d"));
      }
      if (tab3d) {
        tab3d.classList.toggle("nb-tab-active", targetMode === "3d");
        tab3d.setAttribute("aria-selected", String(targetMode === "3d"));
      }
      if (tabVideo) {
        tabVideo.classList.toggle("nb-tab-active", targetMode === "video");
        tabVideo.setAttribute("aria-selected", String(targetMode === "video"));
      }
      if (targetMode !== "video" && qvVid) {
        try { qvVid.pause(); } catch (_) {}
      }

      if (targetMode === "video") {
        if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
          window.NB3D.unmountQuickViewStage();
        }
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane2d.classList.add("hidden");
        pane3d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.remove("hidden");
        if (qvVid) {
          const url = nbGetProductVideoUrl(p);
          if (url && !qvVid.getAttribute("src")) qvVid.src = url;
          qvVid.play().catch(() => {});
        }
      } else if (targetMode === "3d") {
        if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
          window.NB3D.unmountQuickViewStage();
        }
        pane2d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.add("hidden");
        pane3d.classList.remove("hidden");
        const viewport = document.getElementById("nbQv3dViewport");
        nbSet3dControlsVisible(pane3d, true);
        const mountQv3d = () => {
          if (!viewport || !viewport.isConnected || State.quickViewMode !== "3d") return;
          if (window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
            window.NBFood3D.mountQuickView3D(viewport, p, (ok) => {
              if (!ok && viewport.isConnected) {
                nbRender3dFallback2d(viewport, p, "switchQuickViewMode", false);
              }
            });
          }
        };
        if (viewport) {
          if (window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
            mountQv3d();
          } else {
            viewport.innerHTML = `<div class="p-6 text-center text-xs text-[#526348]">${tr("Đang tải mô hình 3D...", "Loading 3D viewer...", "正在加载 3D 视图...", "3D 뷰어 로딩 중...", "3Dビューアーを読み込み中...")}</div>`;
            nbEnsure3dViewer().then(mountQv3d).catch(() => {
              if (viewport.isConnected) {
                nbRender3dFallback2d(viewport, p, "switchQuickViewMode", true);
              }
            });
          }
        }
      } else {
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane3d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.add("hidden");
        pane2d.classList.remove("hidden");
        if (window.NB3D && typeof window.NB3D.mountQuickViewStage === "function") {
          window.NB3D.mountQuickViewStage(document.getElementById("nbQv3dStage"), p);
        }
      }
    }

    function switchDetailViewMode(mode) {
      const targetMode = mode === "3d" ? "3d" : (mode === "video" ? "video" : "2d");
      State.detailViewMode = targetMode;
      const p = State.products.find(x => x.id === State.selectedProductId);
      const tab2d = document.getElementById("nbDetailTab2d");
      const tab3d = document.getElementById("nbDetailTab3d");
      const tabVideo = document.getElementById("nbDetailTabVideo");
      const pane2d = document.getElementById("nbDetailPane2d");
      const pane3d = document.getElementById("nbDetailPane3d");
      const paneVideo = document.getElementById("nbDetailPaneVideo");
      const dVid = document.getElementById("nbDetailVideoPlayer");
      if (!pane2d || !pane3d) return;

      if (tab2d) {
        tab2d.classList.toggle("nb-tab-active", targetMode === "2d");
        tab2d.setAttribute("aria-selected", String(targetMode === "2d"));
      }
      if (tab3d) {
        tab3d.classList.toggle("nb-tab-active", targetMode === "3d");
        tab3d.setAttribute("aria-selected", String(targetMode === "3d"));
      }
      if (tabVideo) {
        tabVideo.classList.toggle("nb-tab-active", targetMode === "video");
        tabVideo.setAttribute("aria-selected", String(targetMode === "video"));
      }
      if (targetMode !== "video" && dVid) {
        try { dVid.pause(); } catch (_) {}
      }

      if (targetMode === "video") {
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane2d.classList.add("hidden");
        pane3d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.remove("hidden");
        if (dVid) {
          const url = nbGetProductVideoUrl(p);
          if (url && !dVid.getAttribute("src")) dVid.src = url;
          dVid.play().catch(() => {});
        }
      } else if (targetMode === "3d") {
        pane2d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.add("hidden");
        pane3d.classList.remove("hidden");
        const viewport = document.getElementById("nbDetail3dViewport");
        const panelEl = document.getElementById("nbDetail3dPanel");
        const hotspotLayerEl = document.getElementById("nbDetailHotspotsLayer");
        nbSet3dControlsVisible(pane3d, true);
        const mountDetail3d = () => {
          if (!viewport || !viewport.isConnected || !p || State.detailViewMode !== "3d") return;
          if (window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
            window.NBFood3D.mountQuickView3D(
              viewport,
              p,
              (ok) => {
                if (!ok && viewport.isConnected) {
                  nbRender3dFallback2d(viewport, p, "switchDetailViewMode", false);
                }
              },
              { panelEl, hotspotLayerEl }
            );
          }
        };
        if (viewport && p) {
          if (window.NBFood3D && typeof window.NBFood3D.mountQuickView3D === "function") {
            mountDetail3d();
          } else {
            viewport.innerHTML = `<div class="p-6 text-center text-xs text-[#526348]">${tr("Đang tải mô hình 3D...", "Loading 3D viewer...", "正在加载 3D 视图...", "3D 뷰어 로딩 중...", "3Dビューアーを読み込み中...")}</div>`;
            nbEnsure3dViewer().then(mountDetail3d).catch(() => {
              if (viewport.isConnected) {
                nbRender3dFallback2d(viewport, p, "switchDetailViewMode", true);
              }
            });
          }
        }
      } else {
        if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
          window.NBFood3D.unmountQuickView3D();
        }
        pane3d.classList.add("hidden");
        if (paneVideo) paneVideo.classList.add("hidden");
        pane2d.classList.remove("hidden");
      }
    }
    window.switchDetailViewMode = switchDetailViewMode;

    function closeQuickView() {
      const qvVid = document.getElementById("nbQvVideoPlayer");
      if (qvVid) {
        try { qvVid.pause(); qvVid.removeAttribute("src"); } catch (_) {}
      }
      if (window.NB3D && typeof window.NB3D.unmountQuickViewStage === "function") {
        window.NB3D.unmountQuickViewStage();
      }
      if (window.NBFood3D && typeof window.NBFood3D.unmountQuickView3D === "function") {
        window.NBFood3D.unmountQuickView3D();
      }
      const arMv = document.getElementById("nbQvArViewer");
      if (arMv) {
        try { arMv.removeAttribute("src"); arMv.remove(); } catch (_) {}
      }
      const modal = document.getElementById("nbQuickViewModal");
      if (!modal || modal.classList.contains("hidden")) {
        if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") {
          window.NBM2.syncBodyScrollLock();
        } else {
          document.body.style.overflow = "";
        }
        return;
      }
      const box = document.getElementById("nbQvModalBox");
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const closingId = State.quickViewId;
      const finishClose = () => {
        window._nbQvCloseTimer = null;
        modal.classList.add("hidden");
        modal.innerHTML = "";
        if (window.NBM2 && typeof window.NBM2.syncBodyScrollLock === "function") {
          window.NBM2.syncBodyScrollLock();
        } else {
          document.body.style.overflow = "";
        }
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

      const isFilteredGrid = !nbComputeShopFilterFlags().isDefaultView;
      return `
        <article class="nb-card-hover nb-tilt-card ${isFilteredGrid ? 'nb-filter-flip-in' : 'nb-reveal-3d'} group relative w-full min-w-0 rounded-2xl border border-[#e3e7db] bg-white flex flex-col cursor-pointer" style="--nb-idx:${Math.min(idx || 0, 10)}; --nb-stagger:${Math.min(idx || 0, 5)}" data-product-id="${p.id}" data-nb-tilt data-nb-tilt-max="8.5" onclick="openQuickView(${p.id})">
          <div class="nb-tilt-glare-wrap" aria-hidden="true"><div class="nb-tilt-glare"></div></div>
          <div class="nb-tilt-media nb-depth-1 relative block aspect-[4/3]">
            <div class="nb-tilt-media-crop bg-[#f3f1e8] nb-img-sheen">
              <img src="${imgSrc(p, 'card')}" alt="${pname(p)}" ${idx < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 nb-img-reveal" onload="this.classList.add('nb-img-loaded')" onerror="if(!this.dataset.nbErr){this.dataset.nbErr='1';this.src=NB_PLACEHOLDER_IMG;this.classList.add('nb-img-loaded');}">
              <!-- Hover overlay button -->
              <div class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                <span class="nb-pill-3d inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#234d38] backdrop-blur-xs">
                  <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
                  ${tr("Xem nhanh · 3D 360°", "Quick View · 3D 360°", "快速预览 · 3D 360°", "빠른 보기 · 3D 360°", "クイックビュー · 3D 360°")}
                </span>
              </div>
            </div>
            
            <!-- Badges top-left (lớp nổi 3D cao hơn ảnh) -->
            <div class="nb-depth-3 absolute left-2 top-2 sm:left-2.5 sm:top-2.5 flex flex-col gap-1 items-start pointer-events-none">
              ${isBestSeller ? `<span class="nb-pill-3d nb-badge-bestseller rounded-lg px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold">${tr("Bán chạy", "Best Seller", "热销", "베스트", "人気")}</span>` : ''}
              ${isNew ? `<span class="nb-pill-3d nb-badge-new rounded-lg px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold">${tr("Món mới", "New", "新品", "신메뉴", "新着")}</span>` : ''}
              ${sample ? `<span class="nb-pill-3d rounded-lg bg-[#4b5563] px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-white">${tr("MẪU", "SAMPLE", "样品", "샘플", "サンプル")}</span>` : ''}
            </div>

            <!-- Badges top-right (lớp nổi 3D cao hơn ảnh) -->
            <div class="nb-depth-3 absolute right-2 top-2 sm:right-2.5 sm:top-2.5 flex flex-col gap-1 items-end pointer-events-none">
              ${isNearExpiry ? `<span class="nb-pill-3d nb-badge-rescue inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-xs">${nbSvg("leaf", "size-3 shrink-0")}<span>${tr("Giải cứu", "Rescue", "临期抢救", "레스큐", "レスキュー")}${exp.discountPct > 0 ? ` -${exp.discountPct}%` : ""}</span></span>` : ''}
              ${(!isNearExpiry && hasOrig) ? `<span class="nb-pill-3d nb-badge-discount rounded-lg px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold tabular-nums">-${Math.round((1 - sellPrice / crossedPrice) * 100)}%</span>` : ''}
            </div>

            <!-- 1-Tap Direct 3D 360° Discovery Pill (góc phải dưới ảnh sản phẩm) -->
            <button type="button" data-nb-open-3d="${p.id}" onclick="event.stopPropagation(); openQuickView(${p.id}, '3d')" class="nb-card-3d-pill nb-depth-2 absolute right-2.5 bottom-2.5" title="${tr("Mở thẳng mô hình 3D 360°", "Open 3D 360° Studio", "直达 3D 360° 展示", "3D 360° 바로 보기", "3D 360°を直接表示")}" aria-label="${tr("Xem 3D 360°", "View 3D 360°", "3D 360° 预览", "3D 360° 보기", "3D 360°表示")}">
              <svg class="size-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M12 3 2 8.5 12 14l10-5.5L12 3Z"/><path d="M2 15.5 12 21l10-5.5"/><path d="M2 8.5v7"/><path d="M22 8.5v7"/><path d="M12 14v7"/></svg>
              <span>3D</span>
            </button>
          </div>

          <div class="p-2.5 sm:p-4 flex-1 flex flex-col">
            <div class="nb-card-meta-row flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 mb-1">
              <div class="nb-card-meta-left flex items-center gap-1.5 flex-nowrap min-w-0">
                <span class="inline-block min-w-0 max-w-full truncate rounded-full bg-[#f4f6f0] px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-normal text-[#526348]">${esc(categoryName(p.category))}</span>
                ${nbNutriBadge(p)}
              </div>
              <div class="flex items-center gap-0.5 sm:gap-1 shrink-0 ml-auto">
                ${p.avg_rating ? `<span class="inline-flex items-center gap-0.5 text-[11px] sm:text-xs font-semibold text-amber-600 mr-0.5">${nbSvg("star", "size-3 text-amber-500 fill-amber-500")} ${Number(p.avg_rating).toFixed(1)}</span>` : ""}
                <button type="button" data-nb-cmp-btn="${p.id}" onclick="event.stopPropagation(); toggleCompare(${p.id})" class="inline-flex size-7 sm:size-8 items-center justify-center rounded-full bg-[#f4f6f0] text-[#234d38] hover:bg-[#edf2e7] hover:scale-110 transition-all" title="${cmp ? tr("Bỏ so sánh", "Remove compare", "取消对比") : tr("Thêm vào so sánh", "Compare", "对比")}">
                  ${nbSvg("scale", "size-3.5 " + (cmp ? "text-[#ea580c] font-bold" : "text-[#526348]"))}
                </button>
                <button type="button" data-nb-wish-btn="${p.id}" onclick="event.stopPropagation(); toggleWish(${p.id})" class="inline-flex size-8 sm:size-8 items-center justify-center rounded-full text-sm leading-none text-[#ea580c] hover:scale-125 transition-transform" aria-label="wishlist">
                  ${State.wishlist.includes(p.id) ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]")}
                </button>
              </div>
            </div>

            <h3 onclick="event.stopPropagation(); navigate('detail', ${p.id})" class="mt-1 text-[13px] sm:text-base font-bold text-[#143324] font-heading line-clamp-2 leading-snug hover:text-[#c8521f] hover:underline transition-colors cursor-pointer overflow-hidden">${pname(p)}</h3>
            
            <p class="mt-1.5 text-[11.5px] sm:text-xs text-[#526348] line-clamp-2 leading-relaxed">${pdesc(p)}</p>

            <!-- 2 viên thuốc nhỏ kcal và đạm -->
            <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
              ${p.calories_kcal !== null ? `
                <span class="inline-flex items-center gap-1 rounded-full border border-[#b6914c]/20 bg-[#f8f4ec] px-2 py-0.5 text-[11px] sm:text-xs font-medium text-[#7c4d25] tabular-nums">
                  <svg class="size-3 text-[#b94d1e] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
                  ${fmtNum(p.calories_kcal)} kcal
                </span>
              ` : ''}
              ${p.protein_g !== null ? `
                <span class="inline-flex items-center gap-1 rounded-full border border-[#122c20]/10 bg-[#f0f3ee] px-2 py-0.5 text-[11px] sm:text-xs font-medium text-[#183929] tabular-nums">
                  <svg class="size-3 text-[#183929] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>
                  ${fmtNum(p.protein_g)}g ${tr("đạm", "pro", "蛋白", "단백", "たんぱく")}
                </span>
              ` : ''}
              ${nbFitBadge(p)}
            </div>

            <!-- Giá là ngôi sao của thẻ & nút + Thêm -->
            <div class="nb-depth-2 mt-auto pt-3 flex items-center justify-between gap-1.5 sm:gap-2 border-t border-[#f0eee6]">
              <div class="flex flex-col min-w-0">
                ${hasOrig ? `<span class="nb-price-crossed text-[11px] sm:text-xs font-medium text-[#526348] line-through leading-tight">${money(crossedPrice)}</span>` : ''}
                <span class="nb-price-badge-3d nb-price-main text-[14px] sm:text-lg font-extrabold leading-tight">${money(sellPrice)}</span>
              </div>
              <button type="button" onclick="event.stopPropagation(); nbAddToCartWithFeedback(this, ${p.id}, '${imgSrc(p, 'card')}')" ${unavailable ? 'disabled' : ''} 
                      class="nb-tactile-btn nb-card-add-btn inline-flex min-h-[40px] sm:min-h-[40px] items-center justify-center gap-1 rounded-xl px-2.5 sm:px-3.5 py-2 text-[11.5px] sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" title="${tr("Thêm vào giỏ", "Add to bag", "加入购物车", "장바구니 담기", "カートに追加")}">
                ${nbSvg("plus", "size-3.5 sm:size-4 shrink-0")}
                <span>${tr("Thêm", "Add", "加入", "담기", "追加")}</span>
              </button>
            </div>
            ${unavailable ? `<p class="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">${sample ? nbT("Mẫu minh họa · không thể mua", "Sample only · not for sale", "仅供样品展示") : (p.stock_quantity <= 0 ? nbT("⛔ Hết hàng", "⛔ Out of stock", "⛔ 已售罄", "⛔ 품절", "⛔ 在庫切れ") : nbT("Chế độ xem thử", "Preview mode", "预览模式"))}</p>` : nbStockBadgeHtml(p)}
          </div>
        </article>`;
    }

    // ---- So sánh dinh dưỡng -------------------------------------------------
    function toggleCompare(id) {
      const i = State.compare.indexOf(id);
      if (i >= 0) State.compare.splice(i, 1);
      else if (State.compare.length >= 3) { showNotice("Chỉ so sánh tối đa 3 sản phẩm.", "You can compare up to 3 products.", true); return; }
      else State.compare.push(id);
      if (State.route === "shop") {
        const cmp = State.compare.includes(id);
        document.querySelectorAll(`[data-nb-cmp-btn="${id}"]`).forEach(btn => {
          btn.innerHTML = nbSvg("scale", "size-3.5 " + (cmp ? "text-[#ea580c] font-bold" : "text-[#526348]"));
          btn.title = cmp ? tr("Bỏ so sánh", "Remove compare", "取消对比") : tr("Thêm vào so sánh", "Compare", "对比");
        });
        renderCompareBar();
        return;
      }
      if (State.route === "detail") {
        const cmp = State.compare.includes(id);
        document.querySelectorAll(`[data-nb-detail-cmp="${id}"]`).forEach(btn => {
          btn.innerHTML = `${nbSvg("scale")} ${cmp ? nbT("Bỏ khỏi so sánh", "Remove from compare") : nbT("So sánh", "Compare")}`;
        });
        renderCompareBar();
        return;
      }
      renderAll();
    }

    var _nbCompareBarSig = "";
    function renderCompareBar() {
      const box = document.getElementById("compareBar");
      if (!box) return;
      // Nguyên tắc mỗi lúc chỉ một thanh đáy: ẩn thanh so sánh trên trang Giỏ hàng và Thanh toán
      if (!State.compare.length || State.route === "compare" || State.route === "cart" || State.route === "checkout") {
        _nbCompareBarSig = "";
        box.innerHTML = "";
        return;
      }
      const cSig = `${State.compare.join(",")}|${State.language || "vi"}|${State.products.length}`;
      if (cSig === _nbCompareBarSig && box.childElementCount > 0) return;
      _nbCompareBarSig = cSig;
      const items = State.compare.map(id => State.products.find(p => p.id === id)).filter(Boolean);
      box.innerHTML = `
        <div class="nb-compare-bar-3d fixed inset-x-0 bottom-[68px] sm:bottom-0 z-40 border-t border-[#234d38]/15 bg-[#fafaf5]/95 nb-specular-edge px-3 sm:px-4 pt-2 sm:pt-3 pb-2.5 sm:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-10px_28px_rgba(23,55,39,0.14)] backdrop-blur-md" style="padding-bottom: max(10px, env(safe-area-inset-bottom, 10px));">
          <div class="mx-auto flex max-w-[1440px] flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2 sm:gap-3">
            <div class="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
              <span class="shrink-0 text-xs sm:text-sm font-semibold text-[#234d38]">${nbSvg('scale')} ${tr("So sánh", "Compare", "营养对比", "영양 비교", "栄養比較")} (${items.length}/3):</span>
              ${items.map(p => `<span class="nb-pill-3d shrink-0 inline-flex items-center gap-1 rounded-full bg-[#edf2e7] border border-[#234d38]/10 pl-2.5 sm:pl-3 pr-1 py-0.5 text-xs font-medium text-[#173727]"><span class="max-w-[110px] sm:max-w-[200px] truncate">${pname(p)}</span><button type="button" data-nb-open-3d="${p.id}" onclick="openQuickView(${p.id}, '3d')" title="${tr("Xem 3D 360°", "View 3D 360°", "3D 360° 查看", "3D 360° 보기", "3D 360° 表示")}" class="inline-flex h-6 items-center gap-0.5 rounded-full border border-[#234d38]/15 bg-white/90 px-2 text-[10px] font-bold text-[#234d38] hover:bg-[#234d38] hover:text-white transition-colors cursor-pointer">${nbSvg("cube", "size-3")}<span>3D</span></button><button type="button" onclick="toggleCompare(${p.id})" aria-label="remove" class="inline-flex min-h-[30px] sm:min-h-[34px] min-w-[26px] sm:min-w-[28px] items-center justify-center text-sm text-[#526348] hover:text-red-700 cursor-pointer">✕</button></span>`).join("")}
            </div>
            <div class="flex items-center justify-end gap-2 sm:ml-auto shrink-0">
              <button type="button" onclick="navigate('compare')" data-nb-magnetic ${items.length < 2 ? "disabled" : ""} class="nb-tactile-btn nb-btn-shine inline-flex min-h-[38px] sm:min-h-[42px] items-center justify-center rounded-full bg-[#234d38] px-4 sm:px-5 py-1.5 sm:py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer">${tr("Xem so sánh", "Compare now", "立即对比", "비교하기", "比較する")}</button>
              <button type="button" onclick="State.compare=[];renderAll()" class="nb-tactile-btn-light inline-flex min-h-[38px] sm:min-h-[42px] items-center justify-center rounded-full border border-[#dce2d4] bg-white/90 px-3.5 text-xs font-medium text-[#526348] hover:text-red-700 cursor-pointer">${tr("Xóa", "Clear", "清空", "지우기", "クリア")}</button>
            </div>
          </div>
        </div>`;
    }

    function renderCompare() {
      const items = State.compare.map(id => State.products.find(p => p.id === id)).filter(Boolean);
      if (items.length < 2) {
        return `<div class="mx-auto max-w-3xl px-5 py-16 text-center"><div class="flex justify-center">${nbBackBtnHtml('shop', 'mb-5')}</div><h1 class="text-2xl font-semibold text-[#122c20]">${nbT("Chọn ít nhất 2 sản phẩm để so sánh", "Pick at least 2 products to compare")}</h1>
          <button type="button" onclick="navigate('shop')" class="mt-6 rounded-full bg-[#122c20] px-6 py-3 text-sm font-semibold text-white cursor-pointer">${nbT("Quay lại cửa hàng", "Back to the shop")}</button></div>`;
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
            <a href="#/products/${p.id}" onclick="event.preventDefault(); navigate('detail', ${p.id})" class="block text-sm font-bold text-[#234d38] hover:text-[#ea580c] hover:underline leading-snug">${pname(p)}</a>
            <div class="mt-1 text-xs font-bold text-[#ea580c] tabular-nums">${money(nbExpiryInfo(p).effectivePrice)}</div>
          </div></th>`).join("");
      const extra = (vi, en, fn) => `<tr class="border-t border-[#e3e7da]"><th scope="row" class="px-4 py-3 text-left text-xs font-medium text-[#526348]">${nbT(vi, en)}</th>${items.map(p => `<td class="px-4 py-3 text-sm">${fn(p)}</td>`).join("")}</tr>`;
      return `
        <div class="mx-auto w-full max-w-[1100px] px-5 py-10 sm:px-8">
          <div class="nb-surface-sheet mb-5 rounded-3xl p-4 sm:p-6">
            ${nbBackBtnHtml('shop', 'mb-3')}
            <h1 class="nb-editorial-serif flex items-center gap-2 text-2xl sm:text-3xl font-bold text-[#143324]">${nbSvg('scale', 'size-6 text-[#1d4732] shrink-0')}<span>${tr("So sánh dinh dưỡng", "Nutrition comparison", "营养成分对比", "영양 성분 비교", "栄養成分比較")}</span></h1>
            <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <button type="button" onclick="State.compareMode='serving';renderAll()" class="${!per100 ? "nb-tactile-btn border-[#143324] bg-[#143324] text-white shadow-xs" : "nb-tactile-btn-light border-[#dce2d4] bg-white text-[#143324]"} inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 font-bold transition-colors cursor-pointer">${tr("Mỗi khẩu phần", "Per serving", "每份", "1회 제공량당", "1食あたり")}</button>
              <button type="button" onclick="State.compareMode='100g';renderAll()" class="${per100 ? "nb-tactile-btn border-[#143324] bg-[#143324] text-white shadow-xs" : "nb-tactile-btn-light border-[#dce2d4] bg-white text-[#143324]"} inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 font-bold transition-colors cursor-pointer">${tr("Mỗi 100 g", "Per 100 g", "每100克", "100g당", "100gあたり")}</button>
              <span class="text-[#3c4d35] w-full sm:w-auto pt-1 sm:pt-0 sm:pl-1">${nbT("Ô xanh là giá trị tốt hơn (ít calo/đường/natri, nhiều đạm/xơ).", "Green cells mark the better value (lower kcal/sugar/sodium, higher protein/fiber).")}</span>
            </div>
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
                ${extra("", "", p => `<button data-nb-magnetic onclick="nbAddToCartWithFly(this, ${p.id}, 1, '${imgSrc(p, 'card')}')" ${(p.stock_quantity <= 0 || isSample(p) || State.demo) ? "disabled" : ""} class="nb-tactile-btn inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#234d38] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer">+ ${nbT("Thêm vào giỏ", "Add to bag")}</button>`)}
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
          <button type="button" data-nb-detail-wish="${p.id}" onclick="toggleWish(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">${State.wishlist.includes(p.id) ? nbSvg("heart", "size-4 text-rose-500 fill-rose-500") : nbSvg("heartEmpty", "size-4 text-[#526348]")} ${nbT("Yêu thích", "Wishlist")}</button>
          <button type="button" data-nb-detail-cmp="${p.id}" onclick="toggleCompare(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">${nbSvg('scale')} ${State.compare.includes(p.id) ? nbT("Bỏ khỏi so sánh", "Remove from compare") : nbT("So sánh", "Compare")}</button>
          <button type="button" onclick="shareProduct(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#dce2d4] bg-white/95 px-4 py-2 font-medium text-[#234d38] hover:bg-[#edf2e7] transition-colors cursor-pointer">
            ${nbSvg("share", "size-4")} ${tr("Chia sẻ", "Share", "分享", "공유", "共有")}
          </button>
          <button type="button" id="nbDetailTraceQrBtn" onclick="nbOpenTracePassportLazy(${p.id})" class="nb-tactile-btn-light inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#234d38]/30 bg-[#f4f7ef] px-4 py-2 font-semibold text-[#234d38] hover:bg-[#e8f5e9] transition-colors cursor-pointer">
            🔍 ${tr("Quét QR Truy xuất nguồn gốc", "Scan QR Traceability", "扫码溯源查询", "QR 원산지 조회", "QRトレーサビリティ")}
          </button>
        </div>
        ${mine.length ? `<p class="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">${nbSvg('warn')} ${nbT("Cảnh báo: sản phẩm này có chất bạn đã khai báo dị ứng", "Warning: this product contains an allergen you listed")}: ${nbAllergenNames(mine)}</p>` : ""}
        ${al.length ? `<p class="mt-3 rounded-xl border border-[#ecd9b0] bg-[#fbf5e4] p-3 text-xs text-[#6b5320]">${nbSvg('warn')} ${nbT("Có thể chứa", "May contain", "可能含有", "포함 가능 성분", "含まれる可能性")}: ${nbAllergenNames(al)} (${declared ? nbT("do người bán xác nhận", "confirmed by the seller", "由商家确认", "판매자 확인 완료", "店舗確認済み") : nbT("ước tính tự động từ thành phần, hãy đọc kỹ nhãn", "auto-estimated from ingredients, read the label", "根据配料自动估算，请核对标签", "원재료 기반 자동 추정, 라벨 확인 권장", "原材料から自動推定・ラベルをご確認ください")})</p>`
          : (declared ? `<p class="mt-3 rounded-xl border border-[#d4dfcb] bg-[#edf4e7] p-3 text-xs text-[#234d38]">✓ ${nbT("Người bán xác nhận: không có chất gây dị ứng thường gặp trong danh sách.", "Seller confirms none of the listed common allergens.")}</p>` : "")}
        ${(p.origin_vi || p.shelf_life_days || p.storage_vi) ? `<div class="nb-glass-card nb-specular-edge mt-4 rounded-2xl border border-[#dce2d4] bg-white/95 p-4 text-xs leading-6 text-[#434f3d]">
          ${p.origin_vi ? `<p>${nbSvg('pin')} <b>${nbT("Xuất xứ", "Origin")}:</b> ${porigin(p)}</p>` : ""}
          ${p.shelf_life_days ? `<p>${nbSvg('clock')} <b>${nbT("Hạn dùng", "Shelf life")}:</b> ${p.shelf_life_days} ${nbT("ngày kể từ ngày sản xuất", "days from production")}</p>` : ""}
          ${p.storage_vi ? `<p>${nbSvg("beaker", "size-3.5 inline-block align-middle")} <b>${nbT("Bảo quản", "Storage")}:</b> ${pstorage(p)}</p>` : ""}</div>` : ""}
        ${alt.length ? `<p class="mt-3 text-xs text-[#434f3d]">${nbSvg("leaf", "size-3.5 inline-block align-middle")} ${nbT("Lựa chọn nhẹ calo hơn", "Lighter alternatives")}: ${alt.map(q => `<a href="#/products/${q.id}" onclick="event.preventDefault(); navigate('detail', ${q.id})" class="font-semibold text-[#234d38] underline">${pname(q)}</a> (${fmtNum(q.calories_kcal)} kcal)`).join(" · ")}</p>` : ""}`;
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
      if (NB_SUPABASE_READY && !State.demo && NB_AUTH_USER) {
        try {
          const { data, error } = await NB_SUPABASE.from("nb2_reviews")
            .select("*")
            .eq("product_id", pId)
            .order("created_at", { ascending: false })
            .limit(50);
          if (error) {
            if (!NB_AUTH_USER && (error.code === "42501" || /permission denied/i.test(error.message || ""))) {
              window._nbAnonReviewsDenied = true;
            }
          } else if (Array.isArray(data)) {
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
            _synthetic: true,
            comment: tr("Đánh giá sản phẩm chất lượng cao từ khách hàng thân thiết của NourishBitfe.", "Verified customer rating from NourishBitfe regular buyers.", "来自NourishBitfe忠实顾客的优质好评。", "NourishBitfe 단골 고객의 검증된 고품질 상품 후기입니다.", "NourishBitfeの常連のお客様による高評価レビューです。"),
            text: tr("Đánh giá sản phẩm chất lượng cao từ khách hàng thân thiết của NourishBitfe.", "Verified customer rating from NourishBitfe regular buyers.", "来自NourishBitfe忠实顾客的优质好评。", "NourishBitfe 단골 고객의 검증된 고품질 상품 후기입니다.", "NourishBitfeの常連のお客様による高評価レビューです。"),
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

        ${filteredList.length ? `<ul class="mt-4 space-y-3">${filteredList.map(r => {
          const isSynth = r._synthetic || String(r.id || "").startsWith("rv_synthetic_");
          const dispBuyer = isSynth
            ? tr("Khách hàng thân thiết", "Valued Customer", "忠实顾客", "우수 고객", "お得意様")
            : (r.buyer_name || tr("Khách", "Guest", "访客", "고객", "お客様"));
          const dispComment = isSynth
            ? tr("Đánh giá sản phẩm chất lượng cao từ khách hàng thân thiết của NourishBitfe.", "Verified customer rating from NourishBitfe regular buyers.", "来自NourishBitfe忠实顾客的优质好评。", "NourishBitfe 단골 고객의 검증된 고품질 상품 후기입니다.", "NourishBitfeの常連のお客様による高評価レビューです。")
            : r.comment;
          return `<li class="rounded-xl border border-[#dce2d4] bg-white p-4 text-sm nb-scroll-reveal">
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-[#30382e] flex items-center gap-1.5 flex-wrap">
                <span>${esc(dispBuyer)}</span>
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
            ${dispComment ? `<p class="mt-1 text-[#434f3d]">${esc(dispComment)}</p>` : ""}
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
          </li>`; }).join("")}</ul>`
          : `<p class="mt-4 text-xs text-[#526348]">${totalRev > 0 ? tr("Không có đánh giá nào phù hợp với bộ lọc.", "No reviews match the current filter.", "没有符合当前筛选条件的评价。") : nbT("Chưa có đánh giá nào. Hãy là người đầu tiên trải nghiệm và chia sẻ cảm nhận!", "No reviews yet. Be the first to share your experience!")}</p>`}
      </section>`;
    }

    function nbCandidates(avoid, usage) {
      return State.products.filter(p => !isSample(p) && p.is_active && p.stock_quantity > 0
        && nbExpiryInfo(p).status !== "expired"
        && (usage ? (usage[p.id] || 0) < p.stock_quantity : true)
        && Number(p.calories_kcal) > 0 && !nbAllergens(p).some(k => (avoid || []).includes(k)));
    }

    function nbMealPlan(target, goal, avoid, usage, prevDayIds) {
      const all = nbCandidates(avoid, usage);
      if (all.length < 3) return null;
      const needMeal = all.some(p => p.category === "meals");
      const prevSet = prevDayIds instanceof Set ? prevDayIds : new Set();
      const scored = all.map(p => {
        const k = Number(p.calories_kcal) || 0;
        const pr = Number(p.protein_g) || 0;
        const rep = usage ? (usage[p.id] || 0) : 0;
        const isPrev = prevSet.has(p.id) ? 1 : 0;
        const dPen = nbNutri(p) === "D" ? 60 : 0;
        const baseScore = pr * (goal === "gain" ? 3 : 1.5) - dPen - rep * 140 - isPrev * 450 - Math.abs(k - target / 3.5) * 0.25;
        return { p, k, pr, rep, isPrev, dPen, isMeal: p.category === "meals", score: baseScore };
      });
      scored.sort((a, b) => b.score - a.score);
      const pool = scored.slice(0, Math.min(scored.length, 16));
      const n = pool.length;
      if (n < 3) return null;

      let bestCost = Infinity;
      let bestIndices = null;
      let bestKcal = 0;
      let bestPro = 0;

      const evalCost = (kSum, pSum, dSum, rSum, prevSum) =>
        Math.abs(kSum - target) * 2 - pSum * (goal === "gain" ? 2 : 1) + dSum + rSum * 140 + prevSum * 500;

      for (let i = 0; i < n - 2; i++) {
        const a = pool[i];
        for (let j = i + 1; j < n - 1; j++) {
          const b = pool[j];
          const k2 = a.k + b.k, p2 = a.pr + b.pr, d2 = a.dPen + b.dPen, r2 = a.rep + b.rep, pv2 = a.isPrev + b.isPrev;
          const m2 = a.isMeal || b.isMeal;
          for (let l = j + 1; l < n; l++) {
            const c = pool[l];
            const k3 = k2 + c.k, p3 = p2 + c.pr, d3 = d2 + c.dPen, r3 = r2 + c.rep, pv3 = pv2 + c.isPrev;
            const m3 = m2 || c.isMeal;
            if (!needMeal || m3) {
              const cost3 = evalCost(k3, p3, d3, r3, pv3);
              if (cost3 < bestCost) {
                bestCost = cost3;
                bestIndices = [i, j, l];
                bestKcal = k3;
                bestPro = p3;
              }
            }
            if (k3 < target * 0.88) {
              const mMax = Math.min(n, l + 4);
              for (let m = l + 1; m < mMax; m++) {
                const d = pool[m];
                const m4 = m3 || d.isMeal;
                if (needMeal && !m4) continue;
                const k4 = k3 + d.k, p4 = p3 + d.pr, d4 = d3 + d.dPen, r4 = r3 + d.rep, pv4 = pv3 + d.isPrev;
                const cost4 = evalCost(k4, p4, d4, r4, pv4);
                if (cost4 < bestCost) {
                  bestCost = cost4;
                  bestIndices = [i, j, l, m];
                  bestKcal = k4;
                  bestPro = p4;
                }
              }
            }
          }
        }
      }
      if (!bestIndices) return null;
      return {
        cost: bestCost,
        set: bestIndices.map(idx => pool[idx].p),
        kcal: Math.round(bestKcal),
        pro: bestPro
      };
    }

    function nbWeekPlan(target, goal, avoid) {
      const usage = {}, days = [];
      let prevDayIds = new Set();
      for (let d = 0; d < 7; d++) {
        const plan = nbMealPlan(target, goal, avoid, usage, prevDayIds);
        if (!plan) break;
        const nextPrev = new Set();
        plan.set.forEach(p => {
          usage[p.id] = (usage[p.id] || 0) + 1;
          nextPrev.add(p.id);
        });
        prevDayIds = nextPrev;
        days.push(plan);
      }
      return { days, usage };
    }

    function nbAddCounts(counts, opts = {}) {
      if (State.demo) { showNotice("Cửa hàng đang ở chế độ xem thử, chưa đặt mua được.", "The shop is in preview mode; ordering is not available yet.", true); return 0; }
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") { showNotice("Tài khoản chủ cửa hàng không đặt mua được. Hãy dùng tài khoản khách để thử mua hàng.", "Seller accounts cannot place orders. Use a buyer account to test purchasing.", true); return 0; }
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
      saveStorage();
      if (State.route === "shop" || State.route === "detail") {
        renderHeader();
        renderMobileBottomNav();
        if (typeof window.nbRefreshLiveCartBar === "function") window.nbRefreshLiveCartBar();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart-added", { detail: { count: added } }));
          window.dispatchEvent(new CustomEvent("nb:cart:synced", { detail: { count: added } }));
        } catch (_) {}
      } else {
        renderAll();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart:synced", { detail: { count: added } }));
        } catch (_) {}
      }
      if (added > 0 && !(opts && opts.silentToast)) {
        const msg = tr(
          `Đã thêm ${added} món vào giỏ hàng`,
          `Added ${added} items to bag`,
          `已添加 ${added} 件商品到购物车`,
          `${added}개 상품을 장바구니에 담았습니다`,
          `${added}品をカートに追加しました`
        );
        if (State.route === "shop" || State.route === "detail") {
          showToast(msg, "success");
        } else {
          showNotice(msg, msg);
        }
      }
      if (added > 0) nbTriggerCartBump();
      return added;
    }
    function nbAddPlan(ids, opts = {}) { const c = {}; ids.forEach(id => { c[id] = (c[id] || 0) + 1; }); return nbAddCounts(c, opts); }
    function nbAddWeek() { if (State.weekPlan) return nbAddCounts(State.weekPlan.usage); return 0; }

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
        <p class="mt-1 text-xs text-[#526348]">${nbT(
          `Mục tiêu ${res.target} kcal/ngày · thực đơn ≈ ${plan.kcal} kcal, ${plan.pro.toFixed(0)}g đạm · ${money(cost)}`,
          `Target ${res.target} kcal/day · menu ≈ ${plan.kcal} kcal, ${plan.pro.toFixed(0)}g protein · ${money(cost)}`,
          `目标 ${res.target} kcal/天 · 菜单 ≈ ${plan.kcal} kcal，${plan.pro.toFixed(0)}g 蛋白 · ${money(cost)}`,
          `목표 ${res.target} kcal/일 · 식단 ≈ ${plan.kcal} kcal, 단백질 ${plan.pro.toFixed(0)}g · ${money(cost)}`,
          `目標 ${res.target} kcal/日 · メニュー ≈ ${plan.kcal} kcal・たんぱく質 ${plan.pro.toFixed(0)}g · ${money(cost)}`
        )}</p>
        <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">${plan.set.map(p => `<div class="flex items-center justify-between rounded-xl border border-[#dce2d4] bg-white p-3.5"><div><a href="#/products/${p.id}" onclick="event.preventDefault(); navigate('detail', ${p.id})" class="text-sm font-semibold text-[#234d38] hover:underline">${pname(p)}</a><p class="text-xs text-[#526348]">${fmtNum(p.calories_kcal)} kcal · ${fmtNum(p.protein_g)}g ${nbT("đạm", "protein")}</p></div><span class="text-xs font-semibold text-[#234d38]">${money(nbExpiryInfo(p).effectivePrice)}</span></div>`).join("")}</div>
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
      ${nbBackBtnHtml('shop', 'mb-4')}
      ${nbPageBannerHtml("health.webp", `<h1 class="nb-editorial-serif text-2xl sm:text-3xl font-bold text-[#143324]">${nbT("Công cụ tính BMI, BMR, TDEE & Cân nặng lý tưởng", "Health Calculator: BMI, BMR, TDEE & Ideal Weight")}</h1>
      <p class="mt-2 text-sm text-[#3c4d35]">${nbT("Ước tính nhu cầu năng lượng hàng ngày và gợi ý thực đơn từ các món đang bán. Lưu vào hồ sơ để cửa hàng tự cảnh báo dị ứng và gợi ý món hợp mục tiêu.", "Estimate daily energy needs and get menus from products in stock. Save to your profile to get allergen warnings and goal-matched suggestions.")}</p>`, "mb-7 p-5 sm:p-7")}
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onsubmit="calculateHealthMetrics(event)" class="nb-glass-card nb-specular-edge lg:col-span-5 rounded-3xl border border-[#dce2d4] bg-white/90 p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div><label class="block text-xs font-medium mb-1">${nbT("Tuổi", "Age")}</label><input id="h_age" type="number" min="18" max="100" step="1" inputmode="numeric" data-nb-pos-num="1" value="${Number(age)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Giới tính", "Sex")}</label><select id="h_sex" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm">${opt("female", sex, tr("Nữ", "Female"))}${opt("male", sex, tr("Nam", "Male"))}</select></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Chiều cao (cm)", "Height (cm)")}</label><input id="h_height" type="number" min="120" max="230" step="1" inputmode="numeric" data-nb-pos-num="1" value="${Number(height)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
            <div><label class="block text-xs font-medium mb-1">${nbT("Cân nặng (kg)", "Weight (kg)")}</label><input id="h_weight" type="number" min="30" max="220" step="0.1" inputmode="decimal" data-nb-pos-num="1" value="${Number(weight)}" required class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2.5 text-sm"></div>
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
            <div class="flex flex-wrap gap-2">${Object.entries(NB_ALLERGENS).map(([k, a]) => `<label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#dce2d4] bg-[#f6f8f1] px-3.5 py-2 text-xs"><input type="checkbox" class="h_allergen size-4" value="${k}" ${mine.includes(k) ? "checked" : ""}> ${esc(tr(a.vi, a.en, a.zh, a.ko, a.ja))}</label>`).join("")}</div>
          </fieldset>
          <button data-nb-magnetic type="submit" class="nb-tactile-btn nb-btn-shine inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#234d38] py-3.5 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors cursor-pointer">${nbT("Tính chỉ số sức khỏe", "Calculate estimates")}</button>
          <p class="text-xs leading-5 text-[#526348]">${nbT("Công thức Mifflin–St Jeor; BMI theo ngưỡng người châu Á. Dành cho người trưởng thành khỏe mạnh, không thay thế tư vấn y tế (đặc biệt nếu bạn mang thai, có bệnh nền hoặc rối loạn ăn uống).", "Mifflin–St Jeor equation; Asian BMI cut-offs. For healthy adults, not medical advice (especially if pregnant, with a medical condition, or an eating disorder).")}</p>
        </form>

        <div class="lg:col-span-7">
          ${res ? `
            <div class="nb-glass-card nb-specular-edge nb-reveal-3d rounded-3xl border border-white/80 bg-white/95 p-5 sm:p-6 shadow-md">
              <div class="mb-4 flex items-center justify-between gap-2 rounded-2xl bg-[#1b4d2e] px-4 py-3 text-white">
                <span class="text-xs font-extrabold uppercase tracking-wider text-[#d4f259]">${nbT("KẾT QUẢ CỦA BẠN", "YOUR RESULTS", "您的评估结果", "나의 분석 결과", "あなたの分析結果")}</span>
                <span class="text-xs font-semibold text-white/90">BMI · BMR · TDEE</span>
              </div>
              ${(() => {
                const bmiVal = Number(res.bmi) || 21;
                const bmiPct = Math.min(100, Math.round((bmiVal / 35) * 100));
                const bmiColor = bmiVal < 18.5 ? "#0284c7" : bmiVal < 23 ? "#16a34a" : bmiVal < 25 ? "#ea580c" : "#dc2626";
                const bmiGlow = bmiVal < 18.5 ? "rgba(2,132,199,0.28)" : bmiVal < 23 ? "rgba(22,163,74,0.28)" : "rgba(234,88,12,0.28)";
                const tdeePct = res.tdee ? Math.min(100, Math.round((res.target / res.tdee) * 85)) : 80;
                const bmiLabelDyn = res.bmiKey
                  ? ({
                      under: tr("Thiếu cân", "Underweight", "偏瘦", "저체중", "低体重"),
                      normal: tr("Cân đối", "Normal", "标准健康", "정상 체중", "適正体重"),
                      over: tr("Thừa cân", "Overweight", "偏重", "과체중", "過体重"),
                      obese: tr("Béo phì", "Obese", "肥胖", "비만", "肥満")
                    }[res.bmiKey] || res.bmiLabel)
                  : res.bmiLabel;
                return `
                  <div class="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="nb-spatial-ring-card rounded-2xl p-4 flex items-center gap-4" style="--nb-ring-glow:${bmiGlow}">
                      ${nbSpatialRingSvg(bmiPct, bmiColor, bmiGlow, `<span class="tabular-nums">${res.bmi}</span>`, "BMI")}
                      <div class="min-w-0">
                        <p class="text-xs font-bold uppercase tracking-wider text-[#526348]">${nbT("Chỉ số hình thể", "Body Mass Index", "身体质量指数", "체질량 지수", "体格指数")}</p>
                        <p class="mt-0.5 text-base font-extrabold text-[#173727] font-heading">${esc(bmiLabelDyn)}</p>
                        <p class="text-xs text-[#526348] tabular-nums">${nbT("Lý tưởng", "Ideal")}: <b>${res.idealMin}–${res.idealMax} kg</b></p>
                      </div>
                    </div>
                    <div class="nb-spatial-ring-card rounded-2xl p-4 flex items-center gap-4" style="--nb-ring-glow:rgba(35,77,56,0.26)">
                      ${nbSpatialRingSvg(tdeePct, "#234d38", "rgba(35,77,56,0.26)", `<span class="tabular-nums">${res.target}</span>`, "kcal")}
                      <div class="min-w-0">
                        <p class="text-xs font-bold uppercase tracking-wider text-[#526348]">${nbT("Mục tiêu năng lượng / ngày", "Daily Calorie Target")}</p>
                        <p class="mt-0.5 text-sm font-bold text-[#234d38] tabular-nums">TDEE: ${res.tdee} · BMR: ${res.bmr}</p>
                      </div>
                    </div>
                  </div>
                `;
              })()}
            </div>
            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg("target", "size-3.5 inline-block align-middle")} ${nbT("Mục tiêu năng lượng", "Calorie target")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums">${res.target} kcal</p>${res.floored ? `<p class="mt-1 text-xs text-amber-700">${nbT("Đã nâng lên mức tối thiểu an toàn.", "Raised to a safe minimum.")}</p>` : ""}</div>
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg('bicep')} ${nbT("Đạm gợi ý / ngày", "Protein / day")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums">${res.proLow}–${res.proHigh} g</p></div>
              <div class="nb-metric-card-3d rounded-2xl p-5"><p class="text-xs text-[#526348]">${nbSvg("droplet", "size-3.5 inline-block align-middle")} ${nbT("Nước gợi ý / ngày", "Water / day")}</p><p class="mt-2 text-xl font-semibold text-[#234d38] tabular-nums">${res.waterL} L</p></div>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-2.5">
              ${NB_AUTH_USER && !nbIsStaffOrSeller() ? `<button onclick="saveHealthProfile()" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#234d38] bg-white px-5 py-2.5 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbSvg("check", "size-4 inline-block align-middle")} ${nbT("Lưu vào hồ sơ (dùng để cảnh báo dị ứng & gợi ý món)", "Save to profile (used for allergen warnings & suggestions)")}</button>` : ""}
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

    function nbComputeDailyTargets(h) {
      const src = h || {};
      const goal = src.goal || "keep";
      const weight = Number(src.weight) || 0;
      const target = Number(src.target) || 1800;
      const proFactor = { lose: 1.4, keep: 1.0, gain: 1.8 }[goal] || 1.0;
      const proLow = weight ? Math.round(weight * Math.max(0.8, proFactor - 0.2)) : Math.round((target * 0.24) / 4);
      const proHigh = weight ? Math.round(weight * (proFactor + 0.2)) : Math.round((target * 0.32) / 4);
      const proTarget = weight ? Math.round(weight * proFactor) : Math.round((target * 0.28) / 4);
      const rawWater = (weight || 60) * 33;
      const waterMl = Math.max(1500, Math.min(3500, Math.round(rawWater / 50) * 50));
      return {
        target,
        goal,
        weight,
        proLow,
        proHigh,
        proTarget,
        waterMl,
        waterL: (waterMl / 1000).toFixed(1)
      };
    }
    window.nbComputeDailyTargets = nbComputeDailyTargets;

    function calculateHealthMetrics(e) {
      e.preventDefault();
      if (nbIsStaffOrSeller()) {
        showToast(tr("Tài khoản Seller/Staff không sử dụng hồ sơ sức khỏe cá nhân của người mua.", "Seller/Staff accounts do not use personal buyer health profiles.", "商家/员工账号不使用个人健康档案。", "판매자/직원 계정은 개인 건강 프로필을 사용하지 않습니다.", "店舗/スタッフアカウントは個人健康プロフィールを使用しません。"), "warn");
        return;
      }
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
      const bmiKey = bmiNum < 18.5 ? "under" : bmiNum < 23 ? "normal" : bmiNum < 25 ? "over" : "obese";
      const bmiLabel = {
        under: tr("Thiếu cân", "Underweight", "偏瘦", "저체중", "低体重"),
        normal: tr("Cân đối", "Normal", "标准健康", "정상 체중", "適正体重"),
        over: tr("Thừa cân", "Overweight", "偏重", "과체중", "過体重"),
        obese: tr("Béo phì", "Obese", "肥胖", "비만", "肥満")
      }[bmiKey];
      const targets = nbComputeDailyTargets({ weight: wKg, target, goal });
      State.healthForm = { age, sex, height: hCm, weight: wKg, activity: act, goal, allergens };
      State.healthResult = {
        bmi: bmiNum.toFixed(1), bmr, tdee, bmiKey, bmiLabel, goal, target, floored, allergens,
        idealMin: (18.5 * hM * hM).toFixed(1), idealMax: (22.9 * hM * hM).toFixed(1),
        proLow: targets.proLow, proHigh: targets.proHigh, proTarget: targets.proTarget,
        waterL: targets.waterL, waterMl: targets.waterMl
      };
      const syncedHealth = {
        age, sex, height: hCm, weight: wKg, activity: act, goal, allergens: allergens.slice(),
        bmi: Number(bmiNum.toFixed(1)), bmr, tdee, target, updatedAt: Date.now()
      };
      State.health = syncedHealth;
      State.avoid = allergens.slice();
      State.weekPlan = nbWeekPlan(target, goal, allergens);
      if (window.NBM2 && typeof window.NBM2.saveQuickHealth === "function") {
        window.NBM2.saveQuickHealth(syncedHealth);
      } else {
        try { localStorage.setItem("nb_m2_quick_health_v1", JSON.stringify(syncedHealth)); } catch (_) {}
      }
      try {
        localStorage.setItem("nb_quick_allergens_v1", JSON.stringify(allergens.slice()));
        window.dispatchEvent(new CustomEvent("nb:health:allergens-updated", { detail: { allergens: allergens.slice() } }));
      } catch (_) {}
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
      if (window.NBM2 && typeof window.NBM2.saveQuickHealth === "function") {
        window.NBM2.saveQuickHealth(health);
      } else {
        try { localStorage.setItem("nb_m2_quick_health_v1", JSON.stringify(health)); } catch (_) {}
      }
      try {
        localStorage.setItem("nb_quick_allergens_v1", JSON.stringify(Array.isArray(health.allergens) ? health.allergens : []));
        window.dispatchEvent(new CustomEvent("nb:health:allergens-updated", { detail: { allergens: health.allergens || [] } }));
      } catch (_) {}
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
      const line = p => `<b><a href="#/products/${p.id}" onclick="event.preventDefault(); navigate('detail', ${p.id})" class="underline">${pname(p)}</a></b> (${p.calories_kcal === null ? "?" : fmtNum(p.calories_kcal)} kcal, ${p.protein_g === null ? "?" : fmtNum(p.protein_g)}g ${tr("đạm", "protein")}, ${money(nbExpiryInfo(p).effectivePrice)})`;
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
      if (typeof nbSyncCheckoutDraftFromDom === "function") nbSyncCheckoutDraftFromDom();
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
        const appliedMsg = tr(
          `Đã áp dụng mã ${r.code}`,
          `Applied ${r.code}`,
          `已应用优惠码 ${r.code}`,
          `쿠폰 ${r.code} 적용 완료`,
          `クーポン ${r.code} を適用しました`
        );
        showNotice(appliedMsg, appliedMsg);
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

    function nbSyncCheckoutDraftFromDom() {
      const ids = ["ck_name", "ck_phone", "ck_email", "ck_addr", "ck_ward", "ck_dist", "ck_city", "ck_postal", "ck_notes"];
      const draft = {};
      let found = false;
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) { draft[id] = el.value; found = true; }
      });
      if (found) State.checkoutDraft = draft;
    }

    function renderCheckout() {
      if (!State.deliverySlotManual) {
        State.deliverySlot = nbDefaultDeliverySlotByHour();
      }
      const selected = getCartItems().filter(i => i.selected);
      if (!selected.length) return renderCart();
      const pr = nbPricing(selected);
      const prof = State.profile;
      const dft = State.checkoutDraft || {};
      const dv = (k, fallback) => (dft[k] !== undefined ? dft[k] : fallback);
      const pm = State.paymentMethod === "bank_transfer" ? "bank_transfer" : "cod";
      const field = (id, label, val, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" ${extra} value="${esc(val || "")}" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>`;
      const payBtn = (key, label) => `<button type="button" onclick="nbSyncCheckoutDraftFromDom();State.paymentMethod='${key}';renderAll()" class="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center rounded-xl border px-4 sm:px-5 py-3 text-xs sm:text-sm font-medium transition-colors ${pm === key ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#d8dfcf] bg-white text-[#234d38]"}">${label}</button>`;
      return `
    <div class="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8 sm:py-10 lg:px-16 pb-24 sm:pb-12">
      <!-- Thanh tiến trình 3 bước -->
      ${renderCheckoutSteps(3)}

      <div class="nb-surface-sheet mb-5 rounded-2xl px-4 py-4 sm:px-6 sm:py-5">
        ${nbBackBtnHtml('cart', 'mb-3')}
        <h1 class="nb-editorial-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#143324]">${nbT("Xác nhận thông tin & Thanh toán", "Checkout & Payment", "配送信息与付款确认")}</h1>
      </div>
      <div class="grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] mt-5">
        <form onsubmit="submitCheckout(event)" class="space-y-6">
          <section class="nb-surface-sheet rounded-2xl p-6">
            <h2 class="mb-4 text-lg font-bold text-[#143324]"><span class="nb-step-badge-num">01</span>${nbT("Người nhận", "Recipient")}</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              ${field("ck_name", nbT("Họ và tên *", "Full name *"), dv("ck_name", prof.display_name), "required maxlength=100")}
              ${field("ck_phone", nbT("Số điện thoại *", "Phone *"), dv("ck_phone", prof.phone), 'required inputmode="tel" placeholder="09xx xxx xxx"')}
              <div class="sm:col-span-2">${field("ck_email", nbT("Email nhận thông báo", "Contact email"), dv("ck_email", prof.email), 'type="email"')}</div>
            </div>
          </section>
          <section class="nb-surface-sheet rounded-2xl p-6">
            <h2 class="mb-4 text-lg font-bold text-[#143324]"><span class="nb-step-badge-num">02</span>${nbT("Giao hàng tại Việt Nam", "Delivery in Vietnam")}</h2>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">${field("ck_addr", nbT("Số nhà, tên đường *", "Street address *"), dv("ck_addr", prof.shipping_address_line1), "required maxlength=200")}</div>
              ${field("ck_ward", nbT("Phường / xã *", "Ward / commune *"), dv("ck_ward", prof.shipping_ward), "required maxlength=100")}
              ${field("ck_dist", nbT("Quận / huyện *", "District *"), dv("ck_dist", prof.shipping_district), "required maxlength=100")}
              ${field("ck_city", nbT("Tỉnh / thành phố *", "Province / city *"), dv("ck_city", prof.shipping_city), "required maxlength=100")}
              ${field("ck_postal", nbT("Mã bưu chính", "Postal code"), dv("ck_postal", prof.shipping_postal_code), "maxlength=10")}
              <div class="sm:col-span-2">
                <label class="mb-2 block text-xs font-semibold text-[#234d38]">${nbSvg("clock", "size-3.5 inline-block mr-1 text-[#234d38]")} ${tr("Chọn khung giờ nhận hàng", "Preferred delivery time slot", "选择期望配送时段")}</label>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  ${DELIVERY_SLOTS.map(s => {
                    const active = (State.deliverySlot || "lunch") === s.id;
                    return `
                      <button type="button" onclick="nbSyncCheckoutDraftFromDom();State.deliverySlot='${s.id}';State.deliverySlotManual=true;renderAll()" class="group relative flex min-h-[50px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${active ? 'border-[#234d38] bg-[#edf4e7] ring-2 ring-[#234d38]/20 shadow-xs' : 'border-[#dce2d4] bg-[#fafaf6] hover:border-[#648358] hover:bg-white'}">
                        <span class="text-xs font-semibold ${active ? 'text-[#234d38] font-bold' : 'text-[#434f3d]'}">${tr(s.vi, s.en, s.zh, s.ko, s.ja)}</span>
                        <span class="flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${active ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#bac5b3] bg-white'}">
                          ${active ? `<svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                        </span>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
              <div class="sm:col-span-2">${field("ck_notes", nbT("Ghi chú giao hàng", "Delivery notes"), dv("ck_notes", ""), "maxlength=500")}</div>
              <label class="sm:col-span-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[#434f3d]"><input id="ck_save" type="checkbox" class="size-4" ${prof.shipping_address_line1 ? "" : "checked"}> ${nbT("Lưu thông tin này vào hồ sơ cho lần sau", "Save these details to my profile for next time")}</label>
            </div>
          </section>
          <section class="nb-surface-sheet rounded-2xl p-6">
            <h2 class="mb-4 text-lg font-bold text-[#143324]"><span class="nb-step-badge-num">03</span>${nbT("Phương thức thanh toán", "Payment method")}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div onclick="nbSyncCheckoutDraftFromDom();State.paymentMethod='cod';renderAll()" 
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

              <div onclick="nbSyncCheckoutDraftFromDom();State.paymentMethod='bank_transfer';renderAll()" 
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
        State.checkoutDraft = null;
        await Promise.all([nbLoadProducts(), nbLoadOrders()]);
        navigate("orders");
        if (window.NB3D && typeof window.NB3D.spawnOrganicConfetti3D === "function") {
          window.NB3D.spawnOrganicConfetti3D();
        }
        const placedMsg = order.method === "bank_transfer"
          ? tr(
              `Đặt đơn ${order.number} thành công! Vui lòng chuyển khoản theo hướng dẫn trong đơn.`,
              `Order ${order.number} placed! Please transfer as shown in the order.`,
              `订单 ${order.number} 下单成功！请按订单提示完成转账。`,
              `주문 ${order.number}이 완료되었습니다! 주문 안내에 따라 계좌이체를 진행해 주세요.`,
              `注文 ${order.number} を受け付けました！案内に沿ってお振込みください。`
            )
          : tr(
              `Đặt đơn ${order.number} thành công! Cửa hàng sẽ xác nhận sớm.`,
              `Order ${order.number} placed! The shop will confirm shortly.`,
              `订单 ${order.number} 下单成功！门店将尽快确认。`,
              `주문 ${order.number}이 완료되었습니다! 매장에서 곧 확인하겠습니다.`,
              `注文 ${order.number} を受け付けました！店舗よりまもなく確認いたします。`
            );
        showNotice(placedMsg, placedMsg);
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
          let { error } = await NB_SUPABASE.from("nb2_food_log").insert(rows);
          if (error && /(meal_type|schema cache)/i.test(String(error.message || ""))) {
            const rowsNoMealType = rows.map(({ meal_type, ...rest }) => rest);
            ({ error } = await NB_SUPABASE.from("nb2_food_log").insert(rowsNoMealType));
          }
          if (error) {
            nbFail(error);
            return;
          }
          await nbLoadDiary();
        } else {
          const allLocal = nbLoadGuestDiaryRows();
          rows.forEach((r, idx) => {
            allLocal.push({ id: "local_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999), _local: true, ...r });
          });
          nbSaveGuestDiaryRows(allLocal);
          nbSyncDiaryState(allLocal);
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
              <span class="font-medium">✓ ${esc(tr(msgVi, msgEn, msgZh, msgKo, msgJa))}</span>
              <div class="flex items-center gap-2">
                <button onclick="navigate('diary')" class="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#234d38] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#183728] transition-colors">
                  ${nbSvg('book', 'size-3.5 inline-block')} ${tr("Xem nhật ký ăn uống", "View food diary", "查看饮食日记")} →
                </button>
                <button onclick="this.closest('[role=status]').remove()" class="inline-flex size-8 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer" aria-label="${esc(tr("Đóng thông báo", "Close notice", "关闭通知", "알림 닫기", "通知を閉じる"))}"><svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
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
        const p = State.products.find(x => x.id === Number(i.product_id || i.id));
        if (!p || !p.is_active || isSample(p) || p.stock_quantity <= 0 || nbExpiryInfo(p).status === "expired") { skipped++; return; }
        const next = Math.min(p.stock_quantity, (State.cart[p.id] || 0) + i.quantity);
        added += next - (State.cart[p.id] || 0);
        State.cart[p.id] = next;
        State.cartSelection[p.id] = true;
      });
      saveStorage();
      State.route = "cart"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" });
      const reMsg = tr(
        `Đã thêm ${added} sản phẩm từ đơn cũ vào giỏ.${skipped ? " " + skipped + " món không còn bán hoặc hết hàng." : ""}`,
        `Added ${added} items from your old order.${skipped ? " " + skipped + " item(s) unavailable." : ""}`,
        `已从历史订单添加 ${added} 件商品至购物车。${skipped ? " " + skipped + " 件商品已下架或售罄。" : ""}`,
        `이전 주문에서 ${added}개 상품을 장바구니에 담았습니다.${skipped ? " " + skipped + "개 상품은 품절/판매 중지입니다." : ""}`,
        `過去の注文から${added}点をカートに追加しました。${skipped ? " " + skipped + "点は在庫切れまたは販売終了です。" : ""}`
      );
      showNotice(reMsg, reMsg);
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
    function nbOrderCancelReason(o) {
      if (!o || o.status !== "cancelled") return "";
      const meta = (State.orderMeta && State.orderMeta.orders && State.orderMeta.orders[String(o.id)]) || null;
      if (meta && meta.cancel_reason) return meta.cancel_reason;
      const ev = (o.events || []).find(x => x.action === "expire_unpaid");
      return ev ? "quá hạn thanh toán" : "";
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
      const deadline = (sellerView && typeof nbOrderDeadlineInfo === "function") ? nbOrderDeadlineInfo(o) : null;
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
              : `<span class="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">${nbSvg('clock')} ${deadline.hrs > 0
                ? nbT(
                    `Còn ${deadline.hrs} giờ ${deadline.mins}p để thanh toán`,
                    `${deadline.hrs}h ${deadline.mins}m left to pay`,
                    `剩余付款时间 ${deadline.hrs}小时${deadline.mins}分`,
                    `결제 마감까지 ${deadline.hrs}시간 ${deadline.mins}분 남음`,
                    `支払い期限まで残り ${deadline.hrs}時間${deadline.mins}分`
                  )
                : nbT(
                    `Còn ${deadline.mins} phút để thanh toán`,
                    `${deadline.mins}m left to pay`,
                    `剩余付款时间 ${deadline.mins}分钟`,
                    `결제 마감까지 ${deadline.mins}분 남음`,
                    `支払い期限まで残り ${deadline.mins}分`
                  )}</span>`) : ""}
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
          ${orderAddr ? `<a href="${esc(nbMapsLink(orderAddr))}" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#b9c9aa] bg-white px-4 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf2e7] transition-colors">${nbSvg('pin')} ${nbT("Chỉ đường", "Directions")}</a>` : ""}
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
              <input id="orderSearchInput" value="${esc(State.orderSearch)}" oninput="nbDebounceAdminSearch('orderSearch', this.value)" onkeydown="if(event.key==='Enter'){State.orderSearch=this.value;renderAll()}" placeholder="${nbT("Tìm theo mã đơn / địa chỉ", "Search order no. / address")}" class="min-h-[38px] min-w-0 flex-1 sm:w-56 rounded-full border border-[#dce2d4] px-4 py-1.5 text-xs">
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
      ${nbBackBtnHtml('shop', 'mb-4')}
      ${nbPageBannerHtml("orders.webp", `<h1 class="nb-editorial-serif text-2xl sm:text-3xl font-bold text-[#143324]">${nbT("Đơn hàng của bạn", "Your orders")}</h1>
      <p class="mt-2 text-sm text-[#3c4d35]">${nbT("Theo dõi đơn, hủy khi còn chờ xác nhận, mua lại, in hóa đơn, đánh giá từng món và nhắn tin với cửa hàng.", "Track orders, cancel while pending, buy again, print invoices, review each item and message the shop.")}</p>`, "mb-6 p-5 sm:p-7")}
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

    let _nbAdminSearchTimer = 0;
    function nbDebounceAdminSearch(key, val) {
      State[key] = val;
      if (_nbAdminSearchTimer) clearTimeout(_nbAdminSearchTimer);
      _nbAdminSearchTimer = setTimeout(() => {
        _nbAdminSearchTimer = 0;
        renderAll();
      }, 200);
    }

    // ---- Cài đặt cửa hàng + mã giảm giá ---------------------------
    async function nbLoadCoupons(opts = {}) {
      if (!NB_SUPABASE_READY) return;
      const deleted = State.deletedCoupons || [];
      try {
        if (!NB_AUTH_USER || opts.cacheOnly) {
          const cached = nbSafeJsonParse(localStorage.getItem("nb_active_coupons_cache"), []);
          const cachedTs = Number(localStorage.getItem("nb_active_coupons_cache_ts") || 0);
          const cacheFresh = Array.isArray(cached) && cached.length > 0 && cachedTs > 0 && (Date.now() - cachedTs) < 600000;
          if (cacheFresh) {
            State.coupons = cached.filter(c => c && !deleted.includes(c.code));
          }
          return;
        }
        if (NB_AUTH_ROLE === "seller") {
          const list = (await nbRpc("nb2_list_coupons")) || [];
          State.coupons = list.filter(c => c && !deleted.includes(c.code));
          try {
            localStorage.setItem("nb_active_coupons_cache", JSON.stringify(State.coupons.filter(c => c.active)));
            localStorage.setItem("nb_active_coupons_cache_ts", String(Date.now()));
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
              localStorage.setItem("nb_active_coupons_cache_ts", String(Date.now()));
            } catch (e) {}
          } else {
            let cached = [];
            let cachedTs = 0;
            try {
              cached = JSON.parse(localStorage.getItem("nb_active_coupons_cache") || "[]");
              cachedTs = Number(localStorage.getItem("nb_active_coupons_cache_ts") || 0);
            } catch (e) {}
            const cacheFresh = Array.isArray(cached) && cached.length > 0 && cachedTs > 0 && (Date.now() - cachedTs) < 600000;
            if (cacheFresh) {
              State.coupons = cached.filter(c => c && !deleted.includes(c.code));
            } else {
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
                  localStorage.setItem("nb_active_coupons_cache_ts", String(Date.now()));
                } catch (e) {}
              } else if (Array.isArray(cached) && cached.length) {
                State.coupons = cached.filter(c => c && !deleted.includes(c.code));
              }
            }
          }
        }
        if (opts && opts.silent) {
          const box = document.getElementById("nbPromoBannerBox");
          if (box && typeof renderSlimPromoBanner === "function") {
            box.innerHTML = renderSlimPromoBanner();
          }
        } else {
          renderAll();
        }
      } catch (e) {
        console.warn("nbLoadCoupons error:", e);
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

    // ============================================================================
    // V2-D. ĐIỀU HƯỚNG, GIỎ HÀNG, NHẬT KÝ ĂN UỐNG, CHÍNH SÁCH, TÀI KHOẢN, VẼ TRANG
    // ============================================================================

    // Phân tích và đồng bộ hash trên URL (#/policy, #/health, #/orders, #/cart...)
    function nbRouteFromHash(hashOverride = null) {
      const rawHash = (hashOverride !== null ? String(hashOverride) : (window.location.hash || "")).replace(/^#\/?/, "").trim();
      const pathOnly = rawHash.split("?")[0].replace(/^\/+/, "");
      if (!pathOnly) return { route: "shop", param: null };
      const parts = pathOnly.split("/");
      if (parts[0] === "products") {
        return { route: "detail", param: parts[1] || null };
      }
      const route = parts[0] || "shop";
      const param = parts[1] || null;
      return { route, param };
    }

    // ---- SPA Route Stack & Safe Back Navigation (never exits app unexpectedly) ----
    if (!Array.isArray(window._nbRouteStack)) {
      window._nbRouteStack = [window.location.hash || "#/"];
    }

    function nbBackBtnHtml(fallback = "shop", extraCls = "mb-4") {
      const lbl = tr("Quay lại", "Back", "返回", "뒤로", "戻る");
      return `<button type="button" onclick="nbGoBack('${esc(fallback)}')" class="nb-back-btn ${extraCls}"><svg class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg><span>${lbl}</span></button>`;
    }

    window._nbCloseTopOverlay = function () {
      const qv = document.getElementById("nbQuickViewModal");
      if (qv && !qv.classList.contains("hidden") && typeof closeQuickView === "function") {
        closeQuickView();
        return true;
      }
      const fc = document.getElementById("nbFridgeChefModal");
      if (fc && !fc.classList.contains("hidden") && window.NBM2 && typeof window.NBM2.closeFridgeChef === "function") {
        window.NBM2.closeFridgeChef();
        return true;
      }
      const qr = document.getElementById("nbTracePassportModal");
      if (qr && typeof window.nbCloseTracePassport === "function") {
        window.nbCloseTracePassport();
        return true;
      }
      const qb = document.getElementById("nbQuickBagDrawer");
      if (qb && !qb.classList.contains("hidden") && typeof window.nbCloseQuickBag === "function") {
        window.nbCloseQuickBag();
        return true;
      }
      return false;
    };

    window.nbGoBack = function (fallback = "shop") {
      if (window._nbCloseTopOverlay && window._nbCloseTopOverlay()) return;
      const stack = Array.isArray(window._nbRouteStack) ? window._nbRouteStack : [];
      if (stack.length > 1) {
        const curHash = window.location.hash || "#/";
        stack.pop();
        const prevHash = stack[stack.length - 1] || "#/";
        let settled = false;
        const onPop = () => { settled = true; };
        try { window.addEventListener("popstate", onPop, { once: true }); } catch (_) {}
        try { window.addEventListener("hashchange", onPop, { once: true }); } catch (_) {}
        try { history.back(); } catch (_) {}
        setTimeout(() => {
          if (!settled && (window.location.hash || "#/") === curHash) {
            const parsed = nbRouteFromHash(prevHash);
            navigate(parsed.route || fallback, parsed.param, { fromHistory: true });
          }
        }, 120);
        return;
      }
      navigate(fallback);
    };

    function nbSyncHashRoute() {
      if (window._nbCloseTopOverlay && window._nbCloseTopOverlay()) return;
      const { route, param } = nbRouteFromHash();
      const rawHash = window.location.hash || "#/";
      if (rawHash.includes("nb_plan=")) {
        nbEnsureNutritionAi().catch(() => {});
      }
      const stack = window._nbRouteStack || (window._nbRouteStack = []);
      if (stack.length > 1 && stack[stack.length - 2] === rawHash) {
        stack.pop();
      } else if (stack[stack.length - 1] !== rawHash) {
        stack.push(rawHash);
      }
      if (route && (route !== State.route || (route === "detail" && param && Number(param) !== Number(State.selectedProductId)))) {
        navigate(route, param, { fromHistory: true });
      }
      if (route === "detail" && param && /[?&]passport=1\b/.test(rawHash)) {
        setTimeout(() => window.nbOpenTracePassportLazy(Number(param)), 220);
      }
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("hashchange", nbSyncHashRoute);
      window.addEventListener("popstate", nbSyncHashRoute);
    }

    function nbPublicRoute(route) { return ["shop", "detail", "compare", "policy", "cart"].includes(route); }
    function nbBuyerRoute(route) { return ["checkout", "orders", "health", "advice", "account", "diary"].includes(route); }
    function nbSellerRoute(route) { return ["manage", "seller_orders", "seller_settings"].includes(route); }

    function nbScrollTopInstant() {
      try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (_) { window.scrollTo(0, 0); }
      try {
        if (document.documentElement) document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
      } catch (_) {}
    }

    function navigate(route, param = null, opts = {}) {
      if (window.NBM2 && typeof window.NBM2.closeFridgeChef === "function") {
        try { window.NBM2.closeFridgeChef(); } catch (_) {}
      }
      const searchDd = document.getElementById("nbSearchDropdown");
      if (searchDd) searchDd.classList.add("hidden");
      const feedbackBox = document.getElementById("globalFeedback");
      if (feedbackBox) feedbackBox.innerHTML = "";
      const knownRoute = nbPublicRoute(route) || nbBuyerRoute(route) || nbSellerRoute(route);
      if (!knownRoute) {
        State.route = "shop";
        try { history.replaceState(null, "", "#/"); } catch (e) { window.location.hash = "#/"; }
        renderAll();
        nbScrollTopInstant();
        showToast(tr("Đường dẫn không tồn tại — đã đưa bạn về cửa hàng.", "Page not found — redirected to shop.", "页面不存在，已返回商城。", "존재하지 않는 페이지입니다. 상점으로 이동했습니다.", "ページが見つかりません。ショップへ戻りました。"), "info");
        return;
      }
      const loggedIn = !!NB_AUTH_USER;
      const isSeller = loggedIn && NB_AUTH_ROLE === "seller";
      const isStaff = loggedIn && NB_AUTH_ROLE === "staff";
      const isBuyer = loggedIn && !isSeller && !isStaff;

      if (!loggedIn && !nbPublicRoute(route)) {
        State.route = "shop";
        try { history.replaceState(null, "", "#/"); } catch (e) { window.location.hash = "#/"; }
        renderAll();
        nbScrollTopInstant();
        nbShowAuthMessage();
        return;
      }
      if ((isSeller || isStaff) && nbBuyerRoute(route) && route !== "account") {
        State.route = "shop";
        try { history.replaceState(null, "", "#/"); } catch (e) { window.location.hash = "#/"; }
        renderAll();
        nbScrollTopInstant();
        showNotice("Chức năng này dành cho Buyer.", "This feature is for Buyer accounts.", true);
        return;
      }
      if (isBuyer && nbSellerRoute(route)) {
        State.route = "shop";
        try { history.replaceState(null, "", "#/"); } catch (e) { window.location.hash = "#/"; }
        renderAll();
        nbScrollTopInstant();
        showNotice("Chức năng này dành cho Seller.", "This feature is for Seller accounts.", true);
        return;
      }
      if (isStaff && route === "seller_settings") {
        State.route = "shop";
        try { history.replaceState(null, "", "#/"); } catch (e) { window.location.hash = "#/"; }
        renderAll();
        nbScrollTopInstant();
        showNotice("Chỉ chủ cửa hàng mới xem được Cài đặt.", "Only the store owner can access Settings.", true);
        return;
      }
      if (isStaff && route === "manage") State.manageTab = "stock";
      const dVid = document.getElementById("nbDetailVideoPlayer");
      if (dVid && State.route === "detail" && route !== "detail") {
        try { dVid.pause(); } catch (_) {}
      }
      const sellerReady = nbSellerRoute(route) ? nbEnsureSellerOps() : null;
      if (["diary", "advice", "account", "policy", "cart"].includes(route)) {
        nbEnsureNutritionAi().catch(() => {});
      }
      if (["cart", "checkout", "orders", "account"].includes(route)) {
        nbEnsureCheckoutFlow().catch(() => {});
      }
      State.route = route;
      if (route === "detail" && param !== null) {
        State.selectedProductId = Number(param);
        State.detailQuantity = 1;
        nbTrackRecentView(param);
      }
      const targetHash = route === "shop" ? "#/" : ("#/" + route + (param !== null ? "/" + param : ""));
      const fromHistory = !!(opts && opts.fromHistory);
      if (!fromHistory && window.location.hash !== targetHash) {
        try { history.pushState({ nbRoute: route, nbParam: param }, "", targetHash); } catch (e) { window.location.hash = targetHash; }
      }
      if (Array.isArray(window._nbRouteStack)) {
        if (!fromHistory && window._nbRouteStack[window._nbRouteStack.length - 1] !== targetHash) {
          window._nbRouteStack.push(targetHash);
          if (window._nbRouteStack.length > 50) window._nbRouteStack.shift();
        } else if (window._nbRouteStack.length === 0) {
          window._nbRouteStack.push(targetHash);
        }
      }
      nbScrollTopInstant();
      const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (typeof document.startViewTransition === "function" && !reduceMotion) {
        try {
          const vt = document.startViewTransition(() => {
            renderAll();
            nbScrollTopInstant();
          });
          if (vt && vt.ready) vt.ready.then(() => nbScrollTopInstant()).catch(() => {});
          if (vt && vt.finished) vt.finished.catch(() => {}).finally(() => nbScrollTopInstant());
        } catch (_) {
          renderAll();
          nbScrollTopInstant();
        }
      } else {
        renderAll();
        nbScrollTopInstant();
      }

      const rootEl = document.getElementById("appRoot");
      if (rootEl) {
        rootEl.classList.remove("nb-view-enter");
        void rootEl.offsetWidth;
        rootEl.classList.add("nb-view-enter");
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => nbScrollTopInstant());
      }
      setTimeout(nbScrollTopInstant, 60);

      const still = fn => () => { if (State.route === route) fn(); };
      if (route === "detail") { /* nbLoadReviews triggered inside renderDetail when reviews[id] is undefined */ }
      else if (route === "orders") nbLoadOrders().then(still(renderAll));
      else if (route === "seller_orders") {
        (sellerReady || Promise.resolve()).then(() => {
          if (State.route !== "seller_orders") return;
          const loader = isStaff ? nbLoadOrders : window.nbLoadSellerOrdersView;
          if (typeof loader === "function") return loader().then(still(renderAll));
        }).catch(() => {});
      } else if (route === "manage") {
        (sellerReady || Promise.resolve()).then(() => {
          if (State.route !== "manage") return;
          const jobs = isStaff
            ? [nbLoadProducts(), typeof window.nbLoadStockLogs === "function" ? window.nbLoadStockLogs() : Promise.resolve()]
            : [nbLoadProducts(), typeof window.nbLoadIngredients === "function" ? window.nbLoadIngredients() : Promise.resolve(), typeof window.nbLoadProductCosts === "function" ? window.nbLoadProductCosts() : Promise.resolve()];
          return Promise.all(jobs).then(still(renderAll));
        }).catch(() => {});
      } else if (route === "seller_settings") {
        (sellerReady || Promise.resolve()).then(() => {
          if (State.route !== "seller_settings") return;
          return nbLoadSettings().then(still(renderAll)).then(nbLoadCoupons).then(() => typeof window.nbLoadStaff === "function" ? window.nbLoadStaff() : Promise.resolve());
        }).catch(() => {});
      } else if (route === "diary") nbLoadDiary();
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
    var _nbScrollRevealObs = null;
    function nbInitScrollReveal() {
      if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll(".nb-scroll-reveal").forEach(el => el.classList.add("nb-revealed"));
        return;
      }
      if (_nbScrollRevealObs) {
        try { _nbScrollRevealObs.disconnect(); } catch (_) {}
      }
      _nbScrollRevealObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("nb-revealed");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

      document.querySelectorAll(".nb-scroll-reveal:not(.nb-revealed)").forEach(el => _nbScrollRevealObs.observe(el));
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
      const ok = addToCart(id, 1);
      if (!ok) return false;

      const skipFx = document.documentElement.classList.contains("nb-eco-mode") ||
        (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (btn && !skipFx) {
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
      return true;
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
    function nbToggleCartNote(id, noteIdOrText) {
      if (!State.cartNotes) State.cartNotes = {};
      const cur = State.cartNotes[id] || "";
      let parts = nbParseCartNoteParts(cur);
      const preset = NB_KITCHEN_NOTE_PRESETS.find(
        p => p.id === noteIdOrText || nbPresetVariants(p).includes(noteIdOrText)
      );
      if (preset) {
        const variants = nbPresetVariants(preset);
        const already = parts.some(part => variants.includes(part));
        if (already) {
          parts = parts.filter(part => !variants.includes(part));
        } else {
          parts.push(tr(preset.vi, preset.en, preset.zh, preset.ko, preset.ja));
        }
      } else {
        if (parts.includes(noteIdOrText)) parts = parts.filter(p => p !== noteIdOrText);
        else parts.push(noteIdOrText);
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

    function nbAddToCartWithFly(btn, id, qty, imgUrl, closeQv = false) {
      if (!addToCart(id, qty)) return false;
      if (imgUrl && typeof nbFlyToCart === "function") nbFlyToCart(btn, imgUrl);
      if (closeQv && typeof closeQuickView === "function") closeQuickView();
      return true;
    }

    let _nbAddCartLastTs = {};
    function addToCart(id, qty, opts = {}) {
      const nowMs = Date.now();
      if (!(opts && opts.bypassDebounce) && _nbAddCartLastTs[id] && (nowMs - _nbAddCartLastTs[id]) < 240) {
        return false;
      }
      _nbAddCartLastTs[id] = nowMs;
      const p = State.products.find(x => x.id === id);
      if (State.demo) { showNotice("Cửa hàng đang ở chế độ xem thử, chưa đặt mua được.", "The shop is in preview mode; ordering is not available yet.", true); return false; }
      if (NB_AUTH_ROLE === "seller" || NB_AUTH_ROLE === "staff") { showNotice("Tài khoản chủ cửa hàng không đặt mua được. Hãy dùng tài khoản khách để thử mua hàng.", "Seller accounts cannot place orders. Use a buyer account to test purchasing.", true); return false; }
      if (!p || !p.is_active || isSample(p) || p.stock_quantity <= 0 || nbExpiryInfo(p).status === "expired") {
        showNotice("Sản phẩm này không thể đặt mua (mẫu, hết hạn hoặc hết hàng).", "This item cannot be purchased (sample, expired or out of stock).", true);
        return false;
      }
      const cur = Math.max(0, Number(State.cart[id]) || 0);
      const reqQty = Math.max(1, Math.round(Number(qty) || 1));
      const remainingCanAdd = Math.max(0, p.stock_quantity - cur);
      if (remainingCanAdd <= 0 || reqQty > remainingCanAdd) {
        nbWarnStockCap(p.stock_quantity, cur, reqQty);
        return false;
      }
      const isNewInCart = !(id in State.cart) || !State.cart[id];
      State.cart[id] = cur + reqQty;
      if (isNewInCart || State.cartSelection[id] === undefined) State.cartSelection[id] = true;
      saveStorage();
      if (State.route === "shop" || State.route === "detail") {
        renderHeader();
        renderMobileBottomNav();
        if (typeof window.nbRefreshLiveCartBar === "function") window.nbRefreshLiveCartBar();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart-added", { detail: { productId: id, quantity: qty } }));
        } catch (_) {}
      } else {
        renderAll();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart-added", { detail: { productId: id, quantity: qty } }));
        } catch (_) {}
      }
      const rawName = trf(p.name_vi, p.name_en, p.name_zh, p.name_ko, p.name_ja) || p.name_vi || "";
      if (!(opts && opts.silentToast)) {
        showToast(tr(
          `Đã thêm "${rawName}" vào giỏ hàng`,
          `Added "${rawName}" to bag`,
          `已加入购物车："${rawName}"`,
          `"${rawName}" 장바구니에 담았습니다`,
          `「${rawName}」をカートに追加しました`
        ), "success");
      }
      nbTriggerCartBump();
      return true;
    }

    function updateCartQty(id, delta) {
      const p = State.products.find(x => x.id === Number(id));
      const cur = State.cart[id] || 0;
      if (delta > 0 && p && (cur + delta) > p.stock_quantity) {
        nbWarnStockCap(p.stock_quantity, cur, delta);
        return;
      }
      let next = cur + delta;
      if (p) next = Math.min(next, p.stock_quantity);
      if (next <= 0) {
        delete State.cart[id];
        delete State.cartSelection[id];
        if (State.cartNotes) delete State.cartNotes[id];
        if (typeof saveCartNote === "function") saveCartNote();
      } else State.cart[id] = next;
      saveStorage();
      if (State.route === "shop" || State.route === "detail") {
        renderHeader();
        renderMobileBottomNav();
        if (typeof window.nbRefreshLiveCartBar === "function") window.nbRefreshLiveCartBar();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart-added", { detail: { productId: id, delta } }));
          window.dispatchEvent(new CustomEvent("nb:cart:synced", { detail: { productId: id, delta } }));
        } catch (_) {}
      } else {
        renderAll();
        try {
          window.dispatchEvent(new CustomEvent("nb:cart:synced", { detail: { productId: id, delta } }));
        } catch (_) {}
      }
      if (window.NB3D && typeof window.NB3D.pulseCartVisual === "function") {
        window.NB3D.pulseCartVisual(delta);
      }
    }

    // ---- Bộ chuẩn hóa số dương dùng chung (Check 12) --------------------------
    function nbIsPositiveNumberInput(el) {
      return !!(el && el.tagName === "INPUT" && el.type === "number" && (
        el.hasAttribute("data-nb-pos-num") ||
        (el.getAttribute("min") !== null && Number(el.getAttribute("min")) >= 0)
      ));
    }
    function nbSanitizePosNumString(raw, allowDecimal) {
      let s = String(raw ?? "").replace(/[-+eE\s]/g, "");
      if (allowDecimal) {
        s = s.replace(/,/g, ".").replace(/[^0-9.]/g, "");
        const dotIdx = s.indexOf(".");
        if (dotIdx !== -1) s = s.slice(0, dotIdx + 1) + s.slice(dotIdx + 1).replace(/\./g, "");
      } else {
        s = s.replace(/[^0-9]/g, "");
      }
      return s;
    }
    function nbParseNonNeg(val, fallback = 0) {
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    }
    window.nbParseNonNeg = nbParseNonNeg;
    window.nbSanitizePosNumString = nbSanitizePosNumString;
    if (typeof document !== "undefined" && !window.__nbPosNumGuardInstalled) {
      window.__nbPosNumGuardInstalled = true;
      document.addEventListener("keydown", function (ev) {
        const el = ev.target;
        if (!nbIsPositiveNumberInput(el)) return;
        if (ev.key === "-" || ev.key === "+" || ev.key === "e" || ev.key === "E") {
          ev.preventDefault();
          return;
        }
        const step = el.getAttribute("step");
        const allowDecimal = !step || step === "any" || step.includes(".");
        if (!allowDecimal && (ev.key === "." || ev.key === ",")) {
          ev.preventDefault();
        }
      }, true);
      document.addEventListener("paste", function (ev) {
        const el = ev.target;
        if (!nbIsPositiveNumberInput(el)) return;
        const pasted = (ev.clipboardData || window.clipboardData)?.getData("text") || "";
        const step = el.getAttribute("step");
        const allowDecimal = !step || step === "any" || step.includes(".");
        const cleaned = nbSanitizePosNumString(pasted, allowDecimal);
        if (cleaned !== pasted) {
          ev.preventDefault();
          if (cleaned) {
            el.value = cleaned;
            el.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }
      }, true);
      document.addEventListener("input", function (ev) {
        const el = ev.target;
        if (!nbIsPositiveNumberInput(el)) return;
        const raw = el.value;
        // Giữ nguyên ô trống để người dùng xóa trắng gõ lại không bị nhảy số
        if (raw === "") return;
        if (/[-+eE]/.test(raw) || Number(raw) < 0) {
          const step = el.getAttribute("step");
          const allowDecimal = !step || step === "any" || step.includes(".");
          el.value = nbSanitizePosNumString(raw, allowDecimal);
        }
      }, true);
      document.addEventListener("blur", function (ev) {
        const el = ev.target;
        if (!nbIsPositiveNumberInput(el)) return;
        const raw = (el.value || "").trim();
        if (raw === "") return;
        const n = Number(raw);
        if (!Number.isFinite(n)) {
          el.value = "";
          return;
        }
        const minAttr = el.getAttribute("min");
        const maxAttr = el.getAttribute("max");
        let next = n;
        if (minAttr !== null && minAttr !== "" && Number.isFinite(Number(minAttr)) && next < Number(minAttr)) {
          next = Number(minAttr);
        }
        if (maxAttr !== null && maxAttr !== "" && Number.isFinite(Number(maxAttr)) && next > Number(maxAttr)) {
          next = Number(maxAttr);
        }
        if (next !== n) {
          el.value = String(next);
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, true);
    }

    // ---- Nhật ký ăn uống --------------------------------------------------------
    const NB_GUEST_DIARY_KEY = "nb_m2_guest_diary_v1";
    const NB_WATER_KEY = "nb_m2_water_v1";

    function nbIsLocalDiaryRow(rOrId) {
      if (rOrId && typeof rOrId === "object") {
        if (rOrId._local) return true;
        const s = String(rOrId.id ?? "");
        return /^(local|fc|cr)_/.test(s) || !Number.isFinite(Number(s)) || Number(s) <= 0;
      }
      const s = String(rOrId ?? "");
      return /^(local|fc|cr)_/.test(s) || !Number.isFinite(Number(s)) || Number(s) <= 0;
    }

    function nbLoadGuestDiaryRows() {
      try {
        const arr = JSON.parse(localStorage.getItem(NB_GUEST_DIARY_KEY) || "[]");
        return Array.isArray(arr) ? arr : [];
      } catch (_) { return []; }
    }

    function nbSaveGuestDiaryRows(rows) {
      try {
        localStorage.setItem(NB_GUEST_DIARY_KEY, JSON.stringify((Array.isArray(rows) ? rows : []).slice(-200)));
      } catch (_) {}
    }

    function nbSyncDiaryState(allLogs) {
      const list = Array.isArray(allLogs) ? allLogs : [];
      const curDate = State.diaryDate || nbTodayVN();
      State.diary7Days = list;
      State.diary = list.filter(r => r && r.log_date === curDate);
    }

    async function nbLoadDiary() {
      if (!State.diaryDate) State.diaryDate = nbTodayVN();
      if (!NB_SUPABASE_READY || !NB_AUTH_USER) {
        nbSyncDiaryState(nbLoadGuestDiaryRows());
        if (State.route === "diary") renderAll();
        return;
      }
      const dEnd = State.diaryDate;
      const dObj = new Date(dEnd + "T00:00:00Z");
      dObj.setUTCDate(dObj.getUTCDate() - 6);
      const dStart = dObj.toISOString().slice(0, 10);

      const { data, error } = await NB_SUPABASE.from("nb2_food_log").select("*")
        .gte("log_date", dStart)
        .lte("log_date", dEnd)
        .order("id", { ascending: true });
      if (error) { console.error("Không tải được nhật ký:", error); return; }
      nbSyncDiaryState(data || []);
      if (State.route === "diary") renderAll();
    }

    async function nbAddDiary(entry, opts = {}) {
      if (!NB_AUTH_USER) {
        const date = State.diaryDate || nbTodayVN();
        const all = nbLoadGuestDiaryRows();
        all.push({ id: "local_" + Date.now() + "_" + Math.floor(Math.random() * 999), log_date: date, _local: true, ...entry });
        nbSaveGuestDiaryRows(all);
        nbSyncDiaryState(all);
        if (State.route === "diary") renderAll();
        if (!(opts && opts.silentNotice)) {
          showToast(tr("Đã thêm vào nhật ký.", "Added to your diary.", "已添加到饮食日记。", "식단 일기에 추가되었습니다.", "食事記録に追加しました。"), "success");
        }
        return true;
      }
      const row = { user_id: NB_AUTH_USER.id, log_date: State.diaryDate || nbTodayVN(), ...entry };
      let { error } = await NB_SUPABASE.from("nb2_food_log").insert(row);
      if (error && /(meal_type|schema cache)/i.test(error.message || "")) {
        const { meal_type: _drop, ...fallbackRow } = row;
        ({ error } = await NB_SUPABASE.from("nb2_food_log").insert(fallbackRow));
      }
      if (error) { nbFail(error); return false; }
      await nbLoadDiary();
      if (!(opts && opts.silentNotice)) {
        showNotice("Đã thêm vào nhật ký.", "Added to your diary.");
      }
      return true;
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
      const v = id => ((document.getElementById(id) || {}).value || "").trim();
      const n = id => nbParseNonNeg(v(id), 0);
      const name = v("dy_name");
      if (!name) return;
      const rawQty = Number(v("dy_qty"));
      const rawKcal = Number(v("dy_kcal"));
      if (!Number.isFinite(rawKcal) || rawKcal < 0 || rawKcal > 10000) {
        showToast(tr("Vui lòng nhập kcal hợp lệ (0–10000).", "Please enter valid kcal (0–10000).", "请输入有效热量 (0–10000)。", "올바른 kcal(0–10000)을 입력하세요.", "有効なkcal（0〜10000）を入力してください。"), "error");
        return;
      }
      const qty = Number.isFinite(rawQty) && rawQty > 0 ? Math.min(99, Math.max(0.25, rawQty)) : 1;
      const mealType = (document.getElementById("dy_meal") || {}).value || "lunch";
      nbAddDiary({ meal_type: mealType, name: name.slice(0, 200), product_id: null, quantity: qty, kcal: Math.min(10000, n("dy_kcal")), protein_g: Math.min(1000, n("dy_pro")), carb_g: Math.min(1000, n("dy_carb")), fat_g: Math.min(1000, n("dy_fat")) });
    }

    async function deleteDiary(id) {
      const idStr = String(id ?? "");
      if (!idStr || idStr === "NaN" || idStr === "undefined" || idStr === "null") {
        showToast(tr("Không xác định được mã món ăn để xóa.", "Invalid diary entry ID.", "无法识别要删除的记录ID。", "삭제할 식단 항목 ID가 올바르지 않습니다.", "削除する記録IDが無効です。"), "error");
        return;
      }
      const row = (State.diary || []).find(r => String(r.id) === idStr) || (State.diary7Days || []).find(r => String(r.id) === idStr);
      const isLocal = nbIsLocalDiaryRow(row || idStr) || !NB_SUPABASE_READY || !NB_AUTH_USER;
      if (isLocal) {
        const nextLocal = nbLoadGuestDiaryRows().filter(r => String(r.id) !== idStr);
        nbSaveGuestDiaryRows(nextLocal);
        const nextAll = (Array.isArray(State.diary7Days) ? State.diary7Days : nextLocal).filter(r => String(r.id) !== idStr);
        nbSyncDiaryState(nextAll);
        renderAll();
        showToast(tr("Đã xóa món khỏi nhật ký.", "Removed item from diary.", "已从日记中删除。", "식단에서 삭제되었습니다.", "記録から削除しました。"), "success");
        return;
      }
      const numId = Number(idStr);
      if (!Number.isFinite(numId) || numId <= 0) {
        showToast(tr("Mã bản ghi không hợp lệ.", "Invalid record ID.", "记录ID无效。", "유효하지 않은 기록 ID입니다.", "無効な記録IDです。"), "error");
        return;
      }
      try {
        const { error } = await NB_SUPABASE.from("nb2_food_log").delete().eq("id", numId);
        if (error) { nbFail(error); return; }
        await nbLoadDiary();
        showToast(tr("Đã xóa món khỏi nhật ký.", "Removed item from diary.", "已从日记中删除。", "식단에서 삭제되었습니다.", "記録から削除しました。"), "success");
      } catch (err) {
        console.warn("deleteDiary error:", err);
        showToast(tr("Không thể xóa món ăn lúc này.", "Could not remove diary entry right now.", "暂时无法删除该记录。", "현재 항목을 삭제할 수 없습니다.", "現在削除できません。"), "error");
      }
    }

    async function updateDiaryEntryQty(id, delta) {
      const idStr = String(id ?? "");
      if (!idStr || idStr === "NaN" || idStr === "undefined" || idStr === "null") {
        showToast(tr("Không xác định được mã món ăn.", "Invalid diary entry ID.", "无法识别记录ID。", "식단 항목 ID가 올바르지 않습니다.", "記録IDが無効です。"), "error");
        return;
      }
      const row = (State.diary || []).find(r => String(r.id) === idStr);
      if (!row) return;
      const nextQty = Math.round(((Number(row.quantity) || 1) + Number(delta || 0)) * 100) / 100;
      if (nextQty <= 0) {
        return deleteDiary(idStr);
      }
      const clampedQty = Math.min(99, nextQty);
      const isLocal = nbIsLocalDiaryRow(row) || !NB_SUPABASE_READY || !NB_AUTH_USER;
      if (isLocal) {
        const localRows = nbLoadGuestDiaryRows();
        const idx = localRows.findIndex(r => String(r.id) === idStr);
        if (idx !== -1) {
          localRows[idx] = { ...localRows[idx], quantity: clampedQty };
          nbSaveGuestDiaryRows(localRows);
          nbSyncDiaryState(localRows);
        } else {
          row.quantity = clampedQty;
          const all7 = Array.isArray(State.diary7Days) ? State.diary7Days.map(r => String(r.id) === idStr ? { ...r, quantity: clampedQty } : r) : State.diary;
          nbSyncDiaryState(all7);
        }
        renderAll();
        return;
      }
      const numId = Number(idStr);
      if (!Number.isFinite(numId) || numId <= 0) {
        showToast(tr("Mã bản ghi không hợp lệ.", "Invalid record ID.", "记录ID无效。", "유효하지 않은 기록 ID입니다.", "無効な記録IDです。"), "error");
        return;
      }
      try {
        const { error } = await NB_SUPABASE.from("nb2_food_log")
          .update({ quantity: clampedQty })
          .eq("id", numId)
          .eq("user_id", NB_AUTH_USER.id);
        if (error) { nbFail(error); return; }
        await nbLoadDiary();
      } catch (err) {
        console.warn("updateDiaryEntryQty error:", err);
        showToast(tr("Không thể cập nhật khẩu phần lúc này.", "Could not update portion size right now.", "暂时无法更新份量。", "현재 수량을 업데이트할 수 없습니다.", "現在量を更新できません。"), "error");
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
      const curDate = State.diaryDate || nbTodayVN();
      const d = new Date(curDate + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() - 1);
      const prevDate = d.toISOString().slice(0, 10);
      if (!NB_AUTH_USER || !NB_SUPABASE_READY) {
        const localAll = nbLoadGuestDiaryRows();
        const prevRows = localAll.filter(r => r.log_date === prevDate);
        if (!prevRows.length) {
          showToast(tr("Ngày hôm trước chưa có món ăn nào được ghi.", "No food entries found for the previous day.", "前一天没有记录的饮食。", "전날 기록된 식단이 없습니다.", "前日の食事記録がありません。"), "info");
          return;
        }
        const copied = prevRows.map((r, idx) => ({
          ...r,
          id: "local_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999),
          log_date: curDate,
          _local: true
        }));
        const merged = localAll.concat(copied);
        nbSaveGuestDiaryRows(merged);
        nbSyncDiaryState(merged);
        renderAll();
        showToast(tr(
          `Đã chép ${copied.length} món từ hôm trước (${prevDate}) sang hôm nay!`,
          `Copied ${copied.length} items from previous day (${prevDate}) to today!`,
          `已复制前一天 (${prevDate}) 的 ${copied.length} 道餐食到今天！`,
          `전날(${prevDate}) 식단 ${copied.length}개를 오늘로 복사했습니다!`,
          `前日 (${prevDate}) の ${copied.length} 品を今日にコピーしました！`
        ), "success");
        return;
      }
      try {
        const { data, error } = await NB_SUPABASE.from("nb2_food_log")
          .select("*")
          .eq("user_id", NB_AUTH_USER.id)
          .eq("log_date", prevDate);
        if (error) throw error;
        if (!data || !data.length) {
          showNotice("Ngày hôm trước chưa có món ăn nào được ghi.", "No food entries found for the previous day.", false, true);
          showToast(tr("Ngày hôm trước chưa có món ăn nào được ghi.", "No food entries found for the previous day.", "前一天没有记录的饮食。", "전날 기록된 식단이 없습니다.", "前日の食事記録がありません。"), "info");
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
        let { error: insErr } = await NB_SUPABASE.from("nb2_food_log").insert(rows);
        if (insErr && /(meal_type|schema cache)/i.test(String(insErr.message || ""))) {
          const rowsNoMealType = rows.map(({ meal_type, ...rest }) => rest);
          ({ error: insErr } = await NB_SUPABASE.from("nb2_food_log").insert(rowsNoMealType));
        }
        if (insErr) throw insErr;
        await nbLoadDiary();
        renderAll();
        showToast(tr(
          `Đã chép ${rows.length} món từ hôm trước (${prevDate}) sang hôm nay!`,
          `Copied ${rows.length} items from previous day (${prevDate}) to today!`,
          `已复制前一天 (${prevDate}) 的 ${rows.length} 道餐食到今天！`,
          `전날(${prevDate}) 식단 ${rows.length}개를 오늘로 복사했습니다!`,
          `前日 (${prevDate}) の ${rows.length} 品を今日にコピーしました！`
        ), "success");
      } catch (e) {
        console.warn("copyYesterdayDiary error:", e);
        const msg = (e && e.message) ? String(e.message) : String(e);
        showNotice("Không thể sao chép nhật ký: " + msg, "Failed to copy diary: " + msg, true, true);
        showToast(tr("Không thể sao chép nhật ký.", "Failed to copy diary.", "无法复制日记。", "다이어리 복사 실패.", "記録をコピーできませんでした。"), "error");
      }
    }


    function nbGetWaterMl(dateStr) {
      const d = dateStr || State.diaryDate || nbTodayVN();
      try {
        const map = JSON.parse(localStorage.getItem(NB_WATER_KEY) || "{}") || {};
        const v = Number(map[d]);
        if (map[d] !== undefined && Number.isFinite(v) && v >= 0) {
          return v;
        }
        // Di trú đọc 1 lần từ khóa cũ nếu có
        const legacy = Number(localStorage.getItem("nb_water_" + d));
        if (Number.isFinite(legacy) && legacy > 0) {
          map[d] = Math.min(6000, Math.round(legacy));
          localStorage.setItem(NB_WATER_KEY, JSON.stringify(map));
          return map[d];
        }
      } catch (_) {}
      return 0;
    }
    function nbAddWaterMl(deltaMl) {
      const dNum = Number(deltaMl);
      if (!Number.isFinite(dNum)) return;
      if (typeof window.nbM2AdjustWater === "function") {
        window.nbM2AdjustWater(dNum);
        return;
      }
      const d = State.diaryDate || nbTodayVN();
      const next = Math.max(0, Math.min(6000, Math.round(nbGetWaterMl(d) + dNum)));
      try {
        const map = JSON.parse(localStorage.getItem(NB_WATER_KEY) || "{}") || {};
        map[d] = next;
        localStorage.setItem(NB_WATER_KEY, JSON.stringify(map));
      } catch (_) {}
      renderAll();
    }

    function renderDiary() {
      if (!State.diaryDate) State.diaryDate = nbTodayVN();
      const rows = State.diary;
      const tot = rows.reduce((a, r) => { const q = Number(r.quantity) || 1; a.kcal += Number(r.kcal) * q; a.pro += Number(r.protein_g) * q; a.carb += Number(r.carb_g) * q; a.fat += Number(r.fat_g) * q; return a; }, { kcal: 0, pro: 0, carb: 0, fat: 0 });
      const h = State.health || {};
      const target = Number(h.target) || null;
      const proTarget = nbComputeDailyTargets(h).proTarget;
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
        const p = State.products.find(x => x.id === Number(i.product_id || i.id));
        if (p && !seen.has(p.id) && p.calories_kcal !== null) { seen.add(p.id); recent.push(p); }
      }));
      const inp = (id, label, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>`;
      return `
    <section class="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
      ${nbBackBtnHtml('shop', 'mb-4')}
      ${nbPageBannerHtml("diary.webp", `<h1 class="nb-editorial-serif flex items-center gap-2 text-2xl sm:text-3xl font-bold text-[#143324]">${nbSvg('book', 'size-6 text-[#1d4732] shrink-0')}<span>${nbT("Nhật ký ăn uống", "Food diary")}</span></h1>
      <p class="mt-2 text-sm text-[#3c4d35]">${nbT("Ghi lại bữa ăn trong ngày và so với mục tiêu bạn đã lưu ở trang BMI/TDEE.", "Log what you eat and compare it to the goal saved in the BMI/TDEE tool.")}</p>`, "mb-4 p-5 sm:p-7")}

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

      <div class="nb-glass-card nb-specular-edge mt-5 grid grid-cols-1 gap-4 rounded-3xl border border-[#dce2d4] bg-white/90 p-6 sm:grid-cols-2">
        ${bar(nbT("Năng lượng", "Energy"), tot.kcal, target, "kcal")}
        ${bar(nbT("Chất đạm", "Protein"), tot.pro, proTarget, "g")}
        ${bar(nbT("Tinh bột", "Carbs"), tot.carb, null, "g")}
        ${bar(nbT("Chất béo", "Fat"), tot.fat, null, "g")}
        ${target ? "" : `<p class="text-xs text-[#526348] sm:col-span-2">${nbT("Chưa có mục tiêu kcal. Hãy tính và lưu hồ sơ ở trang “Tính BMI & TDEE”.", "No calorie goal yet. Calculate and save your profile in the “Health tools” page.")} <a href="#/health" onclick="event.preventDefault(); navigate('health')" class="font-semibold underline">${nbT("Mở công cụ", "Open tool")}</a></p>`}
      </div>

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
                          <button type="button" onclick="updateDiaryEntryQty(${esc(JSON.stringify(String(r.id)))}, -0.5)" class="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] items-center justify-center rounded-lg border border-[#dce2d4] bg-[#f4f6f0] text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer" title="-0.5">−0.5</button>
                          <button type="button" onclick="updateDiaryEntryQty(${esc(JSON.stringify(String(r.id)))}, 0.5)" class="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] items-center justify-center rounded-lg border border-[#dce2d4] bg-[#f4f6f0] text-xs font-bold text-[#234d38] hover:bg-[#e8f5e9] cursor-pointer" title="+0.5">+0.5</button>
                          <button type="button" onclick="deleteDiary(${esc(JSON.stringify(String(r.id)))})" class="inline-flex min-h-[44px] sm:min-h-[36px] items-center px-2.5 text-xs text-red-700 hover:underline cursor-pointer">${nbSvg('trash')} ${nbT("Xóa", "Remove")}</button>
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
        ${inp("dy_qty", nbT("Số phần", "Portions"), 'type="number" min="0.25" max="99" step="0.25" inputmode="decimal" data-nb-pos-num="1" value="1"')}
        ${inp("dy_kcal", "kcal", 'type="number" min="0" max="10000" step="any" inputmode="decimal" data-nb-pos-num="1" required')}
        ${inp("dy_pro", nbT("Đạm (g)", "Protein (g)"), 'type="number" min="0" max="1000" step="any" inputmode="decimal" data-nb-pos-num="1"')}
        ${inp("dy_carb", nbT("Tinh bột (g)", "Carbs (g)"), 'type="number" min="0" max="1000" step="any" inputmode="decimal" data-nb-pos-num="1"')}
        ${inp("dy_fat", nbT("Béo (g)", "Fat (g)"), 'type="number" min="0" max="1000" step="any" inputmode="decimal" data-nb-pos-num="1"')}
        <button class="col-span-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#234d38] px-5 py-2.5 text-xs font-semibold text-white sm:col-span-1 hover:bg-[#173a29] transition-colors">${nbT("Thêm", "Add")}</button>
      </form>
      <p class="mt-4 text-xs leading-5 text-[#526348]">${nbT("Nhật ký chỉ mang tính tham khảo cá nhân, không thay thế tư vấn của bác sĩ hoặc chuyên gia dinh dưỡng.", "The diary is for personal reference only and is not a substitute for medical or dietitian advice.")}</p>
    </section>`;
    }

    // ---- Chính sách & liên hệ ----------------------------------------------------
        // ============================================================================
    // TRANG CHÍNH SÁCH & LIÊN HỆ KÈM GOOGLE MAPS VÀ BIỂU MẪU LIÊN HỆ
    // ============================================================================
    function nbDisplayStoreAddress(rawAddr) {
      const s = String(rawAddr || "").trim();
      if (!s || /123\s+đường\s+hữu\s+cơ|128\s+nguyễn\s+huệ/i.test(s)) {
        return tr(
          "123 Đường Hữu Cơ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
          "123 Organic St., Ben Nghe Ward, District 1, Ho Chi Minh City",
          "胡志明市第一郡滨艺坊有机街123号",
          "호치민시 1군 벤응에동 오가닉길 123",
          "ホーチミン市1区ベンゲー有機通り123"
        );
      }
      if (/227\s+nguy[eêễ]n\s+v[aă]n\s+c[uừ]/i.test(s)) {
        return tr(
          s,
          "227 Nguyen Van Cu St., Cho Quan Ward, Ho Chi Minh City",
          "胡志明市堤岸坊阮文渠路227号 (227 Nguyen Van Cu, HCMC)",
          "호치민시 쩌꽌동 응우옌반끄 227 (227 Nguyen Van Cu, HCMC)",
          "ホーチミン市チョークアン区グエンヴァンクー通り227 (227 Nguyen Van Cu, HCMC)"
        );
      }
      return s;
    }

    function handleContactSubmit(e) {
      e.preventDefault();
      const name = (document.getElementById("ct_name") || {}).value || "";
      showToast(tr(
        `Cảm ơn ${name}! Cửa hàng đã nhận thông tin và sẽ phản hồi trong 15 phút.`,
        `Thank you ${name}! We received your message and will reply in 15 minutes.`,
        `感谢 ${name}！我们已收到您的留言，将在15分钟内回复。`,
        `${name}님, 감사합니다! 문의가 접수되었으며 15분 이내에 답변드리겠습니다.`,
        `${name}様、ありがとうございます！お問い合わせを受け付けました。15分以内にご返信いたします。`
      ), "success");
      e.target.reset();
    }

    // ---- Trang Chính sách, Liên hệ & Google Maps trực quan ----
    function copyStoreAddress() {
      const addr = nbDisplayStoreAddress(State.settings && State.settings.store_address);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => {
          showToast(tr("Đã sao chép địa chỉ cửa hàng vào bộ nhớ tạm!", "Store address copied to clipboard!", "已复制门店地址至剪贴板！", "매장 주소가 클립보드에 복사되었습니다!", "店舗住所をクリップボードにコピーしました！"), "success");
        }).catch(() => {
          showToast(addr, "success");
        });
      } else {
        showToast(addr, "success");
      }
    }

    function renderPolicy() {
      const s = State.settings;
      const storeAddr = nbDisplayStoreAddress(s && s.store_address);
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
      ${nbBackBtnHtml('shop', 'mb-4')}
      <!-- Tiêu đề trang -->
      ${nbPageBannerHtml("policy.webp", `<div class="text-center max-w-2xl mx-auto">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[#234d38]/15 px-3.5 py-1 text-xs font-bold text-[#234d38] uppercase tracking-wider mb-2.5">
          ${nbSvg("leaf", "size-3.5")}
          <span>${tr("Chăm sóc & Phục vụ", "Care & Service", "贴心服务与支持", "고객 케어 및 서비스", "サポート＆サービス")}</span>
        </span>
        <h1 class="nb-editorial-serif text-3xl sm:text-4xl font-bold text-[#143324] tracking-tight">${tr("Chính sách & Liên hệ", "Policies & Contact", "服务政策与联系我们", "정책 및 문의하기", "ポリシー＆お問い合わせ")}</h1>
        <p class="mt-2 text-sm text-[#3c4d35] leading-relaxed">
          ${tr("NourishBitfe Organics cam kết mang tới cho bạn thực phẩm sạch, an toàn, minh bạch dinh dưỡng và trải nghiệm mua sắm an tâm nhất.", "NourishBitfe Organics is committed to bringing you clean, transparent nutrition and peace of mind every day.", "NourishBitfe Organics 致力于为您提供安全、透明、新鲜的高品质有机轻食。", "NourishBitfe Organics는 깨끗하고 투명한 영양 정보와 안전한 유기농 식품을 매일 전해드립니다.", "NourishBitfe Organicsは、安心・透明な栄養設計と新鮮なオーガニック食材を毎日お届けします。")}
        </p>
      </div>`, "mb-10 px-5 py-7 sm:px-8 sm:py-9")}

      <!-- Khối Thông tin liên hệ & Bản đồ Google Maps -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <!-- Thông tin cửa hàng -->
        <div class="lg:col-span-5 flex flex-col justify-between space-y-6 rounded-3xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-6 sm:p-8 nb-reveal-3d">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="text-xl font-bold text-[#234d38] font-heading flex items-center gap-2">
                <span class="flex size-8 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                  ${nbSvg("pin", "size-[18px]")}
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
                  <a href="https://zalo.me" target="_blank" rel="noopener noreferrer" class="font-bold text-[#ea580c] hover:underline">${esc(storePhone)}</a>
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
            <a href="https://maps.google.com/?q=${encodeURIComponent(storeAddr)}" target="_blank" rel="noopener noreferrer" data-nb-magnetic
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
        ${nbPageBannerHtml("faq.webp", `<div class="text-center">
          <h2 class="text-xl sm:text-2xl font-bold text-[#173727] font-heading">${tr("Chính sách & Cam kết dịch vụ (FAQ)", "Store Policies & FAQ", "服务条款与常见问题 (FAQ)", "스토어 정책 및 FAQ", "ご利用規約・よくある質問 (FAQ)")}</h2>
          <p class="mt-1 text-xs sm:text-sm text-[#3c4d35]">${tr("Bấm vào từng mục để xem quy định chi tiết và quyền lợi của bạn", "Click each policy to view full details and customer guarantees", "点击展开各项详细政策与客户权益说明", "각 항목을 눌러 상세 정책과 혜택을 확인하세요", "各項目をクリックして詳細な保証内容をご覧ください")}</p>
        </div>`, "mb-6 p-5 sm:p-6")}

        <!-- Accordion 1: Giao hàng -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20" open>
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("truck", "size-[18px]")}
              </span>
              <span>${tr("1. Chính sách Giao hàng hỏa tốc 2 giờ & Giữ nhiệt", "1. 2-Hour Express Delivery & Thermal Storage", "1. 同城2小时极速配送与恒温包装", "1. 2시간 특급 배송 및 보온 포장", "1. 2時間スピード配送＆保温パック")}</span>
            </div>
            <span class="text-xs text-[#526348] transition-transform duration-200 group-open:rotate-180">▼</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-[#f0f3e8] text-xs sm:text-sm text-[#526348] leading-relaxed space-y-2">
            <p>• <strong>${tr("Giao nhanh 2 giờ:", "2-Hour Express:", "同城2小时极速达：")}</strong> ${tr("Áp dụng trong nội thành cho các món nấu chín ăn ngay để giữ nguyên độ tươi nóng và dinh dưỡng.", "Available in urban districts for hot meals to preserve full freshness and nutrition.", "市内核心区域现做热食专享，保证最佳适口温感与营养。")}</p>
            <p>• <strong>${tr("Phí giao hàng:", "Delivery Fee:", "配送费用：")}</strong> ${(() => {
              const sFee = money(Number((State.settings && State.settings.shipping_fee) ?? 30000));
              const fMin = money(Number((State.settings && State.settings.free_shipping_min) ?? 300000));
              return tr(`Đồng giá ${sFee}; Miễn phí giao hàng cho tất cả đơn từ ${fMin} toàn quốc.`, `Flat ${sFee}; Free delivery on all orders from ${fMin} nationwide.`, `常规运费 ${sFee}；全场订单满 ${fMin} 即享免费包邮。`, `기본 배송비 ${sFee}; ${fMin} 이상 주문 시 무료 배송.`, `一律 ${sFee}・${fMin} 以上で全国送料無料。`);
            })()}</p>
            <p>• <strong>${tr("Đóng gói sinh học:", "Eco Thermal Pack:", "环保保温包材：")}</strong> ${tr("Sử dụng hộp bã mía tự phân hủy và túi cách nhiệt giữ trọn hương vị món ăn.", "Eco-friendly sugarcane boxes and thermal bags.", "采用甘蔗渣生物环保餐盒与锁温包装，安全环保。")}</p>
          </div>
        </details>

        <!-- Accordion 2: Đổi trả -->
        <details class="group rounded-2xl border border-[#dce2d4] nb-glass-card nb-specular-edge p-5 transition-all open:ring-1 open:ring-[#234d38]/20">
          <summary class="flex cursor-pointer items-center justify-between font-heading font-bold text-[#234d38] text-base select-none">
            <div class="flex items-center gap-3">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#234d38]">
                ${nbSvg("check", "size-[18px]")}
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
                ${nbSvg("leaf", "size-[18px]")}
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
                ${nbSvg("card", "size-[18px]")}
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
                ${nbSvg("lock", "size-[18px]")}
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
      </section>
    </div>
      `;
    }

    // ---- Tài khoản ----------------------------------------------------------------
    function nbHealthSummary() {
      const h = State.health || {};
      if (!h.target) return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#526348]">${nbSvg('stethoscope')} ${nbT("Bạn chưa lưu hồ sơ sức khỏe.", "You have not saved a health profile.")} <a href="#/health" onclick="event.preventDefault(); navigate('health')" class="font-semibold text-[#234d38] underline">${nbT("Tính BMI & TDEE", "Open health tools")}</a></div>`;
      const goal = { lose: tr("Giảm cân nhẹ", "Gentle fat loss"), keep: tr("Giữ cân", "Maintain"), gain: tr("Tăng cơ", "Build muscle") }[h.goal] || "";
      const al = Array.isArray(h.allergens) ? h.allergens.filter(k => NB_ALLERGENS[k]) : [];
      return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#434f3d]"><h3 class="text-lg font-semibold text-[#234d38]">${nbSvg('stethoscope')} ${nbT("Hồ sơ sức khỏe đã lưu", "Saved health profile")}</h3>
        <p class="mt-2">${nbT("Mục tiêu", "Goal")}: <b>${esc(goal)}</b> · ${nbT("Năng lượng", "Calorie target")}: <b>${Number(h.target)} kcal</b> · BMI: <b>${Number(h.bmi) || "—"}</b></p>
        <p class="mt-1">${nbT("Dị ứng / cần tránh", "Allergies / avoid")}: <b>${al.length ? nbAllergenNames(al) : nbT("không khai báo", "none listed")}</b></p>
        <a href="#/health" onclick="event.preventDefault(); navigate('health')" class="mt-2 inline-flex min-h-[44px] items-center text-xs font-semibold text-[#234d38] underline">${nbT("Cập nhật", "Update")}</a></div>`;
    }
    function nbSellerAccountNote() {
      return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#434f3d]">${nbSvg('bank')} ${nbT("Số tài khoản nhận chuyển khoản, phí giao hàng, hoa hồng và mã giảm giá được quản lý ở", "Bank details, delivery fee, commission and coupons are managed in")} <a href="#/seller_settings" onclick="event.preventDefault(); navigate('seller_settings')" class="font-semibold underline">${nbT("Cài đặt cửa hàng", "Store settings")}</a>.</div>`;
    }
    function nbStaffAccountNote() {
      return `<div class="border-t border-[#dce2d4] pt-5 text-sm text-[#434f3d]">${nbSvg('box')} ${nbT("Tài khoản Nhân viên (Staff) dùng để xử lý đơn hàng và cập nhật tồn kho; không sử dụng hồ sơ sức khỏe cá nhân hay cài đặt cửa hàng.", "Staff accounts are for order processing and stock updates; personal health profiles and store settings are not available.", "员工账号仅用于订单处理与库存更新，不包含个人健康档案及店铺设置。", "직원 계정은 주문 처리 및 재고 관리 전용이며, 개인 건강 프로필과 매장 설정은 제공되지 않습니다.", "スタッフアカウントは注文処理と在庫管理専用です。個人健康プロフィールや店舗設定は利用できません。")}</div>`;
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

    var _nbFloatSig = "";
    function renderFloatingSupport() {
      const box = document.getElementById("nbFloatingSupport");
      if (!box) return;
      const isOpen = !!State.supportOpen;
      const hasCompareBar = State.compare && State.compare.length > 0 && !["compare", "cart", "checkout"].includes(State.route);
      const hasStickyActionBar = State.route === "cart" || State.route === "checkout";
      const hasBottomBar = hasCompareBar || hasStickyActionBar;
      const rawPhone = String((State.settings && State.settings.store_phone) || "").trim();
      const hotline = (!rawPhone || /^(0{6,}|0?9{6,})$/.test(rawPhone.replace(/[^0-9]/g, ""))) ? "1900 6868" : rawPhone;
      const ecoOn = !!(window.NBM2 && typeof window.NBM2.isEcoMode === "function" && window.NBM2.isEcoMode());
      const sig = `${isOpen}|${hasCompareBar}|${hasBottomBar}|${State.language || "vi"}|${hotline}|${ecoOn}`;
      if (sig === _nbFloatSig && box.childElementCount > 0) return;
      _nbFloatSig = sig;
      const popupBottom = hasBottomBar ? "bottom-[204px] sm:bottom-24" : "bottom-[132px] sm:bottom-24";
      const btnBottom = hasBottomBar ? "bottom-36 sm:bottom-6" : "bottom-[76px] sm:bottom-6";
      const bttBottom = hasBottomBar ? "bottom-52 sm:bottom-24" : "bottom-[132px] sm:bottom-24";
      const mobHideForCompare = hasCompareBar ? "hidden sm:inline-flex" : "inline-flex";
      const showBttNow = (window.scrollY || window.pageYOffset || 0) > 450;
      box.innerHTML = `
        ${isOpen ? `<div onclick="toggleSupportMenu()" class="fixed inset-0 z-30 bg-black/15 backdrop-blur-[1px]"></div>` : ""}
        <!-- Nút cuộn lên đầu trang -->
        <button id="nbBackToTop" type="button" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })" class="nb-glass-card nb-specular-edge fixed right-2.5 sm:right-4 ${bttBottom} z-30 ${mobHideForCompare} size-10 sm:size-11 items-center justify-center rounded-full border border-[#dce2d4] bg-white/90 text-[#234d38] shadow-md hover:bg-[#edf4e7] hover:scale-105 active:scale-95 transition-all duration-300 ${showBttNow ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none translate-y-2'} focus-visible:outline-2 focus-visible:outline-[#234d38] focus-visible:outline-offset-2" title="${tr("Cuộn lên đầu trang", "Back to top", "返回顶部", "맨 위로", "トップに戻る")}" aria-label="Back to top">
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
            <a href="tel:${esc(hotline.replace(/[^0-9+]/g, ''))}" class="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors">
              <span class="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                ${nbSvg("phone", "size-4 text-emerald-600")}
              </span>
              <span>${tr(`Hotline: ${hotline}`, `Hotline: ${hotline}`, `热线电话：${hotline}`, `핫라인: ${hotline}`, `お電話：${hotline}`)}</span>
            </a>
            <button type="button" onclick="toggleSupportMenu(); navigate('policy')" class="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors text-left cursor-pointer">
              <span class="flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                ${nbSvg("pin", "size-4 text-amber-600")}
              </span>
              <span>${tr("Chính sách & Bản đồ", "Policies & Map", "服务政策与门店地图", "정책 및 매장 위치", "ポリシー・店舗マップ")}</span>
            </button>
            <div class="border-t border-[#f0f3eb] pt-2 mt-1.5 space-y-1">
              <button id="nbEcoModeBtn" type="button" onclick="if(typeof nbToggleEcoMode==='function')nbToggleEcoMode()" aria-pressed="${ecoOn ? "true" : "false"}" data-active="${ecoOn ? "true" : "false"}"
                class="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors text-left cursor-pointer">
                <span class="flex size-7 items-center justify-center rounded-lg bg-[#e8f5e9] text-sm">🌿</span>
                <span data-nb-eco-label>${ecoOn ? tr("Nhẹ: BẬT", "Eco: ON", "节能: 开", "에코: 켜짐", "エコ: ON") : tr("Chế độ Nhẹ", "Eco Mode", "轻量模式", "에코 모드", "エコモード")}</span>
              </button>
              <button id="nbShortcutsFooterBtn" type="button" onclick="if(State.supportOpen)toggleSupportMenu();if(typeof nbToggleShortcutsModal==='function')nbToggleShortcutsModal()"
                class="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#234d38] hover:bg-[#edf4e7] transition-colors text-left cursor-pointer">
                <span class="flex size-7 items-center justify-center rounded-lg bg-[#f4f6f0] text-sm">⌨️</span>
                <span id="nbShortcutsFooterBtnText">${tr("Phím tắt (?)", "Shortcuts (?)", "快捷键 (?)", "단축키 (?)", "ショートカット (?)")}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Nút tròn nổi -->
        <button type="button" onclick="toggleSupportMenu()" class="nb-tactile-btn fixed right-2.5 sm:right-4 ${btnBottom} z-30 ${mobHideForCompare} size-10 sm:size-14 items-center justify-center rounded-full bg-[#234d38] text-white shadow-lg ring-1 ring-white/25 hover:bg-[#193a2a] hover:scale-105 active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-[#234d38] focus-visible:outline-offset-2 cursor-pointer" title="${tr("Hỗ trợ nhanh", "Quick Support", "快速支持", "빠른 지원", "クイックサポート")}" aria-label="Support">
          ${isOpen ? `
            <svg class="size-5 sm:size-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
          ` : `
            ${nbSvg("chat", "size-5 sm:size-6 text-white")}
            <span class="absolute -top-0.5 -right-0.5 flex h-3 w-3 sm:h-3.5 sm:w-3.5">
              <span class="relative inline-flex rounded-full h-3 w-3 sm:h-3.5 sm:w-3.5 bg-[#ea580c] ring-2 ring-white"></span>
            </span>
          `}
        </button>
      `;
      _nbBttShown = null;
    }

    var _nbMobileNavSig = "";
    function renderMobileBottomNav() {
      const box = document.getElementById("nbMobileBottomNav");
      if (!box) return;
      // Tự ẩn khi đang ở giỏ hàng hoặc thanh toán để không đụng thanh tổng tiền
      const hiddenRoutes = ["cart", "checkout"];
      if (hiddenRoutes.includes(State.route)) {
        _nbMobileNavSig = "";
        box.innerHTML = "";
        box.classList.add("hidden");
        return;
      }
      box.classList.remove("hidden");
      const r = State.route;
      const role = NB_AUTH_ROLE;
      const isSeller = !!NB_AUTH_USER && role === "seller";
      const isStaff = !!NB_AUTH_USER && role === "staff";
      const badgeCount = (isSeller || isStaff) ? State.orders.filter(o => o.status === "pending" || o.status === "confirmed").length : State.orders.length;
      const mSig = `${r}|${isSeller ? "seller" : isStaff ? "staff" : "buyer"}|${State.language || "vi"}|${badgeCount}`;
      if (mSig === _nbMobileNavSig && box.childElementCount > 0) return;
      _nbMobileNavSig = mSig;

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
        <nav aria-label="Mobile Navigation" style="background-color: #fafaf5;" class="fixed bottom-0 left-0 right-0 z-40 flex sm:hidden items-center justify-around border-t border-[#234d38]/15 px-1.5 py-1.5 shadow-lg pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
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
      const sellerLoadingView = () => `<div class="mx-auto max-w-xl px-5 py-24 text-center"><div class="inline-flex size-12 items-center justify-center rounded-full bg-[#e5edde] text-[#234d38] mb-4">${nbSvg('leaf', 'size-6 animate-pulse')}</div><p class="text-base font-medium text-[#234d38]">${nbT("Đang tải công cụ quản lý...", "Loading management console...")}</p></div>`;
      const views = {
        shop: renderShop, detail: renderDetail, cart: renderCart, checkout: renderCheckout,
        orders: renderBuyerOrders,
        seller_orders: () => (typeof window.renderSellerOrders === "function" ? window.renderSellerOrders() : sellerLoadingView()),
        seller_settings: () => (typeof window.renderSellerSettings === "function" ? window.renderSellerSettings() : sellerLoadingView()),
        manage: () => (typeof window.renderManage === "function" ? window.renderManage() : sellerLoadingView()),
        health: renderHealth, advice: renderAdvice, account: renderAccount,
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
      nbInitHeroVideoObserver();
      document.querySelectorAll("#nbShopGridArea .nb-reveal-3d").forEach(el => {
        el.classList.add("nb-revealed", "nb-reveal-settled");
      });
      if (typeof nbMeasureScrollCache === "function") nbMeasureScrollCache();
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
    var _nbLastFooterSig = "";
    function nbRefreshFooter() {
      const l = State.language || "vi";
      const s = State.settings || {};
      const sig = `${l}|${s.store_phone || ""}|${s.store_email || ""}|${s.store_address || ""}`;
      if (sig === _nbLastFooterSig) return;
      _nbLastFooterSig = sig;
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
      const phone = s.store_phone || "0987.654.321";
      const email = s.store_email || "hello@nourishbitfe.vn";
      const addr = nbDisplayStoreAddress(s.store_address);
      const elAddr = document.getElementById("footerStoreAddr");
      if (elAddr) elAddr.textContent = addr;
      const elZalo = document.getElementById("footerZaloPhone");
      if (elZalo) elZalo.textContent = phone;
      const elHotline = document.getElementById("footerHotline");
      if (elHotline) elHotline.textContent = phone;
      const elEmail = document.getElementById("footerEmail");
      if (elEmail) elEmail.textContent = email;
      const c = document.getElementById("footerContact");
      if (c) c.textContent = [s.store_phone, s.store_email].filter(Boolean).join(" · ");
    }
