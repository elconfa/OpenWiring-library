# OpenWiring Symbols

Libreria di simboli elettrici condivisa dalla comunità di [OpenWiring](https://github.com/elconfa/OpenWiring).
*Community-shared electrical symbol library for OpenWiring — [English below](#english).*

**Galleria:** https://elconfa.github.io/OpenWiring-symbols/ · **Licenza dei simboli:** [CC BY 4.0](LICENSE)

## Scaricare i simboli
In OpenWiring: *Libreria dei simboli ▸ Simboli della comunità*. L'app mostra i simboli nuovi e quelli
aggiornati, con l'anteprima; *Installa* li mette nella cartella **Comunità** della tua libreria. Non serve un
account GitHub. Si possono anche scaricare i file `.ecsym` dalla galleria e copiarli nella cartella dei simboli.

## Condividere i tuoi simboli
In OpenWiring: *Libreria dei simboli ▸ Simboli da condividere*, oppure *Condividi* nell'editor del simbolo.
Si sceglie come inviarli:
- **dal browser**: l'app copia i simboli e apre il modulo «Nuovo simbolo» di questo repository; incolli,
  spunti la dichiarazione e invii (serve solo un account GitHub nel browser);
- **con l'account GitHub collegato all'app**: l'app crea la pull request da sola.

Ogni invio diventa una **pull request**: i controlli automatici verificano formato, licenza, dichiarazione e
doppioni, e il simbolo entra nella libreria solo dopo l'approvazione del responsabile.

Si accettano solo simboli **disegnati da chi li invia**. Non si accettano simboli copiati da EPLAN, dai
cataloghi dei produttori (EDZ, EPLAN Data Portal, DXF dei produttori), da QElectroTech o da schemi PDF di
altri: l'app blocca da sola l'invio dei simboli importati.

## Responsabilità
- **Chi invia un simbolo ne è l'unico responsabile.** Con l'invio dichiara di averlo disegnato o di avere il
  diritto di condividerlo, di rilasciarlo con licenza CC BY 4.0 e di rispondere personalmente di eventuali
  violazioni di diritti di terzi. La dichiarazione resta registrata con il suo nome nella storia del repository.
- Il responsabile del progetto controlla gli invii solo per formato e qualità generale: **non verifica e non
  garantisce** la titolarità dei diritti né la provenienza dei disegni.
- I simboli sono forniti **«così come sono», senza garanzie** di correttezza, completezza o conformità alle
  norme (vedi le sezioni 5 e 6 della licenza CC BY 4.0). Chi li usa in un progetto deve verificarli.

## Segnalazioni e rimozione
Se un simbolo viola un tuo diritto d'autore o un marchio, o è sbagliato, apri una
[segnalazione](../../issues/new?template=segnalazione.yml). Il simbolo viene **tolto appena possibile**, mentre
la segnalazione si verifica. I simboli tolti spariscono anche dall'elenco dell'app.

## Formato
Un file `.ecsym` (JSON) per simbolo in `symbols/<categoria>/`, con i dati della comunità:
`"community": { "author": "…", "license": "CC-BY-4.0", "declaration": true }`. `index.json` e le anteprime si
creano in automatico sul sito della libreria.

---

## English

**Gallery:** https://elconfa.github.io/OpenWiring-symbols/ · **Symbol licence:** [CC BY 4.0](LICENSE)

**Download** — In OpenWiring: *Symbol library ▸ Community symbols*. New and updated symbols are listed with a
preview; *Install* puts them in the **Community** folder of your library. No GitHub account needed.

**Share** — In OpenWiring: *Symbol library ▸ Symbols to share*, or *Share* in the symbol editor. Choose
**from the browser** (the app copies the symbols and opens the «New symbol» form: paste, tick the declaration,
submit) or **with your GitHub account linked to the app** (the app opens the pull request itself). Every
submission is a pull request: automatic checks verify format, licence, declaration and duplicates, and the
symbol is added only after the maintainer's approval. Only symbols **drawn by the submitter** are accepted —
nothing copied from EPLAN, manufacturer catalogues, QElectroTech or other people's PDF schematics.

**Responsibility** — **The submitter is solely responsible for each symbol.** By submitting they declare
that they drew it or have the right to share it, that they release it under CC BY 4.0 and that they are
personally liable for any infringement of third-party rights. The maintainer reviews submissions only for
format and general quality and **does not verify or warrant** rights or origin. Symbols are provided
**"as is", without warranty** of correctness or compliance with standards (sections 5 and 6 of CC BY 4.0).

**Reports and removal** — If a symbol infringes your copyright or trademark, or is wrong, open a
[report](../../issues/new?template=segnalazione.yml). The symbol is **removed as soon as possible** while the
report is checked.
