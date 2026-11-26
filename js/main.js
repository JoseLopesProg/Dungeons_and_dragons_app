import {
  criarPersonagemInicial,
  aplicarDano,
  aplicarCura,
  definirVidaTemporaria,
  adicionarCondicao,
  removerCondicao,
  calcularCATotal,
  gastarEspacoMagia,
  recuperarEspacoMagia,
  realizarDescansoLongo,
  adicionarItemInventario,
  alterarQuantidadeItem,
  removerItemInventario,
  calcularPesoTotalInventario,
  adicionarAtaque,
  removerAtaque,
  atualizarDadosBase,
  exportarPersonagemJSON,
  importarPersonagemJSON
} from "./character.js";
import { salvarPersonagem, carregarPersonagem } from "./storage.js";

let personagem = carregarPersonagem() || criarPersonagemInicial();

// Elementos de Cabeçalho e Vida
const elNome = document.querySelector("#nome-personagem");
const elInfo = document.querySelector("#info-personagem");
const elVida = document.querySelector("#vida-display");
const elVidaTemp = document.querySelector("#vida-temp-display");
const inputValor = document.querySelector("#input-valor-vida");

const btnDano = document.querySelector("#btn-dano");
const btnCura = document.querySelector("#btn-cura");
const btnTemp = document.querySelector("#btn-temp");

// Elementos de Condições / Buffs
const formCondicao = document.querySelector("#form-condicao");
const inputNomeCondicao = document.querySelector("#input-nome-condicao");
const selectTipoCondicao = document.querySelector("#select-tipo-condicao");
const inputBonusCA = document.querySelector("#input-bonus-ca");
const inputObsCondicao = document.querySelector("#input-obs-condicao");
const listaCondicoes = document.querySelector("#lista-condicoes");

// Elementos de Magias e Descanso
const listaMagias = document.querySelector("#lista-magias");
const btnDescansoLongo = document.querySelector("#btn-descanso-longo");

// Elementos de Inventário
const elPesoInventario = document.querySelector("#peso-inventario-display");
const formItem = document.querySelector("#form-item");
const inputNomeItem = document.querySelector("#input-nome-item");
const inputQtdItem = document.querySelector("#input-qtd-item");
const inputPesoItem = document.querySelector("#input-peso-item");
const inputObsItem = document.querySelector("#input-obs-item");
const listaInventario = document.querySelector("#lista-inventario");

// Elementos de Combos e Ataques
const formAtaque = document.querySelector("#form-ataque");
const inputNomeAtaque = document.querySelector("#input-nome-ataque");
const inputBonusAtaque = document.querySelector("#input-bonus-ataque");
const inputDanoAtaque = document.querySelector("#input-dano-ataque");
const inputNotasAtaque = document.querySelector("#input-notas-ataque");
const listaAtaques = document.querySelector("#lista-ataques");

// Elementos de Dados da Ficha
const formDadosFicha = document.querySelector("#form-dados-ficha");
const inputNomeFicha = document.querySelector("#input-nome-ficha");
const inputClasseFicha = document.querySelector("#input-classe-ficha");
const inputNivelFicha = document.querySelector("#input-nivel-ficha");
const inputPvMaxFicha = document.querySelector("#input-pv-max-ficha");
const inputCaFicha = document.querySelector("#input-ca-ficha");
const camposSlotsFicha = document.querySelector("#campos-slots-ficha");

// Elementos de Backup / JSON
const btnExportarJson = document.querySelector("#btn-exportar-json");
const inputImportarJson = document.querySelector("#input-importar-json");
const elStatusBackup = document.querySelector("#status-backup");

function renderizarTela() {
  const caTotal = calcularCATotal(personagem);
  const textoCA =
    caTotal !== personagem.classeDeArmadura
      ? `CA ${caTotal} (base ${personagem.classeDeArmadura})`
      : `CA ${caTotal}`;

  elNome.textContent = personagem.nome;
  elInfo.textContent = `${personagem.classe} — Nível ${personagem.nivel} | ${textoCA}`;
  elVida.textContent = `PV: ${personagem.pontosDeVida.atual} / ${personagem.pontosDeVida.maximo}`;
  elVidaTemp.textContent = `PV Temporário: ${personagem.pontosDeVida.temporario}`;

  renderizarCondicoes();
  renderizarEspacosMagia();
  renderizarInventario();
  renderizarAtaques();
  preencherFormularioFicha();
}

