// ============================================================================
// FIGMA CONSOLE SYNC SCRIPT — 期末作業-11320614 - 網站設計 (0siJOT8RGRJFb3IrleyNAe)
// Usage: In Figma -> Plugins -> Development -> Open Console -> Paste & Enter
// Syncs:
// 1. All Title components & headings to Lora SemiBold (600)
// 2. Footer Newsletter "Sign Up" button to single horizontal line (no wrap)
// 3. Separate NavPage / Rat and NavPage / Ox navigation pages
// 4. 6 Distinct Merchandise items in Homepage UI & NavPage / Product
// ============================================================================

(async () => {
  await figma.loadFontAsync({ family: "Lora", style: "SemiBold" });
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Medium" });
  await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
  await figma.loadFontAsync({ family: "Inter", style: "Bold" });

  // 1. Update Component `Tittle` (323:1107) and all title instances to Lora SemiBold
  const allTexts = figma.root.findAll(n => n.type === "TEXT");
  let titleCount = 0;
  for (const t of allTexts) {
    const str = (t.characters || "").trim();
    if (
      ["ZODIAC IP UNIVERSITY", "CHARACTER INTRODUCE", "MERCHANDISE SHOP", "CONTACT US", "Merchandise Shop", "THE RAT", "THE OX"].includes(str) ||
      t.parent?.name === "Tittle"
    ) {
      t.fontName = { family: "Lora", style: "SemiBold" };
      titleCount++;
    }
    // 2. Fix "Sign Up" button text in Footer so it never wraps vertically
    if (str === "Sign Up" || str === "Sign\nUp") {
      t.characters = "Sign Up";
      t.textAutoResize = "WIDTH_AND_HEIGHT";
      if (t.parent && "resize" in t.parent && t.parent.width < 88) {
        t.parent.resize(92, t.parent.height);
      }
    }
  }

  // 3. Split NavPage / Character (333:511) into 2 separate navigation pages:
  //    - NavPage / Character — THE RAT (Chuột Tý)
  //    - NavPage / Character — THE OX (Trâu Ngưu)
  const uiPage = figma.root.children.find(p => p.id === "170:3" || p.name === "UI");
  if (uiPage) {
    await figma.setCurrentPageAsync(uiPage);
    const charPage = uiPage.children.find(c => c.name.includes("NavPage / Character"));
    if (charPage) {
      charPage.name = "NavPage / Character 01 — THE RAT (Dedicated Page)";
      const oxClone = charPage.clone();
      oxClone.name = "NavPage / Character 02 — THE OX (Dedicated Page)";
      oxClone.x = charPage.x + 1520;
      oxClone.y = charPage.y;
      uiPage.appendChild(oxClone);

      // Remove Ox from Rat page, and remove Rat from Ox page
      const oxInRat = charPage.children.find(c => c.name.includes("Ox Character Introduce"));
      if (oxInRat) oxInRat.remove();

      const ratInOx = oxClone.children.find(c => c.name.includes("Rat Character Introduce"));
      if (ratInOx) ratInOx.remove();
    }

    // 4. Update the 6 Merchandise Shop Card Titles in Homepage UI (255:166) & NavPage / Product (333:760)
    //    so all 6 items are distinct (01 Tote, 02 Badana Skin, 03 T-Shirt, 04 Keychains, 05 Sticker Pack, 06 Blindbox Phonecharm)
    const merchSpecs = [
      { kicker: "01 · TOTE BAG COLLECTION", title: "越南越愛 Yellow-Strap Canvas Tote", price: "$34.99" },
      { kicker: "02 · SILK BADANA COLLECTION", title: "BADANA SKIN (5-Zodiac Silk Scarf)", price: "$24.99" },
      { kicker: "03 · APPAREL COLLECTION", title: "Oversized Graphic Cotton T-Shirt", price: "$44.99" },
      { kicker: "04 · KEYCHAIN COLLECTION", title: "6-Zodiac Acrylic Keychain Set", price: "$18.99" },
      { kicker: "05 · STATIONERY COLLECTION", title: "Die-Cut Meme & 6-Zodiac Sticker Pack", price: "$12.99" },
      { kicker: "06 · ART TOY & CHARM", title: "3D Head Blindbox & Beaded Phone Charm", price: "$29.99" }
    ];

    const updateShopRows = (rootFrame) => {
      if (!rootFrame) return;
      const cards = rootFrame.findAll(n => n.name === "Card_Shop / Tshirt" && n.parent?.type === "FRAME");
      cards.slice(0, 6).forEach((card, idx) => {
        const spec = merchSpecs[idx];
        if (!spec) return;
        const texts = card.findAll(n => n.type === "TEXT");
        for (const tx of texts) {
          if (tx.characters.includes("COLLECTION")) tx.characters = spec.kicker;
          else if (tx.characters.includes("T-Shirt") || tx.characters.includes("BADANA")) tx.characters = spec.title;
          else if (tx.characters.startsWith("$")) tx.characters = spec.price;
        }
      });
    };

    updateShopRows(uiPage.children.find(c => c.name === "Homepage UI"));
    updateShopRows(uiPage.children.find(c => c.name.includes("NavPage / Product")));
  }

  figma.notify(`✅ Synced ${titleCount} Lora SemiBold headings, horizontal Sign Up, separate Rat/Ox pages & 6 Merch items!`);
})();
