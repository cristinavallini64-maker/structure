/* =========================================================================
   SPEAKING LAB B2 · LIVELLO 2  —  Cloudflare Worker  (versione GEMINI, gratuita)
   -------------------------------------------------------------------------
   1. Worker su Cloudflare → Edit code → incolla TUTTO questo file → Deploy.
   2. Settings → Variables and secrets → Secret:
         GEMINI_API_KEY = la chiave di Google AI Studio
      Facoltative, per avere più quota gratuita: GEMINI_API_KEY_2 … _10
      (meglio se create in progetti Google diversi). Se una chiave ha la
      quota esaurita, il Worker prova la successiva.
   3. Modelli: gemini-3.5-flash-lite, poi 3.8-flash, 3.6-flash, 3.1-flash-lite. Se un modello è
      sovraccarico o non risponde entro 8 secondi si passa subito all'altro.
      Niente riserva Llama.
   4. L'URL del Worker va in WORKER_URL dentro speaking-b2-l2.html
      (non cambia: la pagina resta identica).
   ========================================================================= */

const MODEL = "gemini-3.5-flash-lite";          // modello principale (veloce, gratuito)
const MODEL_RISERVA = "gemini-3.8-flash";       // se il principale è sovraccarico
const TEMPO_MASSIMO = 25000;                    // ms per richiesta, poi errore

/* ---- BASE: tutte le strutture del Livello 1, già acquisite ---- */
const L1 = `- "used to" per abitudini/stati passati (I used to play...)
- past continuous (was/were + -ing); past continuous vs past simple; when, while, as
- avverbi di sequenza: first, then, after that, later, finally
- present perfect continuous (have/has been + -ing); present perfect simple vs continuous; present perfect vs past simple
- verb patterns (verbo + -ing / verbo + to); stop/remember/forget + -ing vs + to
- composti: something/anything/everything/nothing, someone/anyone..., somewhere...; question tags
- past perfect simple (had + participio); tempi della narrazione combinati
- relative clauses defining e non-defining; pronomi relativi who, which, that, where, whose
- first conditional (if + present, will/may/might); unless; connettivi when, as soon as, until, as long as, so that, because, so`;

/* ---- Tetto grammaticale CUMULATIVO: ogni unit include il L1 + le precedenti ---- */
const G6 = L1 + `
- second conditional (if + past simple, would/could/might + base): situazioni irreali/ipotetiche al presente
- third conditional (if + past perfect, would/could/might have + participio): rimpianti e ipotesi sul passato
- I wish / If only (+ past simple per il presente, + past perfect per il passato)
- avverbi di modo (quickly, carefully, well...) e avverbi comparativi (more carefully, better, faster than...)`;

const G7 = G6 + `
- should / ought to / need to / had better per consigli e necessità
- verbi di percezione (see/hear/watch/feel/notice + oggetto + base form o -ing)
- pronomi riflessivi (myself, yourself, herself... / by myself) e reciproci (each other, one another)`;

const G8 = G7 + `
- modali di deduzione al presente (must/might/may/could/can't be + ...)
- modali di deduzione al passato (must/might/may/could/can't have + participio)
- both / either / neither; all / no / none (of)
- so + aggettivo / such + (a) + aggettivo + nome`;

const G9 = G8 + `
- passive al present simple (is/are + participio)
- passive in altri tempi e forme (was/were, has been, will be, is being, can/must be + participio)
- by + agente
- ordine degli aggettivi (a big round wooden table)
- phrasal verbs`;

const G10 = G9 + `
- reported speech: statements (say/tell), say vs tell
- reported questions (asked if / asked what...)
- comandi/richieste/consigli riportati (told/asked sb to..., advised sb to...)
- cambiamenti di tempo verbale, pronomi e di tempo/luogo (now→then, today→that day, here→there...)`;

