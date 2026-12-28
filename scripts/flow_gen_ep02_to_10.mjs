// Batch-generate EP 02 ~ EP 10 (27 images = 9 episodes x 3 consistent POVs) via Google Flow (Nano Banana 3)
// Rule 2: Every episode's 'side' uses ep01-seongsu-side.webp (traveler protagonist lock).
// Then each episode's 'clerk' and 'customer' POVs upload & attach THAT episode's 'side' image as reference lock!

const fs = await import("node:fs");
const path = await import("node:path");

const ROLEPLAY_DIR = "d:\\000_New Projects\\ChinchaHangul\\public\\nb\\roleplay";
const PROTAGONIST_REF = path.join(ROLEPLAY_DIR, "ep01-seongsu-side.webp");

const EP_PROMPTS = [
  {
    id: "ep02",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot inside bright modern Incheon International Airport Terminal near the AREX Airport Railroad and convenience counter. On the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, small beige crossbody bag, rolling carry-on suitcase beside her) smiling warmly while holding a T-money card. On the right behind the sleek bright information/transit counter, a friendly young Korean female airport staff member (neat dark hair in a low ponytail, navy blazer over white blouse with lanyard) smiling and pointing helpfully. Soft bright airport daylight, glass architecture, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person traveler POV photograph looking straight across the bright airport counter at the EXACT SAME young Korean female airport staff member (identical face, neat dark hair in a low ponytail, navy blazer over white blouse with lanyard, warm helpful smile). Exact same modern Incheon Airport transit counter and glass architecture behind her. Photorealistic candid DSLR photography, bright natural daylight, sharp focus on her face, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person staff POV photograph looking straight across the airport counter at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, holding a T-money transit card, smiling brightly). Exact same modern Incheon Airport interior behind her. Photorealistic candid DSLR photography, natural daylight, sharp focus on her face, no text or watermarks.",
  },
  {
    id: "ep03",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot at a warm minimalist boutique hotel reception desk in Myeongdong, Seoul. On the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee) holding her passport and smiling warmly at the marble reception counter, carry-on suitcase beside her. On the right behind the reception desk, a polite young Korean male hotel receptionist (neat short black hair, crisp charcoal suit jacket over white dress shirt and slim navy tie) smiling warmly while handing a room key card envelope. Warm luxury lobby lighting, wood paneling and indoor plants, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person guest POV photograph looking straight across the marble hotel reception desk at the EXACT SAME young Korean male hotel receptionist (identical face, neat short black hair, crisp charcoal suit jacket over white shirt and slim navy tie, warm polite smile, holding a key card envelope). Exact same Myeongdong boutique hotel lobby with warm wood paneling behind him. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person receptionist POV photograph looking straight across the marble hotel desk at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, smiling happily while holding her passport). Exact same warm boutique hotel lobby behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep04",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot inside a bright trendy K-beauty skincare cosmetics store in Hongdae, Seoul with colorful pastel skincare shelves. On the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, holding a small shopping basket) smiling happily as she looks at a sunscreen tester bottle. On the right, a cheerful young Korean female K-beauty store clerk (shoulder-length dark hair, olive-green store vest over white long-sleeve top with name badge) smiling warmly while presenting a sleek white skincare sunscreen tube. Bright clean retail lighting, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person shopper POV photograph looking straight at the EXACT SAME young Korean female K-beauty store clerk (identical face, shoulder-length dark hair, olive-green store vest over white long-sleeve top with name badge, warm cheerful smile, holding a white sunscreen tester tube). Exact same bright Hongdae cosmetics store shelves behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person clerk POV photograph looking straight at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, holding a small shopping basket, smiling excitedly). Exact same bright Hongdae K-beauty cosmetics store shelves behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep05",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot inside a lively authentic Euljiro Korean BBQ samgyeopsal restaurant in Seoul with warm tungsten lighting and round stainless-steel table with tabletop grill, side dishes (kimchi, lettuce ssam, garlic). On the left seated at the table, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee) smiling enthusiastically while ordering. On the right standing beside the table holding tongs, a warm friendly middle-aged Korean female restaurant owner (short neat dark hair, dark burgundy apron over casual striped long-sleeve top, kind welcoming smile). Authentic cozy Korean BBQ atmosphere, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person diner POV photograph looking up across the Korean BBQ table at the EXACT SAME friendly middle-aged Korean female restaurant owner (identical face, short neat dark hair, dark burgundy apron over striped long-sleeve top, warm welcoming smile, holding BBQ tongs). Exact same cozy Euljiro Korean BBQ restaurant interior behind her. Photorealistic candid DSLR photography, warm lighting, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person restaurant owner POV photograph looking down toward the BBQ table at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, seated happily at the round table with lettuce and side dishes). Exact same cozy Euljiro restaurant interior behind her. Photorealistic candid DSLR photography, warm lighting, sharp focus, no text or watermarks.",
  },
  {
    id: "ep06",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot outside a bright sunny Jamsil K-POP concert stadium plaza in Seoul at an official concert merchandise booth. On the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, holding a concert ticket and smiling excitedly). On the right behind the clean white concert goods booth table with glowing K-POP lightstick boxes displayed, a friendly young Korean male concert staff member (short dark hair, black staff cap, black windbreaker jacket with staff lanyard, cheerful smile). Sunny outdoor stadium plaza with festive banners, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person fan POV photograph looking straight across the concert goods booth table at the EXACT SAME friendly young Korean male concert staff member (identical face, short dark hair, black staff cap, black windbreaker jacket with staff lanyard, cheerful smile, holding a K-POP lightstick box). Exact same sunny Jamsil stadium plaza booth behind him. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person staff POV photograph looking straight across the goods booth table at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, smiling brightly while holding her concert ticket). Exact same sunny Jamsil concert plaza behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep07",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot inside a bright charming traditional Hanbok rental boutique in Bukchon Hanok Village, Seoul, lined with racks of pastel pink, sky-blue, and ivory silk Hanboks and wooden lattice windows. On the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee) smiling with delight as she touches a soft pastel pink silk Hanbok skirt. On the right, a gracious Korean female Hanbok boutique stylist in her 30s (hair neatly pinned in a low chignon with a small hairpiece, wearing a modern pastel ivory hanbok-style cardigan over dark skirt, gentle warm smile) holding a pastel pink jeogori jacket. Bright natural daylight, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person customer POV photograph looking straight at the EXACT SAME gracious Korean female Hanbok stylist (identical face, hair in a neat low chignon, modern pastel ivory hanbok-style cardigan, gentle warm smile, holding a pastel pink silk Hanbok). Exact same bright Bukchon Hanbok shop lined with colorful Hanboks behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person stylist POV photograph looking straight at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, smiling excitedly while admiring the pastel pink Hanbok). Exact same bright Bukchon Hanbok shop behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep08",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot at a bustling vibrant Gwangjang Market street food stall in Seoul. On the left seated on a market bench by the warm food counter, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee) smiling delightedly at plates of sizzling golden mung bean pancake (bindaetteok) and glossy red tteokbokki. On the right behind the sizzling griddle counter, a cheerful warm-hearted Korean market ajumma in her 50s (short permed dark hair, floral patterned apron over navy long-sleeve shirt, big hospitable smile) serving crispy golden bindaetteok. Lively glowing traditional market arcade background, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person customer POV photograph looking straight across the sizzling street food counter at the EXACT SAME cheerful Korean market ajumma (identical face, short permed dark hair, floral patterned apron over navy long-sleeve shirt, big hospitable smile, serving golden bindaetteok). Exact same bustling Gwangjang Market food arcade behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person vendor POV photograph looking across the food stall counter at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, smiling happily at the plate of tteokbokki and bindaetteok). Exact same lively Gwangjang Market arcade behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep09",
    side: "Using the attached reference photo for the traveler woman in the back seat, generate a 16:9 candid photorealistic interior side-angle two-shot inside a clean modern Seoul taxi during pleasant daytime with Seoul city streets visible through the windows. In the back seat on the left, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, seatbelt fastened) leaning slightly forward with a bright polite smile. In the front driver seat on the right looking back warmly in conversation, a kind Korean male taxi driver in his 50s (short salt-and-pepper hair, neat light-blue collared shirt and dark gray vest, friendly reassuring smile). Natural daylight through car windows, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person backseat passenger POV photograph inside the Seoul taxi looking toward the front seat at the EXACT SAME kind Korean male taxi driver (identical face, short salt-and-pepper hair, neat light-blue collared shirt and dark gray vest, glancing slightly toward the passenger with a warm friendly smile, hands on steering wheel). Exact same clean Seoul taxi interior and daytime Seoul street through windshield. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person driver POV photograph turning slightly toward the back seat of the Seoul taxi to see the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, seatbelt on, smiling politely). Exact same Seoul taxi interior and sunlit city street outside the window. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
  {
    id: "ep10",
    side: "Using the attached reference photo for the traveler woman on the left, generate a 16:9 candid photorealistic side-angle two-shot inside a bright sleek Incheon Airport departure duty-free Korean souvenir & snack shop. On the left at the clean modern checkout counter, the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, smiling happily while holding colorful Korean honey butter almond snack pouches). On the right behind the counter, a polished young Korean female airport shop clerk (neat dark hair in a sleek bun, cream blouse under burgundy vest with lanyard, warm farewell smile) placing snack packs into a neat white paper gift bag. Bright airy airport terminal lighting, candid DSLR photography, no text or watermarks.",
    clerk: "Using the attached reference photo, generate a 16:9 first-person traveler POV photograph looking straight across the airport souvenir shop counter at the EXACT SAME polished young Korean female shop clerk (identical face, neat dark hair in a sleek bun, cream blouse under burgundy vest with lanyard, warm farewell smile, holding a white paper gift bag). Exact same bright Incheon Airport souvenir shop shelves behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
    customer: "Using the attached reference photo, generate a 16:9 first-person clerk POV photograph looking straight across the airport souvenir counter at the EXACT SAME young Japanese woman traveler (identical face, light-brown chin-length bob hair with wispy bangs, cream cable-knit cardigan over white crewneck tee, holding Korean snack pouches, smiling warmly). Exact same bright Incheon Airport departure shop behind her. Photorealistic candid DSLR photography, sharp focus, no text or watermarks.",
  },
];

