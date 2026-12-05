/* Conexão com o Firebase do projeto prisma-mentoria-lp.
   A configuração vem do próprio Firebase Hosting (/__/firebase/init.json),
   então não há chave nenhuma escrita no código. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';

let appPromise;
export function app() {
  if (!appPromise) {
    appPromise = fetch('/__/firebase/init.json')
      .then(r => { if (!r.ok) throw new Error('config'); return r.json(); })
      .then(cfg => initializeApp(cfg));
  }
  return appPromise;
}
