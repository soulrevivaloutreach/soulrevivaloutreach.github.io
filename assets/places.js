// Every country with its phone code. The names come from the browser, so they are always current.
const codes = 'NG234 GH233 CM237 BJ229 TG228 CI225 KE254 UG256 TZ255 RW250 BI257 ZA27 ZM260 ZW263 MW265 MZ258 BW267 NA264 LS266 SZ268 AO244 CD243 CG242 GA241 GQ240 ST239 CF236 TD235 NE227 BF226 ML223 SN221 GM220 GN224 GW245 SL232 LR231 CV238 MR222 MA212 DZ213 TN216 LY218 EG20 SD249 SS211 ET251 ER291 DJ253 SO252 MG261 MU230 SC248 KM269 GB44 IE353 US1 CA1 IT39 DE49 FR33 ES34 PT351 NL31 BE32 LU352 CH41 AT43 SE46 NO47 DK45 FI358 IS354 PL48 CZ420 SK421 HU36 RO40 BG359 GR30 CY357 MT356 HR385 SI386 RS381 BA387 ME382 MK389 AL355 XK383 EE372 LV371 LT370 UA380 BY375 MD373 RU7 GE995 AM374 AZ994 TR90 VA39 SM378 MC377 LI423 AD376 IL972 PS970 JO962 LB961 SY963 IQ964 IR98 SA966 AE971 QA974 KW965 BH973 OM968 YE967 KZ7 UZ998 TM993 KG996 TJ992 AF93 PK92 IN91 BD880 LK94 NP977 BT975 MV960 CN86 HK852 MO853 TW886 JP81 KR82 KP850 MN976 TH66 VN84 KH855 LA856 MM95 MY60 SG65 ID62 PH63 BN673 TL670 AU61 NZ64 PG675 FJ679 SB677 VU678 WS685 TO676 KI686 TV688 NR674 PW680 FM691 MH692 MX52 GT502 BZ501 SV503 HN504 NI505 CR506 PA507 CU53 DO1 HT509 JM1 TT1 BB1 BS1 GD1 LC1 VC1 AG1 DM1 KN1 PR1 GY592 SR597 BR55 AR54 CL56 CO57 PE51 VE58 EC593 BO591 PY595 UY598';
const dial = Object.fromEntries(codes.split(' ').map(c => [c.slice(0, 2), c.slice(2)]));
const names = typeof Intl.DisplayNames == 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : { of: c => c };
export const country = code => code ? names.of(code) : '';
export const phoneCode = code => dial[code] ? '+' + dial[code] : '';
// Fills a list: Nigeria first, then every other country by name. Someone in Nigeria finds it already chosen.
export const fillCountries = (list, first) => {
  list.append(new Option(first, ''), new Option('Nigeria', 'NG'), ...Object.keys(dial).filter(c => c != 'NG').map(c => new Option(country(c), c)).sort((a, b) => a.text.localeCompare(b.text)));
  try { if (Intl.DateTimeFormat().resolvedOptions().timeZone == 'Africa/Lagos') list.value = 'NG'; } catch {}
};
// 0803 000 0000 in Nigeria becomes +2348030000000. A number that already starts with + or 00 is kept.
export const fullPhone = (text, code) => {
  let n = text.replace(/[^\d+]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  if (n.startsWith('+')) return n;
  const d = dial[code] || '';
  if (d && n.startsWith(d) && n.length > 10) return '+' + n;
  return '+' + d + (d == '39' ? n : n.replace(/^0/, ''));
};
