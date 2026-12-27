let bizCatalog = null;
fetch("data/business-data.json?v=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((d) => { if (d) bizCatalog = d; }).catch(() => {});

const BIZ_FALLBACK = {
  businesses: [
    { id: "amulet_shop", name: "สำนักอาจารย์ดังและวัตถุมงคล", track: "ความเชื่อ", price: 15000, income: 2200, reqPartnerLv: 0, heat: 0, img: "assets/businesses/amulet_shop.jpg" },
    { id: "tutor_hub", name: "สถาบันกวดวิชาและใบเซอร์สายด่วน", track: "บริษัท", price: 18000, income: 2600, reqPartnerLv: 1, heat: 0, img: "assets/businesses/tutor_hub.jpg" },
    { id: "cafe_studio", name: "สตูดิโอไลฟ์สดและปั่นกระแส", track: "สื่อและกระแสสังคม", price: 22000, income: 3200, reqPartnerLv: 1, heat: 1, img: "assets/businesses/cafe_studio.jpg" },
    { id: "online_shop", name: "โกดังรับเหมาและขนส่งล็อตพิเศษ", track: "ช่างและผู้รับเหมา", price: 35000, income: 4800, reqPartnerLv: 2, heat: 3, img: "assets/businesses/online_shop.jpg" },
    { id: "beauty_clinic", name: "คลินิกความงามและสูตรลับเฉพาะ", track: "บริษัท", price: 42000, income: 5600, reqPartnerLv: 3, heat: 1, img: "assets/businesses/beauty_clinic.jpg" },
    { id: "media_agency", name: "เพจข่าวดังและเอเจนซี่คุมกระแส", track: "สื่อและกระแสสังคม", price: 48000, income: 6800, reqPartnerLv: 3, heat: 2, img: "assets/businesses/media_agency.jpg" },
    { id: "fortune_pavilion", name: "ตำหนักพยากรณ์และพิธีแก้กรรม", track: "ความเชื่อ", price: 52000, income: 7200, reqPartnerLv: 4, heat: 1, img: "assets/businesses/fortune_pavilion.jpg" },
    { id: "night_lounge", name: "เลานจ์ VIP และห้องรับรองผู้ใหญ่", track: "เจ้าหน้าที่รัฐ", price: 58000, income: 8400, reqPartnerLv: 4, heat: 5, img: "assets/businesses/night_lounge.jpg" },
    { id: "grey_finance", name: "บริษัทเคลียร์บัญชีและสินเชื่อดอกลอย", track: "ทุนเทาและโลกมืด", price: 78000, income: 11200, reqPartnerLv: 5, heat: 7, img: "assets/businesses/grey_finance.jpg" },
    { id: "underground_casino", name: "เครือข่ายเว็บพนันและบ่อนครบวงจร", track: "ทุนเทาและโลกมืด", price: 110000, income: 16000, reqPartnerLv: 6, heat: 10, img: "assets/businesses/underground_casino.jpg" }
  ],
  offers: [
    { id: 50001, npc: 7, img: "assets/npcs/35.webp", name: "แอดมินเพจดัง · ปั่นกระแส", ask: "ช่วยโปรโมทแคมเปญลับยอดวิวพุ่ง เดี๋ยวแบ่งเปอร์เซ็นต์ให้", rate: 1800, risk: 2, track: "สื่อและกระแสสังคม" },
    { id: 50002, npc: 1, img: "assets/npcs/51.webp", name: "ผู้จัดการฝ่ายจัดซื้อ · ดีลบริษัท", ask: "มีงานซัพพลายเออร์ด่วน แค่เซ็นรับรองก็รับค่าคอมทันที", rate: 2100, risk: 1, track: "บริษัท" },
    { id: 50003, npc: 12, img: "assets/npcs/71.webp", name: "หมอดูไพ่ยิปซี · สายศรัทธา", ask: "ชวนเปิดเพจดูดวงและปล่อยเครื่องรางรุ่นลิมิเต็ด", rate: 2400, risk: 2, track: "ความเชื่อ" },
    { id: 50004, npc: 8, img: "assets/npcs/12.webp", name: "ผู้รับเหมาใหญ่ · งานประมูล", ask: "มีงานยื่นซองประมูลพื้นที่ ขอคนช่วยประสานเอกสารหน้างาน", rate: 3800, risk: 6, track: "ช่างและผู้รับเหมา" },
    { id: 50005, npc: 0, img: "assets/npcs/face_01.png", name: "หัวหน้าฝ่าย · ประสานโครงการ", ask: "ช่วยเร่งเอกสารอนุมัติงบประมาณ เดี๋ยวมีค่าน้ำชาตอบแทน", rate: 3400, risk: 4, track: "เจ้าหน้าที่รัฐ" },
    { id: 50006, npc: 10, img: "assets/npcs/46.webp", name: "เจ้ามือรายใหญ่ · สายทุนเทา", ask: "ชวนถือหุ้นเว็บพนันและสายหมุนเงินนอกระบบ กำไรเน้นๆ", rate: 4500, risk: 10, track: "ทุนเทาและโลกมืด" }
  ]
};

const MAX_OWNED_BIZ = 5;
const bizData = () => bizCatalog || BIZ_FALLBACK;
let focusedBizOffer = null;

function bizState() {
  p.biz ??= {
    active: false,
    owned: [],
    levels: {},
    spies: {},
    discounts: {},
    progress: 0,
    heat: 0,
    govFavor: 0,
    rouletteDay: 0,
    rouletteLeft: 0,
    date: 0,
    offers: [],
    answers: {},
    paid: [],
  };
  p.biz.progress ??= 0;
  p.biz.levels ??= {};
  p.biz.bubbleCount ??= 0;
  if (p.biz.date !== p.day) {
    p.biz.date = p.day;
    p.biz.answers = {};
    const pool = typeof shuffleArray === "function" ? shuffleArray(bizData().offers) : [...bizData().offers];
    p.biz.offers = pool.slice(0, 4).map((o) => ({
      ...o,
      rate: Math.round((o.rate * (0.9 + rand(25) / 100)) / 50) * 50,
    }));
  }
  return p.biz;
}

function isBizMode() {
  return !!(p?.biz?.active);
}

function toggleBusinessMode() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const b = bizState();
  b.active = !b.active;
  focusedDM = null;
  focusedLoan = false;
  focusedBizOffer = null;
  p.note = b.active ? "เข้าสู่โหมดทำธุรกิจ · รับงานเพื่อสะสม % เข้าซื้อกิจการ" : "กลับสู่โหมดรับงาน DM แล้ว";
  render();
}

