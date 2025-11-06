// script.js - logica UI in italiano
import { supabase, aggiungiGiocatore, listaGiocatori, eliminaGiocatore,
         creaCoppia, listaCoppie, registraPartita, listaPartite, listaClassifica } from './supabase.js';

// Tabs
const tabs = document.querySelectorAll('.tab');
const tabBtns = document.querySelectorAll('.tab-btn');
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    tabs.forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});
tabBtns[0].classList.add('active');

// --- Giocatori ---
const formGioc = document.getElementById('form-giocatore');
const tbGioc = document.querySelector('#table-giocatori tbody');
const btnRefreshGioc = document.getElementById('refresh-giocatori');

formGioc.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = document.getElementById('g-nome').value.trim();
  const cognome = document.getElementById('g-cognome').value.trim();
  const tel = document.getElementById('g-telefono').value.trim() || null;
  const email = document.getElementById('g-email').value.trim() || null;
  try{
    await aggiungiGiocatore(nome, cognome, tel, email);
    formGioc.reset();
    await caricaGiocatori();
    await popolaSelectGiocatori();
    alert('Giocatore aggiunto con successo ✅');
  }catch(err){
    console.error(err);
    alert('Errore: ' + (err.message || err));
  }
});

btnRefreshGioc.addEventListener('click', async ()=>{
  await caricaGiocatori();
});

async function caricaGiocatori(){
  tbGioc.innerHTML = '<tr><td colspan="6">Caricamento...</td></tr>';
  try{
    const data = await listaGiocatori();
    tbGioc.innerHTML = '';
    (data||[]).forEach((g, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i+1}</td>
        <td>${g.nome||''}</td>
        <td>${g.cognome||''}</td>
        <td>${g.telefono||''}</td>
        <td>${g.email||''}</td>
        <td><button class="secondary danger" data-id="${g.id}">Elimina</button></td>
      `;
      tbGioc.appendChild(tr);
    });
    // elimina
    tbGioc.querySelectorAll('button[data-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if(!confirm('Sei sicuro di eliminare questo giocatore?')) return;
        try{
          await eliminaGiocatore(btn.dataset.id);
          await caricaGiocatori();
          await popolaSelectGiocatori();
          alert('Giocatore eliminato');
        }catch(err){ alert('Errore: ' + (err.message||err)); }
      });
    });
  }catch(err){
    console.error(err);
    tbGioc.innerHTML = '<tr><td colspan="6">Errore nel caricamento.</td></tr>';
  }
}

// --- Coppie ---
const formCoppia = document.getElementById('form-coppia');
const selG1 = document.getElementById('c-giocatore1');
const selG2 = document.getElementById('c-giocatore2');
const tbCoppie = document.querySelector('#table-coppie tbody');
const btnRefreshCoppie = document.getElementById('refresh-coppie');

async function popolaSelectGiocatori(){
  const elenco = await listaGiocatori();
  const opts = ['<option value="">— Seleziona —</option>']
    .concat((elenco||[]).map(g => `<option value="${g.id}">${g.cognome} ${g.nome}</option>`))
    .join('');
  selG1.innerHTML = opts;
  selG2.innerHTML = opts;
}

formCoppia.addEventListener('submit', async (e) => {
  e.preventDefault();
  const g1 = selG1.value;
  const g2 = selG2.value;
  if(!g1 || !g2){ alert('Seleziona entrambi i partecipanti'); return; }
  if(g1 === g2){ alert('I due partecipanti devono essere diversi'); return; }
  try{
    await creaCoppia(g1, g2);
    await caricaCoppie();
    await popolaSelectCoppie();
    alert('Coppia creata ✅');
  }catch(err){
    alert('Errore: ' + (err.message||err));
  }
});

btnRefreshCoppie.addEventListener('click', async ()=>{
  await caricaCoppie();
});

async function caricaCoppie(){
  tbCoppie.innerHTML = '<tr><td colspan="4">Caricamento...</td></tr>';
  try{
    const data = await listaCoppie();
    tbCoppie.innerHTML = '';
    (data||[]).forEach((c, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i+1}</td>
        <td>${c.nome_coppia||''}</td>
        <td>${c.gioc1||''}</td>
        <td>${c.gioc2||''}</td>
      `;
      tbCoppie.appendChild(tr);
    });
  }catch(err){
    console.error(err);
    tbCoppie.innerHTML = '<tr><td colspan="4">Errore nel caricamento.</td></tr>';
  }
}

