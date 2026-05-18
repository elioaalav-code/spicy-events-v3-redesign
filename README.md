# Spicy Event — v3.0 (TRIBE Edition)

**Redesign visivo** del sito Spicy Event Adami, che parte dal test multi-pagina TRIBE v2 e lo evolve con: nuova palette, nuova tipografia, animazioni Apple-style.

Base di riferimento per l'impatto visivo: il foundation model [TRIBE v2 di Meta AI](https://github.com/facebookresearch/tribev2) — predice le risposte cerebrali (fMRI) a stimoli visivi/uditivi/linguistici. La logica dei "canali" cerebrali resta: ogni dettaglio del sito è progettato per attivare una via specifica (visiva, uditiva, semantica, motoria).

---

## Cosa è cambiato rispetto a TRIBE v2

### 🎨 Palette — addio Burger King

Via il rosso+giallo squillante, dentro un sistema più sofisticato e contemporaneo.

| Token | Hex | Uso |
|---|---|---|
| `--paper` | `#FAF6EE` | Off-white caldo |
| `--bg` | `#ECE6DA` | Oat — sezioni alterne |
| `--ink` | `#140A07` | Deep coffee black |
| `--red` | `#C2392B` | **Cinnabar** — non più rosso candy |
| `--red-deep` | `#7A1E15` | Bordeaux — profondità |
| `--burgundy` | `#3F0E0A` | Per drama dark |
| `--lime` | `#D7FF3F` | **Electric acid lime** — il twist giovane |
| `--cream` | `#F5EBD3` | Highlight warm |

Il lime acido è l'elemento distintivo: dà freschezza tech/research-grade (come Tribe research aesthetic) e fa da contraltare al peperoncino senza scivolare nel saffron-da-fast-food.

### ✏️ Tipografia — originale e giovanile

| Ruolo | Famiglia | Perché |
|---|---|---|
| Display | **Fraunces** (variable serif) | Asse `opsz` + `SOFT` + `wght`. Editorial, espressivo a taglie grandi, ha personalità senza essere retrò |
| UI/Body | **Space Grotesk** | Grotesque geometrico moderno con personalità — non il solito Inter |
| Mono | **JetBrains Mono** | Per labels, numeri, dati. Dà tono tech-research |

Tutti font variabili → caricamento snello via Google Fonts.

### 🎬 Animazioni — Apple-style

Tutto su `cubic-bezier(.22, 1, .36, 1)` e durate lunghe (0.8–1.4s) con stagger.

- **Word-by-word reveal** sui titoli grandi (con `data-words`) — opacity + translate + blur
- **Magnetic buttons** — i CTA seguono il cursore con un piccolo offset
- **3D tilt** sul peperoncino hero — segue il mouse in perspective
- **Parallax** opzionale via `data-parallax="0.15"`
- **Count-up** numerico via `data-count="100" data-suffix="+"`
- **Scroll progress bar** in alto, gradient red→lime
- **Mask reveal** per immagini (clip-path che si solleva)
- **Stagger reveal** generale: scale 0.97 → 1, blur 6px → 0, translate 40px → 0
- **Nav background blur** che reagisce allo scroll
- **Chat / panel / chip / card** tutti con micro-interazioni eased

Tutte le animazioni rispettano `prefers-reduced-motion`.

---

## Struttura multi-pagina

| Pagina | URL | Contenuto |
|---|---|---|
| **Home** | `index.html` | Hero con peperoncino animato, 4 card di esplorazione, manifesto |
| **Crea** | `crea.html` | Configuratore 5-step + drink preview reattivo + AI chat |
| **Servizi** | `servizi.html` | Eventi su misura, Drink Lab, Hospitality |
| **Lavori** | `lavori.html` | 6 progetti 2023–2024 con dettagli |
| **Team** | `team.html` | 4 facce con bio (hover reveal) |
| **Contatto** | `contatto.html` | Form esteso + canali |

Asset condivisi: `styles.css`, `app.js`, `pepper.svg`, `favicon.svg`, `og-image.svg`.

---

## Architettura tecnica

Sito completamente **statico**. No build step, no framework, no dipendenze npm a runtime. Solo HTML/CSS/JS vanilla.

- **Styles condivisi** → `styles.css`
- **Logica condivisa** → `app.js` (motion, chat, audio, voice, showcase)
- **Configuratore** → JS inline in `crea.html`
- **Form contatto** → JS inline in `contatto.html`

### Cross-page state
La chat può chiamare `applyAssistantConfig()` da qualsiasi pagina. Se NON sei su `crea.html`, redirect a `crea.html?bancone=...&staff=...`.

### Audio Web Audio API
Nessun file esterno: pad sintetizzato live (drone A2 + accordo A-E-C#-E con LFO). Si attiva solo dopo click utente.

### Voice input
Funziona su Chrome/Edge/Safari moderni. `it-IT`. Si nasconde se non supportato.

---

## Setup

```bash
# Locale
python3 -m http.server 8000
# Apri http://localhost:8000

# Con Vercel (per la chat AI)
vercel dev
```

Vedi `CHAT-SETUP.md` per configurare `ANTHROPIC_API_KEY`.

---

## TODO prima della produzione

1. Sostituire foto Unsplash con foto reali Spicy Event (cerca `images.unsplash.com`)
2. Sostituire ritratti Team con volti veri (con liberatoria)
3. Sostituire placeholder (P.IVA, indirizzo, telefono)
4. A/B test contro la v2.0

---

## Licenza & crediti

- Codice: MIT
- Modello TRIBE v2: CC BY-NC 4.0
- Foto: Unsplash License
- Audio: sintetizzato live, nessun copyright
- Font: Google Fonts (Fraunces, Space Grotesk, JetBrains Mono — tutti open)
