/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
// Real brand marks from Simple Icons (open source, CC0 icon set;
// trademarks belong to their owners). No AI-drawn lookalike logos:
// if a brand is not in the set, a clean letter mark is shown instead.
import {
  siNetflix,
  siSpotify,
  siIcloud,
  siApple,
  siDuolingo,
  siYoutube,
  siYoutubemusic,
  siYoutubetv,
  siAmazon,
  siAmazonprime,
  siPrimevideo,
  siGoogle,
  siGoogledrive,
  siGooglephotos,
  siGmail,
  siGooglepay,
  siApplepay,
  siSamsungpay,
  siPaypal,
  siVisa,
  siMastercard,
  siAmericanexpress,
  siWise,
  siPayoneer,
  siStripe,
  siRevolut,
  siVenmo,
  siCashapp,
  siZelle,
  siKlarna,
  siAdyen,
  siAlipay,
  siAdobe,
  siAdobecreativecloud,
  siAdobephotoshop,
  siAdobelightroom,
  siAdobeillustrator,
  siAdobepremierepro,
  siAdobeacrobatreader,
  siCanva,
  siOpenai,
  siAnthropic,
  siClaude,
  siPerplexity,
  siMax,
  siParamountplus,
  siCrunchyroll,
  siSony,
  siTwitch,
  siDiscord,
  siTelegram,
  siWhatsapp,
  siSignal,
  siX,
  siFacebook,
  siInstagram,
  siTiktok,
  siSnapchat,
  siReddit,
  siPinterest,
  siLinkedin,
  siGithub,
  siGitlab,
  siNotion,
  siSlack,
  siZoom,
  siDropbox,
  siFigma,
  siGrammarly,
  siCoursera,
  siUdemy,
  siKhanacademy,
  siSkillshare,
  siApplemusic,
  siApplearcade,
  siAppletv,
  siSoundcloud,
  siTidal,
  siAudible,
  siPlaystation,
  siNintendo,
  siSteam,
  siEpicgames,
  siUbisoft,
  siEa,
  siNordvpn,
  siExpressvpn,
  siProtonvpn,
  siProtonmail,
  siProtondrive,
  siSurfshark,
  siMullvad,
  siLastpass,
  si1password,
  siBitwarden,
  siEvernote,
  siTodoist,
  siTrello,
  siAsana,
  siAirtable,
  siMiro,
  siFramer,
  siWebflow,
  siWordpress,
  siShopify,
  siWix,
  siSquarespace,
  siHostinger,
  siCloudflare,
  siDigitalocean,
  siVultr,
  siHeroku,
  siVercel,
  siNetlify,
  siSupabase,
  siFirebase,
  siMongodb,
  siDocker,
  siLinux,
  siUbuntu,
  siAndroid,
  siIos,
  siSamsung,
  siXiaomi,
  siHuawei,
  siOneplus,
  siVivo,
  siOppo,
  siAirbnb,
  siUber,
  siJio,
  siPaytm,
  siPhonepe,
  siHdfcbank,
  siIcicibank,
  siChase,
  siBankofamerica,
  siWellsfargo,
  siHsbc,
  siBarclays,
  siDeutschebank,
  siGoldmansachs,
  type SimpleIcon,
} from "simple-icons";