// --- Partite ---
const formPartita = document.getElementById('form-partita');
const selC1 = document.getElementById('p-coppia1');
const selC2 = document.getElementById('p-coppia2');
const inpRound = document.getElementById('p-round');
const inpP1 = document.getElementById('p-punti1');
const inpP2 = document.getElementById('p-punti2');
const tbPartite = document.querySelector('#table-partite tbody');
const btnRefreshPartite = document.getElementById('refresh-partite');

async function popolaSelectCoppie(){
  const elenco = await listaCoppie();
  const opts = ['<option value="">— Seleziona —</option>']
    .concat((elenco||[]).map(c => `<option value="${c.id}">${c.nome_coppia}</option>`))
    .join('');
  selC1.innerHTML = opts;
  selC2.innerHTML = opts;
}

formPartita.addEventListener('submit', async (e) => {
  e.preventDefault();
  const round = Number(inpRound.value||1);
  const c1 = selC1.value;
  const c2 = selC2.value;
  const p1 = Number(inpP1.value||0);
  const p2 = Number(inpP2.value||0);
  if(!c1 || !c2){ alert('Seleziona entrambe le coppie'); return; }
  if(c1 === c2){ alert('Le due coppie devono essere diverse'); return; }
  try{
    await registraPartita(round, c1, c2, p1, p2);
    formPartita.reset();
    inpRound.value = String(round); // conserva round
    await caricaPartite();
    await caricaClassifica();
    alert('Partita registrata ✅');
  }catch(err){
    alert('Errore: ' + (err.message||err));
  }
});

btnRefreshPartite.addEventListener('click', async ()=>{
  await caricaPartite();
});

async function caricaPartite(){
  tbPartite.innerHTML = '<tr><td colspan="7">Caricamento...</td></tr>';
  try{
    const data = await listaPartite();
    tbPartite.innerHTML = '';
    (data||[]).forEach(p => {
      const tr = document.createElement('tr');
      const dt = new Date(p.data_gioco);
      tr.innerHTML = `
        <td>${isNaN(dt) ? '' : dt.toLocaleString()}</td>
        <td>${p.numero_round}</td>
        <td>${p.c1}</td>
        <td><span class="badge">${p.punti_coppia1}</span></td>
        <td>${p.c2}</td>
        <td><span class="badge">${p.punti_coppia2}</span></td>
        <td>${p.vittoria||''}</td>
      `;
      tbPartite.appendChild(tr);
    });
  }catch(err){
    console.error(err);
    tbPartite.innerHTML = '<tr><td colspan="7">Errore nel caricamento.</td></tr>';
  }
}

// --- Classifica ---
const tbClass = document.querySelector('#table-classifica tbody');
const btnRefreshClassifica = document.getElementById('refresh-classifica');
btnRefreshClassifica.addEventListener('click', async ()=>{
  await caricaClassifica();
});

async function caricaClassifica(){
  tbClass.innerHTML = '<tr><td colspan="8">Caricamento...</td></tr>';
  try{
    const data = await listaClassifica();
    tbClass.innerHTML = '';
    (data||[]).forEach((r, i) => {
      const dt = new Date(r.aggiornata_il);
      const agg = isNaN(dt) ? '' : dt.toLocaleString();
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i+1}</td>
        <td>${r.nome_coppia||''}</td>
        <td>${r.partite_giocate||0}</td>
        <td>${r.partite_vinte||0}</td>
        <td>${r.partite_pareggiate||0}</td>
        <td>${r.punti_totali||0}</td>
        <td>${Number(r.victory_points||0).toFixed(2)}</td>
        <td>${agg}</td>
      `;
      tbClass.appendChild(tr);
    });
  }catch(err){
    console.error(err);
    tbClass.innerHTML = '<tr><td colspan="8">Errore nel caricamento.</td></tr>';
  }
}

// Avvio iniziale
(async function init(){
  // Attiva prima tab
  document.querySelector('.tab').classList.add('active');
  document.querySelector('.tab-btn').classList.add('active');
  await caricaGiocatori();
  await popolaSelectGiocatori();
  await caricaCoppie();
  await popolaSelectCoppie();
  await caricaPartite();
  await caricaClassifica();
})();
