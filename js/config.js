const APP_VERSION = 'V3.3';
const STORAGE_KEY = 'analisisPasarV3';
const BACKUP_STORAGE_KEY = 'analisisPasarV3_backup';
const LEGACY_STORAGE_KEY = 'analisisPasarV2';

const state = {
  package: { code: "", name: "", type: "", opd: "", ppk: "", fund: "", year: 2026, location: "", date: "", need: "" },
  analysis: { availability: "", volume: "", capability: "", category: "", priceComparison: "", conclusion: "" },
  decision: { catalogue: "", method: "", executor: "", packageValue: "", justification: "", notes: "" },
  dpp: {
    kopImageDataUrl: "",
    place: "Singasana",
    date: "",
    number: "",
    nature: "Biasa",
    attachment: "1 (satu) gabung",
    subject: "Dokumen Persiapan Pengadaan Barang /Jasa",
    consolidationType: "Non-Konsolidasi",
    program: "",
    activity: "",
    subActivity: "",
    division: "",
    dpaNo: "",
    pagu: "",
    rupCode: "",
    disbursementMethod: "",
    paymentTerm: "",
    deliveryLocation: "",
    deliverySchedule: "",
    warranty: "",
    signerTitle: "",
    signerName: "",
    signerRank: "",
    signerNip: ""
  },
  items: [],
  catalog: {},
  prices: {},
  specs: {},
  priceDecision: { reason: "", items: {} },
  specGeneral: { time: "", location: "" },
  affirmation: {},
  specConclusion: "",
  providerEvaluation: { selectedProvider: '', decisionStatus: '', ppkNote: '' },
  checks: {}
};

const uid = () => Math.random().toString(36).slice(2, 10);
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);
const formatDesimal = n => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function opts(arr, val) {
  return '<option value="">Pilih</option>' + arr.map(a => `<option ${a === val ? 'selected' : ''}>${a}</option>`).join('');
}

function terbilang(nilai) {
  const angka = Math.floor(Math.abs(Number(nilai) || 0));
  const baca = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  if (angka < 12) return baca[angka];
  if (angka < 20) return terbilang(angka - 10) + " belas";
  if (angka < 100) return terbilang(Math.floor(angka / 10)) + " puluh " + terbilang(angka % 10);
  if (angka < 200) return "seratus " + terbilang(angka - 100);
  if (angka < 1000) return terbilang(Math.floor(angka / 100)) + " ratus " + terbilang(angka % 100);
  if (angka < 2000) return "seribu " + terbilang(angka - 1000);
  if (angka < 1000000) return terbilang(Math.floor(angka / 1000)) + " ribu " + terbilang(angka % 1000);
  if (angka < 1000000000) return terbilang(Math.floor(angka / 1000000)) + " juta " + terbilang(angka % 1000000);
  if (angka < 1000000000000) return terbilang(Math.floor(angka / 1000000000)) + " miliar " + terbilang(angka % 1000000000);
  if (angka < 1000000000000000) return terbilang(Math.floor(angka / 1000000000000)) + " triliun " + terbilang(angka % 1000000000000);
  return "";
}

function formatTerbilangRupiah(nilai) {
  const n = Math.round(Number(nilai) || 0);
  if (n <= 0) return "Nol rupiah";
  const teks = terbilang(n).replace(/\s+/g, ' ').trim();
  return teks.charAt(0).toUpperCase() + teks.slice(1) + " rupiah";
}

function formatTanggalIndo(isoDate) {
  if (!isoDate) return '..........................';
  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${Number(parts[2])} ${months[Number(parts[1]) - 1] || ''} ${parts[0]}`;
}

function ensureItemData(id) {
  state.catalog[id] ??= {};
  state.prices[id] ??= [];
  state.specs[id] ??= {};
}

function getTotalAnggaranDPA() {
  return (state.items || []).reduce((total, item) => {
    const volume = Number(item.volume) || 0;
    const hargaSatuan = Number(item.dpaPrice) || 0;
    return total + (volume * hargaSatuan);
  }, 0);
}

function getTotalHps() {
  return (state.items || []).reduce((a, it) => a + (Number(state.priceDecision?.items?.[it.id]?.unitPrice) || 0) * (Number(it.volume) || 0), 0);
}

function getRecipientText() {
  const hps = getTotalHps();
  if (hps > 200000000) {
    return "Kepala Bagian Pengadaan Barang dan Jasa Setda Kabupaten Tabanan";
  }
  const opd = (state.package?.opd || '').trim() || '[Perangkat Daerah]';
  return `Pejabat Pengadaan Pada ${opd}`;
}

function getItemPriceStats(itemId) {
  const providers = state.catalog[itemId]?.providers || [];
  const vals = providers
    .filter(v => v.comparable === 'Dapat dibandingkan' && Number(v.price) > 0)
    .map(v => Number(v.price) + (Number(v.adjust) || 0))
    .filter(v => Number.isFinite(v) && v > 0)
    .sort((a, b) => a - b);
  const count = vals.length;
  const avg = count ? vals.reduce((a, b) => a + b, 0) / count : 0;
  const median = count ? (count % 2 ? vals[(count - 1) / 2] : (vals[count / 2 - 1] + vals[count / 2]) / 2) : 0;
  return { count, min: count ? vals[0] : 0, max: count ? vals[count - 1] : 0, avg, median };
}
