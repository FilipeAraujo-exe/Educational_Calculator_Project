/**
 * Química: equilíbrio pela tabela “início, reage, equilíbrio”.
 * a A + b B ⇌ c C + d D. Com as concentrações iniciais e Kc, acha as do equilíbrio;
 * ou, sabendo uma concentração no equilíbrio, monta a tabela e calcula Kc.
 */
class EquilibrioTabela extends Conteudo {
    constructor() {
        super({
            id: 'equilibrio-tabela',
            area: 'quimica',
            nivel: 2,
            nome: 'Equilíbrio pela tabela (início, reage, equilíbrio)',
            descricao: 'Monta a tabela início, reage e equilíbrio de uma reação a A + b B ⇌ c C + d D: calcula Kc a partir de uma concentração no equilíbrio ou acha as concentrações de equilíbrio a partir de Kc.',
            dica: 'Concentrações em mol/L (se o volume for 1 L, mols = mol/L). Use coeficiente 0 para a substância que não existir (ex.: só um produto).',
            campos: [
                Campo.selecao('tipo', 'O que calcular', [
                    ['kc', 'Kc, sabendo uma concentração no equilíbrio'],
                    ['concentracoes', 'concentrações no equilíbrio, sabendo Kc'],
                ], 'kc'),
                Campo.texto('coef', 'Coeficientes a; b; c; d', '1; 3; 2; 0'),
                Campo.texto('inicio', 'Concentrações iniciais [A]; [B]; [C]; [D]', '1; 3; 0; 0'),
                Campo.selecao('conhecida', 'Substância conhecida no equilíbrio', [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D']], 'C'),
                Campo.numero('valor', 'Concentração dela no equilíbrio (mol/L)', '0,4', { positivo: true }),
                Campo.numero('K', 'Kc', '0,5', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        const kc = valores.tipo !== 'concentracoes';
        return {
            tipo: 'O que calcular',
            coef: 'Coeficientes a; b; c; d',
            inicio: 'Concentrações iniciais [A]; [B]; [C]; [D]',
            conhecida: kc ? 'Substância conhecida no equilíbrio' : null,
            valor: kc ? 'Concentração dela no equilíbrio (mol/L)' : null,
            K: kc ? null : 'Kc',
        };
    }

    formulas() {
        return ['Reage: proporcional aos coeficientes (a·x, b·x, c·x, d·x)', 'Reagentes: equilíbrio = início − reage; produtos: equilíbrio = início + reage', 'Kc = [C]<sup>c</sup> · [D]<sup>d</sup> ÷ ([A]<sup>a</sup> · [B]<sup>b</sup>)'];
    }

    static ler4(texto, rotulo, positivo) {
        const n = Leitor.lista(texto, rotulo);
        if (n.length !== 4) throw new ErroEntrada(`Escreva 4 números em “${rotulo}”, separados por ponto e vírgula (use 0 para quem não existir).`);
        if (n.some((v) => v < 0 || (positivo && !Number.isInteger(v)))) throw new ErroEntrada(`Em “${rotulo}” use números ${positivo ? 'inteiros ' : ''}maiores ou iguais a zero.`);
        return n;
    }

    calcular(valores) {
        const f = Formatador.numero;
        const nomes = ['A', 'B', 'C', 'D'];
        const coef = EquilibrioTabela.ler4(valores.coef, 'Coeficientes', true);
        const ini = EquilibrioTabela.ler4(valores.inicio, 'Concentrações iniciais', false);
        if (!coef[0] && !coef[1]) throw new ErroEntrada('Precisa haver pelo menos um reagente (a ou b maior que zero).');
        if (!coef[2] && !coef[3]) throw new ErroEntrada('Precisa haver pelo menos um produto (c ou d maior que zero).');
        const sinal = [-1, -1, 1, 1];
        const eq = (x) => ini.map((c, i) => c + sinal[i] * coef[i] * x);
        const Q = (conc) => {
            let num = 1;
            let den = 1;
            conc.forEach((c, i) => {
                if (!coef[i]) return;
                if (i < 2) den *= c ** coef[i];
                else num *= c ** coef[i];
            });
            return num / den;
        };
        const usados = nomes.map((_, i) => i).filter((i) => coef[i]);
        const expressao = `Kc = ${usados.filter((i) => i >= 2).map((i) => `[${nomes[i]}]${coef[i] > 1 ? `<sup>${coef[i]}</sup>` : ''}`).join(' · ')} ÷ (${usados.filter((i) => i < 2).map((i) => `[${nomes[i]}]${coef[i] > 1 ? `<sup>${coef[i]}</sup>` : ''}`).join(' · ')})`;
        const resultado = new Resultado().passo(`Equação: ${usados.filter((i) => i < 2).map((i) => `${coef[i] > 1 ? coef[i] : ''}${nomes[i]}`).join(' + ')} ⇌ ${usados.filter((i) => i >= 2).map((i) => `${coef[i] > 1 ? coef[i] : ''}${nomes[i]}`).join(' + ')}; ${expressao}`);

        let x;
        if (valores.tipo === 'concentracoes') {
            const K = Leitor.numero(valores.K, 'Kc');
            if (K <= 0) throw new ErroEntrada('Kc precisa ser maior que zero.');
            // x vai do mínimo (produtos acabam) ao máximo (reagente acaba); Q cresce com x.
            const limite = (lista) => Math.min(...lista.filter((i) => coef[i]).map((i) => ini[i] / coef[i]));
            const maximo = limite([0, 1]);
            const minimo = -limite([2, 3]);
            if (maximo === 0 && minimo === 0) throw new ErroEntrada('Com essas concentrações nada pode reagir. Confira o início.');
            let lo = minimo;
            let hi = maximo;
            for (let k = 0; k < 200; k++) {
                const meio = (lo + hi) / 2;
                const q = Q(eq(meio));
                if (!Number.isFinite(q) || q > K) hi = meio;
                else lo = meio;
            }
            x = (lo + hi) / 2;
            const q0 = Q(ini);
            resultado.passo(`No início, Q = ${Number.isFinite(q0) ? CalculadoraDeFormulas.numero(q0) : '∞'}; como Q ${q0 < K ? '<' : '>'} Kc, a reação anda para ${q0 < K ? 'a direita (forma produtos)' : 'a esquerda (forma reagentes)'}`);
            resultado.passo(`Resolvendo Kc = ${CalculadoraDeFormulas.numero(K)} para x (por aproximações sucessivas): x ≅ ${CalculadoraDeFormulas.numero(x)} mol/L`);
        } else {
            const k = nomes.indexOf(valores.conhecida);
            if (!coef[k]) throw new ErroEntrada(`A substância ${nomes[k]} tem coeficiente 0. Escolha outra.`);
            const valor = Leitor.numero(valores.valor, 'Concentração no equilíbrio');
            x = (valor - ini[k]) / (sinal[k] * coef[k]);
            resultado.passo(`[${nomes[k]}] foi de ${f(ini[k])} para ${f(valor)}: variou ${f(Math.abs(valor - ini[k]))} = ${coef[k]}x → x = ${f(x)} mol/L`);
        }

        const fim = eq(x);
        if (fim.some((c, i) => coef[i] && c < -1e-12)) throw new ErroEntrada('Uma concentração no equilíbrio ficaria negativa. Confira os dados.');
        const linha = (rotulo, lista) => `<span>${rotulo}: ${usados.map((i) => `[${nomes[i]}] = ${CalculadoraDeFormulas.numero(lista[i])}`).join('; ')}</span>`;
        resultado.passo(`Tabela (mol/L):<div class="tabela">${linha('Início', ini)}${linha('Reage/forma', usados.reduce((l, i) => { l[i] = coef[i] * Math.abs(x); return l; }, []))}${linha('Equilíbrio', fim)}</div>`);

        if (valores.tipo === 'concentracoes') {
            return resultado.definirResposta(usados.map((i) => `[${nomes[i]}] ≅ <mark>${CalculadoraDeFormulas.numero(fim[i])}</mark>`).join(' &nbsp; '));
        }
        const K = Q(fim);
        if (!Number.isFinite(K)) throw new ErroEntrada('Um reagente acabou totalmente: a reação não está em equilíbrio (Kc infinito).');
        resultado.passo(`${expressao.replace('Kc =', 'Kc =')} = ${usados.filter((i) => i >= 2).map((i) => `${CalculadoraDeFormulas.valor(fim[i])}${coef[i] > 1 ? `<sup>${coef[i]}</sup>` : ''}`).join(' · ')} ÷ (${usados.filter((i) => i < 2).map((i) => `${CalculadoraDeFormulas.valor(fim[i])}${coef[i] > 1 ? `<sup>${coef[i]}</sup>` : ''}`).join(' · ')}) ≅ ${CalculadoraDeFormulas.numero(K)}`);
        return resultado.definirResposta(`Kc ≅ <mark>${CalculadoraDeFormulas.numero(K)}</mark>`);
    }
}
