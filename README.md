# Naxos Frontend Challenge — Naxos Posts

Applicazione Angular (standalone components, Signals, TypeScript `strict`) che elenca, cerca, ordina e crea post usando l'API pubblica [JSONPlaceholder](https://jsonplaceholder.typicode.com/posts). UI in italiano, stile con Tailwind CSS.

## Avvio rapido

```bash
npm install
npm start        # http://localhost:4200
npm test         # unit test (Vitest, via Angular CLI)
npm run lint     # ESLint (angular-eslint + typescript-eslint strict)
npm run build    # build di produzione
```

## Cosa ho deciso di fare e perché

- **Architettura a tre layer**, con dipendenze in una sola direzione:
  - *Accesso ai dati*: `PostsApiService` (`HttpClient` tipizzato, `Post` / `CreatePostDto`), l'unico punto che conosce gli endpoint.
  - *Stato*: `PostsStore` basato su **Signals** (`signal` + `computed`). Filtro, ordinamento, paginazione e flag di stato (`isEmpty`, `noResults`) sono tutti stato derivato, quindi sempre coerenti.
  - *Presentazione*: componenti piccoli e senza logica di business (`PostCard`, `PostSkeleton`, `Pagination`, `PostFormDialog`, `ToastContainer`) e un solo container (`PostsPage`).
- **Stati di caricamento**: *skeleton loader* (stessa griglia delle card, quindi nessun salto di layout), errore con pulsante «Riprova», stato vuoto e stato «nessun risultato».
- **Ricerca** con debounce di 300 ms (`debounceTime` + `distinctUntilChanged`) su titolo e contenuto, case-insensitive. **Ordinamento**: più recenti (ID decrescente) e Titolo A-Z.
- **Paginazione client-side** da 12 post: con 100 elementi evita un DOM pesante senza complicare il progetto. Ricerca e ordinamento riportano alla pagina 1; la pagina corrente è comunque sempre limitata a un valore valido.
- **Creazione post**: dialog nativo `<dialog>` (focus trap, `Esc` e `aria-modal` gratuiti) con Reactive Forms tipizzati. Validazione `required` e lunghezza minima (titolo ≥ 3, contenuto ≥ 10) **sul testo già trimmato**, quindi i soli spazi non passano. Errori inline associati ai campi (`aria-describedby`, `aria-invalid`), submit disabilitato durante l'invio, valori trimmati prima dell'invio.
- **JSONPlaceholder non persiste i dati**: il `POST` risponde sempre con `id: 101`. Dopo la risposta inserisco il post in cima alla lista con un **ID locale univoco** (max + 1), per evitare chiavi duplicate nel `@for` e collisioni tra più creazioni. Un toast conferma l'esito; ricerca e ordinamento vengono azzerati per rendere visibile il nuovo post.
- **Accessibilità**: label esplicite, regioni `aria-live` per toast e contatori, focus visibile, contrasti AA.
- **Qualità**: `strict` TypeScript, ESLint rigoroso (zero errori), nessun warning di build.

## Cosa non ho fatto e perché

- Nessun backend reale e nessuna persistenza (né `localStorage`): JSONPlaceholder è fittizio e la traccia non la richiede; dopo un ricaricamento i post creati spariscono.
- Nessuna modifica o cancellazione dei post: fuori dal perimetro richiesto e dal timebox.
- Nessuna gestione utenti reale: lo `userId` è selezionabile tra 1 e 10 (gli utenti presenti nell'API).
- Nessun routing: l'app ha una sola schermata.

## Compromessi

- Paginazione, filtro e ordinamento sono lato client: ottimi per 100 elementi, da spostare lato server con dataset grandi.
- Il caricamento ha un solo tentativo manuale («Riprova»), senza retry automatico né cache.
- Le nuove entry hanno un ID locale che può non coincidere con quello di un backend reale.
- `npm install` può segnalare script di installazione bloccati (`esbuild`, `lmdb`, …) dalla configurazione di sicurezza di npm 12: non impattano build e test.

## Cosa migliorerei con più tempo

- Test E2E con Playwright e verifica automatica dell'accessibilità (axe).
- Persistenza locale (IndexedDB/`localStorage`) per i post creati.
- Modifica/cancellazione con aggiornamento ottimistico e rollback.
- Sincronizzazione di ricerca, ordinamento e pagina con i query param dell'URL.
- Internazionalizzazione completa e tema scuro.
- Retry con backoff e cache delle richieste.

## Note sui test

I test unitari coprono service HTTP, store (filtro, ordinamento, paginazione, creazione, errori), validatore, dialog del form, pagina (debounce, stati) e toast. Esito ultima esecuzione: 8 file, 40 test verdi; copertura ~94% statements / 95% branch (`ng test --coverage`). Build e lint senza errori.

## Uso dell'AI

Per questo progetto è stato utilizzato **Claude** (Anthropic) per accelerare lo scaffolding, l'implementazione dei componenti e la stesura dei test. Le scelte architetturali e di UX (layer, Signals, skeleton, gestione dell'ID locale, perimetro funzionale) sono state definite e supervisionate da me, e il codice è stato rivisto prima della consegna.