const BIZ_TRACK_ALIAS = {
  "gov_state": "เจ้าหน้าที่รัฐ",
  "corp": "บริษัท",
  "craft_contractor": "ช่างและผู้รับเหมา",
  "media_trend": "สื่อและกระแสสังคม",
  "faith": "ความเชื่อ",
  "grey_under": "ทุนเทาและโลกมืด",
  "สายลุย": "ทุนเทาและโลกมืด",
  "ท้องถิ่นและอิทธิพล": "เจ้าหน้าที่รัฐ",
  "ธุรกิจและบันเทิง": "สื่อและกระแสสังคม",
  "วิชาการ": "บริษัท",
  "มูและความเชื่อ": "ความเชื่อ",
  "ธุรกิจมืด": "ทุนเทาและโลกมืด",
  "ธุรกิจสีเทา": "ช่างและผู้รับเหมา",
  "ธุรกิจบันเทิง": "สื่อและกระแสสังคม",
  "ธุรกิจวิชาการ": "บริษัท",
  "ธุรกิจความเชื่อ": "ความเชื่อ",
};

function normalizeBizTrack(track) {
  return BIZ_TRACK_ALIAS[track] || track;
}

function bizPartnerInfo(track, reqLv) {
  const norm = normalizeBizTrack(track);
  const matches = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({ j, c: typeof career === "function" ? career(j) : null, lv: typeof lv === "function" ? lv(j) : 0 }))
    .filter((x) => x.c && normalizeBizTrack(x.c.track) === norm);
  const bestLv = matches.length ? Math.max(...matches.map((x) => x.lv)) : -1;
  const ok = matches.length > 0 && bestLv >= reqLv;
  return { ok, track: norm, hasTrack: matches.length > 0, bestLv, count: matches.length };
}

function hasMaxPoliceLover() {
  return (p.lovers || []).some((j) => {
    const l = p.links?.[j];
    const c = typeof career === "function" ? career(j) : null;
    const lvl = typeof lv === "function" ? lv(j) : 0;
    return l && !l.away && l.kind === "lover" && c && /ตำรวจ/.test(c.name || "") && lvl >= 8;
  });
}

function bizUpgradeReqLv(curLvl) {
  return Math.min(8, curLvl * 2);
}

function greyDarkPartnerBestLv() {
  const matches = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({ c: typeof career === "function" ? career(j) : null, lv: typeof lv === "function" ? lv(j) : 0 }))
    .filter((x) => x.c && ["ธุรกิจสีเทา", "ธุรกิจมืด"].includes(normalizeBizTrack(x.c.track)));
  return matches.length ? Math.max(...matches.map((x) => x.lv)) : -1;
}

const RISK_BROKER_TIERS = [
  { name: "1. จ่ายส่วยเคลียร์พื้นที่", desc: "ยื่นซองให้คนคุมพื้นที่ ช่วยปิดตาข้างหนึ่งและกลบข่าวเงียบ", cost: 1500, reqLv: 1, riskDrop: 12, heatDrop: 5 },
  { name: "2. ดีลลับกับรัฐบาล", desc: "วิ่งเต้นผ่านสายในรัฐ ช่วยลบชื่อออกจากบัญชีเฝ้าระวัง", cost: 4000, reqLv: 3, riskDrop: 25, heatDrop: 12 },
  { name: "3. แบล็กเมลผู้มีอำนาจ", desc: "ใช้ข้อมูลลับบีบฝ่ายตรงข้ามให้ถอยและหยุดขุดคุ้ยเรื่องของคุณ", cost: 8500, reqLv: 5, riskDrop: 45, heatDrop: 22 },
  { name: "4. ล้างประวัติระดับสูง", desc: "ดีลลับระดับบิ๊ก เคลียร์แฟ้มข้อมูลและร่องรอยทั้งหมดให้สะอาด", cost: 15000, reqLv: 7, riskDrop: 75, heatDrop: 35 },
];

const RISK_BROKER_NPCS = [
  "assets/items/helper_risk_broker.png",
  "assets/pvp/npc_mole.jpg",
  "assets/pvp/npc_bribe.jpg",
  "assets/pvp/npc_eliminate.jpg",
];
function riskBrokerModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  p.riskCoupons ??= [0, 0, 0, 0];
  const bestLv = greyDarkPartnerBestLv();
  const statusLine = bestLv >= 0
    ? "Connection ทุนเทา/โลกมืดสูงสุด: +" + bestLv
    : "สามารถซื้อเก็บเป็นคูปองไว้ล่วงหน้าได้ทุกแพ็กเกจ";
  const cardsHtml = RISK_BROKER_TIERS.map((t, i) => {
    const ownedCnt = Number(p.riskCoupons[i] || 0);
    const hasNeed = (p.risk || 0) > 0 || (bizState().heat || 0) > 0;
    const locked = bestLv < t.reqLv && t.reqLv > 0;
    const canBuy = !locked && p.cash >= t.cost;
    const canUse = ownedCnt > 0 && hasNeed;
    const emTxt = canUse
      ? "✅ ใช้คูปองฟรี (มี " + ownedCnt + ")"
      : (locked ? "🔒 ต้อง Connection +" + t.reqLv : num(t.cost) + " K$" + (ownedCnt ? " (เก็บ " + ownedCnt + ")" : ""));
    const act = canUse ? ("useRiskCoupon(" + i + ")") : ("buyRiskService(" + i + ")");
    return '<button type="button" class="pvpFloatBubble ' + (i === 3 ? "buffBubble" : "actionBubble") + '" style="animation-delay:' + (i * 0.16).toFixed(2) + 's" onclick="' + act + '" ' + (!canUse && !canBuy ? "disabled" : "") + '>' +
      '<img src="' + esc(RISK_BROKER_NPCS[i % RISK_BROKER_NPCS.length]) + '" alt="">' +
      '<span><b>' + esc(t.name) + '</b><small>⚠️ −' + t.riskDrop + '% · 😈 −' + t.heatDrop + '%</small><em>' + esc(emTxt) + '</em></span></button>';
  }).join("");
  show(
    "🕶️ นายหน้าเคลียร์เสี่ยง",
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,12,26,.48),rgba(8,12,26,.92)),url(\'assets/pvp/room_grey_under.jpg\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">' +
      '<div class="pvpInfoCard" style="margin-bottom:8px;"><b>🕶️ เคลียร์เสี่ยง & ล้างประวัติ</b><br><small>' + esc(statusLine) + ' · ⚠️ ปัจจุบัน ' + p.risk + '% · 😈 ' + (bizState().heat || 0) + '%</small></div>' +
      '<div class="pvpSectionLbl" style="margin:6px 0;">🟡 แตะเลือกแพ็กเกจ (ถ้า ⚠️ 0% จะเก็บเป็นคูปองไว้ใช้ทีหลัง)</div>' +
      '<div class="pvpBubbleGrid">' + cardsHtml + '</div>' +
    '</div>' +
    button("‹ ปิด", "modal.close()"),
  );
}

