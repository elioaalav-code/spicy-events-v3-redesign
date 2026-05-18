# Setup Assistant AI — Guida tecnica

Tutto quello che serve sapere per attivare, modificare e mantenere il chatbot Claude integrato nel sito.

---

## Come funziona, in breve

```
[ Visitatore sul sito ]
        ↓ (clicca il peperoncino)
[ Widget chat — HTML/CSS/JS nel browser ]
        ↓ POST /api/chat con la storia conversazione
[ Serverless function su Vercel ]
        ↓ chiama https://api.anthropic.com con la API key (env var)
[ Claude Haiku 4.5 ]
        ↑ risposta in testo (+ opzionale JSON config)
[ Widget mostra risposta + bottone "Applica al configuratore" se c'è un JSON ]
```

La API key vive solo sul server di Vercel. Mai nel browser, mai nel codice pubblicato.

---

## Setup completo passo-passo

### 1. Crea account Anthropic Console

- vai su https://console.anthropic.com
- registrati (puoi usare l'email di lavoro)
- carica almeno $5 di credito su Settings → Billing
  - bastano per ~1000 conversazioni con Haiku 4.5
  - il credito non scade

### 2. Genera la API key

- vai su https://console.anthropic.com/settings/keys
- click "Create Key"
- nome suggerito: `spicy-event-prod`
- COPIA SUBITO la chiave (`sk-ant-api03-...`): non la vedrai più
- mettila in un password manager

### 3. Setup Vercel

- crea account su https://vercel.com (con GitHub o email)
- Free tier basta e avanza

### 4. Deploy del sito

**Modo 1 — Drag & Drop:**
- vai su https://vercel.com/new
- nella sezione "Clone or import" trascina la cartella `spicy-event-site`
- Vercel rileva: niente build step, output `.` → conferma
- click "Deploy"

**Modo 2 — Via CLI (più professionale):**
```bash
npm i -g vercel
cd spicy-event-site
vercel
```
Rispondi alle domande:
- Set up and deploy? → Y
- Scope? → il tuo username
- Link to existing project? → N
- Project name → spicy-event
- Directory? → ./ (premi enter)
- Override settings? → N

### 5. Configura la API key su Vercel

Sul dashboard Vercel del progetto:

1. **Settings** (in alto)
2. **Environment Variables** (sinistra)
3. Add:
   - **Key**: `ANTHROPIC_API_KEY`
   - **Value**: incolla `sk-ant-api03-...`
   - **Environment**: spunta tutti e tre (Production, Preview, Development)
4. **Save**

### 6. Re-deploy

- vai su **Deployments**
- clicca i tre puntini sul deployment più recente → **Redeploy**
- aspetta 30-60 secondi

### 7. Test

- apri l'URL del progetto (es. `spicy-event-xxx.vercel.app`)
- in basso a destra c'è il peperoncino rosso → click
- scrivi "matrimonio in Toscana 150 ospiti"
- l'AI deve rispondere e proporre un setup
- se c'è un bottone giallo "Applica al configuratore" → click → la sezione configuratore si pre-compila

Se la chat dà errore: vedi sezione "Troubleshooting" sotto.

---

## Test in locale (development)

Utile per:
- modificare il system prompt e provarlo subito
- vedere errori dettagliati
- iterare velocemente

```bash
# 1. Installa Vercel CLI globalmente (una volta)
npm i -g vercel

# 2. Entra nella cartella
cd spicy-event-site

# 3. Setup ambiente locale
cp .env.example .env.local
# Apri .env.local e metti la chiave vera dopo ANTHROPIC_API_KEY=

# 4. Avvia server di sviluppo
vercel dev
```

Apri http://localhost:3000 → la chat funziona come in produzione.

---

## Modificare il comportamento dell'AI

Tutto sta nel file `api/chat.js`, nella costante `SYSTEM_PROMPT`.

### Aggiungere una nuova opzione al configuratore

Esempio: aggiungi un nuovo bancone "Industrial".

1. **Nel sito** (`index.html`):
   - Aggiungi un altro `<button class="card" data-config="bancone" data-value="industrial">...</button>` nella riga banconi
   - Aggiungi `industrial: 'Industrial Set'` dentro `labels.bancone` nel JS

2. **Nell'AI** (`api/chat.js`):
   - In `SYSTEM_PROMPT`, sezione "OPZIONI DISPONIBILI", aggiungi:
     `"industrial" (acciaio/cemento, per loft urbani)`
   - Sotto "Banconi" cambia anche la regex del JSON se serve

3. Salva → re-deploy

### Cambiare la personalità

In `SYSTEM_PROMPT` modifica la sezione "PERSONALITÀ". Esempi:

- Più formale: cambia "Diretta, italiana, calorosa" in "Cortese, professionale, riservata"
- Più giocoso: aggiungi "Usa emoji con parsimonia, una o due per messaggio"
- Più tecnico: aggiungi "Cita ingredienti specifici quando suggerisci drink"

### Far ricordare informazioni specifiche

Per insegnare all'AI cose come "lavoriamo principalmente in Lombardia e Toscana" o "no eventi sotto i 50 ospiti":

In `SYSTEM_PROMPT`, sezione "COSA SAI FARE" o "COSA NON FARE", aggiungi le regole.

---

## Modello e costi

### Modello scelto: Claude Haiku 4.5
- Più economico della famiglia Claude (~$1/MTok input, $5/MTok output)
- Velocissimo (1-3 secondi a risposta)
- Sufficiente per conversazioni di consulenza tematica

### Quando upgradare a Sonnet 4.6
- Se servono ragionamenti complessi su menù di cocktail
- Se le richieste diventano molto articolate
- Costo: 3x più alto ($3/$15) ma comunque pochi cent/conversazione

Per cambiare modello, in `api/chat.js`:
```js
model: 'claude-sonnet-4-6',  // invece di 'claude-haiku-4-5'
```

### Calcolo costi reale
Conversazione media: ~2000 token input + 500 token output = $0.005 con Haiku 4.5.

| Conversazioni/mese | Costo Haiku 4.5 |
|---|---|
| 100 | $0.50 |
| 500 | $2.50 |
| 1.000 | $5.00 |
| 10.000 | $50 |

Vercel non costa nulla finché si resta nel free tier (100GB bandwidth, illimitati function invocations per uso normale).

---

## Sicurezza & rate limiting

Il setup base è sicuro per:
- protezione della API key (mai esposta)
- header HTTP di base contro clickjacking / sniff

Per produzione con traffico reale, aggiungi rate limiting per evitare abusi (qualcuno che chiama 10.000 volte la chat e fa salire il bill).

### Rate limiting semplice con Upstash (gratuito)

1. Crea account su https://upstash.com (free tier abbondante)
2. Crea un Redis database
3. Copia `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` come env vars su Vercel
4. Installa il pacchetto (`npm i @upstash/redis @upstash/ratelimit`) — richiede di passare a un setup con `package.json` completo

Approccio più semplice per iniziare:
- Vercel ha un limite naturale di invocazioni nel free tier
- Aggiungi monitoring nel dashboard Anthropic (alert sui budget)
- Se vedi spike anomali → bloccare l'IP a livello DNS/Vercel firewall

Per la prima fase (poco traffico, basso rischio), il setup base è sufficiente.

---

## Monitoring & analisi

### Dashboard Anthropic
- https://console.anthropic.com/usage → vedi costi giornalieri e usage per modello
- imposta un budget alert su https://console.anthropic.com/settings/billing (es. alert a $10/mese)

### Dashboard Vercel
- Analytics → bandwidth, requests
- Functions → vedi log delle chiamate a `/api/chat`, errori, latenza

### Cose da guardare al mese 1
- Quante conversazioni AI ci sono state?
- Qual è la lunghezza media?
- Quanti utenti hanno cliccato "Applica al configuratore"?
- Costo totale Anthropic?

Da quei numeri si capisce se serve ottimizzare o lasciare così.

---

## Troubleshooting

### "La chat non risponde, dà errore"

1. **Apri DevTools** (F12) → Console → scrivi un messaggio nella chat → guarda gli errori
2. **Vercel logs**: Dashboard Vercel → Project → Logs → cerca errori in `/api/chat`
3. **Cause comuni**:
   - API key non settata o sbagliata → re-controlla in Settings → Environment Variables
   - API key valida ma senza credito → ricarica su https://console.anthropic.com/settings/billing
   - Rate limit Anthropic (improbabile) → controlla la dashboard usage

### "La chat risponde ma il bottone 'Applica' non appare"

Significa che l'AI non ha messo il blocco JSON nella risposta. Cause:
- L'utente non ha dato abbastanza info (e l'AI sta correttamente facendo una domanda)
- Il system prompt deve essere ricalibrato

### "Costa più del previsto"

- Apri dashboard Anthropic → guarda quali modelli stanno consumando
- Controlla se `model: 'claude-haiku-4-5'` è ancora nel codice (non Opus)
- Controlla la lunghezza media delle conversazioni
- Considera di tagliare ulteriormente `messages.slice(-N)` in `api/chat.js`

---

## Roadmap di evoluzione (se il sito cresce)

**Fase 1 (attuale):** Sito statico + AI proxy semplice. Costa centesimi.

**Fase 2 (>500 chat/mese):** Aggiungi rate limiting con Upstash. Costa qualche dollaro.

**Fase 3 (>2000 chat/mese):** 
- Salva le conversazioni in database (Supabase, Postgres) per analisi
- Dashboard interna per vedere lead qualificati
- CRM integration via Zapier/Make verso Notion o HubSpot

**Fase 4 (richieste molto strutturate):**
- Function calling Anthropic per integrarsi direttamente con il calendario di disponibilità
- Sistema di booking integrato

Ma davvero, restate sulla Fase 1 finché potete.