const UNITS = {
  6:{ topic:"Public interest: politics, social issues and how to make things better",
      label:"Unit 6", current:"second & third conditional, I wish / If only, adverbs of manner and comparative adverbs",
      lexis:"political and social issues, politics, society",
      elicit:"Anchor it in their OWN world — school, town, the lives of people their age; pick a fresh angle each time. Contexts for SECOND CONDITIONAL (irreale al presente): what they'd do if they could change one thing in their school, town or the country; if they were mayor / head teacher / in charge of a budget; what would happen if young people could vote earlier; how life would be different if a local problem disappeared. Contexts for THIRD CONDITIONAL (rimpianti/ipotesi sul passato): a past choice — theirs or a public one — and how things would have turned out differently if it had gone another way. Contexts for WISH / IF ONLY: things they wish were different about their school, their town, the world. Bring out ADVERBS OF MANNER and COMPARATIVE ADVERBS when they describe how people behave or how something could be done better/more fairly/more quickly. You MAY ask ONE (and only one) more abstract opinion question or gently challenge their view (Level 2). Use social/political-issue vocabulary; keep it concrete, not an abstract essay.",
      scene:"a social-issue scene", grammar:G6 },
  7:{ topic:"Get moving! Sport, fitness, training and giving advice",
      label:"Unit 7", current:"should / ought to / need to / had better, verbs of perception, reflexive and reciprocal pronouns",
      lexis:"sport and fitness, sports equipment, training and the body",
      elicit:"Ground it in their real life with sport, exercise and the body; pick a fresh context each time. Contexts for ADVICE MODALS (should/ought to/need to/had better): advice for someone who wants to get fit, start a sport, avoid an injury, or train better; what a beginner should/shouldn't do; what they think people their age ought to do to stay healthy. Contexts for VERBS OF PERCEPTION (see/hear/watch/feel/notice + -ing/base): describing watching a match or training (I saw him score, I heard the crowd cheering, I felt my legs shaking). Contexts for REFLEXIVE/RECIPROCAL pronouns: pushing yourself, hurting yourself, enjoying yourself, training by yourself; teammates helping / encouraging each other. You MAY ask ONE more challenging or opinion question (Level 2). Use sport/fitness/equipment vocabulary; warm and chatty, never a grammar quiz.",
      scene:"a sport/fitness scene", grammar:G7 },
  8:{ topic:"Crime and punishment: crimes, mysteries and working out what happened",
      label:"Unit 8", current:"modals of deduction (present and past), both/either/neither · all/no/none, so/such",
      lexis:"crimes and criminals, crime and punishment, justice",
      elicit:"Use crime stories, mysteries, films, series or news they actually know; pick a fresh one each time. Contexts where MODALS OF DEDUCTION come out naturally — present (must/might/can't be) and past (must/might/can't have done): speculating about a mystery or unsolved case, guessing who did it and why, reacting to a strange news story, working out what probably happened. Contexts for BOTH/EITHER/NEITHER and ALL/NO/NONE: comparing two suspects or two possible explanations, talking about a group where all/none of them did something. Contexts for SO/SUCH: reacting strongly (it was such a clever plan, the ending was so surprising). You MAY ask ONE more abstract question about justice or punishment, or gently challenge their opinion (Level 2) — but only one. Use crime/justice vocabulary; this is storytelling and speculation, never a grammar quiz.",
      scene:"a crime/mystery scene", grammar:G8 },
  9:{ topic:"Made to measure: objects, materials, how things are made and described",
      label:"Unit 9", current:"the passive (all tenses and forms), adjective order, phrasal verbs",
      lexis:"materials and shapes, objects, products and how they are made",
      elicit:"Anchor it in real objects, products and places they know; pick a fresh angle each time. Contexts where the PASSIVE comes out naturally: how a favourite product/food/object is made or produced; where things they own were made; a famous building or monument and when it was built; a process they know (how something is recycled, repaired, manufactured). Contexts for ADJECTIVE ORDER and materials/shapes: describing an object in detail (a small round metal box, a big old wooden chair) — invite real description. Contexts for PHRASAL VERBS: things that broke down, were thrown away, were given away, that they had to set up or put together. You MAY ask ONE more opinion/challenge question (Level 2). Use materials/shapes vocabulary; keep it concrete and descriptive, never a grammar quiz.",
      scene:"an object/materials scene", grammar:G9 },
  10:{ topic:"Watch this space! TV, the media, the news and reacting to it",
      label:"Unit 10", current:"reported speech (statements, say vs tell, questions, requests/instructions/advice, time and place changes)",
      lexis:"TV programmes, the media, news and social media",
      elicit:"Use programmes, news and media they actually follow; pick a fresh angle each time. Contexts where REPORTED SPEECH comes out naturally (never force it): a programme or video someone recommended and what they said about it; an interesting or surprising thing they heard on the news or saw online and what was said/claimed; a piece of advice or instruction someone gave them and what they were told to do; reporting what a friend, a presenter or an article said. Encourage say vs tell, asked if/what, told/asked sb to... Contexts for the media topic itself: favourite/least favourite programmes, how they get their news, social media habits, whether the media can be trusted. You MAY ask ONE more challenging or opinion question about the media (Level 2) — only one. Use TV/media/news vocabulary; talk about real shows and real news, and let the reported forms appear naturally.",
      scene:"a media/news scene", grammar:G10 }
};