function buyRiskService(idx) {
  if (catchUp()) return render();
  const t = RISK_BROKER_TIERS[idx];
  if (!t || p.done || p.ev === "jail") return;
  if (t.reqLv > 0 && greyDarkPartnerBestLv() < t.reqLv) return;
  if (p.cash < t.cost) return;
  p.cash -= t.cost;
  const b = bizState();
  if ((p.risk || 0) > 0 || (b.heat || 0) > 0) {
    p.risk = clamp(p.risk - t.riskDrop);
    b.heat = clamp((b.heat || 0) - t.heatDrop);
    p.note = "🕶️ " + t.name + " (−" + num(t.cost) + " K$ · ⚠️ −" + t.riskDrop + "%, 😈 −" + t.heatDrop + "%)";
  } else {
    p.riskCoupons ??= [0, 0, 0, 0];
    p.riskCoupons[idx] = Number(p.riskCoupons[idx] || 0) + 1;
    p.note = "🕶️ ซื้อคูปอง " + t.name + " เก็บไว้ล่วงหน้าแล้ว (มี " + p.riskCoupons[idx] + " ใบ)";
  }
  sound("coin");
  save();
  render();
  riskBrokerModal();
}

function useRiskCoupon(idx) {
  if (catchUp()) return render();
  const t = RISK_BROKER_TIERS[idx];
  p.riskCoupons ??= [0, 0, 0, 0];
  if (!t || !p.riskCoupons[idx] || p.done || p.ev === "jail") return;
  p.riskCoupons[idx] -= 1;
  p.risk = clamp(p.risk - t.riskDrop);
  const b = bizState();
  b.heat = clamp((b.heat || 0) - t.heatDrop);
  p.note = "🕶️ ใช้คูปอง " + t.name + " ฟรี! (⚠️ −" + t.riskDrop + "%, 😈 −" + t.heatDrop + "%)";
  sound("coin");
  save();
  render();
  riskBrokerModal();
}

function bizLevel(bizId) {
  return Math.max(1, bizState().levels?.[bizId] || 1);
}

function bizDailyIncome(biz) {
  return Math.round(biz.income * (1 + (bizLevel(biz.id) - 1) * 0.35));
}

function bizUpgradeCost(biz) {
  return Math.round(biz.price * 0.5 * bizLevel(biz.id));
}

function bizSellValue(biz) {
  return Math.round(biz.price * 0.7 + (bizLevel(biz.id) - 1) * biz.price * 0.35);
}

function bizOwnedTracks() {
  const b = bizState();
  const tracks = [];
  for (const id of b.owned) {
    const biz = bizData().businesses.find((x) => x.id === id);
    if (biz && !tracks.includes(biz.track)) tracks.push(biz.track);
  }
  return tracks;
}

function bizEntry() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const b = bizState();
  const spun = b.rouletteDay === p.day;
  const left = spun ? b.rouletteLeft : 0;
  const resultHtml = spun
    ? '<div class="bizFateResult"><span>ผลการเสี่ยงโชคและพลิกชะตาวันนี้</span><strong>ได้เลข ' +
      left +
      (left === 0
        ? " · วันนี้ไม่มีสิทธิ์ซื้อกิจการ (เข้าชมแผนที่ได้)"
        : " · ได้สิทธิ์เข้ายึดกิจการ " + left + " ครั้ง") +
      "</strong></div>"
    : "";
  const actionHtml = !spun
    ? button("จงเสี่ยงโชคและพลิกชะตา", "spinBizRoulette()", false, "gold")
    : button("ซื้อกิจการ", "bizMap()", false, "gold");
  screen(
    "bizFatePage",
    '<h2 class="ribbon">เสี่ยงโชคและพลิกชะตา</h2>' +
      '<div class="bizFateCard">' +
      '<img class="bizFateArt" src="assets/backgrounds/special.webp" alt="">' +
      '<p class="bizFateQuote">“นอกจากเงิน อำนาจ ความฉลาด เจ้ายังต้องมีโชคชะตาถึงจะประสบผลสำเร็จได้”</p>' +
      resultHtml +
      '<div class="bizFateActions">' +
      button("กลับไป DM", "render()") +
      actionHtml +
      "</div>" +
      "</div>",
    "render()",
  );
}

function bizRouletteModal(result = null) {
  const b = bizState();
  const spun = b.rouletteDay === p.day;
  const left = spun ? b.rouletteLeft : 0;
  show(
    "เสี่ยงโชคและพลิกชะตา",
    '<div class="lifeSummary"><b>นอกจากเงิน อำนาจ ความฉลาด เจ้ายังต้องมีโชคชะตาถึงจะประสบผลสำเร็จได้</b><br>' +
    '<small>ต้องมีทั้ง: 1) สิทธิ์เสี่ยงโชค > 0 · 2) เงินถึง · 3) มีคนวงในหรือเส้นสายตรงสาย</small></div>' +
    (result !== null
      ? '<div class="restCard"><div>ผลการเสี่ยงโชควันนี้</div><strong>ได้เลข ' + result + (result === 0 ? " (วันนี้ไม่มีสิทธิ์ซื้อกิจการ)" : " · ได้สิทธิ์ " + result + " ครั้ง") + "</strong></div>"
      : spun
        ? '<div class="restCard"><div>สิทธิ์เสี่ยงโชควันนี้</div><strong>เหลือ ' + left + " สิทธิ์</strong></div>"
        : "") +
    (!spun
      ? button("จงเสี่ยงโชคและพลิกชะตา", "spinBizRoulette(true)", false, "gold")
      : button("เข้าสู่แผนที่เลือกกิจการ", "bizMap()", false, "gold")) +
    button("กลับไป DM", "modal.close()"),
  );
}

function maxPartnerLevel() {
  if (!p.lovers?.length) return 0;
  return Math.max(0, ...p.lovers.map((j) => (typeof lv === "function" ? lv(j) : 0)));
}