const ICONS: Record<string, SimpleIcon> = {
  netflix: siNetflix,
  spotify: siSpotify,
  icloud: siIcloud,
  apple: siApple,
  duolingo: siDuolingo,
  youtube: siYoutube,
  youtubemusic: siYoutubemusic,
  youtubetv: siYoutubetv,
  amazon: siAmazon,
  amazonprime: siAmazonprime,
  primevideo: siPrimevideo,
  google: siGoogle,
  googledrive: siGoogledrive,
  googlephotos: siGooglephotos,
  gmail: siGmail,
  googlepay: siGooglepay,
  applepay: siApplepay,
  samsungpay: siSamsungpay,
  paypal: siPaypal,
  visa: siVisa,
  mastercard: siMastercard,
  americanexpress: siAmericanexpress,
  wise: siWise,
  payoneer: siPayoneer,
  stripe: siStripe,
  revolut: siRevolut,
  venmo: siVenmo,
  cashapp: siCashapp,
  zelle: siZelle,
  klarna: siKlarna,
  adyen: siAdyen,
  alipay: siAlipay,
  adobe: siAdobe,
  adobecreativecloud: siAdobecreativecloud,
  adobephotoshop: siAdobephotoshop,
  adobelightroom: siAdobelightroom,
  adobeillustrator: siAdobeillustrator,
  adobepremierepro: siAdobepremierepro,
  adobeacrobatreader: siAdobeacrobatreader,
  canva: siCanva,
  openai: siOpenai,
  anthropic: siAnthropic,
  claude: siClaude,
  perplexity: siPerplexity,
  max: siMax,
  paramountplus: siParamountplus,
  crunchyroll: siCrunchyroll,
  sony: siSony,
  twitch: siTwitch,
  discord: siDiscord,
  telegram: siTelegram,
  whatsapp: siWhatsapp,
  signal: siSignal,
  x: siX,
  facebook: siFacebook,
  instagram: siInstagram,
  tiktok: siTiktok,
  snapchat: siSnapchat,
  reddit: siReddit,
  pinterest: siPinterest,
  linkedin: siLinkedin,
  github: siGithub,
  gitlab: siGitlab,
  notion: siNotion,
  slack: siSlack,
  zoom: siZoom,
  dropbox: siDropbox,
  figma: siFigma,
  grammarly: siGrammarly,
  coursera: siCoursera,
  udemy: siUdemy,
  khanacademy: siKhanacademy,
  skillshare: siSkillshare,
  applemusic: siApplemusic,
  applearcade: siApplearcade,
  appletv: siAppletv,
  soundcloud: siSoundcloud,
  tidal: siTidal,
  audible: siAudible,
  playstation: siPlaystation,
  nintendo: siNintendo,
  steam: siSteam,
  epicgames: siEpicgames,
  ubisoft: siUbisoft,
  ea: siEa,
  nordvpn: siNordvpn,
  expressvpn: siExpressvpn,
  protonvpn: siProtonvpn,
  protonmail: siProtonmail,
  protondrive: siProtondrive,
  surfshark: siSurfshark,
  mullvad: siMullvad,
  lastpass: siLastpass,
  "1password": si1password,
  bitwarden: siBitwarden,
  evernote: siEvernote,
  todoist: siTodoist,
  trello: siTrello,
  asana: siAsana,
  airtable: siAirtable,
  miro: siMiro,
  framer: siFramer,
  webflow: siWebflow,
  wordpress: siWordpress,
  shopify: siShopify,
  wix: siWix,
  squarespace: siSquarespace,
  hostinger: siHostinger,
  cloudflare: siCloudflare,
  digitalocean: siDigitalocean,
  vultr: siVultr,
  heroku: siHeroku,
  vercel: siVercel,
  netlify: siNetlify,
  supabase: siSupabase,
  firebase: siFirebase,
  mongodb: siMongodb,
  docker: siDocker,
  linux: siLinux,
  ubuntu: siUbuntu,
  android: siAndroid,
  ios: siIos,
  samsung: siSamsung,
  xiaomi: siXiaomi,
  huawei: siHuawei,
  oneplus: siOneplus,
  vivo: siVivo,
  oppo: siOppo,
  airbnb: siAirbnb,
  uber: siUber,
  jio: siJio,
  paytm: siPaytm,
  phonepe: siPhonepe,
  hdfcbank: siHdfcbank,
  icicibank: siIcicibank,
  chase: siChase,
  bankofamerica: siBankofamerica,
  wellsfargo: siWellsfargo,
  hsbc: siHsbc,
  barclays: siBarclays,
  deutschebank: siDeutschebank,
  goldmansachs: siGoldmansachs,
};

