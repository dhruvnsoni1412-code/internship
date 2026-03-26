import realisticNecklace from "@/assets/realistic_necklace.png";
import realisticEarrings from "@/assets/realistic_earrings.png";
import realisticRing from "@/assets/realistic_ring.png";
import realisticBracelet from "@/assets/realistic_bracelet.png";
import realisticAnklet from "@/assets/realistic_anklet.png";
import necklaceImg from "@/assets/necklace.jpg";
import ringImg from "@/assets/ring.jpg";
import braceletImg from "@/assets/bracelet.jpg";
import earringsImg from "@/assets/earrings.jpg";
import pendantImg from "@/assets/pendant.jpg";
import bangleImg from "@/assets/bangle.jpg";
import ankletImg from "@/assets/anklet.jpg";
import noseringImg from "@/assets/nosering.jpg";
import weddingSetImg from "@/assets/wedding-set.jpg";
import ring2Img from "@/assets/ring2.jpg";
import bracelet2Img from "@/assets/bracelet2.jpg";
import earrings2Img from "@/assets/earrings2.jpg";

export type JewelleryCategory = "Earrings" | "Necklace" | "Ring" | "Bracelet" | "Anklet" | "Nose Ring" | "Pendant" | "Wedding Set";

export interface JewelleryItem {
  id: string;
  image: string;
  name: string;
  type: string;
  category: JewelleryCategory;
  metal: "Gold" | "Silver" | "Platinum" | "Rose Gold";
  stone: "Diamond" | "Sapphire" | "Emerald" | "Ruby" | "None";
  reason: string;
}

