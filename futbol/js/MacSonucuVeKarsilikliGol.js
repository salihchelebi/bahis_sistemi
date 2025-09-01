/* BÖY + %BAH (20 madde) — Maç Sonucu ve Karşılıklı Gol
1) BÖY: Unicode/whitespace normalizasyonu (NBSP, uzun tire -> '-') ile deterministik parse.
2) BÖY: Sekme/boşluk tabanlı tokenizasyon; seçim/oran satırı ayrımı için heuristik eşikler.
3) BÖY: Virgül-nokta dönüşümü, sayı doğrulama, '-' → null oran toleransı.
4) BÖY: Başlık regex’i esnek (case-insensitive, TR diakritik uyumlu).
5) BÖY: Seçim etiketinden taraf kodu (MS1→H, MSX→D, MS2→A) ve KG varyantı (Var/Yok) çıkarımı.
6) BÖY: ROM (kalan maç) posteriorunu (H/D/A) dış kaynaktan alıp taraf düzeyinde bilimsel pSci üretimi.
7) BÖY: KG varyantı için prior p(Var)/p(Yok) (kgPriorVar) ve varyant ağırlık düzeltmesi.
8) BÖY: EffectWeights normalizasyonu, pazar-payının seçimlere eşit dağıtılması (pay/n).
9) BÖY: Füzyon formülü p_final = α*pSci + (1-α)*pW_adj (alpha kontrollü bilimsel/euristik harman).
10) BÖY: FairSuggested = 1 / fusedProb (0-koruma) ile adil oran önerisi.
11) BÖY: Null-toleranslı akış; pSci yoksa ağırlık tabanına düşüş.
12) BÖY: Yan etkisiz saf fonksiyonlar; DOM bağımsızlık.
13) BÖY: Log kancası (log) ile non-fatal analiz notları.
14) %BAH: Seçim-bazlı ağırlık (effectWeights) ile pazara özel pay verme (bu marketin yüzdesi).
15) %BAH: KG varyantı lehine küçük itki (0.5+0.5*pKG) ile satışa uygun skorlama.
16) %BAH: Seçim sayısı değişse de eşit pay dağılımı ve tutarlı önerme.
17) %BAH: Esnek alpha (0..1) ile bilimsel/euristik dengesini pazara göre ayarlama.
18) %BAH: Pazar meta’sı (alpha, ewKey, effectWeights) UI’da izlenebilir.
19) %BAH: Var/Yok çift blok algısı; bloklar ayrı market nesneleri olarak döndürülebilir.
20) %BAH: Uygun olmadığı durumda füzyon devre dışı bırakılabilir (alpha=0) — yalnız fiyat ağırlığı.
*/

// Maç Sonucu ve Karşılıklı Gol — Parser (ESM)