const task = await taskSpace(146);
const page = task.page("p1");

async function dismissPopups() {
  try {
    await page.click('loc=role:button[name="사용자 설문조사 대화상자 닫기"]', { timeout: 600 });
  } catch {}
}

async function clearAttachedRefs() {
  // Click any 'close' button inside the prompt reference chip area (NOT the /image chip!)
  await page.evaluate(() => {
    const refImgs = [...document.querySelectorAll('img[alt="소재 이미지"]')];
    for (const img of refImgs) {
      let p = img.parentElement;
      for (let depth = 0; depth < 4 && p; depth++) {
        const closeBtn = p.querySelector("button");
        if (closeBtn) {
          closeBtn.click();
          break;
        }
        p = p.parentElement;
      }
    }
  });
  await page.waitForTimeout(400);
}

async function uploadAndAttachRef(absFilePath, fileLabel) {
  await clearAttachedRefs();
  const b64 = fs.readFileSync(absFilePath).toString("base64");

  // Open picker first to see if fileLabel is already uploaded
  await page.click('loc=role:button[name="프롬프트 상자에 소재 추가"]');
  await page.waitForTimeout(900);

  const alreadyExists = await page.evaluate((lbl) => {
    const btns = [...document.querySelectorAll("button, [role='button']")];
    const target = btns.find((b) => b.innerText && b.innerText.includes(lbl));
    if (target) {
      target.click();
      return true;
    }
    return false;
  }, fileLabel);

  if (alreadyExists) {
    await page.waitForTimeout(700);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    return;
  }

  // Otherwise hook <input type="file"> and click upload
  await page.evaluate(
    ({ base64Data, fname }) => {
      const bytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
      const file = new File([bytes], fname, { type: "image/webp" });
      const origClick = HTMLInputElement.prototype.click;
      HTMLInputElement.prototype.click = function () {
        if (this.type === "file") {
          const dt = new DataTransfer();
          dt.items.add(file);
          this.files = dt.files;
          this.dispatchEvent(new Event("change", { bubbles: true }));
          this.dispatchEvent(new Event("input", { bubbles: true }));
          HTMLInputElement.prototype.click = origClick;
          return;
        }
        return origClick.apply(this, arguments);
      };
    },
    { base64Data: b64, fname: fileLabel }
  );

  await page.click("button.sidebar-upload-btn");
  // Wait for upload to finish and appear in picker
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(1000);
    const clicked = await page.evaluate((lbl) => {
      const btns = [...document.querySelectorAll("button, [role='button']")];
      const target = btns.find((b) => b.innerText && b.innerText.includes(lbl) && !b.innerText.includes("업로드 중"));
      if (target) {
        target.click();
        return true;
      }
      return false;
    }, fileLabel);
    if (clicked) break;
  }
  await page.waitForTimeout(700);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
}

