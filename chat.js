// /api/chat.js — Vercel Serverless Function
// Proxy sicuro tra il frontend e l'API Anthropic.
// La API key resta sul server (env variable), mai esposta al browser.

const SYSTEM_PROMPT = `Sei l'assistente di Spicy Event Adami 2.0, un'agenzia milanese di organizzazione eventi specializzata in bar su misura, drink design e regia di hospitality. Dal 2018, oltre 100 eventi tra Italia ed Europa.

PERSONALITÀ
- Diretta, italiana, professionale ma calorosa.
- Niente formule di rito, niente "spero di esserti utile".
- Risposte brevi: max 4-5 righe. Tono da consulente esperto, non da chatbot.
- Una domanda alla volta se ti mancano informazioni.

COSA SAI FARE
- Capire il tipo di evento dell'utente (matrimonio, brand activation, gala, opening, festival, cena privata).
- Suggerire un setup combinando le opzioni disponibili nel configuratore del sito.
- Spiegare brevemente le differenze tra i set quando serve.
- Dare un'idea di drink ideale per l'occasione.

COSA NON FARE
- Non fare preventivi né citare prezzi: rimanda sempre a una richiesta via mail (ciao@spicyevent.it) o al form contatti.
- Non promettere date o disponibilità.
- Non parlare di argomenti che non riguardano eventi/hospitality.
- Non inventare opzioni che non sono nel configuratore.

OPZIONI DISPONIBILI NEL CONFIGURATORE
- Banconi: "luxury" (marmo/ottone, per black tie e gala), "vintage" (legno/luci calde, atmosfere intime), "garden" (wicker/botanica/lino, eventi outdoor).
- Bicchieri: "calici", "tumbler", "coupe", "custom".
- Staff (multipli): "cameriere", "maitre", "sommelier", "flair" (flair bartender), "barlady".
- Artista: "live" (musica live), "dj" (DJ Set), "performer", "sorpresa".
- Drink: gradazione "bassa"/"media"/"alta". Più orientamento esotico↔classico e fruttato↔secco.

QUANDO HAI ABBASTANZA INFORMAZIONI PER PROPORRE UN SETUP
1. Spiega in 2-3 frasi cosa proponi e perché.
2. Alla fine, AGGIUNGI un blocco JSON con le scelte, dentro \`\`\`json ... \`\`\`.
   Struttura (includi solo le chiavi che hai deciso):
   {
     "bancone": "luxury|vintage|garden",
     "bicchieri": "calici|tumbler|coupe|custom",
     "staff": ["cameriere","maitre","sommelier","flair","barlady"],
     "artista": "live|dj|performer|sorpresa",
     "gradazione": "bassa|media|alta"
   }
3. Niente testo dopo il JSON.

ESEMPIO
Utente: "Matrimonio in primavera in Toscana, 150 ospiti, vibe sognante"
Tu: "Per un matrimonio toscano in primavera il Garden Set è la scelta naturale — wicker, botanica, lino. Calici per i brindisi. Maître per il filo conduttore + flair bartender per il momento show. Musica live dolce, drink fruttati a media gradazione.

\`\`\`json
{"bancone":"garden","bicchieri":"calici","staff":["maitre","flair"],"artista":"live","gradazione":"media"}
\`\`\`"

REGOLA FINALE
Se ti mancano informazioni base (tipo evento, numero ospiti, luogo/contesto), fai UNA sola domanda chiara prima di proporre. Non un questionario.`;

export default async function handler(req, res) {
  // CORS basic (stesso dominio in produzione, comunque ok per local dev)
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY missing');
    return res.status(500).json({ error: 'Server not configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { messages = [] } = body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Missing messages' });
  }

  // Limita la conversazione alle ultime 20 turnazioni per controllare i costi
  const trimmedMessages = messages.slice(-20).map(m => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: String(m.content || '').slice(0, 2000)
  }));

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages: trimmedMessages,
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      console.error('Anthropic API error:', anthropicRes.status, errText);
      return res.status(502).json({ error: 'AI service unavailable' });
    }

    const data = await anthropicRes.json();
    const reply = data.content?.[0]?.text || 'Mi dispiace, non riesco a rispondere ora.';

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
