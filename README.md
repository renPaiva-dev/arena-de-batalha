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
- **Guerreiro:** Soma um bônus fixo ao dano de cada ataque. Habilidade *Golpe Furioso* (30 de energia): aumenta o bônus em 3 de forma permanente e ataca em seguida.
- **Mago:** Usa mana e recupera 15 a cada ataque básico. Habilidade *Explosão Arcana* (30 de mana): atinge todos os inimigos vivos, ou causa o dobro de dano se houver só um.
- **Arqueiro:** Tem uma chance de acerto crítico (dano x2) em cada ataque básico. Habilidade *Tiro Certeiro* (25 de energia): crítico garantido.
- **Paladino:** Reduz o dano recebido (de 0 a 50%). Um quarto do dano bloqueado vira fé, e a fé reforça o escudo em até +10%. Habilidade *Luz Sagrada* (40 de energia): gasta toda a fé, recupera 10% da vida máxima mais 20% da fé gasta e ataca.
- **Cronomante:** Guarda a vida que tinha nos 2 últimos golpes recebidos. Habilidade *Rebobinar* (40 de energia): volta a vida para como estava 2 golpes atrás, e 75% da vida recuperada atinge o alvo como dano.
- **Necromante:** Usa essência. Habilidade (30 de essência): invoca um esqueleto de 30 de vida e ataca, ou drena um servo para recuperar até 15 de vida. Cada servo vivo soma 5 ao dano, e o primeiro servo absorve metade do dano que o necromante recebe.

### Modos de batalha

Todos os modos herdam de `ModoBatalha`, que controla os turnos, o registro e o limite de turnos. Cada modo implementa só a validação, o turno e a regra de vitória.

- **Duelo:** Dois combatentes se enfrentam até um ser derrotado. Se o limite de turnos acabar antes, a batalha termina empatada.
- **Sobrevivência:** Um herói enfrenta os adversários um de cada vez, em ondas. Ao vencer uma onda, descansa e recupera 20% da vida e 30 de energia.
- **A Coroa:** Todos contra todos, com pelo menos 3 participantes. Quem derrota alguém primeiro conquista a coroa, recupera 40% da vida e ganha 50% de dano extra, mas vira o alvo de todos. Quem derrota o portador toma a coroa.
- **Equipes:** Duas equipes se enfrentam. Todos atacam o adversário com mais força de ataque, a equipe que age primeiro alterna a cada turno e, no fim do turno, cada equipe cura 10% da vida do aliado mais ferido. Se o limite acabar, vence a equipe com mais vida somada.

### Outros recursos

- Cadastro e remoção de combatentes na interface, com ID gerado automaticamente ou informado no campo *ID (opcional)*, e atualização automática da seleção de participantes.
- Botão **+30 de energia** (ou mana/essência) em cada card, que usa `Jogo.recuperarEnergia`.
- Configuração de modo e limite de turnos antes do início da partida.
- Controle de execução com avanço turno a turno, execução automática/pausa/pular e reinício de batalha.
- Registro de ações organizado por turno no **Grimório de Batalha** e painel de **Desfecho da Batalha**.
- Tratamento centralizado de erros na interface com `try/catch` exibindo mensagens claras ao usuário sem expor lógica de domínio no DOM. Para ver as exceções na tela:
  - `JogadorDuplicadoError`: cadastrar um combatente com um ID que já existe.
  - `JogadorDerrotadoError`: clicar em **+30 de energia** no card de um combatente derrotado.
  - `BatalhaInvalidaError`: preparar um Duelo com o mesmo combatente dos dois lados, uma equipe vazia ou A Coroa com menos de 3 participantes.

## Diferenciais criativos

- **Ambientação *World of Anterra* e Grimório de Batalha:** Visual temático com registro das ações narrado turno a turno como páginas de grimório.
- **Leitura de estado e efeitos visuais:** Destaques na arena e indicadores de dano, cura, vida baixa, combatentes derrotados, ondas e portador da coroa derivados do estado retornado pelo domínio.
- **Invocação e dreno de servos no Necromante:** Mecânica de conjuração de servos que amplia o dano ofensivo e oferece alternativa de recuperação de vida.
- **Personagens em pixel art:** Cada classe tem um retrato desenhado em pixel art, com barras de vida, mana, essência e fé no estilo RPG e animações de dano, cura e ação.

