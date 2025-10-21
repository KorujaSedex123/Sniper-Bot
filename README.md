# Binance New Listing Sniper Bot (Node.js)

> 🚨 **AVISO DE ALTO RISCO: ESTE NÃO É UM BRINQUEDO** 🚨
>
> Este é um bot de trading de alta frequência (HFT) projetado para competir no evento de listagem de novas moedas na Binance. Esta é uma das formas mais arriscadas de trading algorítmico.
>
> Você estará competindo com bots institucionais. A latência é medida em microssegundos. *Slippage* (derrapagem) é extrema.
>
> **USE POR SUA CONTA E RISCO. VOCÊ PODE PERDER TODO O CAPITAL ALOCADO EM SEGUNDOS. NÃO RODE ESTE BOT COM DINHEIRO QUE VOCÊ NÃO PODE PERMITIR-SE PERDER INTEGRALMENTE.**

## Visão Geral

Este projeto é um bot "sniper" em Node.js para a Binance. Seu objetivo é:
1.  **Monitorar** o WebSocket da Binance em tempo real para detectar *exatamente* quando um novo par de trading é anunciado.
2.  **Executar** uma ordem `MARKET BUY` instantânea no novo par.
3.  **Proteger** a posição imediatamente após a compra, enviando uma ordem `OCO` (One-Cancels-the-Other) com um Take Profit e um Stop Loss pré-definidos.

## Recursos

* **Detecção Rápida:** Usa o stream WebSocket `!miniTicker@arr` para detecção de novos símbolos com latência mínima.
* **Execução Robusta:** Lógica de execução que lida com os filtros de precisão da Binance (`PRICE_FILTER`, `LOT_SIZE`, `NOTIONAL`) para evitar falhas de ordem.
* **Gerenciamento de Risco:** Coloca automaticamente uma ordem OCO para gerenciar a posição aberta.
* **Arquitetura de Teste:** Inclui dois scripts de teste cruciais:
    * `testnet-executor.js`: Para validar a lógica de compra + OCO no Testnet.
    * `sniper-dry-run.js`: Para validar a lógica de detecção contra a API de produção, sem arriscar dinheiro.
* **Pronto para Produção:** Utiliza `winston` para logging persistente e `pm2` para gerenciamento de processo.

## Estrutura do Projeto

```
sniper-bot/
├── .env.production.example   # Template para chaves de Produção (DINHEIRO REAL)
├── .env.testnet.example      # Template para chaves do Testnet (TESTE)
├── .gitignore                # Regras de segurança para o Git
├── config.js                 # Configurações de estratégia (Valor, % lucro/perda)
├── logger.js                 # Configuração do Logger (Winston)
├── utils.js                  # Funções auxiliares (formatação de filtros)
├──
├── testnetClient.js          # Cliente da API para o Testnet
├── testnet-executor.js       # SCRIPT 1: Teste de Execução
├──
├── productionClient.js       # Cliente público da API de Produção (para Dry Run)
├── productionSignedClient.js # Cliente assinado da API de Produção (para o Bot Live)
├── sniper-dry-run.js         # SCRIPT 2: Teste de Detecção (Dry Run)
├── sniper-LIVE.js            # SCRIPT 3: O Bot "Live" (USAR COM EXTREMO CUIDADO)
├──
├── package.json
└── README.md
```

## Instalação

1.  Clone este repositório:
    ```bash
    git clone <sua-url-do-repositorio>
    cd sniper-bot
    ```

2.  Instale as dependências:
    ```bash
    npm install
    ```

3.  Configure suas chaves de API do **Testnet**:
    * Copie `.env.testnet.example` para `.env.testnet`
    * Edite `.env.testnet` e insira suas chaves do [Binance Testnet](https://testnet.binance.vision/).

4.  Configure suas chaves de API de **Produção** (Quando estiver pronto para o "live"):
    * Copie `.env.production.example` para `.env.production`
    * Edite `.env.production` e insira suas chaves de produção.
    * **IMPORTANTE:** Restrinja essas chaves por IP na interface da Binance!

## Como Usar (Testes Obrigatórios)

Nunca rode o bot "live" sem antes validar exaustivamente os testes.

### 1. Teste de Execução (Testnet)

Este script valida sua lógica de compra `MARKET` e venda `OCO`, incluindo a formatação de filtros, contra um par existente no Testnet (ex: `BTCUSDT`).

1.  Configure `config.js` (especialmente `TESTNET_SYMBOL`).
2.  Certifique-se de ter saldo de teste no Testnet.
3.  Rode o script:
    ```bash
    node testnet-executor.js
    ```
4.  Observe a saída. Você deve ver "Teste de Execução CONCLUÍDO COM SUCESSO". Verifique na interface do Testnet se a ordem foi comprada e se a OCO foi criada.

### 2. Teste de Detecção (Produção - Dry Run)

Este script se conecta ao WebSocket de produção e monitora novas listagens, mas **não executa nenhuma ordem**. É 100% seguro.

1.  Instale o PM2 globalmente: `npm install pm2 -g`
2.  Inicie o script com PM2:
    ```bash
    pm2 start sniper-dry-run.js --name "SniperDryRun"
    ```
3.  Monitore os logs:
    ```bash
    pm2 logs SniperDryRun
    ```
4.  Seja paciente. Quando a Binance listar uma nova moeda, você verá a mensagem `[DRY RUN] NOVA LISTAGEM DETECTADA` nos logs.

## Indo para Produção (Live)

**AVISO FINAL: RODE APENAS SE VOCÊ ACEITA O RISCO DE PERDA TOTAL.**

1.  Configure `config.js` com valores **MÍNIMOS** (ex: `QUOTE_ORDER_QTY: 11`).
2.  Certifique-se que seu `.env.production` está correto e suas chaves são restritas por IP.
3.  Inicie o bot "live" com PM2, definindo `NODE_ENV=production`:
    ```bash
    NODE_ENV=production pm2 start sniper-LIVE.js --name "SniperLIVE"
    ```
4.  Monitore os logs e sua conta Binance de perto.
    ```bash
    pm2 logs SniperLIVE
    ```

## Licença

Este projeto é fornecido "COMO ESTÁ", sem garantias. O uso é de sua inteira responsabilidade.