# Contribuire · Contributing

Il modo più semplice è l'app: *Libreria dei simboli ▸ Simboli da condividere* (vedi il [README](README.md)).
*The easiest way is the app: Symbol library ▸ Symbols to share (see the [README](README.md)).*

A mano · By hand:
1. Fork, poi aggiungi i file in `symbols/<categoria>/<nome>.ecsym`, `titleblocks/<nome>.ectb` o `parts/<produttore>/<codice>.ecpart` · Fork, then add files in those folders.
2. Ogni file deve avere · Each file needs `"id": "comm:<6-64 caratteri a-z 0-9 ->"` (i simboli anche `"func"`) e
   `"community": { "author": "…", "license": "CC-BY-4.0", "declaration": true }`.
3. `node scripts/validate.mjs` deve finire senza problemi · must pass.
4. Apri la pull request e spunta la dichiarazione · Open the pull request and tick the declaration.

**Dichiarazione dell'autore · Author declaration** — Inviando un elemento dichiari di averlo disegnato o scritto tu o di
avere il diritto di condividerlo, di non averlo copiato da EPLAN, da cataloghi o listini di produttori o da altre librerie
protette, di rilasciarlo con licenza CC BY 4.0 e di risponderne personalmente. *By submitting a symbol you
declare that you drew it or have the right to share it, that you did not copy it from EPLAN, manufacturer
catalogues or other protected libraries, that you release it under CC BY 4.0 and that you are personally
responsible for it.*