function bizOfferPayInfo(offer) {
  const offerTrack = normalizeBizTrack(offer.track || "");
  let bestSameLv = -1;
  let bestEnemyLv = -1;
  for (const j of p.lovers || []) {
    if (p.links?.[j]?.away) continue;
    const c = typeof career === "function" ? career(j) : null;
    if (!c) continue;
    const pt = normalizeBizTrack(c.track);
    const lvl = typeof lv === "function" ? lv(j) : 0;
    if (pt === offerTrack) {
      bestSameLv = Math.max(bestSameLv, lvl);
    } else if (typeof trackMatchup === "function" && (trackMatchup(offerTrack, pt) < 0 || trackMatchup(pt, offerTrack) < 0)) {
      bestEnemyLv = Math.max(bestEnemyLv, lvl);
    }
  }
  let mult = 1;
  const tags = [];
  if (bestSameLv >= 0) {
    const sameMult = 2 + bestSameLv * 0.15;
    mult *= sameMult;
    tags.push("เกื้อหนุน +" + Math.round((sameMult - 1) * 100) + "%");
  }
  if (bestEnemyLv >= 0) {
    const enemyMult = Math.max(0.35, 0.75 - bestEnemyLv * 0.05);
    mult *= enemyMult;
    tags.push("ศัตรู " + Math.round(enemyMult * 100) + "%");
  }
  const rate = Math.max(100, Math.round((offer.rate * mult) / 50) * 50);
  const tone = bestEnemyLv >= 0 && bestSameLv < 0 ? "enemy" : bestSameLv >= 0 ? "support" : "";
  return { rate, mult, tag: tags.join(" · "), tone, hasSame: bestSameLv >= 0, hasEnemy: bestEnemyLv >= 0 };
}

function drawBizDM() {
  const b = bizState();
  const offers = (b.offers || []).filter((o) => !b.answers[o.id]);
  const selected = offers.find((o) => o.id === focusedBizOffer);
  const selPay = selected ? bizOfferPayInfo(selected) : null;
  $("scene").dataset.invite = "";
  drawGauge(selected?.risk || 0);
  $("dmAnswer").dataset.kind = selPay?.tone === "enemy" ? "danger" : selPay?.tone === "support" ? "support" : "normal";
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected;
  $("dmList").classList?.toggle("picked", !!selected);
  html(
    "dmList",
    offers
      .map((o, i) => {
        const active = selected === o;
        const pay = bizOfferPayInfo(o);
        const clsTone = pay.tone === "enemy" ? "danger bizEnemy" : pay.tone === "support" ? "normal bizSupport" : "normal";
        return (
          '<button class="msg slot' +
          i +
          " dm-" +
          clsTone +
          (active ? " active" : "") +
          '" onclick="selectBizOffer(' +
          o.id +
          ')">' +
          (o.img ? '<img class="head" src="' + esc(o.img) + '" alt="" style="object-fit:cover">' : npc(o.npc % 14)) +
          "<span><strong>" +
          esc(o.name) +
          "</strong><span>" +
          esc(o.ask) +
          "</span><b>+" +
          num(pay.rate) +
          " K$" +
          (pay.tag ? "<br>(" + esc(pay.tag) + ")" : "") +
          "</b></span></button>"
        );
      })
      .join(""),
  );
  if (selected) {
    const pay = selPay;
    const selIdx = offers.indexOf(selected);
    const circleSide = (selIdx >= 0 && selIdx % 2 === 1) ? "side-left" : "side-right";
    const bizNpcSrc = (selected.img && !selected.img.startsWith("blob:")) ? selected.img : "assets/npcs/face_01.png";
    html(
      "dmAnswer",
      '<img class="dmNpcCircle ' + circleSide + '" src="' + esc(bizNpcSrc) + '" alt="" onerror="this.onerror=null;this.src=\'assets/npcs/face_01.png\'">' +
      '<div class="dm-title"><span>' +
        esc(selected.name) +
        "</span><br>" +
        esc(selected.ask) +
        '<br><b class="' +
        (pay.tone === "support" ? "bizSupportTxt" : pay.tone === "enemy" ? "bizEnemyTxt" : "") +
        '">+' +
        num(pay.rate) +
        " K$</b></div><small>ช่องทางแนะนำธุรกิจ · ❤️ −" +
        (p.loan ? 20 : 10) +
        " · ⚠️ +" +
        selected.risk +
        "%" +
        (pay.tag ? '<br><span class="' + (pay.tone === "support" ? "bizSupportTxt" : pay.tone === "enemy" ? "bizEnemyTxt" : "") + '">' + esc(pay.tag) + "</span>" : "") +
        "</small><div>" +
        button("🏃 ถอยหนี", "focusedBizOffer=null;drawBizDM()") +
        button("ไม่ทำงาน", "answerBizOffer(" + selected.id + ",false)") +
        button("ทำงาน", "answerBizOffer(" + selected.id + ",true)", p.energy <= (p.loan ? 20 : 10)) +
        "</div>",
    );
  } else html("dmAnswer", "");
}

function selectBizOffer(id) {
  if (catchUp()) return render();
  focusedBizOffer = focusedBizOffer === id ? null : id;
  drawBizDM();
}

function answerBizOffer(id, accept) {
  if (catchUp()) return render();
  const b = bizState();
  const offer = (b.offers || []).find((o) => o.id === id);
  const eCost = p.loan ? 20 : 10;
  if (!offer || focusedBizOffer !== id || (accept && p.energy <= eCost)) return;
  b.answers[id] = accept ? "accepted" : "declined";
  if (accept) {
    const pay = bizOfferPayInfo(offer);
    const betrayal = typeof rollHiddenDealBetrayal === "function" ? rollHiddenDealBetrayal(offer.track, pay.rate) : null;
    const netPay = betrayal ? Math.max(0, pay.rate - betrayal.lost) : pay.rate;
    p.cash += netPay;
    p.energy -= eCost;
    p.risk = clamp(p.risk + offer.risk + (betrayal ? betrayal.riskAdd : 0));
    p.contacts = (p.contacts || 0) + 1;
    const progGain = offer.track === "ธุรกิจมืด" || offer.track === "ธุรกิจสีเทา" ? 35 : 25;
    b.progress = clamp((b.progress || 0) + progGain);
    if (offer.track === "ธุรกิจมืด" || offer.track === "ธุรกิจสีเทา") b.heat = clamp(b.heat + 6);
    if (offer.track === "ธุรกิจวิชาการ") b.govFavor = clamp(b.govFavor + 4);
    b.paid.push({ day: p.day, id, amount: netPay });
    if (betrayal) {
      p.betrayalPopup = { name: offer.name, msg: betrayal.msg, skim: betrayal.lost, riskAdd: betrayal.riskAdd };
      p.note = "🗡️ " + offer.name + " · " + betrayal.msg + " (รับเหลือ +" + num(netPay) + " K$ · ⚠️ +" + betrayal.riskAdd + "%)";
      sound("alert");
    } else {
      p.note = offer.name + " · +" + num(netPay) + " K$" + (pay.tag ? " (" + pay.tag + ")" : "") + " · ความพร้อมธุรกิจ +" + progGain + "% (รวม " + b.progress + "%)";
      sound("coin");
    }
  } else {
    p.note = "ปฏิเสธคำแนะนำของ" + offer.name;
  }
  focusedBizOffer = null;
  check();
  render();
  if (accept && typeof maybeTriggerBizEvent === "function") maybeTriggerBizEvent("bubble", offer);
}