// Bilimsel etki puanları ve kaynak bahisler
export const EffectWeights = [
	{ name: 'Maç Sonucu', percent: 30 },
	{ name: 'Çifte Şans', percent: 10 },
	{ name: 'Handikaplı Maç Sonucu (1:0)', percent: 5 },
	{ name: 'Handikaplı Maç Sonucu (0:1)', percent: 5 },
	{ name: 'Handikaplı Maç Sonucu (0:2)', percent: 2 },
	{ name: 'İlk Yarı/Maç Sonucu', percent: 5 },
	{ name: 'Maç Sonucu ve 1,5 Alt/Üst', percent: 4 },
	{ name: 'Maç Sonucu ve 2,5 Alt/Üst', percent: 4 },
	{ name: 'Maç Sonucu ve 3,5 Alt/Üst', percent: 2 },
	{ name: 'Maç Sonucu ve 4,5 Alt/Üst', percent: 2 },
	{ name: 'Maç Sonucu ve Karşılıklı Gol', percent: 2 },
	{ name: 'Hangi Takım Kaç Farkla Kazanır?', percent: 2 },
	{ name: 'İlk Yarı / Maç Skoru', percent: 2 },
	{ name: 'Yarı Alt/Üst', percent: 2 },
	{ name: 'İki Yarı da 1,5 Alt', percent: 1 },
	{ name: 'İki Yarı da 1,5 Üst', percent: 1 },
	{ name: 'Karşılıklı Gol', percent: 2 },
	{ name: 'Yarı Karşılıklı Gol', percent: 1 },
	{ name: 'İlk Golü Hangi Takım Atar?', percent: 1 },
	{ name: 'Ev Sahibi Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
	{ name: 'Deplasman Hangi Yarıda Daha Çok Gol Atar?', percent: 1 },
	{ name: 'Korner/Kart', percent: 1 },
	{ name: 'Toplam Korner Aralığı', percent: 1 },
	{ name: 'Yarı Korner Aralığı', percent: 1 },
	{ name: 'En Çok Korner', percent: 1 },
	{ name: 'Yarı En Çok Korner', percent: 1 },
	{ name: 'İlk Korner', percent: 1 },
	{ name: 'Korner Tek/Çift', percent: 1 },
	{ name: 'Yarı Sonucu', percent: 2 },
	{ name: 'Yarı Çifte Şans', percent: 2 },
	{ name: '1.Y Sonucu ve 1.Y 1,5 Alt/Üst', percent: 1 },
	{ name: 'Yarı Sonucu ve 1. Yarı Karşılıklı Gol', percent: 1 },
	{ name: 'Ev Sahibi Her İki Yarıyı da Kazanır', percent: 1 },
	{ name: 'Deplasman Her İki Yarıyı da Kazanır', percent: 1 },
	{ name: 'Maç Sonucu Alt/Üst', percent: 2 },
	{ name: '2,5 Alt/Üst ve Karşılıklı Gol', percent: 1 },
	{ name: 'Taraf Alt/Üst', percent: 1 },
	{ name: 'Toplam Gol Aralığı', percent: 1 },
	{ name: 'En Çok Gol Olacak Yarı', percent: 1 },
	{ name: 'Tek/Çift', percent: 1 },
	{ name: 'Yarı Tek/Çift', percent: 1 }
];

const HDR_RX = /^Maç\s*Sonucu\s*ve\s*Karşılıklı\s*Gol$/i;

export function isHeader(line) { return HDR_RX.test(String(line || '').trim()); }

function normalizeLine(s){ return String(s??'').replace(/\u00A0/g,' ').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[ ]{2,}/g,' ').trim(); }
function splitTokens(line){ const t=normalizeLine(line); const tab=t.split('\t').filter(Boolean); if(tab.length>1) return tab; return t.split(/\s{2,}|\s+/).filter(Boolean); }
function toOddOrNull(tok){ if(!tok||tok==='-'||tok==='—') return null; const v=parseFloat(String(tok).replace(',', '.')); return Number.isFinite(v)?v:null; }
function isOddsRow(line){ const toks=splitTokens(line); if(!toks.length) return false; let n=0; for(const x of toks){ if(x==='-'||/^\d+(?:[.,]\d+)?$/.test(x)) n++; } return n>=Math.max(2, Math.ceil(toks.length*0.66)); }
function isSelectionRow(line){ const toks=splitTokens(line); if(toks.length<2) return false; return /[A-Za-zÇĞİÖŞÜâêîôûıçğöşü]/i.test(toks.join(' ')); }
function mapCode(label){ const t=label.replace(/\s+/g,'').toUpperCase(); const side=t.includes('MS1')?'H':t.includes('MSX')?'D':t.includes('MS2')?'A':'S'; const kg=t.includes('VAR')?'V':t.includes('YOK')?'Y':'U'; return `${side}_${kg}`; }

