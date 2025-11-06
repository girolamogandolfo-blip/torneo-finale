// supabase.js - connessione e metodi CRUD di base
const SUPABASE_URL = "https://xagzhzxdnxksfxpdlrpp.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhhZ3poenhkbnhrc2Z4cGRscnBwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNzYwMDYsImV4cCI6MjA3Nzg1MjAwNn0.rRBmTdCsIF-cHbLTT6LVuhVIbhg1lYWwsvaxnVL0LlQ";

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- GIOCATORI ---
export async function aggiungiGiocatore(nome, cognome, telefono=null, email=null){
  const { data, error } = await supabase.from('burraco.giocatori').insert([{ nome, cognome, telefono, email }]).select();
  if(error) throw error;
  return data?.[0];
}
export async function listaGiocatori(){
  const { data, error } = await supabase.from('burraco.giocatori').select('*').order('cognome', {ascending:true});
  if(error) throw error;
  return data;
}
export async function eliminaGiocatore(id){
  const { error } = await supabase.from('burraco.giocatori').delete().eq('id', id);
  if(error) throw error;
  return true;
}

// --- COPPIE ---
export async function creaCoppia(giocatore1_id, giocatore2_id){
  const { data, error } = await supabase.from('burraco.coppie').insert([{ giocatore1_id, giocatore2_id }]).select();
  if(error) throw error;
  return data?.[0];
}
export async function listaCoppie(){
  // Due query: coppie + join manuale sui giocatori per nome leggibile
  const { data: coppie, error } = await supabase.from('burraco.coppie').select('*').order('created_at', {ascending:true});
  if(error) throw error;
  const gioc = await listaGiocatori();
  const map = Object.fromEntries((gioc||[]).map(g => [g.id, g]));
  return (coppie||[]).map(c => ({
    ...c,
    gioc1: map[c.giocatore1_id] ? (map[c.giocatore1_id].cognome + ' ' + map[c.giocatore1_id].nome) : c.giocatore1_id,
    gioc2: map[c.giocatore2_id] ? (map[c.giocatore2_id].cognome + ' ' + map[c.giocatore2_id].nome) : c.giocatore2_id,
    nome_coppia: c.nome_coppia || ((map[c.giocatore1_id]?.cognome||'') + ' - ' + (map[c.giocatore2_id]?.cognome||''))
  }));
}

// --- PARTITE ---
export async function registraPartita(numero_round, coppia1_id, coppia2_id, punti_coppia1, punti_coppia2){
  const payload = { numero_round, coppia1_id, coppia2_id, punti_coppia1: Number(punti_coppia1), punti_coppia2: Number(punti_coppia2) };
  const { data, error } = await supabase.from('burraco.partite').insert([payload]).select();
  if(error) throw error;
  return data?.[0];
}
export async function listaPartite(){
  const { data, error } = await supabase.from('burraco.partite').select('*').order('data_gioco', {ascending:false});
  if(error) throw error;
  const coppie = await listaCoppie();
  const map = Object.fromEntries((coppie||[]).map(c => [c.id, c]));
  return (data||[]).map(p => ({
    ...p,
    c1: map[p.coppia1_id]?.nome_coppia || p.coppia1_id,
    c2: map[p.coppia2_id]?.nome_coppia || p.coppia2_id
  }));
}

// --- CLASSIFICA ---
export async function listaClassifica(){
  const { data, error } = await supabase.from('burraco.classifica').select('*').order('victory_points', {ascending:false});
  if(error) throw error;
  // arricchiamo con nome coppia
  const coppie = await listaCoppie();
  const map = Object.fromEntries((coppie||[]).map(c => [c.id, c]));
  return (data||[]).map(r => ({
    ...r,
    nome_coppia: map[r.coppia_id]?.nome_coppia || r.coppia_id
  }));
}