function renderizarCondicoes() {
  listaCondicoes.innerHTML = "";

  if (personagem.condicoes.length === 0) {
    listaCondicoes.innerHTML = "<li>Nenhum efeito ativo no momento.</li>";
    return;
  }

  personagem.condicoes.forEach((item) => {
    const li = document.createElement("li");

    const tagTipo = item.tipo.toUpperCase();
    const textoBonusCA = item.bonusCA !== 0 ? ` | CA ${item.bonusCA > 0 ? "+" : ""}${item.bonusCA}` : "";
    const textoObs = item.observacao ? ` — ${item.observacao}` : "";

    li.textContent = `[${tagTipo}] ${item.nome}${textoBonusCA}${textoObs} `;

    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.textContent = "X";
    btnRemover.addEventListener("click", () => {
      removerCondicao(personagem, item.id);
      salvarPersonagem(personagem);
      renderizarTela();
    });

    li.appendChild(btnRemover);
    listaCondicoes.appendChild(li);
  });
}

function renderizarEspacosMagia() {
  listaMagias.innerHTML = "";

  const circulosAtivos = Object.entries(personagem.espacosDeMagia).filter(
    ([, slot]) => slot.total > 0 || slot.usados > 0
  );

  if (circulosAtivos.length === 0) {
    listaMagias.textContent = "Nenhum espaço de magia configurado.";
    return;
  }

  circulosAtivos.forEach(([circulo, slot]) => {
    const linha = document.createElement("div");
    const disponiveis = slot.total - slot.usados;

    const texto = document.createElement("span");
    texto.textContent = `${circulo}º Círculo: ${disponiveis} disponíveis de ${slot.total} (usados: ${slot.usados}) `;

    const btnGastar = document.createElement("button");
    btnGastar.type = "button";
    btnGastar.textContent = "Gastar";
    btnGastar.disabled = disponiveis <= 0;
    btnGastar.addEventListener("click", () => {
      if (gastarEspacoMagia(personagem, circulo)) {
        salvarPersonagem(personagem);
        renderizarTela();
      }
    });

    const btnRecuperar = document.createElement("button");
    btnRecuperar.type = "button";
    btnRecuperar.textContent = "+1 Slot";
    btnRecuperar.disabled = slot.usados <= 0;
    btnRecuperar.addEventListener("click", () => {
      if (recuperarEspacoMagia(personagem, circulo)) {
        salvarPersonagem(personagem);
        renderizarTela();
      }
    });

    linha.appendChild(texto);
    linha.appendChild(btnGastar);
    linha.appendChild(btnRecuperar);
    listaMagias.appendChild(linha);
  });
}

function renderizarInventario() {
  listaInventario.innerHTML = "";

  const pesoTotal = calcularPesoTotalInventario(personagem);
  elPesoInventario.textContent = `Peso total: ${Number(pesoTotal.toFixed(2))}`;

  if (personagem.inventario.length === 0) {
    listaInventario.innerHTML = "<li>Inventário vazio.</li>";
    return;
  }

  personagem.inventario.forEach((item) => {
    const li = document.createElement("li");

    const textoPeso = item.pesoUnitario > 0 ? ` (${item.pesoUnitario}/un)` : "";
    const textoObs = item.observacao ? ` — ${item.observacao}` : "";

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${item.nome} x${item.quantidade}${textoPeso}${textoObs} `;

    const btnMais = document.createElement("button");
    btnMais.type = "button";
    btnMais.textContent = "+";
    btnMais.addEventListener("click", () => {
      alterarQuantidadeItem(personagem, item.id, 1);
      salvarPersonagem(personagem);
      renderizarTela();
    });

    const btnMenos = document.createElement("button");
    btnMenos.type = "button";
    btnMenos.textContent = "-";
    btnMenos.addEventListener("click", () => {
      alterarQuantidadeItem(personagem, item.id, -1);
      salvarPersonagem(personagem);
      renderizarTela();
    });

    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.textContent = "Remover";
    btnRemover.addEventListener("click", () => {
      removerItemInventario(personagem, item.id);
      salvarPersonagem(personagem);
      renderizarTela();
    });

    li.appendChild(infoSpan);
    li.appendChild(btnMais);
    li.appendChild(btnMenos);
    li.appendChild(btnRemover);
    listaInventario.appendChild(li);
  });
}

function renderizarAtaques() {
  listaAtaques.innerHTML = "";

  if (personagem.ataques.length === 0) {
    listaAtaques.innerHTML = "<li>Nenhum ataque ou combo cadastrado.</li>";
    return;
  }

  personagem.ataques.forEach((ataque) => {
    const li = document.createElement("li");

    const partes = [ataque.nome];
    if (ataque.bonusAcerto) partes.push(`[${ataque.bonusAcerto}]`);
    if (ataque.dano) partes.push(`Dano: ${ataque.dano}`);
    if (ataque.notas) partes.push(`— ${ataque.notas}`);

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${partes.join(" ")} `;

    const btnRemover = document.createElement("button");
    btnRemover.type = "button";
    btnRemover.textContent = "X";
    btnRemover.addEventListener("click", () => {
      removerAtaque(personagem, ataque.id);
      salvarPersonagem(personagem);
      renderizarTela();
    });

    li.appendChild(infoSpan);
    li.appendChild(btnRemover);
    listaAtaques.appendChild(li);
  });
}

