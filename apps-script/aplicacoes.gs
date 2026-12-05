/**
 * Recebe as aplicações do formulário da página /mentoria e grava numa planilha Google.
 *
 * Como ativar (uma vez):
 * 1. Crie uma planilha nova no Google Sheets (ex.: "Aplicações Prisma 2027").
 * 2. Na planilha, abra Extensões > Apps Script, apague o que estiver lá e cole este arquivo inteiro. Salve.
 * 3. Clique em Implantar > Nova implantação > tipo "App da Web".
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa. Clique em Implantar e autorize.
 * 4. Copie a URL do App da Web (termina em /exec) e coloque em FORM_ENDPOINT, no arquivo public/js/main.js.
 *
 * Cada aplicação vira uma linha. A etapa 1 já cria a linha (nome, WhatsApp e e-mail),
 * e as etapas seguintes completam a mesma linha, pelo id.
 */
const COLUNAS = ['data', 'id', 'etapa', 'nome', 'whatsapp', 'email', 'quem', 'curso', 'universidades', 'momento',
  'fez_enem', 'media', 'horas', 'dificuldades', 'plano', 'horario', 'pagina',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (!p.id || !p.nome) return ContentService.createTextOutput('ignorado');
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUNAS);

    const linha = COLUNAS.map(c => c === 'data' ? new Date() : String(p[c] || '').slice(0, 500));
    const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues().flat() : [];
    const pos = ids.indexOf(p.id);
    if (pos === -1) {
      sheet.appendRow(linha);
    } else {
      const row = pos + 2;
      linha[0] = sheet.getRange(row, 1).getValue();
      sheet.getRange(row, 1, 1, COLUNAS.length).setValues([linha]);
    }
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
