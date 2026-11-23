// Generates the machine-readable services cjenik (Pravilnik o nacinu objave cjenika, NN 132/2026)
// into public/cjenici/:
//   1. cjenik-usluge.csv  - stable URL, always the current version (cijene usto prikazane na /cjenik/)
//   2. cjenik_usluge_<OIB>_ZA_SVA_PRODAJNA_MJESTA_<brojPohrane>_<GGGGMMDD>_<SSMM>.csv
//      - prescribed filename; never overwritten, so replaced versions stay online as the 30-day archive
//
// POSTUPAK KAD SE PROMIJENI BILO KOJA CIJENA (isti dan, najkasnije do 11:00):
//   1. azuriraj cijenu + "bazna" u src/data/cjenik-usluge.json
//   2. azuriraj iste brojeve u src/i18n/hr.ts i src/i18n/en.ts (price + anchor + FAQ napomene)
//   3. u meta povecaj "brojPohrane" za 1 i postavi novi "datumVrijeme" (npr. "2027-03-01T09:30")
//   4. npm run build (prebuild ponovno pokrece ovu skriptu) i deploy (push na main)
// Bazna (sidrena) cijena za nove/usluge u ponudi od 10.9.2026. = cijena iz dana prve ponude.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'src', 'data', 'cjenik-usluge.json'), 'utf8'));

const outDir = join(root, 'public', 'cjenici');
mkdirSync(outDir, { recursive: true });

const header = 'naziv usluge;maloprodajna cijena usluge;bazna cijena usluge';
const rows = data.usluge.map((u) => `${u.naziv};${u.cijena};${u.bazna}`);
// UTF-8 BOM + CRLF so Excel opens it correctly (nazivi imaju dijakritike)
const csv = '\uFEFF' + [header, ...rows].join('\r\n') + '\r\n';

// 1. stable URL - uvijek vazeci cjenik
writeFileSync(join(outDir, 'cjenik-usluge.csv'), csv, 'utf8');

// 2. propisani naziv datoteke - ne prepisuje postojecu, stare verzije ostaju kao arhiva
const ts = data.meta.datumVrijeme.replaceAll('-', '').replaceAll(':', '').replace('T', '_');
const fileName = `cjenik_usluge_${data.meta.oib}_ZA_SVA_PRODAJNA_MJESTA_${data.meta.brojPohrane}_${ts}.csv`;
const prescribed = join(outDir, fileName);
if (!existsSync(prescribed)) {
  writeFileSync(prescribed, csv, 'utf8');
  console.log(`cjenik: generirana nova verzija ${fileName}`);
} else {
  console.log(`cjenik: verzija ${fileName} nepromijenjena`);
}