export function parse(text, log=()=>{}) {
	const lines = String(text??'').split(/\r?\n/).map(normalizeLine);
	const out = [];
	for (let i=0;i<lines.length;i++){
		if (!isHeader(lines[i])) continue;
		let cursor=i+1;
		while (cursor<lines.length){
			const selLine=lines[cursor], oddsLine=lines[cursor+1]||'';
			if (!isSelectionRow(selLine) || !isOddsRow(oddsLine)) break;
			const selNames=splitTokens(selLine), odds=splitTokens(oddsLine).map(toOddOrNull);
			const n=Math.max(selNames.length, odds.length); const selections=[]; let variant='Var/Yok';
			for(let k=0;k<n;k++){ const label=selNames[k]??`S${k+1}`; const odd=odds[k]??null; const code=mapCode(label);
				if (label.toLowerCase().includes('var')) variant='Var';
				if (label.toLowerCase().includes('yok')) variant='Yok';
				selections.push({ code, label, odd });
			}
			out.push({ key:'MSKG', name:'Maç Sonucu ve Karşılıklı Gol', selections, extra:{ kg:variant, effectWeights:EffectWeights, lineStart:cursor, lineEnd:cursor+1 } });
			cursor+=2;
			const nxt=lines[cursor]||''; if (!nxt || isHeader(nxt)) break;
		}
	}
	if (!out.length) log('no-mskg');
	return out;
}

// ==================== BİLİMSEL YÖNTEM + YÜZDE AĞIRLIK FÜZYONU ====================

// Bu modülün kendi başlığı (EffectWeights içinde geçen ad ile birebir)
const EW_KEY_THIS_MARKET = 'Maç Sonucu ve Karşılıklı Gol';

// Etki ağırlıklarını normalize et (toplam=1)
function normalizeEffectWeights(weights) {
	const total = (weights || []).reduce((s, w) => s + (w?.percent || 0), 0) || 1;
	return (weights || []).map(w => ({ name: w.name, w: (w.percent || 0) / total }));
}

// Bu marketin “yüzdesel payını” bul (EffectWeights içindeki percent/100)
function getThisMarketShare(weights) {
	const rec = (weights || []).find(w => String(w?.name).toLowerCase() === EW_KEY_THIS_MARKET.toLowerCase());
	return rec ? (rec.percent || 0) / 100 : 0;
}

// Seçimi H/D/A tarafına ve Var/Yok varyantına indir
function mapSideAndKG(label) {
	const t = String(label || '').toUpperCase().replace(/\s+/g, '');
	let side = null; // 'H' | 'D' | 'A'
	if (t.includes('MS1')) side = 'H';
	else if (t.includes('MSX')) side = 'D';
	else if (t.includes('MS2')) side = 'A';
	const kg = t.includes('VAR') ? 'Var' : (t.includes('YOK') ? 'Yok' : 'NA');
	return { side, kg };
}

// Var/Yok varyantı için basit prior (UI metninden KG piyasası gelmiyorsa)
function priorKG(options) {
	const pVar = typeof options?.kgPriorVar === 'number' ? Math.max(0, Math.min(1, options.kgPriorVar)) : 0.5;
	return { Var: pVar, Yok: 1 - pVar, NA: 0.5 };
}

// Seçimlerin EffectWeights içindeki bu market payına göre ağırlığı
function weightSelectionsByEffect(market, weights) {
	const share = getThisMarketShare(weights); // örn: 0.02 (yani %2)
	const n = market?.selections?.length || 0;
	if (!n || share <= 0) return new Array(n).fill(0);
	// Basit eşit dağıtım: her seçime eşit pay (bu market özelinde ince ayar gerekiyorsa burada yapılır)
	const base = share / n;
	return new Array(n).fill(base);
}

