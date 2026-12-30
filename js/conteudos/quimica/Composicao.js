/**
 * Química: composição centesimal, fórmula mínima (empírica) e fórmula molecular.
 *   % = massa do elemento ÷ M × 100      n = % ÷ massa atômica → divide pelo menor → inteiros
 */
class Composicao extends Conteudo {
    constructor() {
        super({
            id: 'composicao',
            area: 'quimica',
            nivel: 1,
            nome: 'Fórmula mínima e composição centesimal',
            descricao: 'Porcentagem em massa de cada elemento de uma substância e, a partir das porcentagens (ou massas), a fórmula mínima e a fórmula molecular.',
            dica: 'Porcentagens assim: C 40; H 6,7; O 53,3 (também vale com massas em gramas). A massa molar é opcional e serve para achar a fórmula molecular.',
            campos: [
                Campo.selecao('tipo', 'O que fazer', [
                    ['minima', 'porcentagens → fórmula mínima e molecular'],
                    ['centesimal', 'fórmula → composição centesimal'],
                ], 'minima'),
                Campo.texto('lista', 'Elemento e porcentagem (separe por ;)', 'C 40; H 6,7; O 53,3', { largo: true }),
                Campo.numero('M', 'Massa molar da substância (g/mol), opcional', '180', { positivo: true }),
                Campo.texto('formula', 'Fórmula', 'C6H12O6', { largo: true }),
            ],
        });
    }

    rotulos(valores) {
        const minima = valores.tipo !== 'centesimal';
        return {
            tipo: 'O que fazer',
            lista: minima ? 'Elemento e porcentagem (separe por ;)' : null,
            M: minima ? 'Massa molar da substância (g/mol), opcional' : null,
            formula: minima ? null : 'Fórmula',
        };
    }

    formulas(valores) {
        if (valores.tipo === 'centesimal') return ['% do elemento = (átomos × massa atômica) ÷ M × 100%'];
        return ['1) Divida cada % pela massa atômica (dá a proporção em mols)', '2) Divida tudo pelo menor resultado', '3) Se não der inteiro, multiplique por 2, 3...', 'Fórmula molecular = (fórmula mínima) × n, com n = M ÷ massa da fórmula mínima'];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const resultado = new Resultado();
        if (valores.tipo === 'centesimal') {
            const contagem = FormulaQuimica.contar(valores.formula);
            const M = FormulaQuimica.massaMolar(contagem);
            resultado.passo(`M = ${[...contagem].map(([el, n]) => `${n} · ${f(FormulaQuimica.MASSAS[el])}`).join(' + ')} = ${f(M)} g/mol`);
            const partes = [...contagem].map(([el, n]) => {
                const massa = n * FormulaQuimica.MASSAS[el];
                resultado.passo(`${el}: ${f(massa)} ÷ ${f(M)} × 100% ≅ ${Formatador.porcento(massa / M)}`);
                return `${el} <mark>${Formatador.porcento(massa / M)}</mark>`;
            });
            return resultado.definirResposta(partes.join(' &nbsp; '));
        }

        const pares = String(valores.lista || '').split(/[;\n]+/).map((p) => p.trim()).filter(Boolean).map((parte) => {
            const achado = parte.match(/^([A-Z][a-z]?)\s*[:=]?\s*(.+?)\s*%?$/);
            if (!achado) throw new ErroEntrada('Escreva cada elemento com a porcentagem, assim: C 40; H 6,7; O 53,3');
            if (!(achado[1] in FormulaQuimica.MASSAS)) throw new ErroEntrada(`Não conheço o elemento “${achado[1]}”.`);
            const valor = Leitor.numero(achado[2], achado[1]);
            if (valor <= 0) throw new ErroEntrada('As porcentagens precisam ser maiores que zero.');
            return [achado[1], valor];
        });
        if (pares.length < 2) throw new ErroEntrada('Digite pelo menos dois elementos, por exemplo: C 40; H 6,7; O 53,3');

        const mols = pares.map(([el, p]) => [el, p / FormulaQuimica.MASSAS[el]]);
        resultado.passo(`Proporção em mols (÷ massa atômica): ${mols.map(([el, n], i) => `${el}: ${f(pares[i][1])} ÷ ${f(FormulaQuimica.MASSAS[el])} ≅ ${f(n)}`).join('; ')}`);
        const menor = Math.min(...mols.map(([, n]) => n));
        const divididos = mols.map(([el, n]) => [el, n / menor]);
        resultado.passo(`Dividindo pelo menor (${f(menor)}): ${divididos.map(([el, n]) => `${el} ≅ ${f(n)}`).join('; ')}`);

        let fator = 1;
        for (; fator <= 8; fator++) {
            if (divididos.every(([, n]) => Math.abs(n * fator - Math.round(n * fator)) < 0.1)) break;
        }
        if (fator > 8) throw new ErroEntrada('Não achei números inteiros simples. Confira as porcentagens.');
        if (fator > 1) resultado.passo(`Multiplicando por ${fator} para virar inteiro: ${divididos.map(([el, n]) => `${el} ≅ ${f(n * fator)}`).join('; ')}`);
        const inteiros = divididos.map(([el, n]) => [el, Math.round(n * fator)]);
        const escrever = (lista, vezes = 1) => lista.map(([el, n]) => `${el}${n * vezes > 1 ? n * vezes : ''}`).join('');
        const minima = escrever(inteiros);
        const massaMinima = inteiros.reduce((s, [el, n]) => s + n * FormulaQuimica.MASSAS[el], 0);
        resultado.passo(`Fórmula mínima: ${FormulaQuimica.html(minima)} (massa ${f(massaMinima)} g/mol)`);
        let resposta = `Fórmula mínima <mark>${FormulaQuimica.html(minima)}</mark>`;

        if (!Leitor.vazio(valores.M)) {
            const M = Leitor.numero(valores.M, 'Massa molar');
            const n = Math.round(M / massaMinima);
            if (n < 1 || Math.abs(M / massaMinima - n) > 0.1) throw new ErroEntrada(`A massa molar ${f(M)} não é múltipla da fórmula mínima (${f(massaMinima)} g/mol). Confira os dados.`);
            const molecular = escrever(inteiros, n);
            resultado.passo(`n = M ÷ massa da mínima = ${f(M)} ÷ ${f(massaMinima)} ≅ ${n} → fórmula molecular = (${FormulaQuimica.html(minima)}) × ${n} = ${FormulaQuimica.html(molecular)}`);
            resposta += ` &nbsp; molecular <mark>${FormulaQuimica.html(molecular)}</mark>`;
        }
        return resultado.definirResposta(resposta);
    }
}
