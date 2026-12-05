/* Grava as aplicações do formulário da /mentoria na coleção "aplicacoes" do Firestore.
   A etapa 1 cria o registro (nome, WhatsApp, e-mail); as etapas seguintes completam o mesmo registro. */
import { app } from './firebase.js';
import { getFirestore, doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

let dbPromise;
function db() {
  if (!dbPromise) dbPromise = app().then(a => getFirestore(a));
  return dbPromise;
}

export async function saveLead(data) {
  const d = await db();
  const key = 'prismaLeadCriado:' + data.id;
  let criado = false;
  try { criado = sessionStorage.getItem(key) === '1'; } catch (e) {}
  const payload = Object.assign({}, data, {
    etapa: Number(data.etapa) || 1,
    completa: Number(data.etapa) >= 3,
    atualizadoEm: serverTimestamp()
  });
  if (!criado) payload.criadoEm = serverTimestamp();
  await setDoc(doc(d, 'aplicacoes', data.id), payload, { merge: true });
  try { sessionStorage.setItem(key, '1'); } catch (e) {}
}
