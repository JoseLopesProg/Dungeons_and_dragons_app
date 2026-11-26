# Dungeons_and_dragons_app
# Ficha D&D 5.5e (Offline-First PWA)

Aplicação web mobile-first e Progressive Web App (PWA) para controle de ficha de personagem, combate, espaços de magia, inventário e combos de D&D 5.5e com funcionamento offline e persistência local.

## Problema e Contexto

Durante sessões presenciais de RPG em locais com sinal de internet fraco ou instável, depender de aplicações web tradicionais ou consultas constantes pode atrapalhar o ritmo do jogo. Este projeto foi criado para resolver uma necessidade real de mesa: manter o controle rápido de recursos em combate, buffs/debuffs, magias e inventário no celular, funcionando sem internet e com possibilidade de backup e evolução futura para sincronização em nuvem.

## Funcionalidades Implementadas

- **Controle de Pontos de Vida:** dano, cura e PV temporário (com desconto prioritário nos PVs temporários conforme a regra do sistema).
- **Condições, Buffs e Debuffs:** adição e remoção de efeitos ativos com cálculo dinâmico de modificadores na Classe de Armadura (CA).
- **Espaços de Magia e Descanso Longo:** controle de slots gastos e disponíveis por círculo, com restauração completa em descanso longo.
- **Inventário:** adição com agrupamento automático por nome, ajuste rápido de quantidades e cálculo de peso total.
- **Combos e Ataques:** registro rápido de ataques, bônus/CD, dano e passos táticos para consulta durante o turno.
- **Edição da Ficha:** atualização de nome, classe, nível, PV máximo, CA base e espaços de magia totais sem perder o estado atual.
- **Backup em JSON:** exportação e importação de arquivos `.json` com validação e mesclagem segura de dados.
- **Suporte Offline (PWA):** manifesto (`manifest.json`) e Service Worker (`sw.js`) para cache local e instalação na tela inicial.

## Tecnologias Utilizadas

- **HTML5** semântico e estruturado para mobile
- **CSS3** com abordagem mobile-first e variáveis CSS
- **JavaScript (ES6+ Modules)** para lógica de domínio, manipulação de DOM e persistência em `localStorage`
- **PWA (Web App Manifest + Service Worker)** para resiliência offline

## Estrutura do Projeto

```text
├── index.html
├── styles.css
├── manifest.json
├── sw.js
└── js/
    ├── main.js
    ├── character.js
    └── storage.js
