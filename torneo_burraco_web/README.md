# Gestione Torneo di Burraco (Web + Supabase)

Webapp minimale in **HTML/CSS/JS** per gestire:
- Giocatori
- Coppie
- Partite
- Classifica (aggiornata da trigger SQL su Supabase)

## 1) Requisiti
- Avere un progetto **Supabase** con lo schema SQL creato (vedi sotto).
- Chiave **anon** e URL del progetto (già configurati in `supabase.js`).

## 2) SQL da eseguire su Supabase
Esegui sul tuo progetto (SQL Editor) lo schema compatibile fornito in chat in precedenza
(con tabelle `burraco.giocatori`, `burraco.coppie`, `burraco.partite`, `burraco.classifica`
e i relativi trigger).

## 3) Avvio locale
Apri `index.html` con un server statico (consigliato) oppure direttamente nel browser.
Per un piccolo server locale:
- Python 3: `python -m http.server 8080` e poi visita http://localhost:8080

## 4) Deploy su Vercel
- Crea un nuovo progetto e carica questa cartella oppure collega il repo GitHub.
- Vercel pubblicherà automaticamente il sito statico.

## 5) Note di sicurezza
- Stai usando la **anon key**: assicurati che le **RLS policy** siano in sicurezza su Supabase
  (consenti solo le operazioni necessarie, eventualmente per utenti autenticati).
- Per uso pubblico in eventi, valuta l'autenticazione (Supabase Auth) o limitazioni di ruolo.

## 6) Personalizzazioni
- Stili in `style.css`
- Testi/etichette in `index.html`
- Logica e chiamate in `script.js`
- Config Supabase in `supabase.js`
