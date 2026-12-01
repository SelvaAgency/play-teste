/**
 * Planilha de leads do Diagnóstico Play (prévia).
 *
 * Recebe os eventos da página (js/app.js) e grava uma linha por tentativa do teste,
 * atualizando a mesma linha a cada evento:
 *   inicio    → a pessoa digitou o e-mail e começou
 *   resultado → terminou as 9 questões
 *   compra    → clicou em "Inscreva-se" / "Começar jornada" (foi para o /compra-trilha/)
 *
 * Como instalar: veja planilha/README.md.
 */

const ABA = "Leads";
const COLUNAS = [
  "ID", "E-mail", "Início", "Resultado", "Pontuação (0-9)", "Competências a desenvolver",
  "Respostas", "Clicou em comprar", "utm_source", "utm_medium", "utm_campaign",
  "utm_term", "utm_content", "Referrer", "Página"
];
const EVENTOS = ["inicio", "resultado", "compra"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  let dados;
  try {
    dados = JSON.parse(e.postData.contents);
  } catch (err) {
    return resposta("json inválido");
  }

  // Validação leve: o endpoint é público, então descarta o que não veio da página
  const id = texto(dados.id, 64);
  const email = texto(dados.email, 200).toLowerCase();
  if (!EVENTOS.includes(dados.evento) || !id || !EMAIL_RE.test(email)) {
    return resposta("ignorado");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const aba = abaLeads();
    const agora = new Date();
    let linha = buscarLinha(aba, id);

    if (!linha) {
      aba.appendRow([
        id, email, "", "", "", "", "", "",
        texto(dados.utm_source, 200), texto(dados.utm_medium, 200), texto(dados.utm_campaign, 200),
        texto(dados.utm_term, 200), texto(dados.utm_content, 200),
        texto(dados.referrer, 500), texto(dados.pagina, 500)
      ]);
      linha = aba.getLastRow();
    }

    const col = nome => COLUNAS.indexOf(nome) + 1;
    if (dados.evento === "inicio") {
      aba.getRange(linha, col("Início")).setValue(agora);
    }
    if (dados.evento === "resultado") {
      aba.getRange(linha, col("Resultado"), 1, 4).setValues([[
        agora,
        Number(dados.pontuacao) || 0,
        texto(dados.competencias, 50),
        texto(dados.respostas, 200)
      ]]);
    }
    if (dados.evento === "compra") {
      aba.getRange(linha, col("Clicou em comprar")).setValue(agora);
    }
  } finally {
    lock.releaseLock();
  }
  return resposta("ok");
}

// Para testar abrindo a URL do Web App no navegador
function doGet() {
  return resposta("planilha de leads do diagnóstico no ar");
}

function abaLeads() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(ABA);
  if (!aba) {
    aba = planilha.insertSheet(ABA);
  }
  if (aba.getLastRow() === 0) {
    aba.appendRow(COLUNAS);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight("bold");
  }
  return aba;
}

function buscarLinha(aba, id) {
  const achado = aba.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
  return achado ? achado.getRow() : 0;
}

// Corta tamanho e neutraliza fórmulas (=, +, -, @ no início viram texto)
function texto(v, max) {
  const s = String(v == null ? "" : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function resposta(msg) {
  return ContentService.createTextOutput(msg);
}