/* Names people actually type, mapped to the brand whose real logo fits. */
const ALIASES: Record<string, string> = {
  chatgpt: "openai", gpt: "openai", "chat gpt": "openai",
  icloudplus: "icloud", "icloud+": "icloud", appleicloud: "icloud",
  yt: "youtube", "youtube premium": "youtube", "youtube music": "youtubemusic",
  "prime video": "primevideo", amazonprimevideo: "primevideo", "amazon prime": "amazonprime",
  "google drive": "googledrive", "google photos": "googlephotos", "google one": "google",
  "google pay": "googlepay", gpay: "googlepay", "apple pay": "applepay", "samsung pay": "samsungpay",
  "apple music": "applemusic", "apple tv": "appletv", "apple arcade": "applearcade",
  "adobe creative cloud": "adobecreativecloud", creativecloud: "adobecreativecloud",
  photoshop: "adobephotoshop", lightroom: "adobelightroom", illustrator: "adobeillustrator",
  "premiere pro": "adobepremierepro", acrobat: "adobeacrobatreader",
  "hbo max": "max", hbo: "max", "paramount+": "paramountplus", "paramount plus": "paramountplus",
  twitter: "x", "x premium": "x", "meta verified": "facebook",
  "microsoft 365": "", office365: "", microsoft: "", // not in the set: letter mark, never a fake
  "hdfc bank": "hdfcbank", hdfc: "hdfcbank", "icici bank": "icicibank", icici: "icicibank",
  "bank of america": "bankofamerica", bofa: "bankofamerica", "wells fargo": "wellsfargo",
  "deutsche bank": "deutschebank", "goldman sachs": "goldmansachs",
  amex: "americanexpress", "american express": "americanexpress",
  psn: "playstation", "playstation plus": "playstation", "ea play": "ea",
  "proton vpn": "protonvpn", "proton mail": "protonmail", "proton drive": "protondrive",
  "nord vpn": "nordvpn", "express vpn": "expressvpn",
  "1password": "1password", onepassword: "1password",
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ").trim();
const squash = (s: string) => norm(s).replace(/[ +]/g, "");

/* Match a typed name to a real brand logo, case-insensitively.
   Tries the full name, common aliases, then the name without plan
   words (Premium, Plus, Pro...). Returns the brand slug or null. */
export function matchBrand(name: string): string | null {
  const raw = norm(name);
  if (!raw) return null;
  const candidates = [raw, squash(raw)];
  const stripped = raw.replace(/\b(premium|plus|pro|subscription|app|monthly|family|individual|student|basic|standard|gold|platinum)\b/g, " ").replace(/\s+/g, " ").trim();
  candidates.push(stripped, squash(stripped));
  const firstTwo = raw.split(" ").slice(0, 2).join(" ");
  candidates.push(firstTwo, squash(firstTwo), raw.split(" ")[0] ?? "");
  for (const c of candidates) {
    if (!c) continue;
    const alias = ALIASES[c];
    if (alias !== undefined) return alias && ICONS[alias] ? alias : null;
    const key = squash(c);
    if (ICONS[key]) return key;
  }
  return null;
}

export function brandIcon(slug: string | null | undefined): SimpleIcon | null {
  return slug ? ICONS[slug] ?? null : null;
}

/* Letter-mark colours: brand-ish basic colours for banks/wallets whose
   real logo is not in the open set. Plain, readable, never fake art. */
const LETTER_COLOURS: Record<string, string> = {
  cash: "#08663f", "debit card": "#0847b4", "credit card": "#9a6700",
  hbl: "#007a3d", "hbl konnect": "#007a3d", mcb: "#00843d", "mcb lite": "#00843d", "mcb islamic": "#00843d",
  ubl: "#0057a8", "ubl omni": "#0057a8", "ubl ameen": "#0057a8",
  "meezan bank": "#0b7a55", "meezan mobile": "#0b7a55", "allied bank": "#b01e12", myabl: "#b01e12",
  "bank alfalah": "#b01e12", alfa: "#b01e12", "faysal bank": "#0847b4", "askari bank": "#0057a8",
  "bank al habib": "#007a3d", "js bank": "#9a6700", "soneri bank": "#b01e12",
  "bank of punjab": "#007a3d", "national bank of pakistan": "#007a3d", nbp: "#007a3d",
  "standard chartered": "#007a3d", habibmetro: "#007a3d", "samba bank": "#0847b4",
  silkbank: "#0e7490", "summit bank": "#0847b4", bankislami: "#007a3d",
  "dubai islamic bank pakistan": "#007a3d", "al baraka": "#b01e12", "first women bank": "#9a6700",
  jazzcash: "#b01e12", easypaisa: "#007a3d", raast: "#007a3d", sadapay: "#0e7490",
  nayapay: "#0847b4", "1link": "#0847b4", payfast: "#0847b4", keenu: "#9a6700",
  finja: "#0e7490", tag: "#0847b4", zindigi: "#9a6700",
  sbi: "#0847b4", "axis bank": "#7a1f3d", "kotak mahindra": "#b01e12",
  "punjab national bank": "#9a6700", "bank of baroda": "#9a4a08", "canara bank": "#0847b4",
  "union bank of india": "#b01e12", "idfc first": "#7a1f3d", "yes bank": "#0847b4",
  "indusind bank": "#7a1f3d", "federal bank": "#0847b4", "rbl bank": "#b01e12",
  upi: "#007a3d", bhim: "#0847b4", rupay: "#9a4a08",
  citibank: "#0847b4", lloyds: "#007a3d", "bnp paribas": "#007a3d", santander: "#b01e12",
  ubs: "#b01e12", "morgan stanley": "#0847b4", "emirates nbd": "#0847b4", adcb: "#b01e12",
  fab: "#0847b4", "al rajhi": "#0847b4", "saudi national bank": "#007a3d",
  "qatar national bank": "#7a1f3d", mashreq: "#9a4a08", dbs: "#b01e12", ocbc: "#b01e12",
  uob: "#0847b4", maybank: "#9a6700", cimb: "#b01e12",
  unionpay: "#b01e12", "swift/iban bank transfer": "#0847b4",
};
const FALLBACK = ["#0847b4", "#08663f", "#b01e12", "#9a6700", "#0e7490"];
export function letterColour(name: string): string {
  const hit = LETTER_COLOURS[norm(name)];
  if (hit) return hit;
  let h = 0;
  for (const ch of norm(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK[h % FALLBACK.length] ?? "#0847b4";
}
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return (words[0] ?? "?").slice(0, 2).toUpperCase();
  return `${(words[0] ?? "")[0] ?? ""}${(words[1] ?? "")[0] ?? ""}`.toUpperCase();
}

/* The mark shown next to a subscription or account name: the real brand
   logo in its brand colour when the open set has it, otherwise a clean
   letter mark. `brand` is the stored match slug, if any. */
export function BrandMark({ name, brand, size = 40 }: { name: string; brand?: string; size?: number }) {
  const icon = brandIcon(brand) ?? brandIcon(matchBrand(name));
  if (icon) {
    return (
      <span aria-hidden="true" title={icon.title} style={{ width: size, height: size }}
        className="flex shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-[var(--border)] bg-white">
        <svg width={Math.round(size * 0.58)} height={Math.round(size * 0.58)} viewBox="0 0 24 24" role="img" aria-label={icon.title}>
          <path d={icon.path} fill={`#${icon.hex}`} />
        </svg>
      </span>
    );
  }
  return (
    <span aria-hidden="true" style={{ width: size, height: size, background: letterColour(name), fontSize: Math.max(11, Math.round(size * 0.36)) }}
      className="flex shrink-0 items-center justify-center rounded-[10px] font-extrabold text-white">
      {initials(name)}
    </span>
  );
}

/* ---------------- account catalogue ----------------
   Picking one adds it to the user's own accounts; nothing here is
   forced into anyone's ledger. Currency is the usual home currency,
   used only as the starting label — the user can change it. */
export interface AccountOption { name: string; currency: string; country: string }
export interface AccountGroup { label: string; options: AccountOption[] }
const opt = (country: string, currency: string) => (name: string): AccountOption => ({ name, currency, country });
const pk = opt("Pakistan", "PKR");
const ind = opt("India", "INR");

export const ACCOUNT_GROUPS: AccountGroup[] = [
  { label: "Cash & cards", options: ["Cash", "Debit Card", "Credit Card"].map(pk) },
  {
    label: "Pakistan — banks",
    options: [
      "HBL", "MCB", "UBL", "Meezan Bank", "Allied Bank", "Bank Alfalah", "Faysal Bank",
      "Askari Bank", "Bank AL Habib", "JS Bank", "Soneri Bank", "Bank of Punjab",
      "National Bank of Pakistan", "Standard Chartered", "HabibMetro", "Samba Bank",
      "Silkbank", "Summit Bank", "BankIslami", "Dubai Islamic Bank Pakistan", "Al Baraka",
      "MCB Islamic", "UBL Ameen", "First Women Bank",
    ].map(pk),
  },
  {
    label: "Pakistan — microfinance banks",
    options: [
      "NRSP Microfinance", "Khushhali Microfinance", "FINCA Microfinance",
      "U Microfinance", "Telenor Microfinance", "Mobilink Microfinance",
    ].map(pk),
  },
  {
    label: "Pakistan — wallets & digital payments",
    options: [
      "JazzCash", "Easypaisa", "Raast", "SadaPay", "NayaPay", "1Link", "PayFast",
      "Keenu", "Finja", "TAG", "Zindigi", "MyABL", "HBL Konnect", "MCB Lite",
      "UBL Omni", "Alfa (Bank Alfalah)", "Meezan Mobile",
    ].map(pk),
  },
  {
    label: "India — banks & payments",
    options: [
      "SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra",
      "Punjab National Bank", "Bank of Baroda", "Canara Bank", "Union Bank of India",
      "IDFC First", "Yes Bank", "IndusInd Bank", "Federal Bank", "RBL Bank",
      "UPI", "PhonePe", "Paytm", "BHIM", "RuPay",
    ].map(ind),
  },
  {
    label: "International — banks",
    options: [
      ...["Chase", "Bank of America", "Wells Fargo", "Citibank", "Goldman Sachs", "Morgan Stanley"].map(opt("United States", "USD")),
      ...["HSBC", "Barclays", "Lloyds", "Standard Chartered"].map(opt("United Kingdom", "GBP")),
      ...["Deutsche Bank", "BNP Paribas", "Santander", "UBS"].map(opt("Europe", "EUR")),
      ...["Emirates NBD", "ADCB", "FAB", "Mashreq"].map(opt("UAE", "AED")),
      ...["Al Rajhi", "Saudi National Bank"].map(opt("Saudi Arabia", "SAR")),
      ...["Qatar National Bank"].map(opt("Qatar", "QAR")),
      ...["DBS", "OCBC", "UOB"].map(opt("Singapore", "SGD")),
      ...["Maybank", "CIMB"].map(opt("Malaysia", "MYR")),
    ],
  },
  {
    label: "International — payments",
    options: [
      ...["Visa", "Mastercard", "American Express", "UnionPay", "PayPal", "Wise",
        "Payoneer", "Stripe", "Apple Pay", "Google Pay", "Samsung Pay",
        "SWIFT/IBAN Bank Transfer"].map(opt("International", "USD")),
    ],
  },
];

export const CURRENCIES = ["PKR", "USD", "EUR", "GBP", "AED", "SAR", "INR", "QAR", "SGD", "MYR"];

/* Careful matching for free-text titles/notes: only a clear brand name
   (the whole text, or brand + plan words like "Netflix Premium")
   matches. Random words inside a sentence never get a logo. */
export function matchBrandStrict(text: string): string | null {
  const raw = norm(text);
  if (!raw || raw.split(" ").length > 4) return null;
  const stripped = raw.replace(/\b(premium|plus|pro|subscription|app|monthly|family|individual|student|basic|standard|gold|platinum|bill|payment|recharge|package)\b/g, " ").replace(/\s+/g, " ").trim();
  for (const c of [raw, squash(raw), stripped, squash(stripped)]) {
    if (!c) continue;
    const alias = ALIASES[c];
    if (alias !== undefined) return alias && ICONS[alias] ? alias : null;
    const key = squash(c);
    if (ICONS[key]) return key;
  }
  return null;
}
