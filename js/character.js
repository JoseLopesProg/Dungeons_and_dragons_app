export function criarPersonagemInicial() {
  return {
    nome: "Aventureiro",
    classe: "Mago",
    nivel: 1,
    pontosDeVida: {
      atual: 10,
      maximo: 10,
      temporario: 0
    },
    classeDeArmadura: 12,
    condicoes: [],
    espacosDeMagia: {
      1: { total: 2, usados: 0 },
      2: { total: 0, usados: 0 },
      3: { total: 0, usados: 0 },
      4: { total: 0, usados: 0 },
      5: { total: 0, usados: 0 },
      6: { total: 0, usados: 0 },
      7: { total: 0, usados: 0 },
      8: { total: 0, usados: 0 },
      9: { total: 0, usados: 0 }
    },
    inventario: [],
    ataques: []
  };
}

// Aplica dano descontando primeiro dos PVs temporários (regra do D&D)
export function aplicarDano(personagem, dano) {
  if (dano <= 0) return;

  let danoRestante = dano;

  if (personagem.pontosDeVida.temporario > 0) {
    if (personagem.pontosDeVida.temporario >= danoRestante) {
      personagem.pontosDeVida.temporario -= danoRestante;
      danoRestante = 0;
    } else {
      danoRestante -= personagem.pontosDeVida.temporario;
      personagem.pontosDeVida.temporario = 0;
    }
  }

  personagem.pontosDeVida.atual = Math.max(
    0,
    personagem.pontosDeVida.atual - danoRestante
  );
}

// Aplica cura (não recupera PV temporário e respeita o máximo)
export function aplicarCura(personagem, cura) {
  if (cura <= 0) return;

  personagem.pontosDeVida.atual = Math.min(
    personagem.pontosDeVida.maximo,
    personagem.pontosDeVida.atual + cura
  );
}

// Define ou atualiza PVs temporários (no D&D eles não se acumulam, fica o maior)
export function definirVidaTemporaria(personagem, valor) {
  if (valor < 0) return;
  personagem.pontosDeVida.temporario = Math.max(
    personagem.pontosDeVida.temporario,
    valor
  );
}

// Adiciona um buff, debuff ou condição ativa ao personagem
export function adicionarCondicao(personagem, nome, tipo, bonusCA = 0, observacao = "") {
  if (!nome.trim()) return;

  const novaCondicao = {
    id: Date.now(), // Gera um identificador único simples baseado no tempo
    nome: nome.trim(),
    tipo, // "buff", "debuff" ou "condicao"
    bonusCA: Number(bonusCA) || 0,
    observacao: observacao.trim()
  };

  personagem.condicoes.push(novaCondicao);
}

// Remove uma condição/efeito pelo ID
export function removerCondicao(personagem, id) {
  personagem.condicoes = personagem.condicoes.filter((item) => item.id !== id);
}

// Calcula a Classe de Armadura total somando os bônus/penalidades ativos
export function calcularCATotal(personagem) {
  const modificadorAtivo = personagem.condicoes.reduce(
    (total, item) => total + (item.bonusCA || 0),
    0
  );
  return personagem.classeDeArmadura + modificadorAtivo;
}

// Gasta 1 espaço de magia do círculo informado (se houver disponível)
export function gastarEspacoMagia(personagem, circulo) {
  const slot = personagem.espacosDeMagia[circulo];
  if (!slot) return false;

  const disponiveis = slot.total - slot.usados;
  if (disponiveis <= 0) return false;

  slot.usados += 1;
  return true;
}

// Recupera 1 espaço de magia gasto do círculo informado
export function recuperarEspacoMagia(personagem, circulo) {
  const slot = personagem.espacosDeMagia[circulo];
  if (!slot || slot.usados <= 0) return false;

  slot.usados -= 1;
  return true;
}

// Executa um Descanso Longo: recupera PV máximo e restaura todos os espaços de magia
export function realizarDescansoLongo(personagem) {
  personagem.pontosDeVida.atual = personagem.pontosDeVida.maximo;
  personagem.pontosDeVida.temporario = 0;

  for (const circulo of Object.keys(personagem.espacosDeMagia)) {
    personagem.espacosDeMagia[circulo].usados = 0;
  }
}

// Adiciona um item ao inventário (se já existir item com o mesmo nome, soma a quantidade)
export function adicionarItemInventario(personagem, nome, quantidade = 1, pesoUnitario = 0, observacao = "") {
  const nomeLimpo = nome.trim();
  if (!nomeLimpo) return;

  const qtd = Math.max(1, Number(quantidade) || 1);
  const peso = Math.max(0, Number(pesoUnitario) || 0);

  const itemExistente = personagem.inventario.find(
    (item) => item.nome.toLowerCase() === nomeLimpo.toLowerCase()
  );

  if (itemExistente) {
    itemExistente.quantidade += qtd;
    if (peso > 0) {
      itemExistente.pesoUnitario = peso;
    }
    if (observacao.trim()) {
      itemExistente.observacao = observacao.trim();
    }
    return;
  }

  personagem.inventario.push({
    id: Date.now() + Math.random(),
    nome: nomeLimpo,
    quantidade: qtd,
    pesoUnitario: peso,
    observacao: observacao.trim()
  });
}