### Créditos

- Imagem de fundo e retrato do personagem lateral: *Baldur's Gate 3* (Larian Studios), usados apenas como ilustração neste trabalho acadêmico, sem fins comerciais.
- Logo *Crônicas de Anterra* feita para o projeto.
- Personagens em pixel art desenhados pela equipe.

## Contribuições

| Integrante | GitHub | Responsabilidade | Principais contribuições |
|---|---|---|---|
| Renato de Paiva | renPaiva-dev | Arquitetura e mecânicas | Diagrama de classes, classe base `Jogador` com o Template Method da habilidade, personagens Guerreiro, Mago, Arqueiro, Paladino e Cronomante, base `ModoBatalha` com Duelo, Sobrevivência e A Coroa, balanceamento, modo Equipes na interface, pixel art das classes e publicação no GitHub Pages. |
| Alisson Gabriel | alissong099 | Interface web | Montagem dos painéis da UI, integração no `main.ts` com `ControleBatalha`, grimório, desfecho, tratamento de erros via `try/catch` e implementação da classe `Necromante`. |
| Samuel Alves | SamuelFront | Qualidade e integração | exceções personalizadas (JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError) e lançamento no Jogo, executor npm test com testes, integração e conferência de erros na interface, além do seu modo de batalha novo |

## Utilização de IA

| Integrante | Prompt utilizado | Resultado e validação |
|---|---|---|
| Renato de Paiva | Como fazer o `usarHabilidade` de `Jogador` seguir o Template Method, deixando cada subclasse implementar só `custoHabilidade` e `executarHabilidade`? | Gerou o método na classe base com a checagem e o gasto de energia; validado com `npm run test:revisao` depois de tirar das subclasses a verificação de energia que ficou repetida. |
| Renato de Paiva | Como fazer o `Paladino` transformar o dano bloqueado em fé usando o gancho `ajustarDanoRecebido`, sem a interface conhecer a regra? | Gerou a sobrescrita do gancho e a barra de fé; validado em duelos simulados e limitada a redução total a 60% para o Paladino não ficar quase imortal. |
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

## Testes

O `npm test` compila os testes e roda 12 casos com o executor nativo do Node (`node --test`). O resultado esperado é `pass 12` e `fail 0` no resumo final.

| Arquivo | Caso testado | Resultado esperado |
|---|---|---|
| `arena.test.ts` | Incluir um jogador com id repetido | Lança `JogadorDuplicadoError` |
| `arena.test.ts` | Excluir um id que não existe | Lança `JogadorNaoEncontradoError` |
| `arena.test.ts` | Recuperar energia de um jogador vivo e depois de derrotado | Recupera 30 e, derrotado, lança `JogadorDerrotadoError` |
| `arena.test.ts` | Dano maior que a vida | A vida fica em 0 e o personagem é derrotado |
| `arena.test.ts` | Duelo entre dois jogadores | Vence quem derrota o adversário primeiro |
| `arena.test.ts` | Personagem duelando contra ele mesmo | Lança `BatalhaInvalidaError` |
| `equipes.test.ts` | Equipe vazia ou jogador repetido | Lança `BatalhaInvalidaError` |
| `equipes.test.ts` | Escolha do alvo | Todos atacam o adversário mais forte |
| `equipes.test.ts` | Iniciativa | A equipe A age primeiro nos turnos ímpares e a B nos pares |
| `equipes.test.ts` | Apoio no fim do turno | O aliado mais ferido recupera 10% da vida máxima |
| `equipes.test.ts` | Fim da batalha | Vence a equipe que derrota todos os adversários |
| `equipes.test.ts` | Título do desfecho | Com vários sobreviventes, o título é "Vitória da Equipe A" |

O script antigo de revisão da disciplina continua disponível com `npm run test:revisao`.

## Publicação

A aplicação é publicada no GitHub Pages por um workflow do GitHub Actions ([.github/workflows/pages.yml](.github/workflows/pages.yml)). A cada push na `main`, ele instala as dependências, roda os testes, compila o TypeScript e publica o `index.html`, o `style.css` e as pastas `dist` e `assets`.

Link: https://renpaiva-dev.github.io/arena-de-batalha/
