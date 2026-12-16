// ============================================================================
// NourishBitfe Organics — Lazy-Loaded Seller & Staff Core Module
// Loaded sequentially by nbEnsureSellerOps() before features/nb-seller-ops.js
// ============================================================================

// --- Extracted Seller Block 1 (lines 1151-1282) ---
    async function nbLoadIngredients() {
      if (!NB_SUPABASE_READY || NB_AUTH_ROLE !== "seller") return;
      try { State.ingredients = (await nbRpc("nb2_list_ingredients")) || []; }
      catch (e) { console.error("Không tải được nguyên liệu:", e); }
    }

    async function saveIngredientForm(e) {
      e.preventDefault();
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const v = id => (document.getElementById(id).value || "").trim();
      const n = id => {
        const val = Number(v(id) || 0);
        return Number.isFinite(val) && val >= 0 ? val : 0;
      };
      const numIds = ["ing_kcal", "ing_pro", "ing_fat", "ing_carb", "ing_fib", "ing_sug", "ing_sod"];
      if (numIds.some(id => { const raw = v(id); return raw !== "" && (!Number.isFinite(Number(raw)) || Number(raw) < 0); })) {
        showNotice("Các chỉ số dinh dưỡng không được là số âm.", "Nutrition values cannot be negative.", true);
        return;
      }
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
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
          const numCols = ["kcal_100g", "protein_100g", "fat_100g", "carb_100g", "fiber_100g", "sugar_100g", "sodium_100g", "cost_per_kg_vnd"];
          const rows = lines.slice(1).map(l => {
            const vals = parseLine(l);
            const obj = {};
            cols.forEach((c, idx) => { obj[c] = vals[idx] ?? ""; });
            obj.is_verified = /^(true|1|yes|x|co|có)$/i.test(String(obj.is_verified || ""));
            return obj;
          }).filter(r => r.name_vi);
          const hasNeg = rows.some(r => numCols.some(k => r[k] !== undefined && r[k] !== "" && (!Number.isFinite(Number(r[k])) || Number(r[k]) < 0)));
          if (hasNeg) {
            const negCsvMsg = tr(
              "File CSV chứa chỉ số dinh dưỡng hoặc giá vốn âm — vui lòng kiểm tra lại.",
              "CSV contains negative nutrition or cost values — please fix and retry.",
              "CSV 包含负数营养指标或成本，请修正后重试。",
              "CSV에 음수 영양 정보 또는 원가가 포함되어 있습니다. 수정 후 다시 시도해 주세요.",
              "CSVに負の栄養値または原価が含まれています。修正して再試行してください。"
            );
            showNotice(negCsvMsg, negCsvMsg, true);
            input.value = "";
            return;
          }
          const count = await nbRpc("nb2_import_ingredients_csv", { p_rows: rows });
          await nbLoadIngredients();
          renderAll();
          const impMsg = tr(
            `Đã nhập ${count} nguyên liệu từ CSV.`,
            `Imported ${count} ingredients from CSV.`,
            `已从 CSV 导入 ${count} 种原料。`,
            `CSV에서 원재료 ${count}건을 가져왔습니다.`,
            `CSVから原材料 ${count}件をインポートしました。`
          );
          showNotice(impMsg, impMsg);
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      if ((State.recipeRows || []).some(r => !Number.isFinite(Number(r.grams)) || Number(r.grams) <= 0)) {
        const gramsMsg = tr(
          "Khối lượng nguyên liệu trong công thức phải lớn hơn 0.",
          "Recipe ingredient grams must be greater than 0.",
          "配方原料克重必须大于 0。",
          "레시피 원재료 중량(g)은 0보다 커야 합니다.",
          "レシピの原材料重量(g)は0より大きい必要があります。"
        );
        showNotice(gramsMsg, gramsMsg, true);
        return;
      }
      try {
        await nbRpc("nb2_save_product_recipe", { p_product_id: State.recipeProductId, p_items: State.recipeRows });
        State.recipeOpen = false;
        await nbLoadProducts();
        renderAll();
        showNotice("Đã lưu công thức và tự động cập nhật dinh dưỡng món ăn.", "Recipe saved and product nutrition updated.");
      } catch (err) { nbFail(err); }
    }

// --- Extracted Seller Block 2 (lines 5749-6192) ---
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


