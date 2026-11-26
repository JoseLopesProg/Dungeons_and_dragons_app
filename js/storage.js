const CHAVE_STORAGE = "ficha_dnd_55e_v1";

// Salva o objeto do personagem no navegador
export function salvarPersonagem(personagem) {
  const dadosEmTexto = JSON.stringify(personagem);
  localStorage.setItem(CHAVE_STORAGE, dadosEmTexto);
}

// Tenta carregar o personagem salvo; se não existir, retorna null
export function carregarPersonagem() {
  const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);
  if (!dadosSalvos) {
    return null;
  }
  return JSON.parse(dadosSalvos);
}