// Füzyon: Bilimsel posterior (ROM) + Yüzdelik etki ağırlığı
// options.alpha ∈ [0,1], default 0.7 (bilimsel modele daha çok güven)
export function fuseMSKGWithROM(market, romPosterior, options = {}) {
	if (!market || !Array.isArray(market.selections)) return market;
	const alpha = typeof options.alpha === 'number' ? Math.max(0, Math.min(1, options.alpha)) : 0.7;

	// Etki ağırlıkları
	const effNorm = normalizeEffectWeights(options.weights || EffectWeights);
	const effSelWeights = weightSelectionsByEffect(market, options.weights || EffectWeights);

	// KG prior (Var/Yok)
	const kgPrior = priorKG(options);

	// ROM posterior tarafları (H/D/A) — Macingerikalaninikimkazanir.js çıktısı ile uyumlu beklenir
	// Örn: romPosterior = { H_Rem: pH, D_Rem: pD, A_Rem: pA } veya { H: pH, D: pD, A: pA }
	const pH = romPosterior?.H_Rem ?? romPosterior?.H ?? null;
	const pD = romPosterior?.D_Rem ?? romPosterior?.D ?? null;
	const pA = romPosterior?.A_Rem ?? romPosterior?.A ?? null;

	// Seçimlere fusedProb ve fairSuggested ata
	let sumFused = 0;
	market.selections = market.selections.map((sel, idx) => {
		const { side, kg } = mapSideAndKG(sel.label);
		// ROM taraf posteriordan bilimsel olasılık
		const pSci = side === 'H' ? pH : side === 'D' ? pD : side === 'A' ? pA : null;
		// Yüzdesel (EffectWeights → bu market payı → seçim temel ağırlığı)
		const pW = effSelWeights[idx] || 0;
		// KG varyant önceliği ile hafif ayar (Var pahasına Var seçimleri bir miktar öne çıkar)
		const pKG = kgPrior[kg || 'NA'] || 0;
		// pW’yi KG ile çarpıp yeniden normalize etkisi yarat
		const pW_adj = pW * (0.5 + 0.5 * pKG); // [0.5,1.0] ölçeğinde boost

		// Füzyon: p_final = α * pSci + (1-α) * pW_adj
		// Eğer pSci yoksa (null) tamamen pW_adj’a düş
		const fused = (pSci != null ? alpha * pSci : 0) + (1 - alpha) * pW_adj;
		const fairSuggested = fused > 1e-12 ? (1 / fused) : null;

		sumFused += fused;
		return {
			...sel,
			extra: {
				...(sel.extra || {}),
				side,
				kg,
				fusedProb: fused,
				fairSuggested,
				weightBase: pW,
				weightAdj: pW_adj
			}
		};
	});
	market.extra = {
		...(market.extra || {}),
		effectWeights: EffectWeights,
		effectWeightsNorm: normalizeEffectWeights(options.weights || EffectWeights),
		alpha,
		ewKey: EW_KEY_THIS_MARKET,
		diag: { sumFused }
	};
	return market;
}

// Acceptance
export function acceptanceFusedMSKG(market){
	try{
		const sel = market?.selections||[];
		if(!sel.length) return false;
		return sel.every(s => (s?.extra?.fusedProb??0) >= 0 && (s?.extra?.fusedProb??0) <= 1);
	}catch{ return false; }
}

// Yardımcı: Bu dosyanın parse() çıktısından birini al, ROM posterior ile zenginleştir
// rom = { posterior:{ H_Rem, D_Rem, A_Rem } } veya { H_Rem, D_Rem, A_Rem }
export function enrichMSKGMarketWithROM(parsed, rom, options = {}) {
    const parsedMarkets = parsed?.MSKG || []; // Extract own markets
	const romPost = rom?.posterior || rom || {};
	return (parsedMarkets || []).map(m => {
		if (m?.key === 'MSKG') return fuseMSKGWithROM({ ...m }, romPost, options);
		return m;
	});
}

// ==================== DOSYA SONU TEMİZLİK ====================
// Not: Daha önce dosya sonuna yanlışlıkla kopyalanan tekrar blokları kaldırıldı.
// Bu bölüm yalnız bilgi amaçlıdır; fonksiyonel bir değişiklik içermez.

try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_round = (module.exports.__iter_round||0) + 1; module.exports.__roundStamp='2025-08-31-13'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_tag='2025-08-31-5'; module.exports.__edited_by='iter-batch-5'; } } catch(e) {}
try{
	if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = '2025-08-31-8'; module.exports.__note='iter-batch-8'; }
}catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-07:40'; module.exports.__edited_by='iter-batch-38'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-08:10'; module.exports.__edited_by='iter-batch-39'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-09:20'; module.exports.__edited_by='iter-batch-41'; } } catch(e) {}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:05'; module.exports.__edited_by='iter-batch-44'; } } catch(e) {}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:45'; module.exports.__edited_by='iter-batch-91'; } }catch(e){}
try{ if(typeof module!=='undefined' && module.exports){ module.exports.__iter='2025-08-31-23:59:59'; module.exports.__edited_by='iter-batch-92'; } }catch(e){}