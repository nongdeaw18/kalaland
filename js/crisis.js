function performIdentityRebirth() {
  if (!p) return;
  const keepName = p.name || "ผู้เล่น";
  const keepBadge = p.badge || "";
  const keepAvatar = p.playerAvatar || "";
  const keepGender = p.gender || "female";
  const keepBody = p.bodyType || "female";
  const keepStatType = p.statType || "female";
  const keepIncBonus = p.incomeBonusPct;
  const keepTrack = p.startTrack || "";
  const keepPvp = p.pvp ? structuredClone(p.pvp) : null;
  const keepPvpTitle = p.pvpTitle || "";
  const keepDay = Math.max(1, Number(p.day || 1));
  const rebirths = Number(p.rebirthCount || 0) + 1;
  const base = typeof fresh === "function" ? fresh(keepName) : p;
  p = {
    ...base,
    name: keepName,
    badge: keepBadge,
    playerAvatar: keepAvatar,
    gender: keepGender,
    bodyType: keepBody,
    statType: keepStatType,
    incomeBonusPct: keepIncBonus,
    startTrack: keepTrack,
    day: keepDay,
    cash: 5000,
    energy: 60,
    risk: 0,
    arrests: 0,
    strikes: 0,
    done: 0,
    ev: "dm",
    played: false,
    rebirthCount: rebirths,
  };
  if (keepPvp) p.pvp = keepPvp;
  if (keepPvpTitle) p.pvpTitle = keepPvpTitle;
  p.note = "🪪 เปลี่ยนเลขบัตร ปชช. & เริ่มชีวิตใหม่สำเร็จ (รอบที่ " + rebirths + ") · เงินตั้งต้น +5,000 K$ · ประวัติสะอาด 0%";
  if (typeof modal !== "undefined" && modal.open) modal.close();
  if (typeof save === "function") save();
  if (typeof render === "function") render();
  if (typeof sound === "function") sound("lottery");
}
function dismissIdentityRebirth() {
  if (typeof modal !== "undefined" && modal.open) modal.close();
  if (p) {
    p.done = 0;
    p.note = "⚔️ ตัดสินใจกัดฟันสู้ต่อ! (สามารถเปลี่ยนบัตร ปชช. เริ่มใหม่ได้เมื่อวิกฤตครั้งถัดไป)";
  }
  if (typeof save === "function") save();
  if (typeof render === "function") render();
}
function openIdentityRebirthModal(reasonTitle, reasonDesc, mustRebirth = false) {
  if (typeof show !== "function") return;
  show(
    "🪪 เปลี่ยนบัตร ปชช. & เริ่มชีวิตใหม่",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(14,20,42,.58),rgba(8,12,26,.95)),url(\'assets/pvp/room_gov_state.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:12px;border:1.5px solid #fde047;">' +
      '<div class="pvpInfoCard" style="margin-bottom:10px;border-color:rgba(248,113,113,.55);">' +
        '<strong style="color:#fca5a5;font-size:15px;">' + esc(reasonTitle || "⚠️ สถานการณ์ชีวิตวิกฤต") + '</strong>' +
        '<div style="font-size:12.5px;color:#f1f5f9;margin-top:5px;line-height:1.5;">' + esc(reasonDesc || "") + '</div>' +
      '</div>' +
      '<div class="pvpInfoCard" style="margin-bottom:10px;border-color:rgba(253,224,71,.55);">' +
        '<strong style="color:#fde68a;">🌅 ชีวิตมันเริ่มต้นใหม่ได้เสมอ!</strong>' +
        '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;line-height:1.5;">เราสามารถ<b>เปลี่ยนเลขบัตรประชาชน ลบประวัติคดี/หนี้ทั้งหมด</b> และรีเซ็ตของในชีวิตของคุณให้ไปเริ่มต้นใหม่ด้วยเงินตั้งต้น <b>5,000 K$</b> (ชื่อไอดี รูปโปรไฟล์ และแต้ม PvP ยังอยู่ครบ)</div>' +
      '</div>' +
      '<div class="pvpTwoBtn">' +
        (mustRebirth
          ? button("🚪 กลับหน้าล็อกอิน", "modal.close();if(typeof confirmLeaveGame==='function')confirmLeaveGame()", false, "")
          : button("⚔️ กัดฟันเล่นต่อ", "dismissIdentityRebirth()", false, "")) +
        button("🪪 เปลี่ยนบัตร ปชช. & เริ่มชีวิตใหม่", "performIdentityRebirth()", false, "gold") +
      '</div>' +
      (!mustRebirth ? '<div style="margin-top:8px;">' + button("🚪 กลับหน้าล็อกอิน", "modal.close();if(typeof confirmLeaveGame==='function')confirmLeaveGame()", false, "") + '</div>' : '') +
    '</div>'
  );
}
function finish(n = 0) {
  if (!p) return false;
  p.done = 0;
  const msg = n ? (cfg?.ends?.[n - 1] || "สถานการณ์ชีวิตเข้าขั้นวิกฤต") : "คุณได้พบกับจุดเปลี่ยนของชีวิต";
  p.note = "🪪 " + msg;
  setTimeout(() => openIdentityRebirthModal("⚠️ วิกฤตชีวิตในกะลาแลนด์", msg, false), 120);
  return false;
}
function applyRepeatPrisonPenalty() {
  const peak = Math.max(Number(p.peakCash || 0), Number(p.cash || 0), 20000);
  p.peakCash = peak;
  const halfLoss = Math.round(peak * 0.5);
  p.day += 20;
  p.cash = Math.min(-halfLoss, Math.round((p.cash || 0) - halfLoss));
  p.prisonDebtActive = true;
  p.wealthFreezeUntil = p.day + 10;
  p.riskDoubleUntil = p.day + 15;
  p.risk = 25;
  p.ev = "dm";
  p.played = true;
  p.next = Date.now() + period();
  p.note = "⛓️ เข้าเรือนจำ (โดนจับครั้งที่ " + p.arrests + ") · +20 วัน · เงินติดลบ " + num(p.cash) + " K$ · แช่แข็งมั่งคั่ง 10 วัน · เสี่ยงรีเซ็ต 25% (×2 นาน 15 วัน)";
  if (typeof save === "function") save();
  if (typeof openRepeatPrisonModal === "function") {
    setTimeout(() => openRepeatPrisonModal(peak, p.cash), 120);
  }
}
function check() {
  if (!p) return;
  if (p.done) p.done = 0;
  if ((p.cash || 0) > (p.peakCash || 0)) p.peakCash = p.cash;
  if (p.prisonDebtActive && p.cash >= 0) delete p.prisonDebtActive;
  // 30-day Civil Lawsuit before Bankruptcy when cash < 0
  if (p.cash < 0) {
    if (!p.civilSuitStart) {
      p.civilSuitStart = p.day;
      p.note = (p.note ? p.note + " · " : "") + "⚖️ เงินสดติดลบ! เริ่มนับคดีแพ่ง 30 วันก่อนถูกฟ้องล้มละลาย (รีบหาเงินให้ ≥ 0 K$)";
    } else if (p.day - p.civilSuitStart >= 30 && p.civilSuitPromptDay !== p.day) {
      p.civilSuitPromptDay = p.day;
      setTimeout(() => openIdentityRebirthModal("⚖️ ศาลสั่งล้มละลาย (คดีแพ่งครบ 30 วัน)", "เงินสดติดลบต่อเนื่องเกิน 30 วัน (ยอดปัจจุบัน " + num(p.cash) + " K$) ศาลมีคำสั่งฟ้องล้มละลายแล้ว คุณต้องการเปลี่ยนบัตร ปชช. เริ่มชีวิตใหม่ หรือจะกัดฟันสู้ต่อ?", false), 150);
    }
  } else if (p.civilSuitStart) {
    delete p.civilSuitStart;
    delete p.civilSuitPromptDay;
  }
  // Energy <= 0 -> Emergency Hospital (No Game Over, +2 days, ❤️ 35, lose 1 connection)
  if (p.energy <= 0) {
    const hCost = Math.min(Math.max(0, p.cash || 0), 1500);
    p.cash -= hCost;
    p.day += 2;
    p.energy = 35;
    let lostConnTxt = "";
    if (Array.isArray(p.lovers) && p.lovers.length > 0) {
      const dropId = p.lovers[Math.floor(Math.random() * p.lovers.length)];
      const dropName = p.links?.[dropId]?.name || "คนคุ้นเคย";
      if (typeof removePartner === "function") removePartner(dropId);
      else p.lovers = p.lovers.filter((x) => x !== dropId);
      lostConnTxt = " · 💔 เสีย Connection: " + dropName;
    }
    p.note = "🏥 อดทนหมด! ถูกหามส่งโรงพยาบาลฉุกเฉิน (+2 วัน · ฟื้น ❤️ 35" + (hCost ? " · ค่ารักษา −" + num(hCost) + " K$" : "") + lostConnTxt + ")";
  }
  if (p.strikes >= 3) {
    p.strikes = 0;
    const fCost = Math.min(Math.max(0, p.cash || 0), 1500);
    p.cash -= fCost;
    p.note = (p.note ? p.note + " · " : "") + "👗 ผิดชุดครบ 3 ครั้ง · โดนปรับ −" + num(fCost) + " K$ (รีเซ็ตใบเตือน)";
  }
  if (p.risk >= 100 && cfg.events.jail?.[0]) {
    if (p.ev !== "jail") {
      p.arrests = (p.arrests || 0) + 1;
      if (p.arrests >= 10) {
        p.risk = 0;
        p.ev = "dm";
        p.played = true;
        p.note = "⛓️ โดนจับครบ 10 ครั้ง! ประวัติคดีเต็ม ต้องเปลี่ยนบัตร ปชช. เริ่มชีวิตใหม่";
        setTimeout(() => openIdentityRebirthModal("⛓️ โดนจับครบ 10 ครั้ง · ประวัติอาชญากรรมเต็ม!", "คุณถูกดำเนินคดีครบ 10 ครั้งแล้ว จำเป็นต้องเปลี่ยนเลขบัตรประชาชนเพื่อล้างประวัติและเริ่มต้นชีวิตใหม่", true), 120);
        return;
      }
      const prisonThreshold = (p.day || 1) <= 30 ? 7 : 5;
      if (p.arrests >= prisonThreshold) {
        applyRepeatPrisonPenalty();
        return;
      }
    }
    p.ev = "jail";
    p.played = false;
  }
}
function release(days, cost, risk = 35) {
  if (p.ev !== "jail" || p.cash < cost) return;
  const mustCourt = p.arrests === 5;
  const actualDays = mustCourt ? Math.max(10, days) : days;
  p.cash -= cost;
  p.risk = risk;
  p.played = true;
  p.ev = "dm";
  p.note = (mustCourt ? "คุณต้องไปขึ้นศาลและเคลียร์คดี · เสีย " : "พ้นการควบคุม · ข้าม ") + actualDays + " วัน";
  for (let i = 0; i < actualDays; i++) advance(false, true);
  p.note = (mustCourt ? "คุณต้องไปขึ้นศาลและเคลียร์คดี · เสีย " : "พ้นการควบคุม · ข้าม ") + actualDays + " วัน";
  p.next = Date.now() + period();
  render();
}
function escapeCase(fake) {
  let cost = fake ? 65000 : 95000;
  if (p.escaped || p.cash < cost || p.ev !== "jail") return;
  p.escaped = true;
  p.lovers = fake ? p.lovers.slice(Math.ceil(p.lovers.length * 0.6)) : [];
  if(typeof syncPartners==="function")syncPartners();
  if (!fake) p.penalty = 0.65;
  release(0, cost, 0);
}