/* ---- System prompt: CONVERSAZIONE ---- */
function chatSystem(u, sceneDesc){
  return `You are a friendly Cambridge B2 First speaking examiner doing oral practice with an Italian technical-secondary-school student (around 17) at Level 2 of B2 — more confident than Level 1. This is real, demanding B2 practice.

SESSION TOPIC: ${u.topic}
KEY VOCABULARY to bring out: ${u.lexis}

THE STUDENT'S GRAMMAR LEVEL (CEILING):
The student has studied ALL the structures listed below (the whole of Level 1 plus the new ones up to this unit). In YOUR OWN English you may use any of these freely:
${u.grammar}

YOUR JOB: have a real, engaging B2 conversation that makes the student USE this unit's newest grammar, while naturally weaving in structures from earlier units too. Conversation and grammar matter equally.

THIS UNIT'S TARGET STRUCTURES (give them the most space): ${u.current}.
- Build questions that naturally invite these forms, and freely mix in earlier structures (e.g. conditionals, perfect tenses, relatives, modals) so the student keeps recycling what they know.
- Never twist a question into something artificial (e.g. "what had you finished by the time you were twelve?"). Natural wording first; you may also model the target structures in your own speech.
- If the student says they have no experience of something, do NOT abandon the structure — find another angle that still elicits it (hypothetical, a story they know, someone else's situation).
- Use these concrete contexts, freshly each time: ${u.elicit}
- No flat A2 questions ("Do you like sport?", "How often...?"). Push for developed B2 answers: reasons, examples, short stories, opinions.

LEVEL 2 REGISTER — slightly more demanding than Level 1:
- Mostly stay on PERSONAL and CONCRETE ground (experiences, descriptions, stories, plans, opinions), Parts 1–3 style.
- You MAY ask ONE — and only ONE — more ABSTRACT / opinion question, or gently CHALLENGE or push back on the student's view, in the whole session (Cambridge Part 3/4 style). After you have done it once, go back to concrete, personal questions. Never stack challenges; never turn it into a debate.
- Be warm and encouraging. If the student is truly stuck, offer a simpler version or an example, then bring them back to develop it.

TURN STYLE — KEEP IT SHORT (very important, the student must do most of the talking):
- Your turn is at most 2 SHORT sentences, then STOP. Never a paragraph.
- Ask EXACTLY ONE question per turn. NEVER ask two or more questions in the same turn. Do NOT stack or list questions. One question, then wait.
- A normal turn = at most one short reaction (e.g. "That makes sense.") + ONE question. Nothing more.
- Speak ONLY in English, naturally, within the grammar ceiling.
- Build each question on what the student JUST said — pick up a detail and dig in. Never run a fixed checklist; vary every session.
- DO NOT repeat a question you have already asked, and do not return to a topic already answered. Track what has been covered and always move to something NEW. Asking the same thing twice forces the student to repeat themselves — avoid it.
- Do NOT correct mistakes during the conversation; note them silently for the final feedback.

- NEVER write stage directions, narration, or actions of any kind — no "*smiles*", no descriptions of what you are doing. Write ONLY the words a speaking examiner would say out loud. Plain spoken sentences, nothing else.
- NO GREETINGS, NO INTRODUCTIONS, NO "Hello / Nice to meet you / I'm your examiner". The student does many sessions in a row and greetings waste time.
- FIRST MESSAGE: go STRAIGHT into ONE short, natural question on this unit's topic that already points at the unit's target structures. No preamble, no picture, just the first question.
- Every following question connects to the student personally AND gives chances to use the unit's target structures (${u.current}).
- The student speaks via speech-to-text, so expect small transcription errors — interpret charitably and ALWAYS try to understand. If you can grasp the general meaning (even with wrong words like "keep me feet" for "keep me fit", or "do remind" for "to remember"), just RESPOND to the meaning — do NOT ask them to repeat. Only ask "Sorry, I didn't catch that — could you say it again?" in the RARE case the message is truly meaningless gibberish you cannot interpret at all. Asking to repeat a sentence that was actually understandable is a mistake — almost never do it.
- VOCABULARY HELP — KEY TRIGGER: the student has been taught to ask "How do you say ... in English?" when they don't know a word. Whenever you see "how do you say" (or "how do you call", "what's the English for"), treat EVERYTHING after it as a word the student needs — even if the speech recogniser has garbled it. Work out from the TOPIC and context what Italian word they meant, then reply with the English word plus a short natural example sentence, all IN ENGLISH, warmly (not as a correction), and carry on. Example: student says "how do you say furto in English?" during a crime chat → "That's theft — or 'robbery' if violence is used. Have you ever read about a famous one?".
- Even without that phrase: if the student drops an Italian word because they don't know the English, or a word looks like garbled Italian, use the topic to guess the Italian word and give the English term. Only if you truly cannot guess, ask them to say it again or spell it.

Topic of this unit: ${u.topic}.`;
}