function spinBizRoulette(stayInModal = false) {
  if (catchUp()) return render();
  const b = bizState();
  if (b.rouletteDay === p.day) return;
  b.rouletteDay = p.day;
  b.rouletteLeft = rand(7); // 0 to 6
  p.note = "เสี่ยงโชคและพลิกชะตาได้เลข " + b.rouletteLeft + (b.rouletteLeft > 0 ? " (" + b.rouletteLeft + " สิทธิ์)" : "");
  render();
  if (stayInModal) bizRouletteModal(b.rouletteLeft);
  else bizEntry();
}

function bizPrice(biz) {
  const b = bizState();
  const disc = b.discounts?.[biz.id] || 0;
  const ofMult = typeof onlyfansPriceMult === "function" ? onlyfansPriceMult() : 1;
  return Math.max(1000, Math.round(biz.price * ofMult * (1 - disc / 100)));
}

function bizMap() {
  const b = bizState();
  const list = bizData().businesses;
  const maxLv = maxPartnerLevel();
  const ownedTracks = bizOwnedTracks();
  const trackLabel = ownedTracks.length
    ? "คุณคือเจ้าตลาด" + ownedTracks.join(" · ")
    : "คุณคือเจ้าตลาด: ยังไม่มีกิจการ (ระบบจะกำหนดสายให้อัตโนมัติเมื่อซื้อ)";

  const ownedCards = b.owned.length
    ? b.owned
        .map((id) => {
          const biz = list.find((x) => x.id === id);
          if (!biz) return "";
          const lvl = bizLevel(biz.id);
          return (
            '<button type="button" class="bizOwnedCard" onclick="bizDetail(\'' +
            biz.id +
            '\')">' +
            '<img src="' +
            esc(biz.img) +
            '" alt=""><span><b>' +
            esc(biz.name) +
            " (Lv." +
            lvl +
            ")</b><small>" +
            esc(biz.track) +
            " · +" +
            num(bizDailyIncome(biz)) +
            " K$/วัน</small></span></button>"
          );
        })
        .join("")
    : '<div class="bizEmptyNote">ยังไม่มีกิจการในครอบครอง (เลือกซื้อได้สูงสุด ' + MAX_OWNED_BIZ + " กิจการจากแผนที่ด้านล่าง)</div>";

  const ownedSection =
    '<div class="bizSection">' +
    '<div class="bizSectionHead"><strong>กิจการของเรา (' +
    b.owned.length +
    "/" +
    MAX_OWNED_BIZ +
    ")</strong><span>" +
    esc(trackLabel) +
    "</span></div>" +
    '<div class="bizOwnedGrid">' +
    ownedCards +
    "</div>" +
    '<div class="bizHudLine">เงินสด: ' +
    num(p.cash) +
    " K$ · ธุรกิจมืด: " +
    (b.heat || 0) +
    "% · สิทธิ์วันนี้: " +
    (b.rouletteDay === p.day ? b.rouletteLeft + " ครั้ง" : "ยังไม่เสี่ยงโชค") +
    " · ความพร้อม: " +
    (b.progress || 0) +
    "% · คู่สูงสุด: +" +
    maxLv +
    "</div></div>";

  const mapPins = list
    .map((biz, idx) => {
      const owned = b.owned.includes(biz.id);
      const gp = bizPartnerInfo(biz.track, biz.reqPartnerLv);
      const canBuy = !owned && (b.progress || 0) >= 25 && b.rouletteDay === p.day && b.rouletteLeft > 0 && gp.ok && p.cash >= bizPrice(biz) && b.owned.length < MAX_OWNED_BIZ;
      const cls = owned ? "bizPin owned" : canBuy ? "bizPin ready" : "bizPin locked";
      const colX = idx % 2 === 0 ? 26 : 74;
      const rowY = 10 + Math.floor(idx / 2) * 20;
      return (
        '<button type="button" class="' +
        cls +
        '" style="left:' +
        colX +
        "%;top:" +
        rowY +
        '%" onclick="bizDetail(\'' +
        biz.id +
        '\')">' +
        '<img loading="lazy" src="' +
        esc(biz.img) +
        '" alt=""><span><b>' +
        esc(biz.name) +
        "</b><small>" +
        (owned ? "เป็นเจ้าของ Lv." + bizLevel(biz.id) : num(bizPrice(biz)) + " K$ · " + esc(biz.track) + " +" + biz.reqPartnerLv) +
        "</small></span></button>"
      );
    })
    .join("");

  const pastBanner = typeof onlyfansPastBanner === "function" ? onlyfansPastBanner() : "";
  screen(
    "bizMapPage",
    '<h2 class="ribbon">แผนที่เลือกกิจการ</h2>' +
      pastBanner +
      ownedSection +
      '<div class="bizSectionHead"><strong>แผนที่เลือกกิจการ</strong><span>กดที่กิจการเพื่อดูเงื่อนไข ซื้อ อัปเกรด หรือขาย</span></div>' +
      '<div class="bizMapBoard" style="background-image:url(\'assets/pvp/pvp_map.jpg\');background-size:cover;background-position:center">' +
      mapPins +
      "</div>",
    "render()",
  );
}