async function fetchFullResWebp(src, outPath) {
  const base = src.replace(/=s\d+[^/]*$/, "");
  const candidates = [base + "=s1600-rw", base + "=s0-rw", base, src];
  for (const url of candidates) {
    const res = await page.evaluate(async (u) => {
      try {
        const r = await fetch(u, { credentials: "include" });
        if (!r.ok) return { ok: false };
        const blob = await r.blob();
        const b64 = await new Promise((resolve) => {
          const fr = new FileReader();
          fr.onloadend = () => resolve(String(fr.result).split(",")[1]);
          fr.readAsDataURL(blob);
        });
        return { ok: true, size: blob.size, b64 };
      } catch {
        return { ok: false };
      }
    }, url);
    if (res.ok && res.size > 25000) {
      fs.writeFileSync(outPath, Buffer.from(res.b64, "base64"));
      return res.size;
    }
  }
  return 0;
}

async function generateOne(refPath, refLabel, promptText, outPath) {
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 40000) {
    console.log("SKIP_EXISTS:", path.basename(outPath));
    return true;
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    await dismissPopups();
    await uploadAndAttachRef(refPath, refLabel);

    const beforeSrcs = await page.evaluate(() =>
      [...document.querySelectorAll('img[src*="/asb/"]')].map((i) => i.src)
    );

    await page.click('loc=role:textbox[name="이미지를 설명하세요"]');
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
    await page.waitForTimeout(250);
    await page.keyboard.paste(promptText);
    await page.waitForTimeout(250);
    await page.keyboard.type(" ");
    await page.waitForTimeout(250);
    await page.click('loc=role:button[name="생성 시작"]');

    let newImg = null;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(2000);
      const curr = await page.evaluate(() =>
        [...document.querySelectorAll('img[src*="/asb/"]')]
          .filter(
            (img) =>
              img.complete &&
              img.naturalWidth >= 400 &&
              img.alt !== "소재 이미지" &&
              img.alt !== "사용자 이미지를 표시하는 타일"
          )
          .map((img) => ({ src: img.src, w: img.naturalWidth, h: img.naturalHeight }))
      );
      const fresh = curr.filter((c) => !beforeSrcs.includes(c.src));
      if (fresh.length > 0) {
        newImg = fresh[0];
        break;
      }
    }

    if (newImg) {
      const sz = await fetchFullResWebp(newImg.src, outPath);
      if (sz > 25000) {
        console.log("OK:", path.basename(outPath), "BYTES:", sz);
        return true;
      }
    }
    console.log("RETRY:", path.basename(outPath), "attempt", attempt);
    await page.waitForTimeout(12000);
  }
  console.log("FAILED:", path.basename(outPath));
  return false;
}

const targetArg = process.env.EP_RANGE || "ep02-ep10";
const [startEp, endEp] = targetArg.split("-");
let inRange = false;

for (const ep of EP_PROMPTS) {
  if (ep.id === startEp) inRange = true;
  if (!inRange) continue;

  const sidePath = path.join(ROLEPLAY_DIR, `${ep.id}-side.webp`);
  const clerkPath = path.join(ROLEPLAY_DIR, `${ep.id}-clerk.webp`);
  const customerPath = path.join(ROLEPLAY_DIR, `${ep.id}-customer.webp`);

  console.log(`=== ${ep.id.toUpperCase()} ===`);
  const okSide = await generateOne(PROTAGONIST_REF, "ep01-seongsu-side.webp", ep.side, sidePath);
  if (okSide) {
    await generateOne(sidePath, `${ep.id}-side.webp`, ep.clerk, clerkPath);
    await generateOne(sidePath, `${ep.id}-side.webp`, ep.customer, customerPath);
  }

  if (ep.id === endEp) break;
}

console.log("BATCH_DONE:", targetArg);