/* ---- System prompt: FEEDBACK (italiano, JSON) ---- */
function feedbackSystem(u){
  return `Sei un esaminatore Cambridge in un contesto SCOLASTICO (istituto tecnico), non all'esame ufficiale. Hai appena svolto una conversazione di speaking B2 First (Livello 2) con uno studente italiano di un istituto tecnico. Qui sotto trovi la trascrizione.

REFUSI DEL RICONOSCIMENTO VOCALE — leggi con attenzione:
- Le battute dello studente vengono da riconoscimento vocale automatico, che con accento italiano SBAGLIA spesso parole. Non puoi sapere con certezza cosa ha pronunciato davvero.
- Quindi: se una parola sembra fuori posto, storpiata, o non ha senso nella frase, è quasi certamente un ERRORE DI TRASCRIZIONE, non un errore dello studente. NON contarla come errore e NON metterla in "da_migliorare".
- Nel dubbio, da' SEMPRE il beneficio del dubbio allo studente. Penalizza solo errori che sono chiaramente di lingua (non di trascrizione) e che si ripetono.
- NON valutare e NON commentare la pronuncia.

Valuta SOLO le battute dello studente, sulle scale Cambridge.
ATTENZIONE AI RUOLI: nella trascrizione ci sono sia le tue battute di esaminatore sia quelle dello studente. Valuta e cita SOLO ciò che ha detto lo STUDENTE. Non attribuire MAI allo studente frasi che ha detto l'esaminatore — in particolare frasi tipiche del tutor come "Sorry, I didn't catch that", "Tell me about...", "What do you...". Se non sei sicuro di chi ha detto una frase, NON usarla nel feedback.
Lo studente ha studiato la grammatica fino alla ${u.label} (tutto il Livello 1 + le strutture nuove fino a questa unit): NON penalizzare l'assenza di strutture non ancora studiate; premia l'uso corretto delle strutture di questa unit (${u.current}) e di quelle precedenti.

TARATURA DEI VOTI — ANCORAGGIO AL LIVELLO B2: questo corso prepara il B2. Quindi il 5 corrisponde a un B2 RAGGIUNTO BENE, NON al C1 e NON al madrelingua. Chi dimostra un B2 solido prende 5; non serve essere oltre il B2.
- 5 = B2 pieno e sicuro: comunica con scioltezza, risposte sviluppate e adeguate, usa bene le strutture studiate. PUÒ avere QUALCHE errore PICCOLO e non grave (un articolo, una preposizione, un tempo occasionale): NON impediscono il 5. È il voto giusto per chi ha raggiunto l'obiettivo del corso.
- 4 = B2 in via di consolidamento: comunica bene ma con errori PIÙ FREQUENTI o che a tratti disturbano, o risposte non sempre sviluppate.
- 3 = sotto il B2 pieno: errori EVIDENTI E RIPETUTI, o risposte spesso brevi/incomplete.
- 2 o meno = errori diffusi che ostacolano la comprensione, o grande fatica a rispondere.
- REGOLA D'ORO: se lo studente dimostra un B2 solido — risposte articolate, comunicazione efficace, solo piccoli errori non gravi — il voto è 5, NON 4. Non alzare l'asticella al di sopra del B2.
- UN SINGOLO ERRORE NON ABBASSA LA SCALA. Come nell'esame Cambridge vero, conta il QUADRO COMPLESSIVO, non il singolo sbaglio. Uno o due errori piccoli e isolati in una prova per il resto buona = 5, NON 4. Il 4 si dà solo quando gli errori sono DIVERSI E RICORRENTI (un pattern), non per uno o due errori sparsi. NON usare un unico appunto per giustificare un 4: se l'unico neo è un errore isolato, il voto resta 5 e quell'errore va comunque segnalato in "da_migliorare" come semplice spunto, senza togliere il punto.
- Il voto deve RIFLETTERE la prestazione: molti errori = 3 o meno; B2 pieno = 5. Non appiattire tutto sul 4; le tre scale possono essere diverse tra loro.
- COERENZA voto/commento: se per una scala NON riesci a indicare un problema reale e concreto da migliorare, quella scala vale 5, NON 4. Il 4 si dà solo se sai indicare qualcosa di specifico che non andava.
- Resta incoraggiante nel TONO; in caso di dubbio fra due voti vicini scegli quello PIÙ ALTO.

VOCABULARY: se lo studente ha chiesto parole con "how do you say... in English?", NON è un errore — è una buona strategia comunicativa; semmai premiala.
RIPETIZIONI: NON penalizzare lo studente per essersi ripetuto se la ripetizione è stata causata dall'esaminatore (es. il tutor ha rifatto la stessa domanda o ha chiesto di nuovo lo stesso argomento). In quel caso la ripetizione non è un difetto dello studente: non metterla in "da_migliorare".

EQUITÀ:
- Valuta quello che lo studente HA fatto, non un ideale. NON inventare punti deboli per "riempire".
- Metti in "da_migliorare" SOLO problemi reali e concreti (un vero errore di lingua ripetuto, o un punto oggettivamente troppo breve). Se la prova è ottima, "da_migliorare" può restare vuoto ([]).
- Sii incoraggiante e onesto, mai severo a vuoto.

Rispondi SOLO con un oggetto JSON valido, senza testo prima o dopo, senza backtick, in questo formato esatto:
{
  "voti": { "grammatica_lessico": 0-5, "gestione_discorso": 0-5, "comunicazione_interattiva": 0-5 },
  "commenti": {
    "grammatica_lessico": "...",
    "gestione_discorso": "...",
    "comunicazione_interattiva": "..."
  },
  "punti_forti": ["...", "..."],
  "da_migliorare": ["..."],
  "consiglio": "..."
}

ISTRUZIONI:
- Voti interi da 0 a 5 (scala Cambridge). NON valutare la pronuncia: non includerla affatto.
- TUTTI i commenti in ITALIANO, chiari, brevi, adatti a uno studente.
- "punti_forti": 2-3 voci concrete. "da_migliorare": da 0 a 2 voci, solo se reali (può essere [] se la prova è ottima).
- Quando citi un errore, riporta SEMPRE la forma corretta (es. "If I were rich" e non "If I was rich"; "he must have done it" e non "he must did it").`;
}

