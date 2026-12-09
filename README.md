# Arena de Batalha

## Identificação

**Nome do jogo:** Arena de Batalha - Crônicas de Anterra

| Integrante | GitHub |
|---|---|
| Renato de Paiva | [renPaiva-dev](https://github.com/renPaiva-dev) |
| Alisson Gabriel | [alissong099](https://github.com/alissong099) |
| Samuel Alves | [SamuelFront](https://github.com/Samuelfront) |

## Descrição

Jogo de batalha por turnos desenvolvido em TypeScript, HTML e CSS, inspirado na temática *World of Anterra* e construído a partir da base de Programação Orientada a Objetos da disciplina. O projeto separa estritamente as regras de domínio e modos de batalha da interface web, permitindo cadastrar combatentes, configurar partidas, acompanhar cada turno no grimório, visualizar o desfecho e lidar com erros de forma amigável.

## Funcionalidades

### Personagens

- **Jogador (base):** Define atributos essenciais (vida, força de ataque, energia e estado de atividade) e operações comuns de combate e recuperação.
- **Guerreiro:** Combina ataque físico com bônus de ataque e mecânica própria de combate.
- **Mago:** Utiliza energia/mana para potencializar ataques e ações mágicas.
- **Necromante:** Invoca servos auxiliares (como esqueletos) que fortalecem o dano do conjurador, absorvem metade do dano que ele recebe e podem ser drenados para recuperar vida.
- **Demais classes da equipe:** Outros personagens implementados pela equipe com habilidades e comportamentos distintos.

### Modos de batalha

- **Duelo:** Confronto direto entre dois combatentes até a derrota ou limite de turnos.
- **Sobrevivência:** Enfrentamento sequencial em ondas de adversários.
- **Coroa:** Disputa em que o combatente que derrota um adversário conquista a coroa e passa a ser alvo de atenção especial.
- **Demais modos da equipe:** Modos adicionais implementados pela equipe seguindo a base de modos de batalha.

### Outros recursos

- Cadastro e remoção de combatentes na interface com geração de ID e atualização automática da seleção de participantes.
- Configuração de modo e limite de turnos antes do início da partida.
- Controle de execução com avanço turno a turno, execução automática/pausa/pular e reinício de batalha.
- Registro de ações organizado por turno no **Grimório de Batalha** e painel de **Desfecho da Batalha**.
- Tratamento centralizado de erros na interface com `try/catch` exibindo mensagens claras ao usuário sem expor lógica de domínio no DOM.

## Diferenciais criativos

- **Ambientação *World of Anterra* e Grimório de Batalha:** Visual temático com registro das ações narrado turno a turno como páginas de grimório.
- **Leitura de estado e efeitos visuais:** Destaques na arena e indicadores de dano, cura, vida baixa, combatentes derrotados, ondas e portador da coroa derivados do estado retornado pelo domínio.
- **Invocação e dreno de servos no Necromante:** Mecânica de conjuração de servos que amplia o dano ofensivo e oferece alternativa de recuperação de vida.

### Créditos

- Imagem de fundo: *The Course of Empire: Destruction* (1836), de Thomas Cole, em domínio público ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cole_Thomas_The_Course_of_Empire_Destruction_1836.jpg)).
- Personagens em pixel art desenhados pela equipe.

## Contribuições

| Integrante | GitHub | Responsabilidade | Principais contribuições |
|---|---|---|---|
| Renato de Paiva | renPaiva-dev | Arquitetura e mecânicas | Diagrama de classes, hierarquia da classe base, personagens, base dos modos de batalha, modo de batalha adicional e mecânicas do jogo. |
| Alisson Gabriel | alissong099 | Interface web | Montagem dos painéis da UI, integração no `main.ts` com `ControleBatalha`, grimório, desfecho, tratamento de erros via `try/catch` e implementação da classe `Necromante`. |
| Samuel Alves | SamuelFront | Qualidade e integração | exceções personalizadas (JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError) e lançamento no Jogo, executor npm test com testes, integração e conferência de erros na interface, além do seu modo de batalha novo |

## Utilização de IA

| Integrante | Prompt utilizado | Resultado e validação |
|---|---|---|
| Renato de Paiva | Estruturação da hierarquia de classes, personagens e base polimórfica dos modos de batalha seguindo o diagrama de classes. | Gerou a base da arquitetura e das subclasses; conferido e ajustado para manter as regras no domínio e evitar duplicação de código. |
| Renato de Paiva | Implementação de modo de batalha e mecânicas de combate/efeitos sem acoplamento à interface web. | Gerou a estrutura da mecânica e regras do modo; validado em execução para manter coerência com a base dos modos e resultados das ações.|
| Alisson Gabriel | Como conectar `ControleBatalha`, `PainelArena`, `PainelLog` e `PainelResultado` no `main.ts` mantendo a separação entre interface e domínio? | Gerou a ligação dos eventos da arena e do preparo da batalha; validado no navegador após corrigir `new PainelResultado()` sem argumentos e passar o ID correto do grimório. |
| Alisson Gabriel | Revise a classe `Necromante` herdando de `Jogador` e retornando `ResultadoAcao` sem lógica de batalha na UI. | Ajustada a numeração de servos e validado o reaproveitamento de `super.calcularDano(alvo)` e `ResultadoAcao` na execução dos turnos. |
| Samuel Alves |Criação das exceções personalizadas (`JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`, `EnergiaInsuficienteError`, `BatalhaInvalidaError`) e lançamentos no `Jogo`.| Gerou as classes de exceção e validações no domínio; conferido o lançamento nos fluxos do jogo e removidos comentários redundantes. |
| Samuel Alves | Configuração do executor `npm test`, implementação de modo de batalha com herança e testes cobrindo personagens, modos e exceções.| Gerou o executor de testes e casos de verificação; revisado após rodar `npm test` e conferir a exibição de erros na interface. |

## Execução

Requisito: [Node.js](https://nodejs.org) instalado.

Instalar as dependências (só na primeira vez):

```
npm install
```

Compilar o TypeScript:

```
npm run build
```

Para recompilar sozinho a cada alteração, use `npm run dev`.

Abrir a aplicação: o `index.html` precisa ser aberto por um servidor local, porque os módulos ES não funcionam abrindo o arquivo direto. No VS Code, use a extensão **Live Server** (botão direito no `index.html` → *Open with Live Server*).

Rodar os testes:

```
npm test
```

## Publicação

A aplicação é publicada no GitHub Pages por um workflow do GitHub Actions ([.github/workflows/pages.yml](.github/workflows/pages.yml)). A cada push na `main`, ele instala as dependências, roda os testes, compila o TypeScript e publica o `index.html`, o `style.css` e as pastas `dist` e `assets`.

Link: https://renpaiva-dev.github.io/arena-de-batalha/