export const jewelleryData: JewelleryItem[] = [
  // EARRINGS (6 items)
  {
    id: "e1", image: realisticEarrings, name: "Teardrop Diamond Earrings", type: "Earrings", category: "Earrings", metal: "Platinum", stone: "Diamond",
    reason: "Ideal for oval and round face shapes — the elongated design adds length and accentuates cheekbones beautifully."
  },
  {
    id: "e2", image: earringsImg, name: "Gold Chandelier Earrings", type: "Earrings", category: "Earrings", metal: "Gold", stone: "None",
    reason: "Classic warm gold tone perfect for matching warm skin undertones and balancing a strong jawline."
  },
  {
    id: "e3", image: earrings2Img, name: "Sapphire Stud Earrings", type: "Earrings", category: "Earrings", metal: "Silver", stone: "Sapphire",
    reason: "A subtle pop of color for cool undertones. Clean and minimalist for all face shapes."
  },
  {
    id: "e4", image: realisticEarrings, name: "Rose Gold Hoop Earrings", type: "Earrings", category: "Earrings", metal: "Rose Gold", stone: "None",
    reason: "Curves soften angular face shapes (like square and diamond), while rose gold adds a flush of warmth."
  },
  {
    id: "e5", image: earringsImg, name: "Emerald Drop Earrings", type: "Earrings", category: "Earrings", metal: "Platinum", stone: "Emerald",
    reason: "Provides a stunning contrast against dark hair and highlights olive to warm skin tones."
  },
  {
    id: "e6", image: earrings2Img, name: "Diamond Cluster Studs", type: "Earrings", category: "Earrings", metal: "Gold", stone: "Diamond",
    reason: "Draws attention to the eyes and cheekbones without overwhelming delicate features."
  },

  // NECKLACE (6 items)
  {
    id: "n1", image: realisticNecklace, name: "Royal Gold Necklace", type: "Necklace", category: "Necklace", metal: "Gold", stone: "None",
    reason: "A statement piece ideal for bringing a radiant, harmonious glow to warm skin tones."
  },
  {
    id: "n2", image: necklaceImg, name: "Silver Diamond Choker", type: "Necklace", category: "Necklace", metal: "Silver", stone: "Diamond",
    reason: "Accentuates the neckline and balances long or oval face shapes."
  },
  {
    id: "n3", image: realisticNecklace, name: "Rose Gold Layered Chain", type: "Necklace", category: "Necklace", metal: "Rose Gold", stone: "None",
    reason: "Modern and versatile, perfectly flattering for neutral and warm complexions."
  },
  {
    id: "n4", image: necklaceImg, name: "Platinum Emerald Collar", type: "Necklace", category: "Necklace", metal: "Platinum", stone: "Emerald",
    reason: "A luxurious fit for cool undertones, drawing the eye upwards."
  },
  {
    id: "n5", image: realisticNecklace, name: "Traditional Ruby Necklace", type: "Necklace", category: "Necklace", metal: "Gold", stone: "Ruby",
    reason: "Rich ruby tones contrast beautifully with traditional warm gold, enhancing naturally glowing skin."
  },
  {
    id: "n6", image: necklaceImg, name: "Princess Cut Diamond Necklace", type: "Necklace", category: "Necklace", metal: "Gold", stone: "Diamond",
    reason: "Timeless brilliance that suits every face shape and adds sparkle to your profile."
  },

  // RING (6 items)
  {
    id: "r1", image: realisticRing, name: "Solitaire Diamond Ring", type: "Ring", category: "Ring", metal: "Gold", stone: "Diamond",
    reason: "A timeless classic that works with every skin tone. The brilliant cut maximises light reflection."
  },
  {
    id: "r2", image: ringImg, name: "Platinum Halo Ring", type: "Ring", category: "Ring", metal: "Platinum", stone: "Diamond",
    reason: "Double halo setting in platinum maximises brilliance and pairs beautifully with cool skin undertones."
  },
  {
    id: "r3", image: ring2Img, name: "Rose Gold Eternity Band", type: "Ring", category: "Ring", metal: "Rose Gold", stone: "Diamond",
    reason: "A circle of diamonds symbolises eternal love, enhanced by the soft glow of rose gold."
  },
  {
    id: "r4", image: realisticRing, name: "Emerald Cut Silver Ring", type: "Ring", category: "Ring", metal: "Silver", stone: "Emerald",
    reason: "An elegant, elongated shape that makes fingers appear slender and graceful."
  },
  {
    id: "r5", image: ringImg, name: "Ruby Vintage Gold Ring", type: "Ring", category: "Ring", metal: "Gold", stone: "Ruby",
    reason: "Intricate vintage detailing in warm gold that complements deeply pigmented skin."
  },
  {
    id: "r6", image: ring2Img, name: "Sapphire Engagement Ring", type: "Ring", category: "Ring", metal: "Platinum", stone: "Sapphire",
    reason: "Cool blue hues in a bright platinum setting create a striking combination."
  },

  // BRACELET (6 items)
  {
    id: "b1", image: realisticBracelet, name: "Heritage Gold Bangle", type: "Bangle", category: "Bracelet", metal: "Gold", stone: "None",
    reason: "Intricate filigree craftsmanship in warm gold — perfect for warm undertones and traditional elegance."
  },
  {
    id: "b2", image: braceletImg, name: "Diamond Tennis Bracelet", type: "Bracelet", category: "Bracelet", metal: "Platinum", stone: "Diamond",
    reason: "A classic strand of diamonds that flatters every skin tone."
  },
  {
    id: "b3", image: bracelet2Img, name: "Rose Gold Charm Bracelet", type: "Bracelet", category: "Bracelet", metal: "Rose Gold", stone: "Sapphire",
    reason: "Vibrant gemstones set in rose gold create a playful yet luxurious statement piece for every occasion."
  },
  {
    id: "b4", image: realisticBracelet, name: "Silver Cuff Bracelet", type: "Bracelet", category: "Bracelet", metal: "Silver", stone: "None",
    reason: "A sleek, modern design that is especially striking on cool undertones."
  },
  {
    id: "b5", image: bangleImg, name: "Ruby Inlaid Bangle", type: "Bangle", category: "Bracelet", metal: "Gold", stone: "Ruby",
    reason: "Adding a touch of regal red to traditional gold, complementing warm complexions."
  },
  {
    id: "b6", image: braceletImg, name: "Emerald Link Bracelet", type: "Bracelet", category: "Bracelet", metal: "Silver", stone: "Emerald",
    reason: "Geometric links dotted with bright emeralds for a contemporary edge."
  },

  // ANKLET (5 items)
  {
    id: "a1", image: realisticAnklet, name: "Crystal Charm Anklet", type: "Anklet", category: "Anklet", metal: "Gold", stone: "None",
    reason: "Delicate gold chain with sparkling crystal accents, adding a subtle touch of glamour to any outfit."
  },
  {
    id: "a2", image: ankletImg, name: "Silver Bell Anklet", type: "Anklet", category: "Anklet", metal: "Silver", stone: "None",
    reason: "A traditional minimal silver anklet flattering for cool undertones."
  },
  {
    id: "a3", image: realisticAnklet, name: "Rose Gold Layered Anklet", type: "Anklet", category: "Anklet", metal: "Rose Gold", stone: "Diamond",
    reason: "Double layers catch the light beautifully, enhancing warm to neutral tones."
  },
  {
    id: "a4", image: ankletImg, name: "Platinum Diamond Payal", type: "Anklet", category: "Anklet", metal: "Platinum", stone: "Diamond",
    reason: "Luxurious pure platinum studded with tiny diamonds for an ultra-premium feel."
  },
  {
    id: "a5", image: realisticAnklet, name: "Ruby Droplet Anklet", type: "Anklet", category: "Anklet", metal: "Gold", stone: "Ruby",
    reason: "A striking, colorful design perfect for festive occasions."
  },

  // NOSE RING (5 items)
  {
    id: "nr1", image: noseringImg, name: "Diamond Stud Nose Ring", type: "Nose Ring", category: "Nose Ring", metal: "Gold", stone: "Diamond",
    reason: "A minimalist gold nose ring with a single diamond stud — elegant, refined, and perfect for all face shapes."
  },
  {
    id: "nr2", image: noseringImg, name: "Silver Hoop Nose Ring", type: "Nose Ring", category: "Nose Ring", metal: "Silver", stone: "None",
    reason: "A delicate silver hoop highlighting the center of the face, flattering on cool skin tones."
  },
  {
    id: "nr3", image: noseringImg, name: "Rose Gold Bridal Nath", type: "Nose Ring", category: "Nose Ring", metal: "Rose Gold", stone: "Ruby",
    reason: "An intricate traditional piece capturing the warm blush of rose gold."
  },
  {
    id: "nr4", image: noseringImg, name: "Platinum Emerald Nose Pin", type: "Nose Ring", category: "Nose Ring", metal: "Platinum", stone: "Emerald",
    reason: "A subtle pop of vibrant green set against bright, modern platinum."
  },
  {
    id: "nr5", image: noseringImg, name: "Traditional Gold Nath", type: "Nose Ring", category: "Nose Ring", metal: "Gold", stone: "None",
    reason: "A masterfully crafted piece for festive wear, amplifying warm, golden undertones."
  },

  // PENDANT (5 items)
  {
    id: "p1", image: pendantImg, name: "Golden Teardrop Pendant", type: "Pendant", category: "Pendant", metal: "Gold", stone: "Diamond",
    reason: "A stunning gold and diamond pendant that draws the eye downward, elongating the neckline for every face shape."
  },
  {
    id: "p2", image: realisticNecklace, name: "Emerald Halo Pendant", type: "Pendant", category: "Pendant", metal: "Platinum", stone: "Emerald",
    reason: "A striking central emerald surrounded by diamonds, perfect for contrasting cool skin tones."
  },
  {
    id: "p3", image: pendantImg, name: "Minimalist Silver Bar", type: "Pendant", category: "Pendant", metal: "Silver", stone: "None",
    reason: "A sleek, modern design that is universally flattering."
  },
  {
    id: "p4", image: realisticNecklace, name: "Sapphire Drop Pendant", type: "Pendant", category: "Pendant", metal: "Rose Gold", stone: "Sapphire",
    reason: "An elegant drop design that pairs cool blue with romantic rose gold."
  },
  {
    id: "p5", image: pendantImg, name: "Ruby Heart Pendant", type: "Pendant", category: "Pendant", metal: "Gold", stone: "Ruby",
    reason: "A vibrant romantic classic, highly complementary to warm and deep skin."
  },

  // WEDDING SET (5 items)
  {
    id: "w1", image: weddingSetImg, name: "Royal Bridal Set", type: "Wedding Set", category: "Wedding Set", metal: "Gold", stone: "Diamond",
    reason: "A complete bridal ensemble with necklace, earrings, and maang tikka — designed for the perfect wedding glow."
  },
  {
    id: "w2", image: realisticNecklace, name: "Platinum Diamond Bridal Set", type: "Wedding Set", category: "Wedding Set", metal: "Platinum", stone: "Diamond",
    reason: "A breathtakingly brilliant all-diamond set that radiates pure elegance and reflects cool undertones."
  },
  {
    id: "w3", image: weddingSetImg, name: "Temple Jewellery Set", type: "Wedding Set", category: "Wedding Set", metal: "Gold", stone: "Ruby",
    reason: "Heritage temple designs featuring intricately carved gold and ruby accents."
  },
  {
    id: "w4", image: realisticNecklace, name: "Emerald & Pearl Set", type: "Wedding Set", category: "Wedding Set", metal: "Silver", stone: "Emerald",
    reason: "A refreshing combination that brings a glowing, regal presence to bridal attire."
  },
  {
    id: "w5", image: weddingSetImg, name: "Rose Gold Contemporary Set", type: "Wedding Set", category: "Wedding Set", metal: "Rose Gold", stone: "None",
    reason: "A modern, floral-inspired set bringing warmth and a blush tone to the bride."
  }
];
