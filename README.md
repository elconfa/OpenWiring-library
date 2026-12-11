# OpenWiring Library

Libreria condivisa dalla comunità di [OpenWiring](https://github.com/elconfa/OpenWiring): **simboli**, **cartigli** e **articoli**.
*Community library for OpenWiring: symbols, title blocks and parts — [English below](#english).*

**Galleria:** https://elconfa.com/OpenWiring-library/ · **Licenza:** [CC BY 4.0](LICENSE)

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
  uso dei morsetti. **Niente prezzi, fornitori, foto, schede tecniche o attributi copiati dai cataloghi**;
  non si accettano gli articoli importati da EDZ, XML, listini o Excel dei produttori.

L'app blocca da sola l'invio degli elementi importati.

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
File JSON con i dati della comunità: `"community": { "author": "…", "license": "CC-BY-4.0", "declaration": true }`.
`index.json`, le anteprime e la galleria si creano in automatico sul sito della libreria
(`node scripts/validate.mjs` controlla tutto in locale).

---

## English

**Gallery:** https://elconfa.com/OpenWiring-library/ · **Licence:** [CC BY 4.0](LICENSE)

Folders: `symbols/` (by category, `.ecsym`), `titleblocks/` (`.ectb`), `parts/` (by manufacturer, `.ecpart`).

**Download** — In OpenWiring: *Symbol library ▸ Community library…*. New and updated symbols, title blocks
and parts are listed; *Install* adds them to your library. A part linked to a community symbol brings the
symbol too. No GitHub account needed.

**Share** — *Community library ▸ Share*, or *Share…* in the symbol editor, **from the browser** (the app
copies the text and opens the «New submission» form) or **with your GitHub account linked to the app** (the
app opens the pull request). Every submission is a pull request, checked automatically and added only after
the maintainer's approval. Accepted: symbols and title blocks **drawn by the submitter** (title blocks
without logos or company/customer data) and parts **written by the submitter** — no prices, suppliers,
pictures, datasheets or attributes copied from catalogues; nothing imported from EPLAN, EDZ, manufacturer
catalogues or price lists, QElectroTech or other people's PDF schematics.

**Responsibility** — **The submitter is solely responsible for each item.** By submitting they declare that
they drew or wrote it or have the right to share it, that they release it under CC BY 4.0 and that they are
personally liable for any infringement of third-party rights. The maintainer reviews submissions only for
format and general quality and **does not verify or warrant** rights or origin. Items are provided **"as
is", without warranty** (sections 5 and 6 of CC BY 4.0); check part data against the manufacturer's
documentation before use.

**Reports and removal** — If an item infringes your copyright, trademark or database right, or is wrong,
open a [report](../../issues/new?template=segnalazione.yml). It is **removed as soon as possible** while the
report is checked.