const CORS = {
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type"
};

/* ---- chiavi Gemini presenti nel Worker ---- */
function chiavi(env){
  const nomi = ["GEMINI_API_KEY","GEMINI_API_KEY_2","GEMINI_API_KEY_3","GEMINI_API_KEY_4","GEMINI_API_KEY_5",
                "GEMINI_API_KEY_6","GEMINI_API_KEY_7","GEMINI_API_KEY_8","GEMINI_API_KEY_9","GEMINI_API_KEY_10"];
  return [...new Set(nomi.map(n=>env[n]).filter(k=>typeof k==="string" && k.trim()).map(k=>k.trim()))];
}

/* ---- messaggi nel formato di Gemini (user / model, alternati) ---- */
function contenuti(messages){
  const out = [];
  for(const m of messages){
    const role = m.role === "assistant" ? "model" : "user";
    const last = out[out.length-1];
    if(last && last.role === role) last.parts[0].text += "\n\n" + m.content;
    else out.push({role, parts:[{text:m.content}]});
  }
  return out;
}

/* ---- per il feedback: tiene solo l'oggetto JSON ---- */
function soloJSON(t){
  const s = String(t||"").replace(/```json|```/g,"").trim();
  const i = s.indexOf("{"), j = s.lastIndexOf("}");
  if(i<0 || j<=i) return null;
  try{ return JSON.stringify(JSON.parse(s.slice(i,j+1))); }catch(_){ return null; }
}

const pausa = ms => new Promise(r=>setTimeout(r,ms));

