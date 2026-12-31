# OpenWiring Library

Libreria condivisa dalla comunità di [OpenWiring](https://github.com/elconfa/OpenWiring): **simboli**, **cartigli** e **articoli**.
*Community library for OpenWiring: symbols, title blocks and parts — [English below](#english).*

**Galleria:** https://elconfa.com/OpenWiring-library/ · **Licenza:** [CC BY 4.0](LICENSE) (articoli e simboli presi da OpenECraft: [Apache-2.0](LICENSES/Apache-2.0-OpenECraft.txt))

| Cartella | Contenuto | File |
|---|---|---|
| [`symbols/`](symbols) | simboli elettrici, in sottocartelle per categoria | `.ecsym` |
| [`titleblocks/`](titleblocks) | cartigli (modelli della grafica sotto la cornice) | `.ectb` |
| [`parts/`](parts) | articoli, in sottocartelle per produttore | `.ecpart` |

## Scaricare
In OpenWiring: *Libreria dei simboli ▸ Libreria della comunità…*. L'app mostra simboli, cartigli e articoli
nuovi e aggiornati; *Installa* li aggiunge alla tua libreria (i simboli nella cartella **Comunità**). Un
articolo collegato a un simbolo della comunità porta con sé anche il simbolo. Non serve un account GitHub.

## Condividere
In OpenWiring: *Libreria della comunità ▸ Condividi*, oppure *Condividi…* nell'editor del simbolo. Si sceglie
come inviare:
- **dal browser**: l'app copia il testo e apre il modulo «Nuovo invio» di questo repository; incolli, spunti
  la dichiarazione e invii (serve solo un account GitHub nel browser);
- **con l'account GitHub collegato all'app**: l'app crea la pull request da sola.

Ogni invio diventa una **pull request**: i controlli automatici verificano formato, licenza, dichiarazione e
doppioni, e l'elemento entra nella libreria solo dopo l'approvazione del responsabile.

**Cosa si accetta**
- **Simboli** disegnati da chi li invia. Non quelli copiati da EPLAN, dai cataloghi dei produttori (EDZ,
  EPLAN Data Portal, DXF dei produttori), da QElectroTech o da schemi PDF di altri.
- **Cartigli** disegnati da chi li invia, **senza logo né dati di ditte o clienti**: solo la grafica e i
  segnaposto (`{progetto}`, `{pagina}`…).
- **Articoli** scritti da chi li invia: codice, produttore, tipo, descrizione, dimensioni, simbolo collegato,
  uso dei morsetti, e il **link alla scheda tecnica pubblica del produttore** da cui sono scritti (la fonte dei
  dati). **Niente prezzi, fornitori, foto, file PDF o attributi copiati dai cataloghi**; non si accettano gli
  articoli importati da EDZ, XML, listini o Excel dei produttori.
- I codici degli articoli hanno il **prefisso del produttore** (`ABB.OT40F4`, `SIE.3RV2011-1KA10`,
  `SCH.A9F79206`, `WEI.A2C 2.5`), gli stessi dei cataloghi di OpenECraft.

L'app blocca da sola l'invio degli elementi importati.

## Aggiornamenti
Un elemento già nella libreria si aggiorna inviandolo di nuovo dall'app (stesso `id`). Ogni pull request
mostra le **differenze campo per campo** (`node scripts/diff.mjs <base> HEAD`), e l'app le mostra prima di
installare un aggiornamento (*Differenze*): un articolo che hai già si aggiorna solo se lo scegli, e restano
prezzo, fornitore, foto e attributi tuoi.

## Articoli e simboli di OpenECraft
La libreria contiene anche gli articoli dei cataloghi di [OpenECraft](https://github.com/nilres/OpenECraft), in
`parts/`, e i simboli della loro libreria (IEC, NFPA, generali e svizzeri), in `symbols/OpenECraft/`
(© OpenECraft contributors, licenza [Apache-2.0](LICENSES/Apache-2.0-OpenECraft.txt)): articoli compilati dalle
schede tecniche pubbliche dei produttori, simboli disegnati dalle norme. Ogni file ha `"license": "Apache-2.0"`
e in `community.upstream` il file di origine; `scripts/import-openecraft.mjs` li aggiorna ogni settimana con una
pull request (i simboli con `scripts/oec-symbols.mjs`, la stessa conversione dell'app). Se un articolo inviato da
un utente è già nei cataloghi di OpenECraft (stesso produttore e codice, numero d'ordine o tipo), resta quello di
OpenECraft, con il simbolo e il set dell'utente se il loro non li ha.

## Responsabilità
- **Chi invia un elemento ne è l'unico responsabile.** Con l'invio dichiara di averlo disegnato o scritto o
  di avere il diritto di condividerlo, di rilasciarlo con licenza CC BY 4.0 e di rispondere personalmente di
  eventuali violazioni di diritti di terzi. La dichiarazione resta registrata con il suo nome nella storia
  del repository.
- Il responsabile del progetto controlla gli invii solo per formato e qualità generale: **non verifica e non
  garantisce** la titolarità dei diritti né la provenienza dei dati.
- Simboli, cartigli e articoli sono forniti **«così come sono», senza garanzie** di correttezza, completezza o
  conformità alle norme (vedi le sezioni 5 e 6 della licenza CC BY 4.0). In particolare i dati degli articoli
  vanno verificati sulla documentazione del produttore prima di usarli in un progetto.

## Segnalazioni e rimozione
Se un elemento viola un tuo diritto d'autore, un marchio o un diritto su una banca dati, o è sbagliato, apri
una [segnalazione](../../issues/new?template=segnalazione.yml). L'elemento viene **tolto appena possibile**,
mentre la segnalazione si verifica, e sparisce anche dall'elenco dell'app.

## Formato
File JSON con i dati della comunità: `"community": { "author": "…", "license": "CC-BY-4.0", "declaration": true }`
(articoli di OpenECraft: `"license": "Apache-2.0", "upstream": "<file di origine>"`). Gli articoli possono avere
`docs` (al massimo 10 indirizzi `https://` con `name` e `kind`), i simboli `datasheet` (un indirizzo `https://`).
`index.json`, le anteprime e la galleria si creano in automatico sul sito della libreria
(`node scripts/validate.mjs` controlla tutto in locale).

---

## English

**Gallery:** https://elconfa.com/OpenWiring-library/ · **Licence:** [CC BY 4.0](LICENSE) (parts and symbols taken from OpenECraft: [Apache-2.0](LICENSES/Apache-2.0-OpenECraft.txt))

Folders: `symbols/` (by category, `.ecsym`), `titleblocks/` (`.ectb`), `parts/` (by manufacturer, `.ecpart`).

**Download** — In OpenWiring: *Symbol library ▸ Community library…*. New and updated symbols, title blocks
and parts are listed; *Install* adds them to your library. A part linked to a community symbol brings the
symbol too. No GitHub account needed.

**Share** — *Community library ▸ Share*, or *Share…* in the symbol editor, **from the browser** (the app
copies the text and opens the «New submission» form) or **with your GitHub account linked to the app** (the
app opens the pull request). Every submission is a pull request, checked automatically and added only after
the maintainer's approval. Accepted: symbols and title blocks **drawn by the submitter** (title blocks
without logos or company/customer data) and parts **written by the submitter** — no prices, suppliers,
pictures, PDF files or attributes copied from catalogues, but with the link to the manufacturer's public
datasheet they were written from; nothing imported from EPLAN, EDZ, manufacturer catalogues or price lists,
QElectroTech or other people's PDF schematics. Part numbers carry the manufacturer prefix (`ABB.OT40F4`),
as in the OpenECraft catalogs.

**Updates** — An item is updated by sending it again from the app (same `id`). Every pull request shows the
field-by-field changes (`scripts/diff.mjs`), and the app shows them before installing an update.

**OpenECraft parts and symbols** — `parts/` also holds the parts of the [OpenECraft](https://github.com/nilres/OpenECraft)
catalogs and `symbols/OpenECraft/` the symbols of their library (© OpenECraft contributors,
[Apache-2.0](LICENSES/Apache-2.0-OpenECraft.txt)); each file states its licence and its source file
(`community.upstream`), and `scripts/import-openecraft.mjs` refreshes them weekly through a pull request. When a
submitted part is already in the OpenECraft catalogs (same manufacturer and code, order number or type), the
OpenECraft part is kept, with the submitter's symbol and kit if theirs has none.

**Responsibility** — **The submitter is solely responsible for each item.** By submitting they declare that
they drew or wrote it or have the right to share it, that they release it under CC BY 4.0 and that they are
personally liable for any infringement of third-party rights. The maintainer reviews submissions only for
format and general quality and **does not verify or warrant** rights or origin. Items are provided **"as
is", without warranty** (sections 5 and 6 of CC BY 4.0); check part data against the manufacturer's
documentation before use.

**Reports and removal** — If an item infringes your copyright, trademark or database right, or is wrong,
open a [report](../../issues/new?template=segnalazione.yml). It is **removed as soon as possible** while the
report is checked.