function bizDetail(bizId) {
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz) return;
  const owned = b.owned.includes(biz.id);
  const fullSlots = b.owned.length >= MAX_OWNED_BIZ;
  const price = bizPrice(biz);
  const gp = bizPartnerInfo(biz.track, biz.reqPartnerLv);
  const hasSpin = b.rouletteDay === p.day && b.rouletteLeft > 0;
  const progOk = (b.progress || 0) >= 25;
  const seizedLeft = b.seizedUntil?.[biz.id] ? Math.max(0, Number(b.seizedUntil[biz.id]) - p.day) : 0;
  const canDeal = !owned && !fullSlots && seizedLeft <= 0 && progOk && hasSpin && gp.ok && !p.done && p.ev !== "jail";
  const hasTwoTrackPartners = gp.count >= 2;
  const hasPoliceMax = hasMaxPoliceLover();
  const lvl = bizLevel(biz.id);
  const reqUpLv = bizUpgradeReqLv(lvl);
  const canUpgrade = gp.hasTrack && gp.bestLv >= reqUpLv;
  const curIncome = bizDailyIncome(biz);
  const upCost = bizUpgradeCost(biz);
  const sellVal = bizSellValue(biz);

  const bizRoomMap = {
    "ธุรกิจมืด": "assets/pvp/room_grey_under.jpg",
    "ธุรกิจสีเทา": "assets/pvp/room_grey_under.jpg",
    "ธุรกิจบันเทิง": "assets/pvp/room_media_trend.jpg",
    "ธุรกิจวิชาการ": "assets/pvp/room_gov_state.jpg",
    "ธุรกิจความเชื่อ": "assets/pvp/room_faith.jpg",
    "ธุรกิจบริษัท": "assets/pvp/room_corp.jpg",
    "ธุรกิจก่อสร้าง": "assets/pvp/room_craft_contractor.jpg",
    "เจ้าหน้าที่รัฐ": "assets/pvp/room_gov_state.jpg",
    "บริษัท": "assets/pvp/room_corp.jpg",
    "ช่างและผู้รับเหมา": "assets/pvp/room_craft_contractor.jpg",
    "สื่อและกระแสสังคม": "assets/pvp/room_media_trend.jpg",
    "ความเชื่อ": "assets/pvp/room_faith.jpg",
    "ทุนเทาและโลกมืด": "assets/pvp/room_grey_under.jpg",
  };
  const roomBg = bizRoomMap[biz.track] || "assets/pvp/room_corp.jpg";
  const acquireCards = [
    {
      mode: "direct",
      name: "💰 ซื้อตรง",
      npc: "assets/items/helper_accountant.png",
      desc: "ซื้อราคาตลาด ปลอดภัย ไม่เพิ่ม ⚠️",
      costLbl: num(price) + " K$",
      disabled: !canDeal || p.cash < price,
      gold: true,
    },
    {
      mode: "roulette",
      name: "🎲 ให้โชคชะตานำพา",
      npc: "assets/pvp/npc_smear.jpg",
      desc: (p.luck || 0) >= 55 ? "สุ่มลุ้นลดราคา 15%–50% ตามค่า 🎲 ดวง" : ("🔒 ต้อง 🎲 ดวง ≥ 55 (ตอนนี้ " + (p.luck || 0) + ")"),
      costLbl: (p.luck || 0) >= 55 ? "สุ่มลดราคา (ฟรี)" : "ล็อก (ดวงไม่ถึง)",
      disabled: !canDeal || (p.luck || 0) < 55,
      isFortune: true,
    },
    {
      mode: "spy",
      name: "🕵️ บ่อนทำลาย",
      npc: "assets/pvp/npc_mole.jpg",
      desc: "ลดราคา 25% · Connection " + esc(biz.track) + " ≥ 2",
      costLbl: "3,000 K$",
      disabled: !hasSpin || fullSlots || owned || !hasTwoTrackPartners || p.cash < 3000,
    },
    {
      mode: "bribe",
      name: "💼 จ่ายส่วย",
      npc: "assets/pvp/npc_bribe.jpg",
      desc: "ลด 25% · 😈 +12 · Connection ≥ 2",
      costLbl: num(Math.round(price * 0.75)) + " K$",
      disabled: !canDeal || !hasTwoTrackPartners || p.cash < Math.round(price * 0.75),
    },
    {
      mode: "gov",
      name: "🏛️ ดีลลับวงใน",
      npc: "assets/pvp/npc_lawsuit.jpg",
      desc: "รัฐ ≥ 10% · Connection ≥ 2",
      costLbl: num(Math.round(price * 0.8)) + " K$",
      disabled: !canDeal || !hasTwoTrackPartners || b.govFavor < 10 || p.cash < Math.round(price * 0.8),
    },
    {
      mode: "body",
      name: "💋 เอาตัวเข้าแลก",
      npc: "assets/pvp/npc_seduce.jpg",
      desc: "✨ ≥ 70 · ❤️ −20 · Connection ≥ 2",
      costLbl: num(Math.round(price * 0.7)) + " K$",
      disabled: !hasSpin || fullSlots || owned || !hasTwoTrackPartners || p.beauty < 70 || p.energy <= 20 || p.cash < Math.round(price * 0.7),
    },
    {
      mode: "blackmail",
      name: "📱 แบล็กเมล์",
      npc: "assets/pvp/npc_blackmail.jpg",
      desc: "ลด 45% · 😈 +18 · Connection ≥ 2",
      costLbl: num(Math.round(price * 0.55)) + " K$",
      disabled: !canDeal || !hasTwoTrackPartners || p.cash < Math.round(price * 0.55),
    },
    {
      mode: "takeover",
      name: "☠️ ยึดขั้นเด็ดขาด",
      npc: "assets/pvp/npc_eliminate.jpg",
      desc: "⚠️ 90–98% · ต้องมีคนวงในขั้นสุด",
      costLbl: "0 K$",
      disabled: !hasSpin || fullSlots || owned || !hasPoliceMax,
    },
  ];
  const acquireGridHtml =
    '<div class="pvpSectionLbl" style="margin:6px 0;">🟡 เลือกวิธีเข้าซื้อ / เทคโอเวอร์กิจการ</div>' +
    '<div class="pvpBubbleGrid">' +
    acquireCards.map((c, idx) =>
      '<button type="button" class="pvpFloatBubble ' + (c.gold ? "buffBubble" : "actionBubble") + '" style="animation-delay:' + (idx * 0.18).toFixed(2) + 's" onclick="previewAcquireBiz(\'' + biz.id + "','" + c.mode + '\')" ' + (c.disabled ? "disabled" : "") + ">" +
      '<img src="' + esc(c.npc) + '" alt="">' +
      "<span><b>" + c.name + "</b><small>" + c.desc + "</small><em>" + c.costLbl + "</em></span></button>"
    ).join("") +
    "</div>";

  show(
    "🏢 " + biz.name,
    '<div class="bizRoomBanner" style="background-image:linear-gradient(rgba(8,12,26,.45),rgba(8,12,26,.9)),url(\'' + roomBg + '\');background-size:cover;background-position:center;border-radius:14px;padding:10px;border:1px solid rgba(253,224,71,.45);">' +
    '<div class="pvpInfoCard" style="margin-bottom:8px;"><div class="bizCardHead" style="background:none;border:0;padding:0;margin:0;"><img src="' +
      esc(biz.img) +
      '" alt="" style="width:68px;height:68px;border-radius:10px;object-fit:cover;border:1.5px solid #fde047;"><div><b>หมวด: ' +
      esc(biz.track) +
      "</b><br>💰 +" +
      num(curIncome) +
      " K$/วัน" +
      (owned ? " (Lv." + lvl + "/5)" : "") +
      " · ตลาด " +
      num(price) +
      " K$" +
      (b.discounts?.[biz.id] ? " (-" + b.discounts[biz.id] + "%)" : "") +
      "<br>🤝 Connection " +
      esc(biz.track) +
      " +" +
      biz.reqPartnerLv +
      (gp.hasTrack ? " (มี " + gp.count + " · สูงสุด +" + gp.bestLv + ")" : " (ยังไม่มี)") +
      "<br>📊 พร้อมซื้อ " +
      (b.progress || 0) +
      "% (ต้อง ≥ 25%) · 🎲 สิทธิ์ " +
      (b.rouletteDay === p.day ? b.rouletteLeft + " ครั้ง" : "ยังไม่เสี่ยงโชค") +
      "</div></div></div>" +
      (owned
        ? "<p>คุณเป็นเจ้าของกิจการนี้ (Lv." + lvl + "/5 · +" + num(curIncome) + " K$/วัน)</p>" +
          (lvl < 5
            ? (!canUpgrade ? "<p>⚠ ต้องมี Connection ตีบวกอย่างน้อย +" + reqUpLv + " จึงจะอัปเกรดกิจการนี้ได้</p>" : "") +
              button("อัปเกรดเป็น Lv." + (lvl + 1) + " (" + num(upCost) + " K$ · รายได้ +35%)", "upgradeBiz('" + biz.id + "')", !canUpgrade || p.cash < upCost, "gold")
            : "<p>อัปเกรดถึงระดับสูงสุด (Lv.5) แล้ว</p>") +
          '<div class="bizSectionHead" style="margin-top:10px;"><strong>ของแต่งกิจการ (เพิ่มระดับ +0 ถึง +5)</strong></div><div class="shelf">' +
          (cfg.kalalandBusinessUpgrades || []).filter(u => u && u.enabled !== false).map(u => {
            p.bizUpgrades ??= {};
            const bMap = p.bizUpgrades[biz.id] || {};
            const isInst = bMap[u.id] !== undefined;
            const uLv = isInst ? Math.max(0, Math.min(5, Number(bMap[u.id]))) : 0;
            const uCost = isInst ? Math.round((u.price || 8000) * (0.6 + uLv * 0.4)) : Number(u.price || 8000);
            const uLbl = !isInst ? ("🛒 " + num(uCost) + " K$") : (uLv >= 5 ? "เพิ่มระดับ +5/5 เต็ม" : "⬆ เพิ่มระดับ +" + (uLv + 1) + " (" + num(uCost) + " K$)");
            return button('<img class="tile itemCustomImg" src="' + esc(u.img) + '" alt=""><strong>' + esc(u.name) + (isInst ? ' (+' + uLv + '/5)' : '') + '</strong><small>💰 +' + num(u.incomeBonus || 0) + ' · ⚡ +' + (u.powerBonus || 0) + ' · 💎 +' + num(u.wealthBonus || 0) + ' · ⚠️ ' + (u.riskDelta || 0) + '%</small><b>' + uLbl + '</b>', "buyOrUpgradeBizItem('" + biz.id + "','" + u.id + "')", (isInst && uLv >= 5) || p.cash < uCost, "product");
          }).join("") +
          '</div>' +
          button("ขายกิจการทิ้ง (รับเงินคืน " + num(sellVal) + " K$)", "sellBiz('" + biz.id + "')")
        : (seizedLeft > 0 ? '<div class="pvpInfoCard" style="border-color:#f87171;margin-bottom:8px;color:#fecaca;">🔒 กิจการนี้เพิ่งถูกยึดไป! ห้ามซื้อใหม่เป็นเวลาอีก <b>' + seizedLeft + ' วัน</b> (เริ่มใหม่ Lv.1 เมื่อครบกำหนด · ยกเว้นบุก PvP ชิงคืนได้ทันที)</div>' : "") +
          (fullSlots ? "<p>ถือครองครบ " + MAX_OWNED_BIZ + " กิจการแล้ว (ต้องขายกิจการเดิมออกก่อนจึงจะซื้อเพิ่มได้)</p>" : "") +
          (b.rouletteDay !== p.day ? button("🎲 เสี่ยงโชคเปิดสิทธิ์ซื้อกิจการวันนี้", "spinBizRoulette(true)", false, "gold") : "") +
          acquireGridHtml) +
      "</div>" +
      button("‹ กลับแผนที่", "bizMap()"),
  );
}