// --- Extracted Seller Block 3 (lines 6494-6845) ---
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
          <div class="mt-3.5 flex min-w-0 max-w-full flex-wrap items-center gap-2 text-xs border-t border-[#f0f3eb] pt-3">
            <span class="text-[#526348] font-semibold shrink-0">${tr("Theo ca giao:", "By delivery shift:", "按配送时段：", "배송 시간대별:", "配達時間帯別:")}</span>
            <span class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800 leading-snug">
              ${nbSvg('clock', 'size-3.5 inline-block shrink-0')} <span>${tr("Sáng (08:00–10:00)", "Morning (08:00–10:00)", "早间 (08:00–10:00)", "오전 (08:00–10:00)", "午前 (08:00–10:00)")}: <b>${slotMorning}</b> ${tr("đơn", "orders", "单", "건", "件")}</span>
            </span>
            <span class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-emerald-800 leading-snug">
              ${nbSvg('clock', 'size-3.5 inline-block shrink-0')} <span>${tr("Trưa (11:00–13:00)", "Lunch (11:00–13:00)", "午间 (11:00–13:00)", "점심 (11:00–13:00)", "昼 (11:00–13:00)")}: <b>${slotLunch}</b> ${tr("đơn", "orders", "单", "건", "件")}</span>
            </span>
            <span class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 font-semibold text-indigo-800 leading-snug">
              ${nbSvg('clock', 'size-3.5 inline-block shrink-0')} <span>${tr("Chiều tối (17:00–19:00)", "Evening (17:00–19:00)", "晚间 (17:00–19:00)", "저녁 (17:00–19:00)", "夕方・夜 (17:00–19:00)")}: <b>${slotEvening}</b> ${tr("đơn", "orders", "单", "건", "件")}</span>
            </span>
            ${slotOther > 0 ? `
              <span class="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-gray-50 border border-gray-200 px-3 py-1 font-semibold text-gray-700 leading-snug">
                ${nbSvg('box', 'size-3.5 inline-block shrink-0')} <span>${tr("Khác", "Other", "其他", "기타", "その他")}: <b>${slotOther}</b> ${tr("đơn", "orders", "单", "건", "件")}</span>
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
            <input type="number" min="1" max="999" step="1" inputmode="numeric" data-nb-pos-num="1" value="${Number(State.custMinOrders)}" onchange="nbLoadCustomers(this.value)" class="min-h-[42px] w-28 rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-sm">
          </div>
          <div class="flex gap-2">
            <button onclick="nbLoadCustomers(1)" class="min-h-[42px] rounded-full border px-4 py-1.5 text-xs font-semibold ${State.custMinOrders === 1 ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38]"}">${nbT("Tất cả (≥1 đơn)", "All (≥1)")}</button>
            <button onclick="nbLoadCustomers(3)" class="min-h-[42px] rounded-full border px-4 py-1.5 text-xs font-semibold ${State.custMinOrders === 3 ? "border-[#234d38] bg-[#234d38] text-white" : "border-[#dce2d4] bg-white text-[#234d38]"}">${nbSvg('star')} ${nbT("Khách quen (≥3 đơn)", "Regulars (≥3)")}</button>
          </div>
          <div class="flex-1 min-w-[200px]">
            <label class="mb-1 block text-xs font-medium text-[#234d38]">${nbT("Tìm khách hàng", "Search customer")}</label>
            <input id="custSearchInput" value="${esc(State.custSearch)}" oninput="nbDebounceAdminSearch('custSearch', this.value)" placeholder="${nbT("Tên, SĐT hoặc email...", "Name, phone or email...")}" class="min-h-[42px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-sm">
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

// --- Extracted Seller Block 4 (lines 6856-7053) ---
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
        setTimeout(() => { try { ctx.close().catch(() => {}); } catch (_) {} }, 700);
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
          if (document.hidden || State.route !== "seller_orders" || !State.liveOrderWatch) return;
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
      const qty = Math.max(1, Number(addQty) || 10);
      try {
        await nbRpc("nb2_adjust_stock", {
          p_product_id: productId,
          p_kind: "import",
          p_qty: qty,
          p_reason: `Nhập bổ sung nhanh (+${qty})`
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
        showToast(tr(
          `Đã nhập bổ sung +${qty} sản phẩm vào kho!`,
          `Restocked +${qty} items successfully!`,
          `已快速补货 +${qty} 件！`,
          `재고 +${qty}개 빠른 입고 완료!`,
          `在庫を+${qty}点クイック補充しました！`
        ), "success");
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
      <!-- NB_SELLER_ORDERS_TOOLBAR_ANCHOR -->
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
                  <span class="font-medium text-[#234d38]">${pname(p)}</span>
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

// --- Extracted Seller Block 5 (lines 7129-7598) ---
    async function saveStoreSettings(e) {
      e.preventDefault();
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Chỉ chủ cửa hàng mới xem được Cài đặt.", "Only the store owner can access Settings.", true);
        return;
      }
      const v = id => (document.getElementById(id).value || "").trim();
      const fee = Number(v("st_fee")), freeMin = Number(v("st_free")), comm = Number(v("st_comm")), expRaw = Number(v("st_expire_min"));
      if (!Number.isFinite(fee) || fee < 0 || !Number.isFinite(freeMin) || freeMin < 0 || !Number.isFinite(comm) || comm < 0 || comm > 100 || !Number.isFinite(expRaw) || expRaw < 1) {
        showNotice("Vui lòng nhập phí giao, miễn phí giao, hoa hồng (0–100%) và hạn chuyển khoản hợp lệ (không âm).", "Please enter valid non-negative store settings.", true);
        return;
      }
      try {
        await nbRpc("nb2_update_settings", {
          p: {
            shipping_fee: String(Math.round(fee)), free_shipping_min: String(Math.round(freeMin)),
            commission_bps: String(Math.round(comm * 100)),
            store_phone: v("st_phone"), store_email: v("st_email"), store_address: v("st_addr"),
            bank_name: v("st_bank"), bank_account_no: v("st_acc"), bank_account_holder: v("st_holder")
          }
        });
        const expMin = Math.max(1, Math.min(43200, Math.round(expRaw || 1440)));
        await nbRpc("nb2_save_expire_minutes", { p_minutes: expMin });
        await nbLoadSettings();
        renderAll();
        showNotice("Đã lưu cài đặt cửa hàng.", "Store settings saved.");
      } catch (err) { nbFail(err); }
    }

    async function saveCoupon(e) {
      e.preventDefault();
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const v = id => (document.getElementById(id).value || "").trim();
      const code = v("cpn_code").toUpperCase();
      const kind = v("cpn_kind");
      const valNum = Number(v("cpn_value") || 0);
      const minNum = Number(v("cpn_min") || 0);
      const maxStr = v("cpn_max");
      const maxNum = maxStr === "" ? null : Number(maxStr);
      if (!Number.isFinite(valNum) || valNum < 0 || (kind === "percent" && valNum > 100) || !Number.isFinite(minNum) || minNum < 0 || (maxNum !== null && (!Number.isFinite(maxNum) || maxNum < 0))) {
        const cpnErrMsg = tr(
          "Giá trị mã giảm giá (0–100% nếu giảm %), đơn tối thiểu và số lượt tối đa phải hợp lệ (không âm).",
          "Coupon value (0–100% for percent), min order and max uses must be valid non-negative numbers.",
          "优惠券数值（折扣百分比 0–100%）、最低消费与最大次数须为非负有效值。",
          "쿠폰 값(할인율 0–100%), 최소 주문 금액, 최대 사용 횟수는 0 이상의 올바른 값이어야 합니다.",
          "クーポン値（割引率は0〜100%）、最低注文額、最大利用回数は0以上の有効な数値にしてください。"
        );
        showNotice(cpnErrMsg, cpnErrMsg, true);
        return;
      }
      try {
        await nbRpc("nb2_save_coupon", {
          p: {
            code: code, kind: v("cpn_kind"), value: String(valNum), min_subtotal: String(minNum),
            max_uses: maxStr === "" ? "" : String(Math.round(maxNum)), first_order_only: document.getElementById("cpn_first").checked, active: true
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      if (!code) return;
      if (!window.confirm(tr(
        `Xóa mã giảm giá "${code}"?`,
        `Delete coupon "${code}"?`,
        `确定删除优惠码 "${code}"？`,
        `쿠폰 "${code}"을(를) 삭제하시겠습니까?`,
        `クーポン「${code}」を削除しますか？`
      ))) return;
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
      showToast(tr(
        `Đã xóa mã giảm giá ${code}`,
        `Deleted coupon ${code}`,
        `已删除优惠码 ${code}`,
        `쿠폰 ${code} 삭제 완료`,
        `クーポン ${code} を削除しました`
      ), "success");
    }

    async function toggleCoupon(code) {
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const inp = document.getElementById("stf_email");
      const email = (inp.value || "").trim().toLowerCase();
      if (!email) return;
      try {
        await nbRpc("nb2_invite_staff", { p_email: email });
        inp.value = "";
        await nbLoadStaff();
        const invMsg = tr(
          `Đã mời nhân viên ${email}.`,
          `Invited staff ${email}.`,
          `已邀请员工 ${email}。`,
          `직원 ${email}을(를) 초대했습니다.`,
          `スタッフ ${email} を招待しました。`
        );
        showNotice(invMsg, invMsg);
      } catch (err) { nbFail(err); }
    }

    async function revokeStaffEmail(email) {
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      if (!window.confirm(tr(
        `Thu hồi quyền nhân viên của ${email}?`,
        `Revoke staff access for ${email}?`,
        `撤销员工 ${email} 的权限？`,
        `${email}의 직원 권한을 취소하시겠습니까?`,
        `${email} のスタッフ権限を取り消しますか？`
      ))) return;
      try {
        await nbRpc("nb2_revoke_staff", { p_email: email });
        await nbLoadStaff();
        const revMsg = tr(
          `Đã thu hồi quyền của ${email}.`,
          `Revoked ${email}.`,
          `已撤销 ${email} 的权限。`,
          `${email}의 권한을 취소했습니다.`,
          `${email} の権限を取り消しました。`
        );
        showNotice(revMsg, revMsg);
      } catch (err) { nbFail(err); }
    }
    function renderSellerSettings() {
      if (NB_AUTH_ROLE !== "seller") {
        return `<section class="mx-auto w-full max-w-3xl px-5 py-16 text-center text-sm text-red-700">${nbT("Chỉ chủ cửa hàng mới xem được Cài đặt.", "Only the store owner can access Settings.")}</section>`;
      }
      const s = State.settings, b = State.payInfo || {};
      const inp = (id, label, val, extra = "") => `<div><label class="mb-1 block text-xs font-medium">${label}</label><input id="${id}" value="${esc(val ?? "")}" ${extra} class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-4 py-2.5 text-sm"></div>`;
      const kindName = k => ({ percent: tr("Giảm %", "Percent off"), fixed: tr("Giảm tiền", "Fixed amount"), freeship: tr("Miễn phí giao hàng", "Free delivery") }[k] || k);
      return `
    <section class="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <h1 class="text-3xl font-medium text-[#234d38]">${nbT("Cài đặt cửa hàng", "Store settings")}</h1>
      <form onsubmit="saveStoreSettings(event)" class="mt-6 space-y-6 rounded-2xl border border-[#dce2d4] bg-white p-6 sm:p-8">
        <h2 class="text-lg font-semibold text-[#234d38]">${nbSvg('truck')} ${nbT("Giao hàng & hoa hồng", "Delivery & commission")}</h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
          ${inp("st_fee", nbT("Phí giao hàng (₫)", "Delivery fee (₫)"), s.shipping_fee, 'type="number" min="0" step="1000" inputmode="numeric" data-nb-pos-num="1" required')}
          ${inp("st_free", nbT("Miễn phí giao từ (₫)", "Free delivery from (₫)"), s.free_shipping_min, 'type="number" min="0" step="1000" inputmode="numeric" data-nb-pos-num="1" required')}
          ${inp("st_comm", nbT("Hoa hồng sàn (%) cho đơn mới", "Commission (%) for new orders"), (Number(s.commission_bps) / 100).toFixed(2), 'type="number" min="0" max="100" step="0.01" inputmode="decimal" data-nb-pos-num="1" required')}
          <div>
            ${inp("st_expire_min", nbT("Hạn chuyển khoản (phút, mặc định 1440 = 24h)", "Transfer timeout (mins, default 1440 = 24h)"), s.bank_transfer_expire_minutes ?? 1440, 'type="number" min="1" max="43200" step="1" inputmode="numeric" data-nb-pos-num="1" required')}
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
          <div><label class="mb-1 block text-xs font-medium">${nbT("Giá trị", "Value")}</label><input id="cpn_value" type="number" min="0" step="any" inputmode="decimal" data-nb-pos-num="1" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Đơn tối thiểu", "Min order")}</label><input id="cpn_min" type="number" min="0" step="1000" inputmode="numeric" data-nb-pos-num="1" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
          <div><label class="mb-1 block text-xs font-medium">${nbT("Số lượt tối đa", "Max uses")}</label><input id="cpn_max" type="number" min="0" step="1" inputmode="numeric" data-nb-pos-num="1" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm"></div>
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
      if (!Number.isFinite(qty) || qty < 0) {
        showNotice("Số lượng tồn kho không được là số âm.", "Stock quantity cannot be negative.", true);
        return;
      }
      try {
        const after = await nbRpc("nb2_adjust_stock", {
          p_product_id: pid, p_kind: kind, p_qty: Math.round(qty), p_reason: reason
        });
        document.getElementById("stk_reason").value = "";
        await Promise.all([nbLoadProducts(), nbLoadStockLogs()]);
        renderAll();
        const stkMsg = tr(
          `Đã cập nhật tồn kho thành ${after}.`,
          `Stock updated to ${after}.`,
          `库存已更新为 ${after}。`,
          `재고가 ${after}(으)로 업데이트되었습니다.`,
          `在庫を ${after} に更新しました。`
        );
        showNotice(stkMsg, stkMsg);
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
              <input id="stk_qty" type="number" min="0" step="1" inputmode="numeric" data-nb-pos-num="1" required value="1" class="min-h-[44px] w-full rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm">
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
              ${fInp("ing_kcal", "Kcal / 100g", ie.kcal_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_pro", nbT("Đạm (g)", "Protein (g)"), ie.protein_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_fat", nbT("Béo (g)", "Fat (g)"), ie.fat_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_carb", nbT("Tinh bột (g)", "Carbs (g)"), ie.carb_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_fib", nbT("Xơ (g)", "Fiber (g)"), ie.fiber_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_sug", nbT("Đường (g)", "Sugar (g)"), ie.sugar_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
              ${fInp("ing_sod", nbT("Natri (mg)", "Sodium (mg)"), ie.sodium_100g ?? 0, 'type="number" step="any" min="0" inputmode="decimal" data-nb-pos-num="1"')}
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
              <input type="number" min="0.1" step="any" inputmode="decimal" data-nb-pos-num="1" value="${Number(r.grams)}" oninput="if(this.value===''||Number(this.value)>=0)State.recipeRows[${idx}].grams=this.value===''?0:Number(this.value)" class="min-h-[44px] w-28 rounded-xl border border-[#d8dfcf] px-3 py-2 text-sm" placeholder="gram">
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


// --- Extracted Seller Block 6 (lines 7691-8276) ---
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
              ${!(window.NBM2 && window.NBM2.modules && window.NBM2.modules.adminTools) ? `
              <button type="button" onclick="State.sellerReviewsFilter='all';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'all' ? 'border-[#234d38] bg-[#234d38] text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-[#234d38] hover:bg-[#edf2e7]'}">
                ${tr("Tất cả", "All", "全部")} (${list.length})
              </button>
              <button type="button" onclick="State.sellerReviewsFilter='unreplied';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'unreplied' ? 'border-[#ea580c] bg-[#ea580c] text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-[#ea580c] hover:bg-[#fff7ed]'}">
                ${tr("Chưa trả lời", "Unreplied", "未回复")} (${unrepliedCount})
              </button>
              <button type="button" onclick="State.sellerReviewsFilter='low';renderAll()" class="inline-flex min-h-[36px] items-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${filter === 'low' ? 'border-amber-600 bg-amber-600 text-white' : 'border-[#dce2d4] bg-[#f9faf6] text-amber-700 hover:bg-amber-50'}">
                ${tr("1–3 sao", "1–3 stars", "1–3星")} (${list.filter(r => Math.round(Number(r.rating)) <= 3).length})
              </button>` : ""}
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
                      
                      <!-- Đánh giá sao -->
                      <div class="flex items-center gap-2 shrink-0">
                        <span class="font-bold text-amber-600 text-sm">${nbStars(r.rating)} (${Number(r.rating)}/5)</span>
                      </div>
                    </div>

                    <!-- Nội dung nhận xét -->
                    ${r.comment ? `
                      <div class="mt-3 rounded-xl bg-white border border-[#e8ece0] p-3 text-xs sm:text-sm text-[#30382e]">
                        <p class="leading-relaxed">${esc(r.comment)}</p>
                      </div>
                    ` : `<p class="mt-2 text-xs italic text-[#8c9488]">${tr("(Khách không để lại nhận xét chữ)", "(No written comment)", "(无文字评价)")}</p>`}

                    <!-- Vùng kiểm duyệt tách biệt (Xóa đánh giá khách) -->
                    <div class="mt-2.5 flex justify-end">
                      <button type="button" onclick="sellerDeleteCustomerReview('${esc(String(r.id))}', ${r.product_id}, ${r.order_id || 'null'})" class="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer" title="${tr("Xóa đánh giá khách", "Delete customer review", "删除客户评价", "고객 후기 삭제", "顧客レビュー削除")}">
                        ${nbSvg('trash', 'size-3.5')} ${tr("Xóa đánh giá khách", "Delete customer review", "删除客户评价", "고객 후기 삭제", "顧客レビュー削除")}
                      </button>
                    </div>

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
      const num = (id, label, val, step = "any", extra = "") => text(id, label, val === null || val === undefined ? "" : val, `type="number" step="${step}" min="0" inputmode="${step === "1" ? "numeric" : "decimal"}" data-nb-pos-num="1" ${extra}`);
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

      ${expAlerts.length && State.manageTab === "products" ? `<div class="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-6 text-amber-900">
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
            <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
              ${num("ed_serv", nbT("Khẩu phần (g)", "Serving (g)"), e.serving_size_g)}${num("ed_kcal", "Kcal", e.calories_kcal)}${num("ed_pro", nbT("Đạm (g)", "Protein (g)"), e.protein_g)}${num("ed_carb", nbT("Tinh bột (g)", "Carbs (g)"), e.carbohydrate_g)}
              ${num("ed_fat", nbT("Béo (g)", "Fat (g)"), e.fat_g)}${num("ed_fib", nbT("Xơ (g)", "Fiber (g)"), e.fiber_g)}${num("ed_sug", nbT("Đường (g)", "Sugar (g)"), e.sugar_g)}${num("ed_sod", nbT("Natri (mg)", "Sodium (mg)"), e.sodium_mg)}
            </div>
            <div class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              ${text("ed_notes_vi", nbT("Ghi chú dinh dưỡng (VI)", "Nutrition note (VI)"), e.nutrition_notes_vi)}${text("ed_notes_en", nbT("Ghi chú dinh dưỡng (EN)", "Nutrition note (EN)"), e.nutrition_notes_en === e.nutrition_notes_vi ? "" : e.nutrition_notes_en)}
            </div>
          </div>
         <div>
            <h3 class="mb-2 text-sm font-semibold text-[#234d38]">${nbT("Xuất xứ, hạn dùng, bảo quản", "Origin, shelf life, storage")}</h3>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              ${text("ed_origin_vi", nbT("Xuất xứ / nguồn nguyên liệu (VI)", "Origin (VI)"), e.origin_vi)}
              ${text("ed_origin_en", nbT("Xuất xứ (EN)", "Origin (EN)"), e.origin_en === e.origin_vi ? "" : e.origin_en)}
              ${num("ed_shelf", nbT("Hạn dùng (ngày)", "Shelf life (days)"), e.shelf_life_days, "1", 'oninput="nbSyncExpiryDate()"')}
              ${text("ed_mfg_date", nbT("Ngày sản xuất", "Manufactured date"), e.manufactured_at || "", 'type="date" onchange="nbSyncExpiryDate()"')}
              ${text("ed_exp_date", nbT("Ngày hết hạn (để trống nếu không có)", "Expiry date (optional)"), e.expires_at || "", 'type="date"')}
              ${num("ed_near_days", nbT("Ngưỡng sắp hết hạn (ngày)", "Near-expiry threshold (days)"), e.near_expiry_days ?? 2, "1")}
              ${num("ed_near_pct", nbT("% giảm giá khi sắp hết hạn", "Near-expiry discount (%)"), e.near_expiry_discount_pct ?? 20, "1", 'max="100"')}
              <label class="sm:col-span-2 inline-flex min-h-[44px] items-center gap-2 text-xs cursor-pointer"><input id="ed_near_enabled" type="checkbox" class="size-4" ${e.near_expiry_discount_enabled !== false ? "checked" : ""}> ${nbT("Tự động giảm giá khi sắp hết hạn", "Enable automatic near-expiry discount")}</label>
              ${text("ed_stor_vi", nbT("Hướng dẫn bảo quản (VI)", "Storage (VI)"), e.storage_vi, "", "sm:col-span-2")}${text("ed_stor_en", nbT("Bảo quản (EN)", "Storage (EN)"), e.storage_en === e.storage_vi ? "" : e.storage_en)}
            </div>
          </div>
          <fieldset class="rounded-xl border border-[#ecd9b0] bg-[#fbf5e4] p-4">
            <legend class="px-2 text-sm font-semibold text-[#6b5320]">${nbSvg('warn')} ${nbT("Khai báo chất gây dị ứng của sản phẩm (hiển thị cho khách mua)", "Product Allergen Declaration (shown to buyers)", "商品过敏原声明（向买家展示）", "상품 알레르기 유발 성분 표시 (구매자 노출)", "商品のアレルゲン表示（購入者向け）")}</legend>
            <p class="mb-2 text-xs text-[#6b5320]/90">${nbT("Lưu ý: Đây là thông tin thành phần dị ứng của món ăn đang bán, KHÔNG phải hồ sơ dị ứng cá nhân của bạn.", "Note: This declares allergens in the dish being sold, NOT your personal allergy profile.", "提示：此处用于声明在售餐品的致敏成分，而非您的个人过敏档案。", "참고: 판매 중인 메뉴의 알레르기 성분 표시이며 개인 알레르기 프로필이 아닙니다.", "注意：これは販売商品のアレルゲン情報であり、ご自身の個人設定ではありません。")}</p>
            <label class="mb-3 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[#6b5320]"><input id="ed_al_declared" type="checkbox" ${declared ? "checked" : ""} class="size-4"> ${nbT("Tôi đã kiểm tra thành phần và XÁC NHẬN danh sách bên dưới (không tick: hệ thống chỉ đoán tự động từ chữ trong thành phần, có thể sai)", "I checked the recipe and CONFIRM the list below (unchecked: the system only guesses from the ingredient text and may be wrong)")}</label>
            <div class="flex flex-wrap gap-2">${Object.entries(NB_ALLERGENS).map(([k, a]) => `<label class="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#dccb97] bg-white px-3.5 py-2 text-xs"><input type="checkbox" class="ed_allergen size-4" value="${k}" ${(declared ? e.allergens_declared : nbAllergens(e)).includes(k) ? "checked" : ""}> ${esc(tr(a.vi, a.en, a.zh, a.ko, a.ja))}</label>`).join("")}</div>
          </fieldset>
          <label class="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm"><input id="ed_active" type="checkbox" class="size-4" ${e.is_active !== false ? "checked" : ""}> ${nbT("Đang bán (hiện trên cửa hàng)", "Active (visible in the shop)")}</label>
          <button type="submit" class="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#234d38] px-6 py-3 text-sm font-semibold text-white hover:bg-[#173a29] transition-colors">${nbT("Lưu sản phẩm", "Save product")}</button>
        </form>` : ""}

      <!-- Tìm kiếm & Bộ lọc nhanh cho Seller -->
      <div class="mt-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-[#dce2d4] bg-[#f7f9f4] p-3.5">
        <div class="relative flex-1">
          <input type="search" id="manageSearchInput" value="${esc(State.manageSearch || '')}" oninput="nbDebounceAdminSearch('manageSearch', this.value)" placeholder="${nbT("Tìm sản phẩm theo tên...", "Search products by name...", "按商品名称搜索...")}" class="w-full rounded-full border border-[#d8dfcf] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#234d38] focus:border-[#234d38] focus:outline-hidden">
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
          <article class="flex flex-col gap-4 rounded-2xl border ${State.lastUpdatedProductId === p.id ? 'nb-flash-updated ring-2 ring-emerald-500/50' : 'border-[#dce2d4]'} bg-white p-5 transition-all min-w-0">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between min-w-0">
            <div class="flex items-center gap-4 min-w-0">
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
            </div>
            ${State.quickPriceEditId === p.id && NB_AUTH_ROLE === "seller" ? `
              <form onsubmit="saveQuickProductPrice(event, ${p.id})" class="w-full rounded-2xl border border-[#ea580c]/30 bg-[#fffaf5] p-3.5 flex flex-wrap items-end gap-3">
                <div class="flex-1 min-w-[130px]">
                  <label class="block text-[11px] font-semibold text-[#526348] mb-1">${tr("Giá bán (₫) *", "Sale price (₫) *", "售价 (₫) *", "판매가 (₫) *", "販売価格 (₫) *")}</label>
                  <input id="qp_price_${p.id}" type="number" min="0" step="1000" inputmode="numeric" data-nb-pos-num="1" value="${p.price_vnd}" required class="min-h-[40px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-xs font-bold text-[#ea580c]">
                </div>
                <div class="flex-1 min-w-[130px]">
                  <label class="block text-[11px] font-semibold text-[#526348] mb-1">${tr("Giá vốn (₫) *", "Cost price (₫) *", "成本价 (₫) *", "원가 (₫) *", "原価 (₫) *")}</label>
                  <input id="qp_cost_${p.id}" type="number" min="0" step="1000" inputmode="numeric" data-nb-pos-num="1" value="${State.productCosts[String(p.id)] || 0}" required class="min-h-[40px] w-full rounded-xl border border-[#d8dfcf] bg-white px-3 py-1.5 text-xs font-bold text-[#234d38]">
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const p = State.products.find(x => x.id === productId);
      if (!p) return;
      const newPrice = Number((document.getElementById(`qp_price_${productId}`) || {}).value);
      const newCost = Number((document.getElementById(`qp_cost_${productId}`) || {}).value);
      if (!Number.isFinite(newPrice) || newPrice < 0 || !Number.isFinite(newCost) || newCost < 0) {
        showNotice("Giá bán và giá vốn không được là số âm.", "Sale price and cost price cannot be negative.", true);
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
      setVal("ed_model_3d_url", src.model_3d_url || "");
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const val = id => ((document.getElementById(id) || {}).value || "").trim();
      const num = id => val(id) !== "" ? Number(val(id)) : null;
      const nonNegIds = ["ed_price", "ed_orig", "ed_stock", "ed_cost", "ed_serv", "ed_kcal", "ed_pro", "ed_carb", "ed_fat", "ed_fib", "ed_sug", "ed_sod", "ed_shelf", "ed_near_days", "ed_near_pct"];
      if (nonNegIds.some(id => { const raw = val(id); return raw !== "" && (!Number.isFinite(Number(raw)) || Number(raw) < 0); })) {
        showNotice("Giá, tồn kho, dinh dưỡng và hạn dùng không được là số âm.", "Price, stock, nutrition and shelf-life values cannot be negative.", true);
        return;
      }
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
      if (model3d && !/^(?:https:\/\/|\.\/assets\/.+\.(?:glb|gltf)(?:[?#].*)?$)/i.test(model3d)) {
        showNotice("Link mô hình 3D phải bắt đầu bằng https:// hoặc ./assets/*.glb", "3D Model URL must start with https:// or ./assets/*.glb", true);
        return;
      }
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
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      const p = State.products.find(x => x.id === id);
      if (!p) return;
      try { await nbRpc("nb2_set_product_active", { p_id: id, p_active: !p.is_active }); await nbLoadProducts(); renderAll(); }
      catch (err) { nbFail(err); }
    }

    async function importSampleProducts() {
      if (NB_AUTH_ROLE !== "seller") {
        showNotice("Bạn không có quyền thực hiện thao tác này.", "You do not have permission.", true);
        return;
      }
      try {
        const n = await nbRpc("nb2_import_products", { p: INITIAL_PRODUCTS.map(({ id, ...rest }) => rest) });
        await nbLoadProducts(); renderAll();
        const sampleMsg = tr(
          `Đã nạp ${n} sản phẩm mẫu. Hãy kiểm tra giá, tồn kho và số liệu dinh dưỡng trước khi bán.`,
          `Imported ${n} starter products. Verify prices, stock and nutrition before selling.`,
          `已导入 ${n} 件示例商品。开售前请核对价格、库存和营养数据。`,
          `샘플 상품 ${n}개를 불러왔습니다. 판매 전 가격, 재고, 영양 정보를 확인해 주세요.`,
          `サンプル商品 ${n}点をインポートしました。販売前に価格・在庫・栄養情報をご確認ください。`
        );
        showNotice(sampleMsg, sampleMsg);
      } catch (err) { nbFail(err); }
    }


// --- Extracted Seller Block 7 (lines 8675-8712) ---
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


window.__nbSellerCoreLoaded = true;
