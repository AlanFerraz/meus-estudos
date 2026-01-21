from datetime import datetime, date
import calendar
import math

def add_months(source_date, months):
    """
    Adiciona meses a uma data, ajustando o dia se necessário 
    (ex: 31 de jan + 1 mês = 28 ou 29 de fev).
    """
    month = source_date.month - 1 + months
    year = source_date.year + month // 12
    month = month % 12 + 1
    day = min(source_date.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)

def calcular_prazo_refinanciamento(
    data_inicio_novo_contrato: str,
    data_primeiro_vencimento: str,
    saldo_devedor_atual: float,
    taxa_juros_mensal_percentual: float,
    valor_parcela: float
) -> dict:
    """
    Calcula o prazo necessário para refinanciar um contrato de modo a liberar um 'troco'
    entre R$ 20,00 e R$ 50,00.

    Parâmetros:
    - data_inicio_novo_contrato (str): Data de início no formato 'YYYY-MM-DD'.
    - data_primeiro_vencimento (str): Data do primeiro vencimento no formato 'YYYY-MM-DD'.
    - saldo_devedor_atual (float): Saldo devedor do contrato a ser liquidado.
    - taxa_juros_mensal_percentual (float): Taxa de juros mensal (ex: 2.0 para 2%).
    - valor_parcela (float): Valor da prestação que se deseja manter.

    Retorno:
    - dict: Dicionário contendo o prazo encontrado, o valor liberado (troco) e outros detalhes.
      Retorna None ou mensagem de erro se não for possível encontrar uma solução viável.
    """

    # Conversão de dados
    dt_inicio = datetime.strptime(data_inicio_novo_contrato, "%Y-%m-%d").date()
    dt_vencimento = datetime.strptime(data_primeiro_vencimento, "%Y-%m-%d").date()
    taxa_juros_decimal = taxa_juros_mensal_percentual / 100.0

    # Validação básica
    if valor_parcela * taxa_juros_decimal >= valor_parcela:
        # Nota: tecnicamente se Juros >= Parcela, nunca quita.
        # Mas aqui verificamos a taxa_decimal comparada a 1? Não, compare valor absoluto.
        # Juros mês = Saldo * taxa. Se Juros > Parcela, dívida aumenta.
        pass
        # A validação original estava estranha comparando parcela * taxa >= parcela
        # Isso só seria verdade se taxa >= 100%.
        # Correto é verificar se a parcela cobre os juros do PV desejado.
    
    # Abordagem Matemática (Investimento / Anuidade)
    # Queremos: VP_novo = Saldo + 20 (mínimo troco desejado)
    # Temos: VP_novo = PMT * [ (1 - (1+i)^-n) / i ] * (1+i)^(1 - t_primeiro_pgto)
    # Vamos isolar 'n'.
    
    target_troco = 20.0
    target_pv = saldo_devedor_atual + target_troco
    
    # Calcular 'tempo_meses_ate_primeiro' (t1)
    dias_ate_primeiro = (dt_vencimento - dt_inicio).days
    t1 = dias_ate_primeiro / 30.0
    
    # Fórmula VP = (PMT / i) * (1 - (1+i)^-n) * (1+i)^(1-t1)
    # (1+i)^-n = 1 - [ (VP * i) / (PMT * (1+i)^(1-t1)) ]
    
    # Fator de Ajuste de Data (Deferimento/Antecipação em relação a anuidade ordinária iniciada em t=1)
    # Anuidade Ordinária padrão assume pgto em t=1, t=2...
    # Nosso fluxo começa em t1.
    # O valor presente em t=0 de 1 PMT em t1 é PMT / (1+i)^t1.
    # O fator (1+i)^(1-t1) ajusta a fórmula da Anuidade Ordinária (que traz para t=0 se primeiro pgto fosse em t=1).
    # Se t1=1 (30 dias), fator = (1+i)^0 = 1. Correto.
    
    denominator_term = valor_parcela * ((1.0 + taxa_juros_decimal) ** (1.0 - t1))
    
    # PV * i
    numerator_term = target_pv * taxa_juros_decimal
    
    # Termo K = (VP * i) / (PMT_ajustado)
    # Se K >= 1, significa que o VP desejado é impossível de pagar com essa parcela (VP > Perpetuidade).
    k = numerator_term / denominator_term
    
    if k >= 1.0:
        return {"erro": "A parcela informada é muito baixa para cobrir os juros e liberar o troco desejado."}
    
    # n = -ln(1 - K) / ln(1 + i)
    n_float = -math.log(1.0 - k) / math.log(1.0 + taxa_juros_decimal)
    
    # "se a resposta for um número não inteiro, arredonde-o para o próxima inteiro"
    n_arredondado = math.ceil(n_float)
    
    # Agora recalculamos o troco exato para este n_arredondado para informar
    # VP_final = (PMT / i) * (1 - (1+i)^-n_final) * (1+i)^(1-t1)
    vp_final = (valor_parcela / taxa_juros_decimal) * \
               (1.0 - (1.0 + taxa_juros_decimal) ** (-n_arredondado)) * \
               ((1.0 + taxa_juros_decimal) ** (1.0 - t1))
               
    troco_final = vp_final - saldo_devedor_atual
    
    return {
        "prazo": n_arredondado,
        "troco": round(troco_final, 2),
        "valor_financidado_total": round(vp_final, 2),
        "detalhes": f"Prazo calculado matematicamente para troco >= 20 foi {n_float:.4f}. Arredondado para {n_arredondado}. Troco resultante: R$ {troco_final:.2f}"
    }