function preencherFormularioFicha() {
  inputNomeFicha.value = personagem.nome;
  inputClasseFicha.value = personagem.classe;
  inputNivelFicha.value = personagem.nivel;
  inputPvMaxFicha.value = personagem.pontosDeVida.maximo;
  inputCaFicha.value = personagem.classeDeArmadura;

  camposSlotsFicha.innerHTML = "";
  Object.entries(personagem.espacosDeMagia).forEach(([circulo, slot]) => {
    const wrapper = document.createElement("div");

    const label = document.createElement("label");
    label.htmlFor = `slot-total-${circulo}`;
    label.textContent = `${circulo}º Círculo: `;

    const input = document.createElement("input");
    input.type = "number";
    input.id = `slot-total-${circulo}`;
    input.dataset.circulo = circulo;
    input.min = "0";
    input.value = slot.total;

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    camposSlotsFicha.appendChild(wrapper);
  });
}

function processarAcaoVida(acaoCallback) {
  const valor = Number(inputValor.value);
  if (!valor || valor <= 0) return;

  acaoCallback(personagem, valor);
  inputValor.value = "";
  salvarPersonagem(personagem);
  renderizarTela();
}

btnDano.addEventListener("click", () => processarAcaoVida(aplicarDano));
btnCura.addEventListener("click", () => processarAcaoVida(aplicarCura));
btnTemp.addEventListener("click", () => processarAcaoVida(definirVidaTemporaria));

formCondicao.addEventListener("submit", (event) => {
  event.preventDefault();

  adicionarCondicao(
    personagem,
    inputNomeCondicao.value,
    selectTipoCondicao.value,
    inputBonusCA.value,
    inputObsCondicao.value
  );

  formCondicao.reset();
  salvarPersonagem(personagem);
  renderizarTela();
});

formItem.addEventListener("submit", (event) => {
  event.preventDefault();

  adicionarItemInventario(
    personagem,
    inputNomeItem.value,
    inputQtdItem.value,
    inputPesoItem.value,
    inputObsItem.value
  );

  formItem.reset();
  inputQtdItem.value = "1";
  salvarPersonagem(personagem);
  renderizarTela();
});

formAtaque.addEventListener("submit", (event) => {
  event.preventDefault();

  adicionarAtaque(
    personagem,
    inputNomeAtaque.value,
    inputBonusAtaque.value,
    inputDanoAtaque.value,
    inputNotasAtaque.value
  );

  formAtaque.reset();
  salvarPersonagem(personagem);
  renderizarTela();
});

formDadosFicha.addEventListener("submit", (event) => {
  event.preventDefault();

  const slotsTotais = {};
  camposSlotsFicha.querySelectorAll("input[data-circulo]").forEach((input) => {
    slotsTotais[input.dataset.circulo] = Number(input.value);
  });

  atualizarDadosBase(personagem, {
    nome: inputNomeFicha.value,
    classe: inputClasseFicha.value,
    nivel: inputNivelFicha.value,
    pvMaximo: inputPvMaxFicha.value,
    classeDeArmadura: inputCaFicha.value,
    slotsTotais
  });

  salvarPersonagem(personagem);
  renderizarTela();
});

btnDescansoLongo.addEventListener("click", () => {
  realizarDescansoLongo(personagem);
  salvarPersonagem(personagem);
  renderizarTela();
});

btnExportarJson.addEventListener("click", () => {
  const conteudoJson = exportarPersonagemJSON(personagem);
  const blob = new Blob([conteudoJson], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  const nomeArquivo = personagem.nome
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.href = url;
  link.download = `${nomeArquivo || "personagem"}-dnd55e.json`;
  link.click();

  URL.revokeObjectURL(url);
  elStatusBackup.textContent = "Backup JSON exportado com sucesso.";
});

inputImportarJson.addEventListener("change", async (event) => {
  const arquivo = event.target.files?.[0];
  if (!arquivo) return;

  try {
    const texto = await arquivo.text();
    personagem = importarPersonagemJSON(texto);
    salvarPersonagem(personagem);
    renderizarTela();
    elStatusBackup.textContent = `Ficha "${personagem.nome}" importada com sucesso.`;
  } catch (erro) {
    elStatusBackup.textContent = `Erro ao importar: ${erro.message}`;
  } finally {
    inputImportarJson.value = "";
  }
});

renderizarTela();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((erro) => console.error("Falha ao registrar Service Worker:", erro));
  });
}