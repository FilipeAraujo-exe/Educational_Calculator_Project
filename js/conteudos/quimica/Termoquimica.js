/**
 * Química: termoquímica.
 *   ΔH = Σ ΔHf(produtos) − Σ ΔHf(reagentes)      ΔH = Σ E(ligações quebradas) − Σ E(ligações formadas)
 *   Lei de Hess: ΔH = Σ (fator × ΔH de cada etapa)      Q = (m ÷ M) · |ΔH|
 */
class Termoquimica extends Conteudo {
    constructor() {
        super({
            id: 'termoquimica',
            area: 'quimica',
            nivel: 2,
            nome: 'Termoquímica (entalpia e lei de Hess)',
            descricao: 'Variação de entalpia por entalpias de formação, por energias de ligação e pela lei de Hess, e o calor liberado ou absorvido por uma massa de substância.',
            dica: 'Escreva pares “coeficiente valor” separados por ponto e vírgula. Ex.: 1 −74,8; 2 0 (1 mol com −74,8 kJ/mol e 2 mol com 0). Substância simples no estado padrão tem ΔHf = 0.',
            campos: [
                Campo.selecao('tipo', 'Como calcular', [
                    ['formacao', 'pelas entalpias de formação'],
                    ['ligacao', 'pelas energias de ligação'],
                    ['hess', 'lei de Hess (somar etapas)'],
                    ['massa', 'calor de uma massa de substância'],
                ], 'formacao'),
                Campo.texto('reagentes', 'Reagentes: mols e ΔHf (kJ/mol)', '1 -74,8; 2 0', { largo: true }),
                Campo.texto('produtos', 'Produtos: mols e ΔHf (kJ/mol)', '1 -393,5; 2 -285,8', { largo: true }),
                Campo.texto('quebradas', 'Ligações quebradas: quantidade e energia (kJ/mol)', '4 413; 2 498', { largo: true }),
                Campo.texto('formadas', 'Ligações formadas: quantidade e energia (kJ/mol)', '2 799; 4 463', { largo: true }),
                Campo.texto('etapas', 'Etapas: fator e ΔH (kJ); use −1 para inverter', '1 -393,5; 2 -285,8; -1 -890', { largo: true }),
                Campo.numero('m', 'Massa (g)', '32', { positivo: true }),
                Campo.numero('M', 'Massa molar (g/mol)', '16', { positivo: true }),
                Campo.numero('dH', 'ΔH da reação por mol (kJ/mol)', '-890'),
            ],
        });
    }

    rotulos(valores) {
        const t = valores.tipo;
        const se = (cond, texto) => (cond ? texto : null);
        return {
            tipo: 'Como calcular',
            reagentes: se(t === 'formacao', 'Reagentes: mols e ΔHf (kJ/mol)'),
            produtos: se(t === 'formacao', 'Produtos: mols e ΔHf (kJ/mol)'),
            quebradas: se(t === 'ligacao', 'Ligações quebradas: quantidade e energia (kJ/mol)'),
            formadas: se(t === 'ligacao', 'Ligações formadas: quantidade e energia (kJ/mol)'),
            etapas: se(t === 'hess', 'Etapas: fator e ΔH (kJ); use −1 para inverter'),
            m: se(t === 'massa', 'Massa (g)'),
            M: se(t === 'massa', 'Massa molar (g/mol)'),
            dH: se(t === 'massa', 'ΔH da reação por mol (kJ/mol)'),
        };
    }

    formulas(valores) {
        const mapa = {
            formacao: ['ΔH = Σ ΔHf(produtos) − Σ ΔHf(reagentes)', 'Exemplo: combustão do metano (CH₄ + 2 O₂ → CO₂ + 2 H₂O)'],
            ligacao: ['ΔH = Σ energia das ligações quebradas − Σ energia das ligações formadas', 'Quebrar ligação absorve energia; formar libera'],
            hess: ['ΔH total = soma dos ΔH das etapas', 'Inverter a etapa troca o sinal; multiplicar a etapa multiplica o ΔH'],
            massa: ['n = m ÷ M', 'Q = n · |ΔH|'],
        };
        return [...(mapa[valores.tipo] || []), 'ΔH < 0: exotérmica (libera calor); ΔH > 0: endotérmica (absorve)'];
    }