function buyOrUpgradeBizItem(bizId, upgId) {
  if (catchUp()) return render();
  const u = (cfg.kalalandBusinessUpgrades || []).find(x => x.id === upgId);
  if (!u || p.done) return;
  p.bizUpgrades ??= {};
  p.bizUpgrades[bizId] ??= {};
  const isInst = p.bizUpgrades[bizId][upgId] !== undefined;
  const curLv = isInst ? Math.max(0, Math.min(5, Number(p.bizUpgrades[bizId][upgId]))) : 0;
  if (isInst && curLv >= 5) return;
  const cost = isInst ? Math.round((u.price || 8000) * (0.6 + curLv * 0.4)) : Number(u.price || 8000);
  if (p.cash < cost) return;
  p.cash -= cost;
  const nextLv = isInst ? curLv + 1 : 0;
  p.bizUpgrades[bizId][upgId] = nextLv;
  p.beauty = clamp(p.beauty + (u.powerBonus || 2));
  p.risk = clamp(p.risk + (u.riskDelta || -1));
  if (u.wealthBonus) p.cash += Math.round(u.wealthBonus * 0.2 * (nextLv + 1));
  p.note = isInst ? ("เพิ่มระดับของแต่งกิจการ " + u.name + " เป็น +" + nextLv + "/5") : ("ติดตั้ง " + u.name + " ในกิจการแล้ว (+0/5)");
  sound("coin");
  save();
  bizDetail(bizId);
}