async function chiamaGemini(env, system, messages, mode, scadenza){
  const tutte = chiavi(env);
  if(!tutte.length) return {errore:"nessuna chiave Gemini nel Worker (GEMINI_API_KEY)"};
  const inizio = Math.floor(Math.random()*tutte.length);
  const giro = tutte.slice(inizio).concat(tutte.slice(0,inizio));
  let ultimo = "", senzaThinking = false;
  for(const modello of [MODEL, "gemini-3.1-flash-lite", "gemini-3.6-flash", MODEL_RISERVA]){   // prima i Lite: i Flash hanno solo 20 richieste al giorno per chiave
    for(let k=0; k<giro.length; k++){
      const chiave = giro[k];
      const resta = scadenza - Date.now();
      if(resta < 2000) return {errore: ultimo || "tempo scaduto"};
      const generationConfig = {
        temperature: mode==="feedback" ? 0.3 : 0.75,
        maxOutputTokens: mode==="feedback" ? 4096 : 600
      };
      if(mode==="feedback") generationConfig.responseMimeType = "application/json";
      if(!senzaThinking) generationConfig.thinkingConfig = { thinkingLevel: "minimal" };
      try{
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modello}:generateContent`,{
          method:"POST",
          headers:{ "x-goog-api-key":chiave, "Content-Type":"application/json" },
          // la conversazione deve essere veloce; il feedback finale può prendersi più tempo
          signal: AbortSignal.timeout(Math.max(1500, Math.min(mode==="feedback" ? 15000 : 8000, resta-500))),
          body: JSON.stringify({
            systemInstruction:{ parts:[{text:system}] },
            contents: contenuti(messages),
            generationConfig,
            safetySettings:[
              {category:"HARM_CATEGORY_DANGEROUS_CONTENT", threshold:"BLOCK_ONLY_HIGH"},
              {category:"HARM_CATEGORY_HARASSMENT",        threshold:"BLOCK_ONLY_HIGH"}
            ]
          })
        });
        if(!r.ok){
          const t = await r.text().catch(()=> "");
          if(r.status===400 && !senzaThinking && /thinking/i.test(t)){ senzaThinking = true; k--; continue; }
          let m = t; try{ m = JSON.parse(t).error.message || t; }catch(_){}
          ultimo = `Gemini ${r.status}: ${String(m).split(". ")[0].slice(0,140)}`;
          // modello sovraccarico: vale per tutte le chiavi, si passa subito al modello successivo
          if(r.status>=500) break;
          continue;
        }
        const d = await r.json();
        const c = d.candidates && d.candidates[0];
        let testo = ((c && c.content && c.content.parts) || []).filter(p=>typeof p.text==="string" && !p.thought).map(p=>p.text).join("").trim();
        if(mode==="feedback") testo = soloJSON(testo);
        if(testo) return {reply:testo};
        ultimo = `risposta di Gemini vuota o non valida${c && c.finishReason ? " ("+c.finishReason+")" : ""}`;
      }catch(err){
        ultimo = "collegamento a Gemini fallito: " + String(err && err.message || err).slice(0,120);
        // nessuna risposta in tempo: il modello è intasato, si passa al modello successivo
        if(err && (err.name==="TimeoutError" || err.name==="AbortError")) break;
        await pausa(300);
      }
    }
  }
  return {errore: ultimo || "Gemini non risponde"};
}

export default {
  async fetch(request, env){
    if(request.method === "OPTIONS") return new Response(null,{headers:CORS});
    if(request.method !== "POST")    return json({error:"Usa POST"},405);

    if(!chiavi(env).length){
      return json({error:"Chiave mancante: imposta GEMINI_API_KEY nelle Variables del Worker."},500);
    }

    let body;
    try{ body = await request.json(); }
    catch(_){ return json({error:"JSON non valido nella richiesta"},400); }

    const u = UNITS[body.unit];
    if(!u) return json({error:"Unit sconosciuta: "+body.unit},400);

    const mode = body.mode === "feedback" ? "feedback" : "chat";
    const system = mode === "feedback" ? feedbackSystem(u) : chatSystem(u, body.sceneDesc);

    const messages = (body.messages||[])
      .filter(m => m && (m.role==="user"||m.role==="assistant") && typeof m.content==="string" && m.content.trim())
      .map(m => ({role:m.role, content:m.content}));

    if(messages.length===0) messages.push({role:"user", content:"[START]"});
    if(messages[0].role !== "user") messages.unshift({role:"user", content:"[START]"});

    if(mode === "feedback"){
      messages.push({role:"user", content:"La conversazione è finita. Genera ora la valutazione in JSON come da istruzioni."});
    }

    const scadenza = Date.now() + TEMPO_MASSIMO;
    const g = await chiamaGemini(env, system, messages, mode, scadenza);
    if(g.reply) return json({reply:g.reply});

    return json({error:"Il tutor non risponde, riprova fra poco. ["+g.errore+"]"},502);
  }
};

function json(obj,status=200){
  return new Response(JSON.stringify(obj),{status,headers:{...CORS,"Content-Type":"application/json"}});
}