// Altera a quantidade de um item; se chegar a 0 ou menos, remove do inventário
export function alterarQuantidadeItem(personagem, id, delta) {
  const item = personagem.inventario.find((entry) => entry.id === id);
  if (!item) return;

  const novaQuantidade = item.quantidade + delta;
  if (novaQuantidade <= 0) {
    removerItemInventario(personagem, id);
  } else {
    item.quantidade = novaQuantidade;
  }
}

// Remove um item completamente pelo ID
export function removerItemInventario(personagem, id) {
  personagem.inventario = personagem.inventario.filter((item) => item.id !== id);
}

// Calcula o peso total do inventário
export function calcularPesoTotalInventario(personagem) {
  return personagem.inventario.reduce((total, item) => {
    const subtotal = (item.quantidade || 0) * (item.pesoUnitario || 0);
    return total + subtotal;
  }, 0);
}

// Adiciona um ataque ou combo à lista do personagem
export function adicionarAtaque(personagem, nome, bonusAcerto, dano, notas = "") {
  const nomeLimpo = nome.trim();
  if (!nomeLimpo) return;

  personagem.ataques.push({
    id: Date.now() + Math.random(),
    nome: nomeLimpo,
    bonusAcerto: (bonusAcerto || "").trim(),
    dano: (dano || "").trim(),
    notas: notas.trim()
  });
}

// Remove um ataque ou combo pelo ID
export function removerAtaque(personagem, id) {
  personagem.ataques = personagem.ataques.filter((ataque) => ataque.id !== id);
}

// Atualiza os dados base do personagem e os espaços de magia totais por círculo
export function atualizarDadosBase(personagem, novosDados) {
  if (novosDados.nome && novosDados.nome.trim()) {
    personagem.nome = novosDados.nome.trim();
  }

  if (novosDados.classe && novosDados.classe.trim()) {
    personagem.classe = novosDados.classe.trim();
  }

  const novoNivel = Number(novosDados.nivel);
  if (novoNivel >= 1 && novoNivel <= 20) {
    personagem.nivel = novoNivel;
  }

  const novoPVMax = Number(novosDados.pvMaximo);
  if (novoPVMax >= 1) {
    personagem.pontosDeVida.maximo = novoPVMax;
    if (personagem.pontosDeVida.atual > novoPVMax) {
      personagem.pontosDeVida.atual = novoPVMax;
    }
  }

  const novaCA = Number(novosDados.classeDeArmadura);
  if (novaCA >= 1) {
    personagem.classeDeArmadura = novaCA;
  }

  // Atualiza os espaços totais de cada círculo (1 a 9) mantendo os "usados" dentro do limite
  if (novosDados.slotsTotais) {
    for (const [circulo, totalInformado] of Object.entries(novosDados.slotsTotais)) {
      const slot = personagem.espacosDeMagia[circulo];
      if (!slot) continue;

      const novoTotal = Math.max(0, Number(totalInformado) || 0);
      slot.total = novoTotal;
      if (slot.usados > novoTotal) {
        slot.usados = novoTotal;
      }
    }
  }
}

// Converte o personagem atual para uma string JSON formatada
export function exportarPersonagemJSON(personagem) {
  return JSON.stringify(personagem, null, 2);
}

// Valida e mescla um JSON importado com a estrutura padrão para evitar dados quebrados
export function importarPersonagemJSON(jsonTexto) {
  const dados = JSON.parse(jsonTexto);

  if (!dados || typeof dados !== "object") {
    throw new Error("Arquivo inválido: o conteúdo não é um objeto JSON.");
  }

  const base = criarPersonagemInicial();

  const slotsMesclados = {};
  for (const circulo of Object.keys(base.espacosDeMagia)) {
    const slotImportado = dados.espacosDeMagia?.[circulo];
    const total = Math.max(0, Number(slotImportado?.total) || 0);
    const usados = Math.max(0, Math.min(total, Number(slotImportado?.usados) || 0));
    slotsMesclados[circulo] = { total, usados };
  }

  const pvMaximo = Math.max(1, Number(dados.pontosDeVida?.maximo) || base.pontosDeVida.maximo);
  const pvAtual = Math.max(
    0,
    Math.min(pvMaximo, Number(dados.pontosDeVida?.atual) ?? pvMaximo)
  );
  const pvTemp = Math.max(0, Number(dados.pontosDeVida?.temporario) || 0);

  return {
    ...base,
    nome: typeof dados.nome === "string" && dados.nome.trim() ? dados.nome.trim() : base.nome,
    classe:
      typeof dados.classe === "string" && dados.classe.trim() ? dados.classe.trim() : base.classe,
    nivel: Math.max(1, Math.min(20, Number(dados.nivel) || base.nivel)),
    pontosDeVida: {
      atual: pvAtual,
      maximo: pvMaximo,
      temporario: pvTemp
    },
    classeDeArmadura: Math.max(
      1,
      Number(dados.classeDeArmadura) || base.classeDeArmadura
    ),
    condicoes: Array.isArray(dados.condicoes) ? dados.condicoes : [],
    espacosDeMagia: slotsMesclados,
    inventario: Array.isArray(dados.inventario) ? dados.inventario : [],
    ataques: Array.isArray(dados.ataques) ? dados.ataques : []
  };
}