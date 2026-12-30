/**
 * Química: hidrólise salina. Diz se o sal deixa a solução ácida, básica ou neutra e calcula o pH aproximado.
 *   ânion de ácido fraco: Kh = Kw ÷ Ka, [OH⁻] = √(Kh · C)      cátion de base fraca: Kh = Kw ÷ Kb, [H⁺] = √(Kh · C)
 */
class Hidrolise extends Conteudo {
    constructor() {
        super({
            id: 'hidrolise',
            area: 'quimica',
            nivel: 2,
            nome: 'Hidrólise de sais (pH de sal)',
            descricao: 'Diz se a solução de um sal fica ácida, básica ou neutra (força do ácido e da base de origem), mostra a reação de hidrólise e calcula o pH aproximado.',
            dica: 'Escreva a fórmula do sal: NaCl, NH4Cl, Na2CO3, CH3COONa, KCN. A concentração é opcional e serve para o pH.',
            campos: [
                Campo.texto('sal', 'Fórmula do sal', 'CH3COONa', { largo: true }),
                Campo.numero('C', 'Concentração do sal (mol/L), opcional', '0,1', { positivo: true }),
            ],
        });
    }

    formulas() {
        return ['Ácido forte + base forte → neutro (pH 7)', 'Ácido fraco + base forte → básico (pH > 7)', 'Ácido forte + base fraca → ácido (pH < 7)', 'Quem é fraco é quem hidrolisa', 'Kh = Kw ÷ Ka (ou Kw ÷ Kb), com Kw = 10⁻¹⁴'];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const partes = Ions.separar(valores.sal);
        if (!partes || partes.anion === 'OH') throw new ErroEntrada('Não reconheci esse sal. Use fórmulas como NaCl, NH4Cl, Na2CO3, CH3COONa, Al2(SO4)3.');
        const { cation, nc, anion, na } = partes;
        const [nomeAnion, cargaAnion, nomeAcido, acidoForte, Ka] = Ions.ANIONS[anion];
        if (cation !== 'NH4') TabelaPeriodica.buscar(cation);
        const baseForte = Ions.baseForte(cation);
        const cargaCation = (-cargaAnion * na) / nc;
        const nomeBase = cation === 'NH4' ? 'hidróxido de amônio (NH₄OH)' : `hidróxido de ${Ions.nomeCation(cation, cargaCation)}`;
        const resultado = new Resultado()
            .passo(`Sal: ${FormulaQuimica.html(valores.sal)} = cátion ${FormulaQuimica.html(cation)}<sup>${cargaCation > 1 ? cargaCation : ''}+</sup> + ânion ${FormulaQuimica.html(anion)}<sup>${-cargaAnion > 1 ? -cargaAnion : ''}−</sup> (${nomeAnion})`)
            .passo(`Vem do ${nomeAcido} (${acidoForte ? 'forte' : 'fraco'}) e do ${nomeBase} (${baseForte ? 'forte' : 'fraca'})`);

        let carater;
        if (acidoForte && baseForte) carater = 'neutra';
        else if (!acidoForte && baseForte) carater = 'básica';
        else if (acidoForte && !baseForte) carater = 'ácida';
        else carater = 'depende de Ka e Kb (quase neutra)';

        const sobra = { neutra: 'Nenhum íon hidrolisa: pH = 7.', básica: `O ânion de ácido fraco hidrolisa: ${FormulaQuimica.html(anion)}⁻ + H₂O ⇌ H${FormulaQuimica.html(anion)} + OH⁻ (sobra OH⁻)`, ácida: `O cátion de base fraca hidrolisa: ${cation === 'NH4' ? 'NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺' : `${cation}ⁿ⁺ + H₂O ⇌ … + H⁺`} (sobra H⁺)` }[carater] || 'Os dois íons hidrolisam; o pH depende de quem é mais forte (Ka × Kb).';
        resultado.passo(sobra.replace(/⁻ \+ H₂O ⇌ H/, cargaAnion === -1 ? '⁻ + H₂O ⇌ H' : '²⁻ + H₂O ⇌ H'), null);

        let resposta = `Solução <mark>${carater}</mark>`;
        if (!Leitor.vazio(valores.C)) {
            const C = Leitor.numero(valores.C, 'Concentração');
            if (C <= 0) throw new ErroEntrada('A concentração precisa ser maior que zero.');
            let pH = 7;
            if (carater === 'básica' && Ka) {
                const Ca = C * na;
                const Kh = 1e-14 / Ka;
                const OH = Math.sqrt(Kh * Ca);
                pH = 14 + Math.log10(OH);
                resultado
                    .passo(`[${anion}] = ${f(C)} · ${na} = ${f(Ca)} mol/L; Kh = Kw ÷ Ka = 10<sup>−14</sup> ÷ ${CalculadoraDeFormulas.numero(Ka)} = ${CalculadoraDeFormulas.numero(Kh)}`)
                    .passo(`[OH⁻] ≅ √(Kh · C) = ${CalculadoraDeFormulas.numero(OH)} mol/L → pOH ≅ ${f(-Math.log10(OH))} → pH ≅ ${f(pH)}`);
            } else if (carater === 'ácida') {
                const Cc = C * nc;
                const Kh = cation === 'NH4' ? 1e-14 / Ions.KB.NH4 : null;
                if (Kh) {
                    const H = Math.sqrt(Kh * Cc);
                    pH = -Math.log10(H);
                    resultado
                        .passo(`Kh = Kw ÷ Kb(NH₃) = 10<sup>−14</sup> ÷ 1,8 × 10<sup>−5</sup> = ${CalculadoraDeFormulas.numero(Kh)}`)
                        .passo(`[H⁺] ≅ √(Kh · C) = ${CalculadoraDeFormulas.numero(H)} mol/L → pH ≅ ${f(pH)}`);
                } else {
                    resultado.passo('Para o pH exato deste cátion metálico seria preciso a constante de hidrólise dele; só dá para dizer que pH < 7.', null);
                    return resultado.definirResposta(`${resposta} &nbsp; pH < 7`);
                }
            } else if (carater !== 'neutra') {
                const pKa = Ka ? -Math.log10(Ka) : 7;
                const pKb = cation === 'NH4' ? -Math.log10(Ions.KB.NH4) : 7;
                pH = 7 + (pKa - pKb) / 2;
                resultado.passo(`pH ≅ 7 + (pKa − pKb) ÷ 2 = 7 + (${f(pKa)} − ${f(pKb)}) ÷ 2 ≅ ${f(pH)} (não depende da concentração)`);
            }
            resposta += ` &nbsp; pH ≅ <mark>${f(pH)}</mark>`;
        }
        return resultado.definirResposta(resposta);
    }
}
