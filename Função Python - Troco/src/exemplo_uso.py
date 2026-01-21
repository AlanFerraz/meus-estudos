from calculo_financeiro import calcular_prazo_refinanciamento

def main():
    # Dados do exemplo fictício no prompt:
    # Saldo devedor: 1000
    # Contrato atual tem 15 parcelas abertas (não usado diretamente para o novo cálculo, 
    # mas serve para estimar o valor da parcela atual, se quisermos manter a mesma)
    # Taxa de juros: 2% a.m
    
    saldo_devedor = 1000.00
    taxa_juros = 2.0
    
    # O usuário não forneceu o valor da parcela no exemplo, mas disse que o contrato atual tem 15 parcelas.
    # Vamos assumir que o usuário paga uma parcela condizente com esse saldo em 15x a 2%.
    # Formula PMT = PV * i / (1 - (1+i)^-n)
    i = taxa_juros / 100.0
    n_atual = 15
    valor_parcela_estimado = saldo_devedor * i / (1 - (1 + i) ** -n_atual)
    
    print(f"--- Cenário Exemplo ---")
    print(f"Saldo Devedor: R$ {saldo_devedor:.2f}")
    print(f"Taxa de Juros: {taxa_juros}%")
    print(f"Parcelas Restantes Atuais: {n_atual}")
    print(f"Valor da Parcela (Estimado/Mantido): R$ {valor_parcela_estimado:.2f}")
    
    # Parâmetros do NOVO contrato
    data_hoje = "2025-12-26"          # Data de início (Refinanciar "hoje")
    data_primeiro_venc = "2026-02-01" # Primeiro vencimento
    
    print(f"\nTentando refinanciar com inicio em {data_hoje} e 1º vencimento em {data_primeiro_venc}...")
    
    resultado = calcular_prazo_refinanciamento(
        data_inicio_novo_contrato=data_hoje,
        data_primeiro_vencimento=data_primeiro_venc,
        saldo_devedor_atual=saldo_devedor,
        taxa_juros_mensal_percentual=taxa_juros,
        valor_parcela=valor_parcela_estimado
    )
    
    if "erro" in resultado:
        print(f"Erro: {resultado['erro']}")
    else:
        print("\n=== Resultado Encontrado ===")
        print(f"Novo Prazo: {resultado['prazo']} parcelas")
        print(f"Valor Liberado (Troco): R$ {resultado['troco']:.2f}")
        print(f"Detalhes: {resultado['detalhes']}")

if __name__ == "__main__":
    main()
