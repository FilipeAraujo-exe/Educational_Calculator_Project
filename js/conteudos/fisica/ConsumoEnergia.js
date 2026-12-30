/**
 * Física 3 · Eletricidade: consumo de energia elétrica e conta de luz.
 *   E = P · Δt (kWh)      valor = E · tarifa
 */
class ConsumoEnergia extends Conteudo {
    constructor() {
        super({
            id: 'consumo-energia',
            area: 'fisica',
            nivel: 3,
            nome: 'Consumo de energia e conta de luz',
            descricao: 'Energia elétrica gasta por um ou mais aparelhos (E = P · Δt) em kWh e quanto ela custa na conta de luz.',
            dica: 'A potência vem escrita no aparelho, em watts (W). A tarifa (R$ por kWh) aparece na conta de luz.',
            campos: [
                Campo.selecao('tipo', 'Aparelhos', [
                    ['um', 'um aparelho'],
                    ['varios', 'vários aparelhos'],
                ], 'um'),
                Campo.numero('P', 'Potência P (W)', '5500', { positivo: true }),
                Campo.numero('horas', 'Horas de uso por dia', '0,5', { positivo: true }),
                Campo.texto('lista', 'Aparelhos: potência (W) e horas por dia, separados por ;', '5500 0,5; 150 24; 100 5', { largo: true }),
                Campo.numero('dias', 'Dias de uso', '30', { positivo: true }),
                Campo.numero('tarifa', 'Tarifa (R$ por kWh), opcional', '0,85', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        const varios = valores.tipo === 'varios';
        return {
            tipo: 'Aparelhos',
            P: varios ? null : 'Potência P (W)',
            horas: varios ? null : 'Horas de uso por dia',
            lista: varios ? 'Aparelhos: potência (W) e horas por dia, separados por ;' : null,
            dias: 'Dias de uso',
            tarifa: 'Tarifa (R$ por kWh), opcional',
        };
    }

    formulas() {
        return ['E = P · Δt (energia = potência × tempo)', 'P em kW (W ÷ 1.000) e Δt em horas: E sai em kWh', 'Valor da conta = E (kWh) × tarifa (R$/kWh)'];
    }

    /** Lê "5500 0,5; 150 24" como [[5500, 0.5], [150, 24]]. */
    lerAparelhos(texto) {
        const aparelhos = String(texto || '')
            .split(/[;\n]+/)
            .map((parte) => parte.trim())
            .filter(Boolean)
            .map((parte) => {
                const numeros = parte.split(/\s+/);
                if (numeros.length !== 2) {
                    throw new ErroEntrada('Escreva cada aparelho como “potência horas”, por exemplo: 100 5. Separe os aparelhos por ponto e vírgula.');
                }
                return numeros.map((n) => Leitor.numero(n, 'Aparelhos'));
            });
        if (!aparelhos.length) throw new ErroEntrada('Digite pelo menos um aparelho, por exemplo: 100 5');
        return aparelhos;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const aparelhos = valores.tipo === 'varios'
            ? this.lerAparelhos(valores.lista)
            : [[Leitor.numero(valores.P, 'Potência'), Leitor.numero(valores.horas, 'Horas de uso por dia')]];
        if (aparelhos.some(([p, h]) => p <= 0 || h <= 0)) throw new ErroEntrada('A potência e as horas precisam ser maiores que zero.');
        if (aparelhos.some(([, h]) => h > 24)) throw new ErroEntrada('Um dia tem no máximo 24 horas de uso.');
        const dias = Leitor.numero(valores.dias, 'Dias de uso');
        if (dias <= 0) throw new ErroEntrada('Os dias de uso precisam ser maiores que zero.');

        const resultado = new Resultado();
        const energias = aparelhos.map(([potencia, horas], i) => {
            const kw = potencia / 1000;
            const tempo = horas * dias;
            const energia = kw * tempo;
            const nome = aparelhos.length > 1 ? `Aparelho ${i + 1}: ` : '';
            resultado.passo(`${nome}P = ${f(potencia)} W = ${f(kw)} kW; Δt = ${f(horas)} h × ${f(dias)} dias = ${f(tempo)} h; E = ${f(kw)} · ${f(tempo)} = <b>${f(energia)}</b> kWh`);
            return energia;
        });
        const total = energias.reduce((a, b) => a + b, 0);
        if (aparelhos.length > 1) {
            resultado.passo(`Total: E = ${energias.map(f).join(' + ')} = <b>${f(total)}</b> kWh`);
        }

        let resposta = `E = <mark>${f(total)}</mark> kWh`;
        if (!Leitor.vazio(valores.tarifa)) {
            const tarifa = Leitor.numero(valores.tarifa, 'Tarifa');
            const valor = total * tarifa;
            resultado.passo(`Valor: ${f(total)} kWh × R$ ${f(tarifa)} = <b>${Formatador.moeda(valor)}</b>`);
            resposta += ` &nbsp; Custo ≅ <mark>${Formatador.moeda(valor)}</mark>`;
        }
        resultado.passo('Para economizar: menos tempo de uso ou aparelhos de menor potência (o chuveiro elétrico costuma ser o que mais gasta).', null);
        return resultado.definirResposta(resposta);
    }
}
