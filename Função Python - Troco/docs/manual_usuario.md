# Manual do Usuário - Calculadora de Refinanciamento

Este manual explica como utilizar a ferramenta de cálculo de refinanciamento desenvolvida em Python. A ferramenta ajuda a descobrir qual o novo prazo (número de parcelas) necessário para liberar um valor em dinheiro ("troco") entre R$ 20,00 e R$ 50,00, mantendo o valor da sua prestação atual.

## Como funciona?

A função utiliza uma **fórmula matemática financeira** direta (baseada no conceito de Valor Presente de uma Anuidade) para calcular exatamente quantas parcelas são necessárias para liberar o troco mínimo desejado (R$ 20,00).

Se o resultado for um número quebrado (ex: 15,3 parcelas), o sistema arredonda para cima (16 parcelas) e recalcula o troco exato que você receberá com esse prazo.

Isso garante que o cálculo seja instantâneo e preciso, sem precisar ficar tentando vários prazos um por um.

## Como Usar

### Pré-requisitos
Você precisa ter o Python instalado no seu computador.

### Passo a Passo

1. **Abra o arquivo de exemplo**
   No arquivo `src/exemplo_uso.py`, você verá uma seção onde pode alterar os valores.

2. **Preencha seus dados**
   Procure as linhas no código que parecem com isso e altere os valores:

   ```python
   saldo_devedor = 1000.00      # Seu saldo devedor atual
   taxa_juros = 2.0             # Sua taxa de juros (2.0 = 2%)
   valor_parcela_estimado = 78.00 # O valor da sua parcela atual
   ```

   E também as datas:
   ```python
   data_hoje = "2025-12-26"          # Data de hoje (Início do contrato)
   data_primeiro_venc = "2026-02-01" # Data do primeiro pagamento
   ```

3. **Execute o programa**
   Abra seu terminal ou prompt de comando, navegue até a pasta e digite:
   ```bash
   py src/exemplo_uso.py
   ```
   *(Nota: Dependendo da sua instalação, o comando pode ser `python` ou `python3` ao invés de `py`)*

4. **Entenda o Resultado**
   O programa vai mostrar algo como:
   
   > **Novo Prazo: 17 parcelas**
   > **Valor Liberado (Troco): R$ 35.40**

   Isso significa que se você fizer um novo contrato de 17 meses, pagando a mesma parcela, sobrará R$ 35,40 para você.

## Dúvidas Comuns

**E se aparecer "Erro"?**
- Se aparecer que "A taxa de juros é muito alta", significa que sua parcela não cobre nem os juros da dívida. Você precisaria aumentar o valor da parcela.
- Se aparecer "Não foi possível encontrar um prazo", significa que com esses valores, não existe um prazo matemático que dê exatamente entre 20 e 50 reais de troco. Pode dar menos (se o prazo for curto) ou muito mais (se o prazo for longo).

---
**Nota Técnica**: Os cálculos utilizam juros compostos e contagem exata de dias entre as datas para garantir precisão financeira.