    static pares(texto, rotulo) {
        const partes = String(texto || '').split(/[;\n]+/).map((p) => p.trim()).filter(Boolean);
        if (!partes.length) throw new ErroEntrada(`Preencha “${rotulo}”.`);
        return partes.map((parte) => {
            const numeros = parte.split(/\s+/);
            if (numeros.length !== 2) throw new ErroEntrada(`Em “${rotulo}”, escreva pares assim: 2 −285,8; 1 0`);
            return numeros.map((n) => Leitor.numero(n, rotulo));
        });
    }

    static tipoDeReacao(dH) {
        if (dH < 0) return 'exotérmica (libera calor)';
        if (dH > 0) return 'endotérmica (absorve calor)';
        return 'sem variação de entalpia';
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const resultado = new Resultado();
        const soma = (lista) => lista.reduce((s, [a, b]) => s + a * b, 0);
        const conta = (lista) => lista.map(([a, b]) => `${f(a)} · ${p(b)}`).join(' + ');
        let dH;

        if (valores.tipo === 'massa') {
            const m = Leitor.numero(valores.m, 'Massa');
            const M = Leitor.numero(valores.M, 'Massa molar');
            const h = Leitor.numero(valores.dH, 'ΔH');
            const n = m / M;
            const Q = n * Math.abs(h);
            resultado
                .passo(`n = m ÷ M = ${f(m)} ÷ ${f(M)} ${Formatador.igualOuAprox(n)} mol`)
                .passo(`Q = n · |ΔH| = ${f(n)} · ${f(Math.abs(h))} ${Formatador.igualOuAprox(Q)} kJ`);
            return resultado.definirResposta(`<mark>${f(Q)}</mark> kJ ${h < 0 ? 'liberados' : 'absorvidos'}`);
        }
        if (valores.tipo === 'formacao') {
            const r = Termoquimica.pares(valores.reagentes, 'Reagentes');
            const pr = Termoquimica.pares(valores.produtos, 'Produtos');
            resultado
                .passo(`Σ produtos = ${conta(pr)} = ${f(soma(pr))} kJ`)
                .passo(`Σ reagentes = ${conta(r)} = ${f(soma(r))} kJ`);
            dH = soma(pr) - soma(r);
            resultado.passo(`ΔH = ${f(soma(pr))} − ${p(soma(r))} = <b>${f(dH)}</b> kJ`);
        } else if (valores.tipo === 'ligacao') {
            const q = Termoquimica.pares(valores.quebradas, 'Ligações quebradas');
            const fo = Termoquimica.pares(valores.formadas, 'Ligações formadas');
            resultado
                .passo(`Quebradas (absorve): ${conta(q)} = +${f(soma(q))} kJ`)
                .passo(`Formadas (libera): ${conta(fo)} = −${f(soma(fo))} kJ`);
            dH = soma(q) - soma(fo);
            resultado.passo(`ΔH = ${f(soma(q))} − ${f(soma(fo))} = <b>${f(dH)}</b> kJ`);
        } else {
            const e = Termoquimica.pares(valores.etapas, 'Etapas');
            dH = soma(e);
            resultado
                .passo(`Cada etapa com seu fator: ${e.map(([a, b]) => `${p(a)} × ${p(b)} = ${f(a * b)}`).join('; ')}`)
                .passo(`ΔH = ${e.map(([a, b]) => p(a * b)).join(' + ')} = <b>${f(dH)}</b> kJ`);
        }
        resultado.passo(`Reação ${Termoquimica.tipoDeReacao(dH)}.`, null);
        return resultado.definirResposta(`ΔH = <mark>${f(dH)}</mark> kJ`);
    }
}
