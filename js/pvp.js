// กะลาแลนด์ V.1.1 Alpha · โหมด PvP แผนที่ยึดกิจการ (Auto Takeover + Floating Bubbles + คัตซีน 7 แผน)
const duels = (() => {
  const el = $("ring");

  const DISTRICT_ROOMS = {
    gov_state: { name: "ย่านศูนย์ราชการ", img: "assets/pvp/room_gov_state.jpg", x: 24, y: 16 },
    corp: { name: "ย่านตึกสูงธุรกิจ", img: "assets/pvp/room_corp.jpg", x: 76, y: 16 },
    craft_contractor: { name: "ย่านไซต์งานก่อสร้าง", img: "assets/pvp/room_craft_contractor.jpg", x: 78, y: 62 },
    faith: { name: "เกาะลานศรัทธา", img: "assets/pvp/room_faith.jpg", x: 22, y: 62 },
    media_trend: { name: "ย่านสตูสื่อและเวที", img: "assets/pvp/room_media_trend.jpg", x: 76, y: 85 },
    grey_under: { name: "ย่านท่าเรือโลกมืด", img: "assets/pvp/room_grey_under.jpg", x: 24, y: 85 },
  };

  const PVP_ACTIONS = [
    {
      id: "seduce",
      icon: "💋",
      name: "เอาตัวเข้าแลก",
      cost: 1200,
      npc: "assets/pvp/npc_seduce.jpg",
      bg: "assets/pvp/act_seduce.jpg",
      winBg: "assets/pvp/win_seduce.jpg",
      loseBg: "assets/pvp/lose_seduce.jpg",
      statHint: "✨ เสน่ห์ · ❤️ อดทน · 🎲 ดวง",
      bubbleText: "คืนนี้ฉันนัดผู้บริหารฝั่งนั้นไว้ห้อง VIP แล้ว... ขอแค่เสน่ห์ถึง เซ็นโอนกิจการง่ายกว่าปลอกกล้วย",
      battleLines: [
        "💋 เปิดฉากนัดเจรจาลับในห้อง VIP แสงไฟสลัว...",
        "✨ ใช้เสน่ห์และคารมเกลี้ยกล่อมเจ้าของกิจการฝั่งตรงข้าม!",
        "🎲 จังหวะชี้ชะตา — จะเซ็นโอนสิทธิ์หรือโดนตลบหลัง?!"
      ],
      winSpeech: "แค่ยิ้มเดียว เอกสารโอนกิจการก็เซ็นครบทุกหน้า... ที่นี่เป็นของฉันแล้ว!",
      loseSpeech: "พลาดท่า! โดนอีกฝั่งตลบหลังแอบถ่ายคลิปฉาวหลุดว่อนจนเสียเครดิต!",
      legalTag: "ข่าวฉาวหลุด · เครดิตตก",
      riskOnWin: 3,
      riskOnLose: 10,
      energyOnLose: 15,
      wealthDropPct: 0.08,
      fineMult: 0.9,
      pos: { x: 10, y: 14 },
    },
    {
      id: "mole",
      icon: "🕵️",
      name: "ส่งหนอนบ่อนไส้",
      cost: 2800,
      npc: "assets/pvp/npc_mole.jpg",
      bg: "assets/pvp/act_mole.jpg",
      winBg: "assets/pvp/win_mole.jpg",
      loseBg: "assets/pvp/lose_mole.jpg",
      statHint: "🧠 ฉลาด · 🤝 Connection",
      bubbleText: "รหัสเซิร์ฟเวอร์กับแปลนบัญชีของมันอยู่ในมือแล้ว พร้อมล้วงไส้จากข้างในเมื่อไหร่สั่งมาเลย",
      battleLines: [
        "🕵️ หนอนบ่อนไส้ลอบเข้าห้องเซิร์ฟเวอร์หลังเที่ยงคืน...",
        "🧠 เจาะระบบบัญชีและดึงไฟล์ลับของคู่แข่งออกมา!",
        "⚡ สัญญาณกันขโมยเริ่มทำงาน — ลุ้นหลุดรอดพร้อมข้อมูล!"
      ],
      winSpeech: "ประตูตู้เซฟข้อมูลเปิดกว้าง! กุมความลับไว้หมดแล้ว คู่แข่งต้องยอมยกกิจการให้แต่โดยดี",
      loseSpeech: "ระบบล็อกแดงเตือนภัย! หนอนบ่อนไส้โดนจับได้แล้วซัดทอดกลับมาจนโดนฟ้องแพ่ง!",
      legalTag: "คดีแพ่ง · ละเมิดความลับธุรกิจ",
      riskOnWin: 2,
      riskOnLose: 6,
      energyOnLose: 6,
      wealthDropPct: 0.06,
      fineMult: 1.0,
      pos: { x: 54, y: 11 },
    },
    {
      id: "blackmail",
      icon: "📸",
      name: "แบล็กเมล์และแฉความลับ",
      cost: 3500,
      npc: "assets/pvp/npc_blackmail.jpg",
      bg: "assets/pvp/act_blackmail.jpg",
      winBg: "assets/pvp/win_blackmail.jpg",
      loseBg: "assets/pvp/lose_blackmail.jpg",
      statHint: "✨ เสน่ห์ · เจาะคู่แข่ง ⚠️ สูง",
      bubbleText: "ภาพหลุดกับคลิปเสียงเก็บไว้ครบทั้งบอร์ด ถ้ามันไม่ยอมยกกิจการให้ คืนนี้หลุดว่อนทั้งเมืองแน่",
      battleLines: [
        "📸 รวบรวมแฟ้มภาพลับและโยงเส้นความเชื่อมโยงบนบอร์ด...",
        "🔍 ส่งคำขาดยื่นข้อเสนอแลกกิจการก่อนปล่อยหลักฐาน!",
        "🔥 คู่แข่งกำลังเลือกว่าจะยอมจำนนหรือสวนกลับด้วยกฎหมาย!"
      ],
      winSpeech: "หลักฐานมัดตัวแน่นดิ้นไม่หลุด! คู่แข่งรีบโอนกิจการปิดปากทันที",
      loseSpeech: "โดนสวนกลับ! อีกฝั่งแจ้งความคดีหมิ่นประมาทและ พ.ร.บ.คอมฯ จนห้องสืบสวนโดนบุก!",
      legalTag: "คดีหมิ่นประมาท / พ.ร.บ.คอมฯ",
      riskOnWin: 5,
      riskOnLose: 12,
      energyOnLose: 8,
      wealthDropPct: 0.10,
      fineMult: 1.25,
      pos: { x: 8, y: 36 },
    },
    {
      id: "bribe",
      icon: "💼",
      name: "จ่ายส่วยและจ่ายใต้โต๊ะ",
      cost: 6500,
      npc: "assets/pvp/npc_bribe.jpg",
      bg: "assets/pvp/act_bribe.jpg",
      winBg: "assets/pvp/win_bribe.jpg",
      loseBg: "assets/pvp/lose_bribe.jpg",
      statHint: "💰 เงินสด K$ · 🤝 Connection",
      bubbleText: "กระเป๋าใบนี้วางบนโต๊ะเมื่อไหร่ เอกสารโอนสิทธิ์ผ่านฉลุยภายในคืนเดียว... แค่ต้องระวังโดนล่อซื้อ",
      battleLines: [
        "💼 เปิดกระเป๋าเงินสด K$ วางบนโต๊ะเจรจาลับ...",
        "🤝 ยื่นซองใต้โต๊ะให้คนวงในเร่งอนุมัติโอนสิทธิ์กิจการ!",
        "🚨 ลุ้นนาทีประทับตรา — ผ่านฉลุยหรือเป็นกับดักล่อซื้อ?!"
      ],
      winSpeech: "ตราประทับอนุมัติเรียบร้อย! เงินซื้อได้ทุกโต๊ะ กิจการนี้เปลี่ยนชื่อเป็นของเราแล้ว",
      loseSpeech: "กับดักล่อซื้อ! ไฟไซเรนสาดเข้าห้อง กระเป๋าเงินสดถูกยึดเป็นของกลางคดีอาญาฐานติดสินบน!",
      legalTag: "คดีอาญา · ล่อซื้อฐานติดสินบน",
      riskOnWin: 7,
      riskOnLose: 18,
      energyOnLose: 8,
      wealthDropPct: 0.14,
      fineMult: 1.6,
      pos: { x: 56, y: 34 },
    },
    {
      id: "lawsuit",
      icon: "⚖️",
      name: "ฟ้องตัดขาทางกฎหมาย",
      cost: 4200,
      npc: "assets/pvp/npc_lawsuit.jpg",
      bg: "assets/pvp/act_lawsuit.jpg",
      winBg: "assets/pvp/win_lawsuit.jpg",
      loseBg: "assets/pvp/lose_lawsuit.jpg",
      statHint: "🧠 ฉลาด · รัฐ/บริษัท · ทนายช่วยบวก",
      bubbleText: "ช่องโหว่บัญชีมันมีเพียบ ส่งทีมฟ้องอายัดกิจการตอนนี้เลย ให้มันดิ้นไม่หลุดในชั้นศาล",
      battleLines: [
        "⚖️ ยื่นสำนวนฟ้องอายัดกิจการเข้าสู่ห้องพิจารณาคดี...",
        "🧠 ซักค้านชี้ช่องโหว่บัญชีและสัญญาของฝ่ายตรงข้าม!",
        "🔨 ผู้พิพากษายกค้อนเตรียมอ่านคำตัดสินชี้ขาด!"
      ],
      winSpeech: "ชนะคดีใสสะอาด! ศาลมีคำสั่งบังคับโอนสิทธิ์กิจการให้เราแบบถูกต้องตามกฎหมาย",
      loseSpeech: "แพ้คดีในชั้นศาล! แถมโดนฝ่ายตรงข้ามฟ้องกลับเรียกค่าเสียหายเต็มจำนวน!",
      legalTag: "แพ้คดีศาล · โดนฟ้องกลับค่าเสียหาย",
      riskOnWin: 1,
      riskOnLose: 5,
      energyOnLose: 6,
      wealthDropPct: 0.08,
      fineMult: 1.3,
      pos: { x: 10, y: 58 },
    },
    {
      id: "smear",
      icon: "📰",
      name: "ปั่นกระแสและจ้างทัวร์ลง",
      cost: 4800,
      npc: "assets/pvp/npc_smear.jpg",
      bg: "assets/pvp/act_smear.jpg",
      winBg: "assets/pvp/win_smear.jpg",
      loseBg: "assets/pvp/lose_smear.jpg",
      statHint: "✨ เสน่ห์ · 💰 K$ · สื่อช่วยบวก",
      bubbleText: "นักข่าวกับเพจปั่นกระแสพร้อมหน้าเวทีแล้ว กดปล่อยข่าวเมื่อไหร่ทัวร์ลงจนมันต้องขายกิจการหนี",
      battleLines: [
        "📰 กองทัพกล้องและไมค์จุดกระแสข่าวฉาวถล่มคู่แข่งทั้งเมือง!",
        "📢 ปั่นแฮชแท็กติดเทรนด์อันดับ 1 บีบลูกค้าหนีหายหมดร้าน!",
        "⚡ กระแสโซเชียลเดือดจัด — คู่แข่งจะพังหรือทัวร์จะตีกลับ?!"
      ],
      winSpeech: "ยึดพื้นที่สื่อได้เบ็ดเสร็จ! สปอตไลต์ส่องมาที่เรา ส่วนคู่แข่งต้องยอมปล่อยกิจการหนีกระแส",
      loseSpeech: "โป๊ะแตกกลางเวที! โซเชียลจับได้ว่าเป็นข่าวปั่น ทัวร์ตีกลับถล่มเราจนเสียชื่อทั้งเมือง!",
      legalTag: "ทัวร์ตีกลับ · ฟ้องหมิ่นสื่อ",
      riskOnWin: 5,
      riskOnLose: 14,
      energyOnLose: 10,
      wealthDropPct: 0.11,
      fineMult: 1.35,
      pos: { x: 54, y: 56 },
    },
    {
      id: "eliminate",
      icon: "💥",
      name: "กำจัดทิ้งอย่างเด็ดขาด",
      cost: 9000,
      npc: "assets/pvp/npc_eliminate.jpg",
      bg: "assets/pvp/act_eliminate.jpg",
      winBg: "assets/pvp/win_eliminate.jpg",
      loseBg: "assets/pvp/lose_eliminate.jpg",
      statHint: "🤝 Connection · 💎 มั่งคั่ง เต็มสูบ",
      bubbleText: "ไม่ต้องเจรจาให้เสียเวลา คืนนี้เคลียร์ให้จบแบบไร้ร่องรอย... แต่ถ้าพลาดหมายจับรออยู่หน้าบ้านนะ",
      battleLines: [
        "💥 ส่งทีมชุดดำเข้าปิดล้อมพื้นที่ในป่ามืดยามค่ำคืน...",
        "🔥 เปิดฉากบุกยึดกิจการแบบไม่ไว้หน้าใคร!",
        "💀 เสียงปะทะดังสนั่น — รุ่งเช้าใครจะเป็นผู้รอดและครองพื้นที่?!"
      ],
      winSpeech: "ควันจางลงยามเช้า... ไม่มีใครกล้าขวางทางอีกต่อไป กิจการและอำนาจทั้งหมดตกเป็นของเรา!",
      loseSpeech: "ปฏิบัติการล้มเหลว! โดนออกหมายจับคดีอาญาร้ายแรง เสียทรัพย์สินและมั่งคั่งอย่างหนัก!",
      survivalBubble: "ถึงจะพ่ายแพ้และเสียทุกอย่าง ก็ยังดวงดีที่หนีออกมาเริ่มต้นได้",
      legalTag: "คดีอาญาร้ายแรง · หมายจับทั้งเมือง",
      riskOnWin: 12,
      riskOnLose: 28,
      energyOnLose: 20,
      wealthDropPct: 0.25,
      fineMult: 2.2,
      pos: { x: 32, y: 78 },
    },
  ];

  const PVP_BUFFS = [
    {
      id: "grey_officer",
      name: "นายดาบสีเทา",
      icon: "assets/pvp/npc_bribe.jpg",
      cost: 3500,
      atkBonus: 14,
      defBonus: 14,
      atkDesc: "+14% โอกาสชนะ · ลดโทษคดีอาญา 40%",
      defDesc: "+14% ป้องกันเมือง · ดักล่อซื้อผู้บุก",
      riskMitigate: 0.4,
    },
    {
      id: "dark_lawyer",
      name: "ทนายโลกมืด",
      icon: "assets/pvp/npc_lawsuit.jpg",
      cost: 3200,
      atkBonus: 10,
      defBonus: 12,
      atkDesc: "+10% โอกาสชนะ · ลดค่าปรับ K$ 50%",
      defDesc: "+12% ป้องกันเมือง · ฟ้องสวนเรียกค่าชดเชยเพิ่ม",
      fineMitigate: 0.5,
    },
    {
      id: "corrupt_official",
      name: "เจ้าหน้าที่รัฐทุจริต",
      icon: "assets/pvp/npc_mole.jpg",
      cost: 3800,
      atkBonus: 13,
      defBonus: 12,
      atkDesc: "+13% โอกาสชนะ · ล้างโทษแพ้ทางหมวด",
      defDesc: "+12% ป้องกันเมือง · สกัดหนอน/ใต้โต๊ะ",
      cancelCounter: true,
    },
    {
      id: "media_fixer",
      name: "สื่อนักชักใย",
      icon: "assets/pvp/npc_smear.jpg",
      cost: 3000,
      atkBonus: 12,
      defBonus: 11,
      atkDesc: "+12% โอกาสชนะ · ยิ่งคู่แข่ง ⚠️ สูงยิ่งแรง",
      defDesc: "+11% ป้องกันเมือง · ปิดข่าวสวนกระแส",
    },
    {
      id: "cult_leader",
      name: "ผู้นำลัทธิทุนเทา",
      icon: "assets/pvp/npc_blackmail.jpg",
      cost: 2800,
      atkBonus: 11,
      defBonus: 11,
      atkDesc: "+11% โอกาสชนะ · เสริมดวงพลิกศึก",
      defDesc: "+11% ป้องกันเมือง · เสริมดวงตั้งรับ",
    },
    {
      id: "underworld_gang",
      name: "แก๊งอันธพาลโลกมืด",
      icon: "assets/pvp/npc_eliminate.jpg",
      cost: 4200,
      atkBonus: 16,
      defBonus: 16,
      atkDesc: "+16% โอกาสชนะ · แย่ง K$ เพิ่ม +25%",
      defDesc: "+16% ป้องกันเมือง · ชนแผนกำจัดเด็ดขาด",
      lootBonus: 0.25,
    },
  ];

  // Hidden Lv.1–100+ PvP Title Progression (Good, Bad, and 7 Style Paths)
  const HIDDEN_PVP_TITLES = {
    loser: ["โจรกระจอก", "มือใหม่ตกม้าตาย", "หมูสนามประจำซอย", "กระสอบทรายวีไอพี", "เป้าหมายยอดนิยม", "ตำนานผู้โดนรุมแต่ไม่ตาย"],
    saint: ["ผู้ใฝ่รู้หน้าใหม่", "สุภาพชนแห่งกะลาแลนด์", "ปัญญาชนผู้ทรงเกียรติ", "ผู้พิทักษ์ความมั่งคั่ง", "รัฐบุรุษไร้รอยด่าง", "ตำนานผู้บริสุทธิ์แห่งกะลาแลนด์"],
    tycoon: ["เศรษฐีป้ายแดง", "นักลงทุนดาวรุ่ง", "เจ้าสัวร้อยล้าน", "มหาเศรษฐีผู้กุมตลาด", "ราชันย์เศรษฐกิจ", "จักรพรรดิกะลาแลนด์"],
    criminal: ["ขาประจำโรงพัก", "นักโทษหน้าคุ้น", "อาชญากรตัวเป้ง", "จอมแหกคุก", "วายร้ายค่าหัวสูง", "จอมมารไร้กฎหมาย"],
    debtor: ["คนล้มไม่เลิก", "หนี้นอกระบบตัวพ่อ", "จอมปลอมบัตร ปชช.", "วิญญาณล้มละลาย", "เจ้าพ่อชักดาบ", "อมตะแห่งการล้มแล้วลุก"],
    seduce: ["นักหว่านเสน่ห์มือใหม่", "นางพญาห้องลับ", "จอมลวงใจวีไอพี", "เสน่ห์พิฆาต", "ราชินีกลืนกิจการ", "จักรพรรดิเสน่หาครองเมือง"],
    mole: ["มือแงะข้อมูลข้างถนน", "สายข่าวเงา", "นักเจาะระบบลับ", "จอมบงการเงา", "สถาปนิกเงามืด", "ปรมาจารย์หนอนบ่อนไส้"],
    blackmail: ["นักแฉขาจร", "มือเก็บภาพลับ", "เจ้าพ่อคลังคลิป", "เจ้าพ่อแฉทะลุจอ", "ผู้กุมความลับทั้งเมือง", "ราชันย์แบล็กเมล์ไร้เงา"],
    bribe: ["เด็กเดินซอง", "นายหน้าวิ่งเต้น", "เสี่ยโต๊ะเจรจา", "นายทุนซื้อทุกโต๊ะ", "เจ้าสัวใต้ดิน", "จักรพรรดิเงินตรา K$"],
    lawsuit: ["มือฟ้องหน้าใหม่", "นักไล่บี้สัญญา", "ทนายเขี้ยวเงิน", "นักกฎหมายเขี้ยวลาก", "ตุลาการเงา", "เจ้าพ่อกฎหมายกะลาแลนด์"],
    smear: ["เกรียนคีย์บอร์ด", "แอดมินเพจปั่น", "หัวหน้าขบวนทัวร์", "จอมปั่นกระแส", "เจ้าพ่อสื่อคุมเมือง", "เทพเจ้าปั่นข่าวโลกมืด"],
    eliminate: ["นักเลงหัวไม้", "มือเคลียร์หน้างาน", "ขุนศึกตรอกมืด", "เจ้าพ่อไร้ปรานี", "ราชันย์โลกมืด", "มาเฟียโลกมืด"],
  };

  function pvpState() {
    p.pvp ??= {
      level: 1,
      xp: 0,
      wins: 0,
      losses: 0,
      points: 0,
      styleCounts: {},
      defBuffs: [],
      defExpireDay: 0,
      title: "โจรกระจอก",
      rivals: null,
    };
    if (!Array.isArray(p.pvp.defBuffs)) p.pvp.defBuffs = [];
    p.pvp.defLevels ??= {};
    if (p.pvp.defExpireDay && p.day > p.pvp.defExpireDay) {
      p.pvp.defBuffs = [];
      p.pvp.defExpireDay = 0;
    }
    return p.pvp;
  }

  function defUpgradeCost(bf, curLv) {
    const mults = [1.8, 2.8, 4.2, 6.0, 8.5];
    const m = mults[Math.min(mults.length - 1, Math.max(0, Number(curLv || 0)))];
    return Math.round((Number(bf.cost || 3000) * m) / 100) * 100;
  }

  function computePvpTitle() {
    const st = pvpState();
    const lv = Math.max(1, Number(st.level || 1));
    const tierIdx = lv >= 100 ? 5 : lv >= 75 ? 4 : lv >= 50 ? 3 : lv >= 25 ? 2 : lv >= 10 ? 1 : 0;
    let bucket = "loser";
    const studyTier = typeof studyLadderTier === "function" ? studyLadderTier().tier : 0;
    const myBizCnt = typeof bizState === "function" ? (bizState().owned || []).length : 0;
    if ((p.rebirthCount || 0) >= 1 || (p.cash || 0) < 0) {
      bucket = "debtor";
    } else if ((p.arrests || 0) >= 4 && st.wins <= st.losses) {
      bucket = "criminal";
    } else if (st.wins > 0 && st.wins >= st.losses) {
      let bestStyle = "", bestCnt = 0;
      for (const [k, v] of Object.entries(st.styleCounts || {})) {
        if (v > bestCnt) { bestCnt = v; bestStyle = k; }
      }
      if (bestStyle && HIDDEN_PVP_TITLES[bestStyle]) bucket = bestStyle;
      else if (myBizCnt >= 3 && (p.cash || 0) >= 80000) bucket = "tycoon";
      else if (studyTier >= 2 && (p.risk || 0) <= 25) bucket = "saint";
      else bucket = "eliminate";
    } else if (studyTier >= 2 && (p.risk || 0) <= 20) {
      bucket = "saint";
    } else if (myBizCnt >= 2 && (p.cash || 0) >= 50000) {
      bucket = "tycoon";
    } else if ((p.arrests || 0) >= 3) {
      bucket = "criminal";
    }
    const title = HIDDEN_PVP_TITLES[bucket][tierIdx] || "โจรกระจอก";
    st.title = title;
    p.pvpTitle = title;
    return title;
  }

  function playerDominantTrack() {
    const counts = {};
    for (const j of (p.lovers || [])) {
      if (p.links?.[j]?.away) continue;
      const c = typeof career === "function" ? career(j) : null;
      const tk = c?.track || c?.category || "";
      if (tk) counts[tk] = (counts[tk] || 0) + 1 + Math.max(0, Number(p.levels?.[j] || 0));
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : (p.startTrack || "corp");
  }

  function ensureRivals() {
    const st = pvpState();
    const allBiz = typeof bizData === "function" ? (bizData()?.businesses || []) : [];
    const pickBiz = (idx, lv) => {
      const b = allBiz[idx % Math.max(1, allBiz.length)] || { id: "biz_0" + idx, name: "กิจการทำเงิน #" + idx, img: "assets/businesses/grey_finance.jpg", price: 25000 };
      return { id: b.id, name: b.name, img: b.img, level: lv, value: Math.round((b.price || 25000) * (1 + (lv - 1) * 0.45)) };
    };
    if (!Array.isArray(st.rivals) || !st.rivals.length) {
      st.rivals = [
        {
          id: "rv_gov", name: "ปลัดใหญ่สายเข้ม", title: "นักกฎหมายเขี้ยวลาก", track: "gov_state",
          avatar: "assets/npcs/05.webp", baseLevel: 12, level: 12, day: 18, cash: 42000, wealth: 38, risk: 14, baseConn: 48, connPower: 48,
          defBuffs: ["corrupt_official"],
          businesses: [pickBiz(0, 2), pickBiz(3, 1)],
        },
        {
          id: "rv_corp", name: "คุณนายกระเป๋าหนัก", title: "นายทุนซื้อทุกโต๊ะ", track: "corp",
          avatar: "assets/npcs/f_corp_5.png", baseLevel: 28, level: 28, day: 34, cash: 95000, wealth: 62, risk: 22, baseConn: 74, connPower: 74,
          defBuffs: ["dark_lawyer"],
          businesses: [pickBiz(1, 3), pickBiz(4, 2)],
        },
        {
          id: "rv_craft", name: "เสี่ยตงรับเหมา", title: "ขุนศึกตรอกมืด", track: "craft_contractor",
          avatar: "assets/npcs/18.webp", baseLevel: 16, level: 16, day: 22, cash: 55000, wealth: 44, risk: 28, baseConn: 55, connPower: 55,
          defBuffs: ["underworld_gang"],
          businesses: [pickBiz(2, 2), pickBiz(5, 1)],
        },
        {
          id: "rv_faith", name: "อาจารย์เจ้าสำนัก", title: "เจ้าพ่อคลังคลิป", track: "faith",
          avatar: "assets/npcs/f_faith_5.png", baseLevel: 22, level: 22, day: 29, cash: 68000, wealth: 50, risk: 19, baseConn: 64, connPower: 64,
          defBuffs: ["cult_leader"],
          businesses: [pickBiz(6, 2), pickBiz(7, 2)],
        },
        {
          id: "rv_media", name: "บอสค่ายสื่อไวรัล", title: "จอมปั่นกระแส", track: "media_trend",
          avatar: "assets/npcs/f_media_trend_5.png", baseLevel: 42, level: 42, day: 41, cash: 135000, wealth: 74, risk: 36, baseConn: 90, connPower: 90,
          defBuffs: ["media_fixer", "dark_lawyer"],
          businesses: [pickBiz(8, 3), pickBiz(1, 3)],
        },
        {
          id: "rv_grey", name: "👑 เจ้าสัวกะลา", title: "มาเฟียโลกมืด (บอสสูงสุด)", track: "grey_under", isBoss: true,
          avatar: "assets/npcs/14.webp", baseLevel: 110, level: 110, day: 88, cash: 360000, wealth: 96, risk: 48, baseConn: 150, connPower: 150,
          defBuffs: ["underworld_gang", "grey_officer"],
          businesses: [pickBiz(9, 5), pickBiz(4, 5)],
        },
      ];
    }
    // Scale bots progressively stronger as the player's day and PvP level grow
    const growth = Math.floor(Math.max(0, (p?.day || 1) - 1) / 4) + Math.floor(Math.max(0, (st.level || 1) - 1) * 1.4);
    for (const rv of st.rivals) {
      const bLv = rv.baseLevel || rv.level || 12;
      const bConn = rv.baseConn || rv.connPower || 48;
      rv.baseLevel = bLv;
      rv.baseConn = bConn;
      const isApex = rv.id === "rv_grey" || rv.isBoss;
      rv.level = Math.min(isApex ? 180 : 120, bLv + Math.round(growth * (isApex ? 1.5 : 1.0)));
      rv.connPower = bConn + Math.round(growth * (isApex ? 3.2 : 2.2));
      rv.wealth = Math.min(100, Math.max(rv.wealth || 40, Math.round((isApex ? 94 : 40) + growth * 0.9)));
      if (isApex && !String(rv.name || "").includes("👑")) rv.name = "👑 เจ้าสัวกะลา";
    }
    return st.rivals;
  }

  function getActiveShopHelpers() {
    const list = [];
    if ((p.arrests || 0) >= 0) {
      // Lawyer always available as legal backing if player has high IQ or bought charges
      if (p.owned?.includes(6) || (p.iq || 0) >= 60) {
        list.push({ id: "shop_lawyer", name: "ทนายความ", img: "assets/items/helper_lawyer.png", note: "ลดค่าปรับ -20% · +4% แผนฟ้อง" });
      }
    }
    if (p.accountant) {
      list.push({ id: "shop_accountant", name: "สำนักงานบัญชี", img: "assets/items/helper_accountant.png", note: "ลดมั่งคั่งที่เสีย -30% · +5% ป้องกัน" });
    }
    if (p.armor || p.owned?.includes(7)) {
      list.push({ id: "shop_bodyguard", name: "บอดี้การ์ด", img: "assets/items/helper_bodyguard.png", note: "+8% พลังคุ้มกัน · ลด ⚠️ -25%" });
    }
    if ((p.risk || 0) <= 25 || (p.kalalandItems && Object.keys(p.kalalandItems).length >= 2)) {
      list.push({ id: "shop_broker", name: "นายหน้าเคลียร์เสี่ยง", img: "assets/items/helper_risk_broker.png", note: "ลด ⚠️ จากศึก -20%" });
    }
    return list;
  }

  function calcMyConnPower() {
    let power = 18;
    for (const j of (p.lovers || [])) {
      if (p.links?.[j]?.away) continue;
      const c = typeof career === "function" ? career(j) : null;
      const tier = Number(c?.tier || c?.rankTier || 1);
      const up = Math.max(0, Math.min(5, Number(p.levels?.[j] || 0)));
      power += 8 + tier * 5 + up * 4;
    }
    for (const [id, lv] of Object.entries(p.kalalandItems || {})) {
      const it = (cfg?.kalalandItems || []).find((x) => x.id === id);
      power += Number(it?.powerBonus || 2) * (1 + Number(lv || 0) * 0.3);
    }
    const scCount = Object.keys(p.secretConns || {}).filter((k) => p.secretConns[k]).length;
    power += scCount * 10 + (p.darkGuardBoost ? 8 : 0);
    return Math.round(power);
  }

  function calcMyWealthPct() {
    if (typeof wealthPct === "function") return wealthPct();
    return Math.min(100, Math.round((p.cash || 0) / 5000));
  }

  function evaluateChance(rival, targetBiz, action, hiredBuffIds) {
    const myTrack = playerDominantTrack();
    const counters = cfg?.trackCounters || {};
    const weLoseTrack = Array.isArray(counters[myTrack]) && counters[myTrack].includes(rival.track);
    const weBeatTrack = Array.isArray(counters[rival.track]) && counters[rival.track].includes(myTrack);

    const myConn = calcMyConnPower();
    const myWealth = calcMyWealthPct();
    const myCashScore = Math.log10(Math.max(100, p.cash || 100)) * 14;
    const rvCashScore = Math.log10(Math.max(100, rival.cash || 100)) * 14;

    const myBase = myConn * 0.48 + (myWealth * 0.65 + myCashScore * 0.55) * 0.35 - (p.risk || 0) * 0.22;
    const rvBase = (rival.connPower || 50) * 0.48 + ((rival.wealth || 40) * 0.65 + rvCashScore * 0.55) * 0.35 - (rival.risk || 20) * 0.22 + (targetBiz.level || 1) * 5;

    let chance = 50 + (myBase - rvBase) * 0.72;

    // Action-specific stat fit
    if (action.id === "seduce") chance += ((p.beauty || 50) - 55) * 0.28 + ((p.luck || 35) - 35) * 0.16;
    if (action.id === "mole") chance += ((p.iq || 40) - 45) * 0.32 + (myConn - 40) * 0.12;
    if (action.id === "blackmail") chance += ((p.beauty || 50) - 50) * 0.18 + (rival.risk || 0) * 0.35;
    if (action.id === "bribe") chance += (p.cash > rival.cash ? 12 : -6) + (myConn - 45) * 0.14;
    if (action.id === "lawsuit") chance += ((p.iq || 40) - 45) * 0.35 + (myTrack === "gov_state" || myTrack === "corp" ? 8 : 0);
    if (action.id === "smear") chance += ((p.beauty || 50) - 50) * 0.22 + (myTrack === "media_trend" ? 10 : 0) + (rival.risk || 0) * 0.22;
    if (action.id === "eliminate") chance += (myConn - (rival.connPower || 50)) * 0.25 + (myWealth - (rival.wealth || 40)) * 0.22;

    // Hired Attack Buffs (max 2)
    const hired = hiredBuffIds.map((id) => PVP_BUFFS.find((b) => b.id === id)).filter(Boolean);
    let cancelCounter = false;
    for (const b of hired) {
      chance += b.atkBonus || 10;
      if (b.cancelCounter) cancelCounter = true;
      if (b.id === "media_fixer") chance += Math.round((rival.risk || 0) * 0.15);
    }

    // Track counter bonus/penalty
    let counterNote = "";
    if (weLoseTrack && !cancelCounter) {
      chance -= 16;
      counterNote = "⚡ แพ้ทางหมวดคู่แข่ง (-16%)";
    } else if (weBeatTrack) {
      chance += 14;
      counterNote = "🛡️ ชนะทางหมวดคู่แข่ง (+14%)";
    } else if (weLoseTrack && cancelCounter) {
      counterNote = "🛡️ เจ้าหน้าที่รัฐทุจริตช่วยล้างโทษแพ้ทางแล้ว";
    }

    // Shop Helpers passive bonuses
    const helpers = getActiveShopHelpers();
    if (helpers.some((h) => h.id === "shop_bodyguard")) chance += 6;
    if (helpers.some((h) => h.id === "shop_lawyer") && action.id === "lawsuit") chance += 5;

    // Held Authority Gift Items PvP Attack Buffs (up to +18%)
    const ag = p?.authGifts || {};
    let giftAtk = 0;
    if (ag.auth_tactical > 0) giftAtk += 5;
    if (ag.auth_dossier > 0) giftAtk += 4;
    if (ag.auth_envelope > 0) giftAtk += 5;
    if (ag.auth_vipcard > 0) giftAtk += 4;
    if (ag.auth_emblem > 0) giftAtk += 4;
    if (ag.auth_rooster > 0) giftAtk += 5;
    if (ag.auth_lukkrok > 0) giftAtk += 6;
    if (ag.auth_livestream > 0) giftAtk += 5;
    if (giftAtk > 0) chance += Math.min(18, giftAtk);

    // Rival Defense Buffs (including +0..+5 defense upgrade levels!)
    const rvDefs = (rival.defBuffs || []).map((id) => PVP_BUFFS.find((b) => b.id === id)).filter(Boolean);
    for (const d of rvDefs) {
      const dfLv = Math.max(0, Math.min(5, Number(rival.defLevels?.[d.id] || 0)));
      chance -= Math.round(((d.defBonus || 10) + dfLv * 3) * 0.85);
    }
    if (rival.authDefPct > 0) {
      chance -= Math.min(25, Number(rival.authDefPct || 0));
    }

    // Special Authority NPC PvP Attack Combo: >= 2 verified gives +20% each; 5 = 100% guaranteed!
    const myAuthCount = typeof specialAuthorityLinks === "function" ? specialAuthorityLinks().length : 0;
    let authComboNote = "";
    if (myAuthCount >= 5) {
      chance = 100;
      authComboNote = "🔥 คอมโบ 5 สายพิเศษ: สำเร็จ 100%! (เตือน: พรุ่งนี้จะทะเลาะแตกหักเหลือ 2 คน)";
    } else if (myAuthCount >= 2) {
      const bonus = myAuthCount * 20;
      chance += bonus;
      authComboNote = "🛡️ คอมโบ " + myAuthCount + " สายพิเศษ (+" + bonus + "%)";
    }

    return {
      chance: myAuthCount >= 5 ? 100 : Math.max(8, Math.min(96, Math.round(chance))),
      counterNote: [counterNote, authComboNote].filter(Boolean).join(" · "),
      hired,
      rvDefs,
      helpers,
    };
  }

  let _curRivalId = "", _curBizId = "", _hiredBuffs = [], _selectedActionId = "", _battleTimer = null, _onlineRivals = [];
  let _mapFilter = "all", _mapPage = 0, _mapSearch = "", _pvpDiscounts = {}, _rivalStep = 1;

  const SLOT_COORDS = [
    { x: 24, y: 16 },
    { x: 76, y: 16 },
    { x: 22, y: 62 },
    { x: 78, y: 62 },
    { x: 24, y: 85 },
    { x: 76, y: 85 },
  ];

  async function fetchOnlineRivals() {
    if (typeof rtdbSaveEnabled === "undefined" || !rtdbSaveEnabled || typeof rtdbBase !== "function") return [];
    try {
      const res = await fetch(rtdbBase() + "/players.json", { cache: "no-store", signal: AbortSignal.timeout(7000) });
      if (!res.ok) return [];
      const obj = await res.json();
      if (!obj || typeof obj !== "object") return [];
      const myKey = typeof rtdbPlayerKey === "function" ? rtdbPlayerKey(p.name) : "";
      const allBiz = typeof bizData === "function" ? (bizData()?.businesses || []) : [];
      const tracks = Object.keys(DISTRICT_ROOMS);
      const out = [];
      let idx = 0;
      for (const [rk, rec] of Object.entries(obj)) {
        if (!rec || typeof rec !== "object" || rk === myKey) continue;
        let d = null;
        try { d = typeof rec.data === "string" ? JSON.parse(rec.data) : rec.data; } catch {}
        if (!d || typeof d !== "object") continue;
        const nm = rec.name || d.name || decodeURIComponent(rk);
        if (!nm || nm === p.name || nm === "ผู้เล่นทั่วไป" || nm === "ผู้ทดสอบระบบ") continue;
        const ownedIds = Array.isArray(d.biz?.owned) ? d.biz.owned : [];
        const bizObjs = ownedIds.map((bid) => {
          const bz = allBiz.find((x) => x.id === bid);
          if (!bz) return null;
          const lv = Math.max(1, Number(d.biz?.levels?.[bid] || 1));
          return { id: bz.id, name: bz.name, img: bz.img, level: lv, value: Math.round((bz.price || 25000) * (1 + (lv - 1) * 0.45)) };
        }).filter(Boolean);
        const tr = d.startTrack && DISTRICT_ROOMS[d.startTrack] ? d.startTrack : tracks[idx % tracks.length];
        out.push({
          id: "online_" + rk,
          rtdbKey: rk,
          isOnlinePlayer: true,
          name: nm,
          title: d.pvpTitle || d.pvp?.title || "ผู้เล่นออนไลน์",
          track: tr,
          avatar: d.playerAvatar || "assets/pvp/my_home.jpg",
          level: Math.max(1, Number(d.pvp?.level || 1)),
          day: Math.max(1, Number(d.day || 1)),
          cash: Math.max(0, Number(d.cash || 0)),
          wealth: Math.min(100, Math.round(Math.max(0, Number(d.cash || 0)) / 5000)),
          risk: Number(d.risk || 15),
          connPower: 24 + (Array.isArray(d.lovers) ? d.lovers.length * 10 : 0),
          defBuffs: Array.isArray(d.pvp?.defBuffs) ? d.pvp.defBuffs : [],
          defLevels: (d.pvp?.defLevels && typeof d.pvp.defLevels === "object") ? d.pvp.defLevels : {},
          authDefPct: Math.min(25, (Array.isArray(d.lovers) ? d.lovers : []).reduce((s, lid) => {
            if (![951, 952, 953, 954, 955, 956, 957].includes(Number(lid) % 1000)) return s;
            if (d.links?.[lid]?.away || !d.links?.[lid]?.giftVerified) return s;
            return s + Math.max(1, Math.min(5, Number(d.levels?.[lid] || 0))) * 4;
          }, 0) + (Number(d.authGifts?.auth_emblem || 0) > 0 ? 5 : 0) + (Number(d.authGifts?.auth_tactical || 0) > 0 ? 4 : 0)),
          shieldUntil: Number(d.pvpShieldUntil || 0),
          updatedAt: Number(rec.updatedAt || 0),
          businesses: bizObjs,
        });
        idx++;
      }
      _onlineRivals = out;
      return out;
    } catch {
      return _onlineRivals;
    }
  }

  async function syncOnlineTakeoverToDefender(rv, targetBiz, won, cashDelta) {
    if (!rv?.isOnlinePlayer || !rv.rtdbKey || typeof rtdbBase !== "function") return;
    try {
      const url = rtdbBase() + "/players/" + rv.rtdbKey + ".json";
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7000) });
      if (!res.ok) return;
      const rec = await res.json();
      if (!rec || typeof rec !== "object") return;
      const defData = typeof rec.data === "string" ? JSON.parse(rec.data) : rec.data;
      if (!defData || typeof defData !== "object") return;
      defData.biz ??= { owned: [], levels: {} };
      defData.biz.owned ??= [];
      if (won) {
        defData.biz.owned = defData.biz.owned.filter((bid) => bid !== targetBiz.id);
        defData.biz.levels ??= {};
        delete defData.biz.levels[targetBiz.id];
        defData.biz.seizedUntil ??= {};
        defData.biz.seizedUntil[targetBiz.id] = Number(defData.day || 1) + 7;
        defData.cash = Math.max(0, Number(defData.cash || 0) - cashDelta);
        defData.pvpShieldUntil = Date.now() + 20 * 60 * 1000;
        defData.pvpAttackNotice = "⚔️ คุณถูก " + p.name + " บุกยึดกิจการ " + targetBiz.name + " และเสียเงิน −" + num(cashDelta) + " K$! (ห้ามซื้อกิจการนี้ใหม่ 7 วัน ยกเว้นบุก PvP ชิงคืน · เกราะกันรุม 20 นาที)";
      } else {
        const gain = Math.round(cashDelta * 0.6);
        defData.cash = Number(defData.cash || 0) + gain;
        defData.pvpAttackNotice = "🛡️ ป้องกันเมืองสำเร็จ! " + p.name + " บุกยึด " + targetBiz.name + " ไม่ผ่าน คุณได้ค่าชดเชย +" + num(gain) + " K$";
      }
      const nextPayload = { ...rec, updatedAt: Date.now(), pvpDirty: true, data: JSON.stringify(defData) };
      await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextPayload) });
    } catch {}
  }

  function findRivalById(id) {
    return _onlineRivals.find((x) => x.id === id) || ensureRivals().find((x) => x.id === id);
  }

  function open() {
    if (p.done) return;
    modal.close();
    el.hidden = false;
    _curRivalId = "";
    _curBizId = "";
    _hiredBuffs = [];
    _selectedActionId = "";
    computePvpTitle();
    renderMap();
    fetchOnlineRivals().then(() => {
      if (!el.hidden && !_curRivalId) renderMap();
    });
  }

  function close() {
    clearInterval(_battleTimer);
    clearTimeout(_battleTimer);
    el.hidden = true;
    el.innerHTML = "";
    render();
  }

  function setMapFilter(f) {
    _mapFilter = f || "all";
    _mapPage = 0;
    renderMap();
  }
  function setMapPage(delta) {
    _mapPage = Math.max(0, _mapPage + delta);
    renderMap();
  }
  function setMapSearch(q) {
    _mapSearch = String(q || "").trim();
    _mapPage = 0;
    renderMap();
  }
  function shuffleMap() {
    if (_onlineRivals.length > 1) {
      for (let i = _onlineRivals.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [_onlineRivals[i], _onlineRivals[j]] = [_onlineRivals[j], _onlineRivals[i]];
      }
    }
    _mapPage = 0;
    renderMap();
  }

  function renderMap() {
    const st = pvpState();
    computePvpTitle();
    const bots = ensureRivals();
    const myBizCount = typeof bizState === "function" ? (bizState().owned || []).length : 0;
    const nowMs = Date.now();

    const q = _mapSearch.toLowerCase();
    const sortedPlayers = [..._onlineRivals].sort((a, b) => (b.businesses?.length || 0) - (a.businesses?.length || 0));
    const onlinePool = q
      ? sortedPlayers.filter((r) => (r.name || "").toLowerCase().includes(q))
      : sortedPlayers;
    const botPool = q
      ? bots.filter((r) => (r.name || "").toLowerCase().includes(q))
      : bots;

    let fullPool = [];
    if (_mapFilter === "online") fullPool = onlinePool;
    else if (_mapFilter === "bot") fullPool = botPool;
    else fullPool = [...onlinePool, ...botPool];

    const totalPages = Math.max(1, Math.ceil(fullPool.length / 6));
    if (_mapPage >= totalPages) _mapPage = totalPages - 1;
    const pageItems = fullPool.slice(_mapPage * 6, _mapPage * 6 + 6);

    const rivalPins = pageItems.map((rv, idx) => {
      const slot = SLOT_COORDS[idx % SLOT_COORDS.length];
      const trIco = typeof trackIconHtml === "function" ? trackIconHtml(rv.track, 18) : "🏢";
      const bizCnt = (rv.businesses || []).length;
      const shieldMin = rv.shieldUntil && rv.shieldUntil > nowMs ? Math.ceil((rv.shieldUntil - nowMs) / 60000) : 0;
      const isPlayer = !!rv.isOnlinePlayer;
      const isLiveOnline = isPlayer && rv.updatedAt && (nowMs - rv.updatedAt < 600000);
      const badgeHtml = shieldMin > 0
        ? `<span class="pvpPinShield" title="เกราะกันรุม ${shieldMin} นาที">🛡️${shieldMin}น.</span>`
        : (isPlayer
          ? `<span class="pvpPinShield onlineBadge" title="${isLiveOnline ? "ออนไลน์" : "ออฟไลน์ (โจมตีได้)"}">${isLiveOnline ? "🟢" : "🌙"}</span>`
          : (rv.defBuffs?.length ? '<span class="pvpPinShield" title="มีแนวป้องกัน">🛡️</span>' : ''));
      return `
        <button type="button" class="pvpPin ${shieldMin > 0 ? "isShielded" : ""}" style="left:${slot.x}%;top:${slot.y}%" onclick="duels.openRival('${esc(rv.id)}')">
          <div class="pvpPinAv ${isPlayer ? "onlineAv" : ""}"><img src="${esc(rv.avatar)}" alt="">${badgeHtml}</div>
          <div class="pvpPinTag ${isPlayer ? "onlineTag" : ""}"><b>${isPlayer ? (isLiveOnline ? "🟢 " : "🌙 ") : ""}${esc(rv.name)}</b><small>${trIco} Lv.${rv.level} · 🏢 ${bizCnt}</small></div>
        </button>`;
    }).join("");

    const myX = 50;
    const myY = 39;
    const myAv = (typeof getPlayerAvatarUrl === "function" ? getPlayerAvatarUrl() : "") || "assets/pvp/my_home.jpg";

    el.innerHTML = `
      <div class="pvpWrap">
        <div class="pvpTopBar">
          <div>
            <strong>👤 ${esc(p.name)} · 🏅 ${esc(st.title)}</strong>
            <small>🗺️ แผนที่โลกกะลาแลนด์ · ระดับ PvP Lv.${st.level} (โจมตีผู้เล่นได้ทั้งออนไลน์ & ออฟไลน์)</small>
          </div>
          <button type="button" class="pvpCloseBtn" onclick="duels.close()">× ออก</button>
        </div>
        <div class="pvpMapControls">
          <div class="pvpFilterRow">
            <button type="button" class="pvpFilterBtn ${_mapFilter === "all" ? "active" : ""}" onclick="duels.setMapFilter('all')">ทั้งหมด</button>
            <button type="button" class="pvpFilterBtn ${_mapFilter === "online" ? "active" : ""}" onclick="duels.setMapFilter('online')">🌐 ผู้เล่น (${_onlineRivals.length})</button>
            <button type="button" class="pvpFilterBtn ${_mapFilter === "bot" ? "active" : ""}" onclick="duels.setMapFilter('bot')">🤖 บอท</button>
            <button type="button" class="pvpFilterBtn" onclick="duels.shuffleMap()" title="สุ่มชุดคู่แข่งใหม่">🔄 สุ่ม</button>
          </div>
          <div class="pvpSearchRow">
            <input type="text" id="pvpSearchInp" value="${esc(_mapSearch)}" placeholder="🔍 ค้นหาชื่อเพื่อนเพื่อบุกยึด..." onkeydown="if(event.key==='Enter')duels.setMapSearch(this.value)">
            <button type="button" class="pvpFilterBtn" onclick="duels.setMapSearch(document.getElementById('pvpSearchInp').value)">ค้นหา</button>
            ${totalPages > 1 ? `<button type="button" class="pvpFilterBtn" onclick="duels.setMapPage(-1)" ${_mapPage <= 0 ? "disabled" : ""}>◀</button><span class="pvpPageLbl">${_mapPage + 1}/${totalPages}</span><button type="button" class="pvpFilterBtn" onclick="duels.setMapPage(1)" ${_mapPage >= totalPages - 1 ? "disabled" : ""}>▶</button>` : ""}
          </div>
        </div>
        <div class="pvpMapStage" style="background-image:url('assets/pvp/pvp_map.jpg')">
          <button type="button" class="pvpPin myCityPin" style="left:${myX}%;top:${myY}%" onclick="duels.openMyCity()">
            <div class="pvpPinAv myAv"><img src="${esc(myAv)}" alt=""><span class="pvpPinShield">${st.defBuffs.length}/4</span></div>
            <div class="pvpPinTag myTag"><b>🏠 ${esc(p.name)} · เมืองของเรา</b><small>🏢 ${myBizCount} กิจการ · 🛡️ ป้องกัน ${st.defBuffs.length}/4</small></div>
          </button>
          ${rivalPins}
        </div>
        <div class="pvpMapFooter">
          <span>🏆 ชนะ ${st.wins} · 💀 แพ้ ${st.losses} · ⭐ แต้ม ${num(st.points)}</span>
          <small>แตะหมุดคู่แข่งเพื่อบุกยึดกิจการ หรือกดที่เมืองของเราเพื่อสร้างการป้องกัน (สูงสุด 4 ตัว · ตีบวก +5)</small>
        </div>
      </div>`;
  }

  function openMyCity() {
    const st = pvpState();
    const myTrack = playerDominantTrack();
    const rm = DISTRICT_ROOMS[myTrack] || DISTRICT_ROOMS.corp;
    const b = typeof bizState === "function" ? bizState() : { owned: [] };
    const allBiz = typeof bizData === "function" ? (bizData()?.businesses || []) : [];
    const ownedList = (b.owned || []).map((id) => {
      const bz = allBiz.find((x) => x.id === id);
      const lv = typeof bizLevel === "function" ? bizLevel(id) : 1;
      return bz ? `<span class="pvpChip">🏢 ${esc(bz.name)} Lv.${lv}</span>` : "";
    }).join("") || '<span class="pvpChip muted">ยังไม่มีกิจการ (ซื้อได้ในโหมดทำธุรกิจ หรือยึดจากคู่แข่ง!)</span>';

    const activeDefs = st.defBuffs.map((id) => PVP_BUFFS.find((x) => x.id === id)).filter(Boolean);
    const helperBadges = getActiveShopHelpers().map((h) => `<span class="pvpMiniHelper"><img src="${esc(h.img)}" alt="">${esc(h.name)}</span>`).join("");

    const buffBubbles = PVP_BUFFS.map((bf, idx) => {
      const hired = st.defBuffs.includes(bf.id);
      const curLv = Math.max(0, Math.min(5, Number(st.defLevels?.[bf.id] || 0)));
      const upCost = defUpgradeCost(bf, curLv);
      const full = !hired && st.defBuffs.length >= 4;
      const totDef = bf.defBonus + curLv * 3;
      if (hired) {
        return `
          <div class="pvpFloatBubble buffBubble isHired" style="animation-delay:${(idx * 0.2).toFixed(2)}s;flex-direction:column;align-items:stretch;gap:6px;cursor:default;">
            <div style="display:flex;align-items:center;gap:7px;">
              <img src="${esc(bf.icon)}" alt="">
              <span><b>${esc(bf.name)} (+${curLv}/5)</b><small>🛡️ ป้องกัน +${totDef}%</small></span>
            </div>
            <div style="display:grid;grid-template-columns:1fr auto;gap:5px;">
              <button type="button" class="pvpFilterBtn ${curLv < 5 ? "active" : ""}" onclick="duels.upgradeDefenseBuff('${bf.id}')" ${curLv >= 5 || p.cash < upCost ? "disabled" : ""}>${curLv >= 5 ? "MAX +5" : "⬆ +" + (curLv + 1) + " · " + num(upCost) + " K$"}</button>
              <button type="button" class="pvpFilterBtn" onclick="duels.toggleDefenseBuff('${bf.id}')" title="ถอดออก">✕</button>
            </div>
          </div>`;
      }
      return `
        <button type="button" class="pvpFloatBubble buffBubble" style="animation-delay:${(idx * 0.2).toFixed(2)}s" onclick="duels.toggleDefenseBuff('${bf.id}')" ${full || p.cash < bf.cost ? "disabled" : ""}>
          <img src="${esc(bf.icon)}" alt="">
          <span><b>${esc(bf.name)}${curLv ? " (+" + curLv + ")" : ""}</b><small>+${totDef}% ป้องกันเมือง</small><em>🛡️ จ้าง ${num(bf.cost)} K$</em></span>
        </button>`;
    }).join("");

    el.innerHTML = `
      <div class="pvpWrap pvpRoomScene" style="background-image:linear-gradient(rgba(8,12,26,.45),rgba(8,12,26,.88)),url('${rm.img}')">
        <div class="pvpTopBar">
          <div>
            <strong>🏠 ห้องบัญชาการป้องกัน · ${esc(p.name)}</strong>
            <small>🏅 ${esc(st.title)} · 🛡️ แนวป้องกัน ${activeDefs.length}/4</small>
          </div>
          <button type="button" class="pvpCloseBtn" onclick="duels.renderMap()">‹ แผนที่</button>
        </div>
        <div class="pvpRoomBody">
          <div class="pvpInfoCard">
            <div><strong>🏢 กิจการในครอบครองของเรา</strong></div>
            <div class="pvpChipRow">${ownedList}</div>
            ${helperBadges ? `<div style="margin-top:6px;"><strong>🛡️ ตัวช่วยจากร้านค้าที่ส่งผลติดตัว</strong><div class="pvpChipRow">${helperBadges}</div></div>` : ""}
          </div>
          <div class="pvpSectionLbl">🟡 จ้างกองกำลังเฝ้าเมือง (สูงสุด 4 ตัว · ตีบวกได้ถึง +5)</div>
          <div class="pvpBubbleGrid">${buffBubbles}</div>
        </div>
      </div>`;
  }

  function toggleDefenseBuff(buffId) {
    const st = pvpState();
    const bf = PVP_BUFFS.find((x) => x.id === buffId);
    if (!bf) return;
    if (st.defBuffs.includes(buffId)) {
      st.defBuffs = st.defBuffs.filter((x) => x !== buffId);
      save();
      openMyCity();
      return;
    }
    if (st.defBuffs.length >= 4) return gameNotice("วางแนวป้องกันได้สูงสุด 4 ตัวครับ");
    if (p.cash < bf.cost) return gameNotice("เงินสด K$ ไม่พอสำหรับจ้าง " + bf.name);
    p.cash -= bf.cost;
    st.defBuffs.push(buffId);
    st.defExpireDay = Math.max(st.defExpireDay || 0, (p.day || 1) + 3);
    p.note = "🛡️ จ้าง " + bf.name + " เฝ้าเมืองป้องกัน PvP (-" + num(bf.cost) + " K$)";
    sound("coin");
    save();
    openMyCity();
  }

  function upgradeDefenseBuff(buffId) {
    const st = pvpState();
    const bf = PVP_BUFFS.find((x) => x.id === buffId);
    if (!bf || !st.defBuffs.includes(buffId)) return;
    st.defLevels ??= {};
    const curLv = Math.max(0, Math.min(5, Number(st.defLevels[buffId] || 0)));
    if (curLv >= 5) return;
    const cost = defUpgradeCost(bf, curLv);
    if (p.cash < cost) return gameNotice("เงินสด K$ ไม่พอสำหรับตีบวก +" + (curLv + 1) + " (" + num(cost) + " K$)");
    p.cash -= cost;
    st.defLevels[buffId] = curLv + 1;
    p.note = "⬆️ ตีบวกแนวป้องกัน " + bf.name + " เป็น +" + (curLv + 1) + "/5 (−" + num(cost) + " K$)";
    sound("coin");
    save();
    if (typeof syncNow === "function") syncNow();
    openMyCity();
  }

  function openRival(rivalId) {
    const rv = findRivalById(rivalId);
    if (!rv) return;
    if (rv.shieldUntil && rv.shieldUntil > Date.now()) {
      const mins = Math.ceil((rv.shieldUntil - Date.now()) / 60000);
      return gameNotice("🛡️ " + rv.name + " กำลังติดเกราะกันรุม (เพิ่งถูกบุกยึด) เหลืออีก " + mins + " นาที");
    }
    _curRivalId = rv.id;
    _hiredBuffs = [];
    _selectedActionId = "";
    _rivalStep = 1;
    _curBizId = rv.businesses?.[0]?.id || "";
    renderRivalRoom();
  }

  function setRivalStep(step) {
    _rivalStep = Math.max(1, Math.min(3, Number(step || 1)));
    renderRivalRoom();
  }

  function selectTargetBiz(bizId) {
    _curBizId = bizId;
    _selectedActionId = "";
    renderRivalRoom();
  }

  function toggleAttackBuff(buffId) {
    const bf = PVP_BUFFS.find((x) => x.id === buffId);
    if (!bf) return;
    if (_hiredBuffs.includes(buffId)) {
      _hiredBuffs = _hiredBuffs.filter((x) => x !== buffId);
    } else {
      if (_hiredBuffs.length >= 2) return gameNotice("ใช้ตัวช่วยบุกได้สูงสุด 2 ตัวต่อ 1 ศึกครับ");
      if (p.cash < bf.cost) return gameNotice("เงินสด K$ ไม่พอสำหรับจ้าง " + bf.name);
      _hiredBuffs.push(buffId);
    }
    renderRivalRoom();
  }

  function previewAction(actionId) {
    _selectedActionId = actionId;
    if (actionId && actionId !== "_direct") _rivalStep = 4;
    renderRivalRoom();
  }

  function renderRivalRoom() {
    const rv = findRivalById(_curRivalId);
    if (!rv) return renderMap();
    const rm = DISTRICT_ROOMS[rv.track] || DISTRICT_ROOMS.corp;
    const targetBiz = (rv.businesses || []).find((b) => b.id === _curBizId) || rv.businesses?.[0];
    const trIco = typeof trackIconHtml === "function" ? trackIconHtml(rv.track, 24) : "🏢";

    const bizCards = (rv.businesses || []).length
      ? rv.businesses.map((bz) => `
          <button type="button" class="pvpBizPick ${targetBiz?.id === bz.id ? "active" : ""}" onclick="duels.selectTargetBiz('${esc(bz.id)}')">
            <img src="${esc(bz.img)}" alt="">
            <span><b>${esc(bz.name)}</b><small>Lv.${bz.level} · มูลค่า ${num(bz.value)} K$</small></span>
          </button>`).join("")
      : '<div class="pvpInfoCard">ผู้เล่นคนนี้โดนยึดกิจการไปหมดแล้ว!</div>';

    const buffTotalCost = _hiredBuffs.reduce((s, id) => s + (PVP_BUFFS.find((b) => b.id === id)?.cost || 0), 0);

    const buffRowHtml = PVP_BUFFS.map((bf, idx) => {
      const on = _hiredBuffs.includes(bf.id);
      const disabled = !on && (_hiredBuffs.length >= 2 || p.cash < buffTotalCost + bf.cost);
      return `
        <button type="button" class="pvpFloatBubble buffBubble compact ${on ? "isHired" : ""}" style="animation-delay:${(idx * 0.22).toFixed(2)}s" onclick="duels.toggleAttackBuff('${bf.id}')" ${disabled ? "disabled" : ""}>
          <img src="${esc(bf.icon)}" alt="">
          <span><b>${esc(bf.name)}</b><small>${esc(bf.atkDesc)}</small><em>${on ? "✅ เลือกแล้ว" : num(bf.cost) + " K$"}</em></span>
        </button>`;
    }).join("");

    const actionBubblesHtml = targetBiz ? PVP_ACTIONS.map((ac, idx) => {
      const ev = evaluateChance(rv, targetBiz, ac, _hiredBuffs);
      const sel = _selectedActionId === ac.id;
      const totCost = ac.cost + buffTotalCost;
      return `
        <button type="button" class="pvpFloatBubble actionBubble ${sel ? "isSelected" : ""}" style="animation-delay:${(idx * 0.28).toFixed(2)}s" onclick="duels.previewAction('${ac.id}')">
          <img src="${esc(ac.npc)}" alt="">
          <span>
            <b>${ac.icon} ${esc(ac.name)}</b>
            <small>${esc(ac.statHint)}</small>
            <em>โอกาสชนะ ${ev.chance}% · ใช้ ${num(totCost)} K$</em>
          </span>
        </button>`;
    }).join("") : "";

    const discKey = rv.id + ":" + (targetBiz?.id || "");
    const discPct = Number(_pvpDiscounts[discKey] || 0);
    const directPrice = targetBiz ? Math.round(targetBiz.value * (1 - discPct / 100)) : 0;
    const luckVal = Number(p.luck || 0);
    const luckOk = luckVal >= 55;
    const fortuneUsed = _pvpDiscounts[discKey] !== undefined;

    const dealRowHtml = targetBiz ? `
      <button type="button" class="pvpFloatBubble buffBubble" onclick="duels.previewAction('_direct')" ${p.cash < directPrice ? "disabled" : ""}>
        <img src="assets/items/helper_accountant.png" alt="">
        <span><b>💰 ซื้อตรง</b><small>ซื้อโอนสิทธิ์ทันที 100% ไม่เพิ่ม ⚠️${discPct ? " (ลด " + discPct + "%)" : ""}</small><em>${num(directPrice)} K$</em></span>
      </button>
      <button type="button" class="pvpFloatBubble actionBubble" onclick="duels.rollRivalFortune()" ${!luckOk || fortuneUsed ? "disabled" : ""}>
        <img src="assets/pvp/npc_smear.jpg" alt="">
        <span><b>🎲 ให้โชคชะตานำพา</b><small>${!luckOk ? "🔒 ต้อง 🎲 ดวง ≥ 55 (ตอนนี้ " + luckVal + ")" : (fortuneUsed ? (discPct ? "✅ ได้ส่วนลด " + discPct + "% แล้ว" : "สุ่มรอบนี้แล้ว (ไม่ได้ส่วนลด)") : "สุ่มลุ้นลดราคาซื้อตรง 15%–50%")}</small><em>${!luckOk ? "ดวงไม่ถึง" : (fortuneUsed ? "ใช้แล้ว" : "สุ่มลดราคา")}</em></span>
      </button>` : "";

    let confirmCardHtml = "";
    if (targetBiz && _selectedActionId === "_direct") {
      const canAfford = p.cash >= directPrice;
      confirmCardHtml = `
        <div class="pvpConfirmModal">
          <div class="pvpConfirmHead">
            <img src="assets/items/helper_accountant.png" alt="">
            <div>
              <strong>💰 ซื้อตรงกิจการ (${esc(targetBiz.name)})</strong>
              <p>"จ่ายสดโอนสิทธิ์ทันที ไม่ต้องปะทะ ไม่เพิ่มความเสี่ยง ⚠️"</p>
            </div>
          </div>
          <div class="pvpConfirmStats">
            <span>🎯 เป้าหมาย: <b>${esc(targetBiz.name)} Lv.${targetBiz.level}</b></span>
            <span>💰 ราคาซื้อตรง${discPct ? " (ลด " + discPct + "% จากโชคชะตา!)" : ""}: <b>${num(directPrice)} K$</b></span>
            <span style="color:#4ade80;">✅ โอกาสสำเร็จ: <b>100%</b> · ไม่เพิ่ม ⚠️</span>
          </div>
          <div class="pvpConfirmBtns eqBtns">
            <button type="button" onclick="duels.previewAction('')">✕ ไม่ซื้อ</button>
            <button type="button" class="gold" onclick="duels.buyRivalDirect()" ${canAfford ? "" : "disabled"}>💰 ซื้อตรงเลย!</button>
          </div>
        </div>`;
    } else if (targetBiz && _selectedActionId) {
      const ac = PVP_ACTIONS.find((x) => x.id === _selectedActionId);
      if (ac) {
        const ev = evaluateChance(rv, targetBiz, ac, _hiredBuffs);
        const totCost = ac.cost + buffTotalCost;
        const canAfford = p.cash >= totCost;
        confirmCardHtml = `
          <div class="pvpConfirmModal">
            <div class="pvpConfirmHead">
              <img src="${esc(ac.npc)}" alt="">
              <div>
                <strong>${ac.icon} ${esc(ac.name)}</strong>
                <p>"${esc(ac.bubbleText)}"</p>
              </div>
            </div>
            <div class="pvpConfirmStats">
              <span>🎯 เป้าหมาย: <b>${esc(targetBiz.name)} Lv.${targetBiz.level}</b></span>
              <span>📊 โอกาสชนะประเมิน: <b style="color:${ev.chance >= 55 ? "#4ade80" : ev.chance >= 38 ? "#fde047" : "#f87171"}">${ev.chance}%</b></span>
              ${ev.counterNote ? `<span>${ev.counterNote}</span>` : ""}
              <span>💰 ค่าปฏิบัติการรวมบัฟ (${_hiredBuffs.length}/2): <b>${num(totCost)} K$</b></span>
              <span style="color:#fca5a5;">⚖️ หากแพ้: ${esc(ac.legalTag)} · ⚠️ +${ac.riskOnLose}% · มั่งคั่งลด</span>
            </div>
            <div class="pvpConfirmBtns">
              <button type="button" onclick="duels.previewAction('')">เลือกแผนอื่น</button>
              <button type="button" class="gold" onclick="duels.launchTakeover('${ac.id}')" ${canAfford ? "" : "disabled"}>⚔ ลุยยึดกิจการเลย! (${num(totCost)} K$)</button>
            </div>
          </div>`;
      }
    }

    let stepBodyHtml = "";
    if (!targetBiz) {
      stepBodyHtml = `<div class="pvpInfoCard" style="text-align:center;">ผู้เล่นคนนี้โดนยึดกิจการไปหมดแล้ว!</div>`;
    } else if (_rivalStep === 1) {
      stepBodyHtml = `
        <div class="pvpInfoCard">
          <div class="pvpRivalRow">
            <img class="pvpRivalAv" src="${esc(rv.avatar)}" alt="">
            <div style="flex:1;min-width:0;">
              <strong>ขั้นตอน 1/4 · เลือกกิจการเป้าหมาย</strong>
              <div class="pvpBizList">${bizCards}</div>
            </div>
          </div>
        </div>
        <div class="pvpSectionLbl">💰 ซื้อตรง & โชคชะตานำพา (ข้ามการสู้)</div>
        <div class="pvpBubbleGrid">${dealRowHtml}</div>
        <div class="pvpConfirmBtns" style="margin-top:8px;">
          <button type="button" onclick="duels.renderMap()">‹ กลับแผนที่</button>
          <button type="button" class="gold" onclick="duels.setRivalStep(2)">ถัดไป: ตัวช่วยเสริมศึก ›</button>
        </div>`;
    } else if (_rivalStep === 2) {
      stepBodyHtml = `
        <div class="pvpInfoCard">
          <strong>🎯 เป้าหมาย: ${esc(targetBiz.name)} Lv.${targetBiz.level}</strong>
          <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">ขั้นตอน 2/4 · เลือกตัวช่วยเสริมศึก 0–2 ตัว (เลือกแล้ว ${_hiredBuffs.length}/2)</div>
        </div>
        <div class="pvpSectionLbl">🟡 เลือกตัวช่วยเสริมศึก (${_hiredBuffs.length}/2)</div>
        <div class="pvpBubbleGrid buffsRow">${buffRowHtml}</div>
        <div class="pvpConfirmBtns" style="margin-top:8px;">
          <button type="button" onclick="duels.setRivalStep(1)">‹ เลือกกิจการ</button>
          <button type="button" class="gold" onclick="duels.setRivalStep(3)">ถัดไป: เลือกแผนบุก ›</button>
        </div>`;
    } else if (_rivalStep === 3) {
      const hiredBadges = _hiredBuffs.map((id) => PVP_BUFFS.find((x) => x.id === id)).filter(Boolean)
        .map((b) => `<span class="pvpMiniHelper"><img src="${esc(b.icon)}" alt="">${esc(b.name)} (+${b.atkBonus}%)</span>`).join("")
        || '<span class="pvpChip muted">ไม่ได้เลือกตัวช่วยเสริม (บุกเดี่ยว)</span>';
      stepBodyHtml = `
        <div class="pvpInfoCard">
          <div><strong>🎯 เป้าหมาย: ${esc(targetBiz.name)} Lv.${targetBiz.level}</strong></div>
          <div class="pvpChipRow" style="margin-top:6px;">${hiredBadges}</div>
        </div>
        <div class="pvpSectionLbl">🔵 ขั้นตอน 3/4 · เลือกแผนปฏิบัติการ (7 แผน)</div>
        <div class="pvpBubbleGrid actionsRow">${actionBubblesHtml}</div>
        <div class="pvpConfirmBtns" style="margin-top:8px;">
          <button type="button" onclick="duels.setRivalStep(2)">‹ แก้ตัวช่วยเสริม</button>
          <button type="button" onclick="duels.renderMap()">🗺️ กลับแผนที่</button>
        </div>`;
    } else {
      const ac = PVP_ACTIONS.find((x) => x.id === _selectedActionId) || PVP_ACTIONS[0];
      const ev = evaluateChance(rv, targetBiz, ac, _hiredBuffs);
      const totCost = ac.cost + buffTotalCost;
      const canAfford = p.cash >= totCost;
      const buffSumPct = ev.hired.reduce((s, b) => s + (b.atkBonus || 0), 0);
      const hiredListHtml = ev.hired.length
        ? ev.hired.map((b) => `<span class="pvpMiniHelper"><img src="${esc(b.icon)}" alt="">${esc(b.name)} (+${b.atkBonus}%)</span>`).join("")
        : '<span class="pvpChip muted">ไม่มีตัวช่วยเสริม</span>';
      stepBodyHtml = `
        <div class="pvpInfoCard" style="text-align:center;border-color:#fde047;">
          <div style="font-size:12px;color:#cbd5e1;">ขั้นตอน 4/4 · โอกาสยึดกิจการรวม</div>
          <div style="font-size:38px;font-weight:900;line-height:1.15;color:${ev.chance >= 55 ? "#4ade80" : ev.chance >= 38 ? "#fde047" : "#f87171"};">${ev.chance}%</div>
          <div style="font-size:11.5px;color:#94a3b8;">รวมโบนัสจากตัวช่วยเสริม +${buffSumPct}%${ev.counterNote ? " · " + ev.counterNote : ""}</div>
        </div>
        <div class="pvpInfoCard">
          <div class="pvpConfirmHead">
            <img src="${esc(ac.npc)}" alt="">
            <div>
              <strong>${ac.icon} ${esc(ac.name)}</strong>
              <p>"${esc(ac.bubbleText)}"</p>
            </div>
          </div>
          <div style="margin-top:8px;">
            <div style="font-size:11.5px;color:#fde68a;font-weight:700;margin-bottom:4px;">🟡 ตัวช่วยเสริมที่เลือก (${ev.hired.length}/2)</div>
            <div class="pvpChipRow">${hiredListHtml}</div>
          </div>
          <div class="pvpConfirmStats" style="margin-top:8px;">
            <span>🎯 เป้าหมาย: <b>${esc(targetBiz.name)} Lv.${targetBiz.level}</b></span>
            <span>💰 ค่าใช้จ่ายรวมทั้งหมด: <b>${num(totCost)} K$</b></span>
            <span style="color:#fca5a5;">⚖️ หากแพ้: ${esc(ac.legalTag)} · ⚠️ +${ac.riskOnLose}% · มั่งคั่งลด</span>
          </div>
        </div>
        <div class="pvpConfirmBtns" style="margin-top:8px;">
          <button type="button" onclick="duels.setRivalStep(3)">‹ เปลี่ยนแผน</button>
          <button type="button" class="gold" onclick="duels.launchTakeover('${ac.id}')" ${canAfford ? "" : "disabled"}>⚔ ยึดกิจการเลย!</button>
        </div>`;
    }

    el.innerHTML = `
      <div class="pvpWrap pvpRoomScene" style="background-image:linear-gradient(rgba(8,12,26,.42),rgba(8,12,26,.88)),url('${rm.img}')">
        <div class="pvpTopBar">
          <div>
            <strong>${trIco} ${esc(rv.name)} · ขั้นตอน ${_rivalStep}/3</strong>
            <small>Lv.${rv.level} · 🛡️ แนวป้องกัน ${rv.defBuffs?.length || 0} ตัว</small>
          </div>
          <button type="button" class="pvpCloseBtn" onclick="duels.renderMap()">‹ แผนที่</button>
        </div>
        <div class="pvpRoomBody">
          ${stepBodyHtml}
        </div>
        ${_selectedActionId === "_direct" ? confirmCardHtml : ""}
      </div>`;
  }

  function rollRivalFortune() {
    const rv = findRivalById(_curRivalId);
    const targetBiz = (rv?.businesses || []).find((b) => b.id === _curBizId);
    if (!rv || !targetBiz) return;
    const luckVal = Number(p.luck || 0);
    if (luckVal < 55) return gameNotice("🔒 ต้องมีค่า 🎲 ดวงอย่างน้อย 55 จึงจะใช้โหมดให้โชคชะตานำพาได้ครับ (ตอนนี้ " + luckVal + ")");
    const discKey = rv.id + ":" + targetBiz.id;
    if (_pvpDiscounts[discKey] !== undefined) return;
    const roll = Math.random() * 100;
    const hitChance = Math.min(85, 35 + Math.round((luckVal - 50) * 1.1));
    let disc = 0;
    if (roll < hitChance) {
      disc = roll < hitChance * 0.2 ? 50 : (roll < hitChance * 0.55 ? 30 : 15);
    }
    _pvpDiscounts[discKey] = disc;
    sound(disc > 0 ? "lottery" : "tap");
    gameNotice(disc > 0
      ? "🎲 โชคชะตาเข้าข้าง! ได้ส่วนลดซื้อตรง " + targetBiz.name + " ทันที −" + disc + "%!"
      : "🎲 ดวงรอบนี้ยังไม่เข้าข้าง ไม่ได้รับส่วนลดราคาสำหรับกิจการนี้");
    renderRivalRoom();
  }

  async function buyRivalDirect() {
    const rv = findRivalById(_curRivalId);
    const targetBiz = (rv?.businesses || []).find((b) => b.id === _curBizId);
    if (!rv || !targetBiz) return;
    const discKey = rv.id + ":" + targetBiz.id;
    const discPct = Number(_pvpDiscounts[discKey] || 0);
    const price = Math.round(targetBiz.value * (1 - discPct / 100));
    if (p.cash < price) return gameNotice("เงินสด K$ ไม่พอสำหรับซื้อตรง (" + num(price) + " K$)");
    p.cash -= price;
    rv.businesses = (rv.businesses || []).filter((b) => b.id !== targetBiz.id);
    if (typeof bizState === "function") {
      const bs = bizState();
      bs.owned ??= [];
      bs.levels ??= {};
      if (!bs.owned.includes(targetBiz.id)) {
        bs.owned.push(targetBiz.id);
        bs.levels[targetBiz.id] = Math.max(1, Math.min(5, targetBiz.level || 1));
      } else {
        bs.levels[targetBiz.id] = Math.min(5, (bs.levels[targetBiz.id] || 1) + 1);
      }
    }
    if (rv.isOnlinePlayer && rv.rtdbKey && typeof rtdbBase === "function") {
      try {
        const url = rtdbBase() + "/players/" + rv.rtdbKey + ".json";
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(7000) });
        if (res.ok) {
          const rec = await res.json();
          const defData = rec && (typeof rec.data === "string" ? JSON.parse(rec.data) : rec.data);
          if (defData && typeof defData === "object") {
            defData.biz ??= { owned: [], levels: {} };
            defData.biz.owned = (defData.biz.owned || []).filter((bid) => bid !== targetBiz.id);
            defData.cash = Number(defData.cash || 0) + price;
            defData.pvpAttackNotice = "💰 " + p.name + " ขอซื้อตรงกิจการ " + targetBiz.name + " ของคุณไปแล้ว! คุณได้รับเงินโอน +" + num(price) + " K$";
            await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...rec, updatedAt: Date.now(), pvpDirty: true, data: JSON.stringify(defData) }) });
          }
        }
      } catch {}
    }
    p.note = "💰 ซื้อตรงกิจการ " + targetBiz.name + " จาก " + rv.name + " (−" + num(price) + " K$)";
    sound("coin");
    save();
    if (typeof syncNow === "function") syncNow();
    _selectedActionId = "";
    _curBizId = rv.businesses?.[0]?.id || "";
    gameNotice("💰 ซื้อตรง " + targetBiz.name + " สำเร็จแล้ว! (−" + num(price) + " K$)");
    renderRivalRoom();
  }

  function launchTakeover(actionId) {
    const rv = findRivalById(_curRivalId);
    const targetBiz = (rv?.businesses || []).find((b) => b.id === _curBizId);
    const ac = PVP_ACTIONS.find((x) => x.id === actionId);
    if (!rv || !targetBiz || !ac) return;

    const buffTotalCost = _hiredBuffs.reduce((s, id) => s + (PVP_BUFFS.find((b) => b.id === id)?.cost || 0), 0);
    const totCost = ac.cost + buffTotalCost;
    if (p.cash < totCost) return gameNotice("เงินสด K$ ไม่พอสำหรับปฏิบัติการนี้");

    p.cash -= totCost;
    const ev = evaluateChance(rv, targetBiz, ac, _hiredBuffs);
    const won = Math.random() * 100 < ev.chance;

    // Build Battle Cutscene with Animated Tug-of-War Gauge!
    const myBubbles = [
      ...ev.hired.map((b) => `<div class="cutBubble"><img src="${esc(b.icon)}" alt=""><span>${esc(b.name)}</span></div>`),
      ...ev.helpers.slice(0, 3).map((h) => `<div class="cutBubble helper"><img src="${esc(h.img)}" alt=""><span>${esc(h.name)}</span></div>`),
    ].join("") || '<div class="cutBubble muted"><span>บุกเดี่ยว</span></div>';

    const rvBubbles = ev.rvDefs.map((b) => `<div class="cutBubble def"><img src="${esc(b.icon)}" alt=""><span>${esc(b.name)}</span></div>`).join("") || '<div class="cutBubble muted"><span>ไร้บัฟป้องกัน</span></div>';

    el.innerHTML = `
      <div class="pvpWrap pvpBattleScene" style="background-image:linear-gradient(rgba(6,10,22,.35),rgba(6,10,22,.82)),url('${ac.bg}')">
        <div class="pvpTopBar">
          <div>
            <strong>${ac.icon} ${esc(ac.name)} · เป้าหมาย: ${esc(targetBiz.name)} Lv.${targetBiz.level}</strong>
            <small>ระบบกำลังปะทะและคำนวณผลแบบออโต้...</small>
          </div>
        </div>
        <div class="pvpGaugeBox">
          <div class="pvpGaugeLabels">
            <span class="mePct" id="pvpMePct">50%</span>
            <b>⚔ ปะทะพลังอิทธิพล ⚔</b>
            <span class="rvPct" id="pvpRvPct">50%</span>
          </div>
          <div class="pvpGaugeBar">
            <div class="pvpGaugeFill" id="pvpGaugeFill" style="width:50%"></div>
          </div>
        </div>
        <div class="pvpVsStage">
          <div class="pvpSide left">
            <canvas id="pvpMyFace" width="220" height="220"></canvas>
            <div class="pvpSideName">👤 ${esc(p.name)}</div>
            <div class="pvpSideBubbles">${myBubbles}</div>
          </div>
          <div class="pvpVsBadge">VS</div>
          <div class="pvpSide right">
            <img class="pvpRivalBig" src="${esc(rv.avatar)}" alt="">
            <div class="pvpSideName">🎯 ${esc(rv.name)}</div>
            <div class="pvpSideBubbles">${rvBubbles}</div>
          </div>
        </div>
        <div class="pvpCutDialog">
          <img src="${esc(ac.npc)}" alt="">
          <div id="pvpBattleLine">${esc(ac.battleLines[0])}</div>
        </div>
      </div>`;

    if (typeof paint === "function" && $("pvpMyFace")) {
      paint($("pvpMyFace"), 8, false, p);
    }
    sound("alert");

    // Animate tug-of-war gauge oscillating back & forth before locking final result
    let step = 0;
    const targetPct = won ? Math.min(92, Math.max(62, ev.chance + 15)) : Math.max(8, Math.min(38, ev.chance - 18));
    const swings = [50, Math.min(82, ev.chance + 14), Math.max(20, ev.chance - 18), Math.min(85, ev.chance + 10), Math.max(18, ev.chance - 12), targetPct];
    clearInterval(_battleTimer);
    _battleTimer = setInterval(() => {
      step++;
      const val = swings[Math.min(step, swings.length - 1)];
      if ($("pvpGaugeFill")) $("pvpGaugeFill").style.width = val + "%";
      if ($("pvpMePct")) $("pvpMePct").textContent = val + "%";
      if ($("pvpRvPct")) $("pvpRvPct").textContent = (100 - val) + "%";
      if ($("pvpBattleLine") && ac.battleLines[Math.min(ac.battleLines.length - 1, Math.floor(step / 2))]) {
        $("pvpBattleLine").textContent = ac.battleLines[Math.min(ac.battleLines.length - 1, Math.floor(step / 2))];
      }
      if (step >= swings.length) {
        clearInterval(_battleTimer);
        _battleTimer = setTimeout(() => finishTakeover(rv, targetBiz, ac, ev, won, totCost), 650);
      }
    }, 520);
  }

  function finishTakeover(rv, targetBiz, ac, ev, won, totCost) {
    const st = pvpState();
    let summaryLines = [];

    if (won) {
      st.wins++;
      st.xp = (st.xp || 0) + 18 + (targetBiz.level || 1) * 6;
      st.level = Math.min(120, Math.max(1, 1 + Math.floor(st.xp / 22)));
      st.points = (st.points || 0) + 120 + (targetBiz.level || 1) * 55;
      st.styleCounts[ac.id] = (st.styleCounts[ac.id] || 0) + 1;

      const vipLootBonus = Number(p?.authGifts?.auth_vipcard || 0) > 0 ? 0.12 : 0;
      const lootBonus = ev.hired.reduce((m, b) => m + (b.lootBonus || 0), 0) + vipLootBonus;
      const cashLoot = Math.round((targetBiz.value * 0.22 + 2500) * (1 + lootBonus));
      p.cash += cashLoot;
      p.risk = clamp((p.risk || 0) + ac.riskOnWin);
      rv.cash = Math.max(0, (rv.cash || 0) - cashLoot);

      // Capture rival's business!
      rv.businesses = (rv.businesses || []).filter((b) => b.id !== targetBiz.id);
      if (typeof bizState === "function") {
        const bs = bizState();
        bs.owned ??= [];
        bs.levels ??= {};
        if (!bs.owned.includes(targetBiz.id)) {
          bs.owned.push(targetBiz.id);
          bs.levels[targetBiz.id] = Math.max(1, Math.min(5, targetBiz.level || 1));
          if (bs.seizedUntil) delete bs.seizedUntil[targetBiz.id];
          summaryLines.push("🏢 ยึดกิจการสำเร็จ: " + targetBiz.name + " Lv." + bs.levels[targetBiz.id]);
        } else {
          const prevLv = bs.levels[targetBiz.id] || 1;
          bs.levels[targetBiz.id] = Math.min(5, prevLv + 1);
          summaryLines.push("🏢 อัปเกรดกิจการเดิม: " + targetBiz.name + " → Lv." + bs.levels[targetBiz.id]);
        }
      }
      summaryLines.push("💰 ยึดทรัพย์คู่แข่ง +" + num(cashLoot) + " K$");
      summaryLines.push("🏆 แต้ม PvP +" + num(120 + (targetBiz.level || 1) * 55) + " · ระดับ PvP Lv." + st.level);
      const newTitle = computePvpTitle();
      summaryLines.push("🏅 ฉายาปัจจุบัน: " + newTitle);
      p.note = "🏆 ยึด " + targetBiz.name + " จาก " + rv.name + " สำเร็จ! (+" + num(cashLoot) + " K$)";
      if (rv.isOnlinePlayer) syncOnlineTakeoverToDefender(rv, targetBiz, true, cashLoot);
      sound("lottery");
    } else {
      st.losses++;
      st.xp = (st.xp || 0) + 4;
      st.level = Math.min(120, Math.max(1, 1 + Math.floor(st.xp / 22)));

      // Calculate legal/criminal mitigation from hired buffs & shop helpers
      let fineMult = ac.fineMult || 1.0;
      let riskAdd = ac.riskOnLose || 10;
      let wealthDrop = ac.wealthDropPct || 0.08;
      if (ev.hired.some((b) => b.fineMitigate)) fineMult *= 0.5;
      if (ev.helpers.some((h) => h.id === "shop_lawyer")) fineMult *= 0.8;
      if (Number(p?.authGifts?.auth_envelope || 0) > 0) fineMult *= 0.85;
      if (ev.hired.some((b) => b.riskMitigate)) riskAdd = Math.round(riskAdd * 0.6);
      if (ev.helpers.some((h) => h.id === "shop_bodyguard")) riskAdd = Math.round(riskAdd * 0.75);
      if (ev.helpers.some((h) => h.id === "shop_broker")) riskAdd = Math.round(riskAdd * 0.8);
      if (Number(p?.authGifts?.auth_dossier || 0) > 0) riskAdd = Math.round(riskAdd * 0.85);
      if (ev.helpers.some((h) => h.id === "shop_accountant")) wealthDrop *= 0.7;

      const fine = Math.round(ac.cost * fineMult + Math.min(25000, p.cash * wealthDrop));
      p.cash = Math.max(0, p.cash - fine);
      p.risk = clamp((p.risk || 0) + riskAdd);
      p.energy = clamp((p.energy || 80) - (ac.energyOnLose || 8));
      rv.cash = (rv.cash || 0) + Math.round(fine * 0.6);

      const newTitle = computePvpTitle();
      summaryLines.push("⚖️ " + ac.legalTag);
      summaryLines.push("💸 เสียค่าปรับและชดเชย −" + num(fine) + " K$ (มั่งคั่งลดลง)");
      summaryLines.push("⚠️ เสี่ยง +" + riskAdd + "% · ❤️ −" + (ac.energyOnLose || 8));
      summaryLines.push("🏅 ฉายาปัจจุบัน: " + newTitle);
      p.note = "💀 แพ้ศึก " + ac.name + " (" + ac.legalTag + ") เสีย −" + num(fine) + " K$";
      if (rv.isOnlinePlayer) syncOnlineTakeoverToDefender(rv, targetBiz, false, fine);
      sound("siren");
    }

    save();
    if (typeof syncNow === "function") syncNow();

    const bgUrl = won ? ac.winBg : ac.loseBg;
    const survivalHtml = !won && ac.survivalBubble
      ? `<div class="pvpSurvivalBubble">💬 "${esc(ac.survivalBubble)}"</div>`
      : "";

    el.innerHTML = `
      <div class="pvpWrap pvpResultScene ${won ? "isWin" : "isLose"}" style="background-image:linear-gradient(rgba(6,10,22,.32),rgba(6,10,22,.88)),url('${bgUrl}')">
        <div class="pvpResultHeader">${won ? "👑 ยึดกิจการสำเร็จ! 👑" : "💀 ปฏิบัติการล้มเหลว! 💀"}</div>
        <div class="pvpResultActor">
          ${won ? '<div class="pvpCrownTop">👑</div>' : '<div class="pvpFailStamp">แพ้ศึก!</div>'}
          <canvas id="pvpResFace" width="260" height="260"></canvas>
        </div>
        ${survivalHtml}
        <div class="pvpResultBubble ${won ? "win" : "lose"}">
          <img src="${esc(won ? ac.npc : rv.avatar)}" alt="">
          <div>
            <strong>${won ? "👑 " + esc(p.name) + " · " + esc(st.title) : "😈 " + esc(rv.name)}</strong>
            <p>"${esc(won ? ac.winSpeech : ac.loseSpeech)}"</p>
          </div>
        </div>
        <div class="pvpResultSummary">
          ${summaryLines.map((l) => `<div>${esc(l)}</div>`).join("")}
        </div>
        <div class="pvpConfirmBtns eqBtns" style="margin-top:8px;">
          <button type="button" class="gold" onclick="duels.renderMap()">🗺️ กลับแผนที่</button>
          <button type="button" onclick="duels.close()">🏠 กลับหน้าหลัก</button>
        </div>
      </div>`;

    if (typeof paint === "function" && $("pvpResFace")) {
      paint($("pvpResFace"), won ? 7 : 6, false, p);
    }
  }

  return {
    open,
    close,
    renderMap,
    openMyCity,
    toggleDefenseBuff,
    upgradeDefenseBuff,
    openRival,
    selectTargetBiz,
    toggleAttackBuff,
    previewAction,
    launchTakeover,
    setRivalStep,
    rollRivalFortune,
    buyRivalDirect,
    setMapFilter,
    setMapPage,
    setMapSearch,
    shuffleMap,
    computePvpTitle,
    DISTRICT_ROOMS,
  };
})();