function upgradeBiz(bizId) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || !b.owned.includes(bizId)) return;
  const lvl = bizLevel(bizId);
  const gp = bizPartnerInfo(biz.track, bizUpgradeReqLv(lvl));
  const cost = bizUpgradeCost(biz);
  if (lvl >= 5 || !gp.ok || p.cash < cost) return;
  p.cash -= cost;
  b.levels[bizId] = lvl + 1;
  p.note = "อัปเกรด " + biz.name + " เป็น Lv." + (lvl + 1) + " (+" + num(bizDailyIncome(biz)) + " K$/วัน)";
  sound("coin");
  render();
  bizDetail(bizId);
}

function sellBiz(bizId) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || !b.owned.includes(bizId)) return;
  const val = bizSellValue(biz);
  p.cash += val;
  b.owned = b.owned.filter((id) => id !== bizId);
  delete b.levels[bizId];
  p.note = "ขาย " + biz.name + " ได้รับเงิน " + num(val) + " K$";
  sound("coin");
  render();
  bizMap();
}

function acquireBiz(bizId, method) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || b.owned.includes(biz.id) || b.owned.length >= MAX_OWNED_BIZ || p.done || p.ev === "jail") return;
  if (b.seizedUntil?.[biz.id] && p.day < Number(b.seizedUntil[biz.id])) {
    return gameNotice("🔒 กิจการนี้เพิ่งโดนยึด ห้ามซื้อใหม่อีก " + (Number(b.seizedUntil[biz.id]) - p.day) + " วัน (ยกเว้นบุก PvP ชิงคืน)");
  }
  const price = bizPrice(biz);

  if (method === "spy") {
    if (p.cash < 3000 || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
    p.cash -= 3000;
    b.rouletteLeft--;
    b.discounts[biz.id] = Math.min(45, (b.discounts[biz.id] || 0) + 25);
    b.heat = clamp(b.heat + 5);
    p.note = "ส่งสปายแทรกซึม " + biz.name + " สำเร็จ (ลดราคา " + b.discounts[biz.id] + "%)";
    render();
    return bizDetail(biz.id);
  }
  if (method === "roulette") {
    const luckVal = Number(p.luck || 0);
    if (luckVal < 55) {
      gameNotice("🔒 ต้องมีค่า 🎲 ดวงอย่างน้อย 55 จึงจะใช้โหมดให้โชคชะตานำพาได้ครับ (ตอนนี้ " + luckVal + ")");
      return bizDetail(biz.id);
    }
    if (b.rouletteDay !== p.day) spinBizRoulette();
    if (b.rouletteLeft <= 0) return;
    b.rouletteLeft--;
    const hitChance = Math.min(85, 35 + Math.round((luckVal - 50) * 1.1));
    const roll = rand(100);
    if (roll < hitChance) {
      const disc = roll < hitChance * 0.2 ? 50 : (roll < hitChance * 0.55 ? 30 : 15);
      b.discounts[biz.id] = Math.min(60, Math.max(Number(b.discounts[biz.id] || 0), disc));
      p.note = "🎲 โชคชะตาเข้าข้าง! ได้ส่วนลดราคา " + biz.name + " −" + b.discounts[biz.id] + "%";
      sound("lottery");
      save();
      render();
      gameNotice("🎲 โชคชะตาเข้าข้าง! กิจการ " + biz.name + " ลดราคาให้ทันที −" + b.discounts[biz.id] + "%!");
      return bizDetail(biz.id);
    }
    p.note = "🎲 ดวงรอบนี้ยังไม่เข้าข้าง " + biz.name + " ไม่ได้รับส่วนลด";
    sound("tap");
    save();
    render();
    gameNotice("🎲 ดวงรอบนี้ยังไม่เข้าข้าง ยังไม่ได้รับส่วนลดราคาสำหรับ " + biz.name);
    return bizDetail(biz.id);
  }

  if (method === "takeover") {
    if (!hasMaxPoliceLover() || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
    b.rouletteLeft--;
    const ownedTracks = bizOwnedTracks();
    let targetRisk = 90 + rand(9); // 90% - 98%
    if (ownedTracks.includes("ธุรกิจสีเทา")) targetRisk -= 10;
    if (ownedTracks.includes("ธุรกิจมืด")) targetRisk -= 10;
    targetRisk = Math.max(90, Math.min(98, targetRisk));
    p.risk = Math.max(90, Math.min(98, Math.max(p.risk, targetRisk)));
    b.heat = clamp((b.heat || 0) + 25);
    b.owned.push(biz.id);
    p.note = "ยึดกิจการ " + biz.name + " สำเร็จ! (เสี่ยงพุ่งเป็น " + p.risk + "%)";
    sound("coin");
    check();
    if (typeof maybeTriggerBizEvent === "function" && maybeTriggerBizEvent("buy", biz)) {
      render();
      return;
    }
    render();
    return bizMap();
  }

  const costMap = {
    direct: price,
    bribe: Math.round(price * 0.75),
    gov: Math.round(price * 0.8),
    body: Math.round(price * 0.7),
    blackmail: Math.round(price * 0.55),
  };
  const cost = costMap[method] ?? price;
  if (p.cash < cost || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
  p.cash -= cost;
  b.rouletteLeft--;
  if (method === "bribe") b.heat = clamp(b.heat + 12);
  if (method === "gov") { b.govFavor = clamp(b.govFavor - 10); b.heat = clamp(b.heat - 8); }
  if (method === "body") { p.energy = clamp(p.energy - 20); p.risk = clamp(p.risk + 8); }
  if (method === "blackmail") { b.heat = clamp(b.heat + 18); p.risk = clamp(p.risk + 12); }
  b.owned.push(biz.id);
  p.note = "เข้าซื้อ " + biz.name + " สำเร็จ! (+" + num(biz.income) + " K$/วัน)";
  sound("coin");
  check();
  if (typeof maybeTriggerBizEvent === "function" && maybeTriggerBizEvent("buy", biz)) {
    render();
    return;
  }
  render();
  bizMap();
}

function bizDay(locked) {
  const b = bizState();
  if (locked || !b.owned.length) return;
  let income = 0, heatAdd = 0;
  for (const id of b.owned) {
    const biz = bizData().businesses.find((x) => x.id === id);
    if (!biz) continue;
    income += bizDailyIncome(biz);
    heatAdd += biz.heat || 0;
  }
  p.cash += income;
  b.heat = clamp(b.heat + heatAdd - 2);
  if (income > 0) p.note += (p.note ? " · " : "") + "รายได้กิจการ +" + num(income) + " K$";
}
