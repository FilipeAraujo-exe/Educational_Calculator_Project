/**
 * Química: tabela periódica e atomística.
 * Dado o elemento: número atômico, massa, distribuição eletrônica (diagrama de Pauling), camadas,
 * período, família, elétrons de valência, prótons, nêutrons e elétrons (também de íons).
 * Com dois elementos: tipo de ligação pela diferença de eletronegatividade e fórmula do composto iônico.
 */
class Elemento extends Conteudo {
    constructor() {
        super({
            id: 'elemento',
            area: 'quimica',
            nivel: 1,
            nome: 'Tabela periódica e distribuição eletrônica',
            descricao: 'Distribuição eletrônica pelo diagrama de Linus Pauling, camadas, período, família, elétrons de valência, prótons, nêutrons e elétrons de átomos e íons, e o tipo de ligação entre dois elementos.',
            dica: 'Digite o símbolo (Fe), o nome (ferro) ou o número atômico (26). Para um íon, escreva a carga: 2+, 3−. O número de massa A é opcional.',
            campos: [
                Campo.selecao('tipo', 'O que fazer', [
                    ['atomo', 'átomo ou íon: distribuição, prótons, nêutrons e elétrons'],
                    ['ligacao', 'ligação entre dois elementos'],
                ], 'atomo'),
                Campo.texto('elemento', 'Elemento', 'Fe'),
                Campo.texto('carga', 'Carga do íon (opcional): 2+, 3−', ''),
                Campo.numero('A', 'Número de massa A (opcional)', '56', { positivo: true }),
                Campo.texto('outro', 'Segundo elemento', 'Cl'),
            ],
        });
    }

    rotulos(valores) {
        const atomo = valores.tipo !== 'ligacao';
        return {
            tipo: 'O que fazer',
            elemento: atomo ? 'Elemento' : 'Primeiro elemento',
            carga: atomo ? 'Carga do íon (opcional): 2+, 3−' : null,
            A: atomo ? 'Número de massa A (opcional)' : null,
            outro: atomo ? null : 'Segundo elemento',
        };
    }

    formulas(valores) {
        if (valores.tipo === 'ligacao') {
            return ['Δ eletronegatividade ≥ 1,7 (ou metal com ametal): ligação iônica', 'Entre 0 e 1,7: covalente polar; 0: covalente apolar', 'Metal com metal: ligação metálica', 'Fórmula iônica: as cargas se cruzam (Al³⁺ e O²⁻ → Al₂O₃)'];
        }
        return ['Z = prótons; A = Z + nêutrons', 'Átomo neutro: elétrons = Z; íon: elétrons = Z − carga', 'Diagrama de Pauling: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p', 'Cabem: s = 2, p = 6, d = 10, f = 14 elétrons'];
    }

    static lerCarga(texto) {
        const t = String(texto || '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-');
        if (!t || /^[+-]?0$/.test(t)) return 0;
        const achado = t.match(/^(\d*)([+-])$/) || t.match(/^([+-])(\d*)$/);
        if (!achado) throw new ErroEntrada('Escreva a carga assim: 2+, 3− ou 1−.');
        const [, a, b] = achado;
        const sinal = (a === '+' || a === '-') ? a : b;
        const numero = (a === '+' || a === '-') ? b : a;
        return (sinal === '-' ? -1 : 1) * Number(numero || 1);
    }

    /** Distribuição do íon: o cátion perde elétrons da camada mais externa; o ânion ganha seguindo o diagrama. */
    static distribuirIon(Z, carga) {
        if (carga <= 0) return TabelaPeriodica.distribuir(Z - carga);
        const lista = TabelaPeriodica.distribuir(Z).map(([sub, n]) => [sub, n]);
        const ordem = (sub) => Number(sub[0]) * 10 + 'spdf'.indexOf(sub[1]);
        for (let tirar = carga; tirar > 0; tirar--) {
            const alvo = lista.filter(([, n]) => n > 0).sort((a, b) => ordem(b[0]) - ordem(a[0]))[0];
            if (!alvo) throw new ErroEntrada('Esse íon ficaria com menos de zero elétrons.');
            alvo[1]--;
        }
        return lista.filter(([, n]) => n > 0).sort((a, b) => ordem(a[0]) - ordem(b[0]));
    }

    calcular(valores) {
        return valores.tipo === 'ligacao' ? this.ligacao(valores) : this.atomo(valores);
    }

    atomo(valores) {
        const f = Formatador.numero;
        const el = TabelaPeriodica.buscar(valores.elemento);
        const carga = Elemento.lerCarga(valores.carga);
        const eletrons = el.Z - carga;
        if (eletrons < 0) throw new ErroEntrada('Esse íon ficaria com menos de zero elétrons.');
        const resultado = new Resultado();
        const nomeIon = carga ? `${el.simbolo}<sup>${Math.abs(carga) > 1 ? Math.abs(carga) : ''}${carga > 0 ? '+' : '−'}</sup>` : el.simbolo;

        resultado.passo(`${el.nome} (${el.simbolo}): número atômico Z = ${el.Z}; massa atômica ≅ ${f(el.massa)} u; ${el.tipo}`, null);
        const atomo = TabelaPeriodica.distribuir(el.Z);
        resultado.passo(`Distribuição do átomo (${el.Z} elétrons): ${TabelaPeriodica.texto(atomo)}`);
        const camadas = TabelaPeriodica.camadas(atomo);
        resultado.passo(`Por camadas: ${camadas.map(([c, n]) => `${c} = ${n}`).join('; ')}`);
        const valencia = camadas[camadas.length - 1][1];
        const familia = el.Z === 1 ? 'hidrogênio' : TabelaPeriodica.FAMILIAS[el.grupo];
        const bloco = atomo[atomo.length - 1][0][1];
        const ultimo = atomo[atomo.length - 1];
        resultado.passo(`Subnível mais energético: ${ultimo[0]}<sup>${ultimo[1]}</sup> (bloco ${bloco}); camada de valência: ${camadas[camadas.length - 1][0]}, com ${valencia} elétron${valencia === 1 ? '' : 's'}`);
        const l = 'spdf'.indexOf(bloco);
        const orbitais = 2 * l + 1;
        const k = ultimo[1];
        const m = -l + ((k - 1) % orbitais);
        resultado.passo(`Números quânticos do elétron mais energético (${ultimo[0]}<sup>${k}</sup>): principal n = ${ultimo[0][0]}; secundário ℓ = ${l} (${bloco}); magnético m = ${m > 0 ? '+' : ''}${m}; spin s = ${k <= orbitais ? '−½' : '+½'}`);
        resultado.passo(`Os orbitais do subnível ${bloco} vão de m = ${-l} a ${l > 0 ? '+' : ''}${l}; pela regra de Hund, cada orbital recebe um elétron antes de receber o segundo. Convenção usada: o 1º elétron de cada orbital tem s = −½.`, null);
        const posicao = bloco === 'f'
            ? `${el.periodo}º período, ${el.periodo === 6 ? 'lantanídeos' : 'actinídeos'} (grupo 3, metais de transição interna)`
            : `${el.periodo}º período, grupo ${el.grupo}${familia ? ` (${familia})` : bloco === 'd' ? ' (metal de transição)' : ''}`;
        resultado.passo(`Posição na tabela: ${posicao}`);
        if ([24, 29, 42, 47, 79].includes(el.Z)) {
            resultado.passo('Atenção: na natureza esse elemento foge do diagrama (um elétron do s passa para o d), mas nas provas costuma valer a distribuição de Pauling.', null);
        }

        if (carga) {
            const ion = Elemento.distribuirIon(el.Z, carga);
            resultado.passo(`Íon ${nomeIon}: elétrons = Z − carga = ${el.Z} − ${Formatador.parenteses(carga)} = ${eletrons}`);
            resultado.passo(`Distribuição do íon: ${ion.length ? TabelaPeriodica.texto(ion) : 'nenhum elétron'}${carga > 0 ? ' (o cátion perde da camada mais externa)' : ''}`);
        }

        let resposta = `${nomeIon}: Z = <mark>${el.Z}</mark> &nbsp; ${TabelaPeriodica.texto(carga ? Elemento.distribuirIon(el.Z, carga) : atomo)}`;
        if (!Leitor.vazio(valores.A)) {
            const A = Leitor.inteiro(valores.A, 'Número de massa');
            if (A < el.Z) throw new ErroEntrada(`O número de massa A precisa ser pelo menos Z = ${el.Z}.`);
            resultado.passo(`Prótons = Z = ${el.Z}; nêutrons = A − Z = ${A} − ${el.Z} = ${A - el.Z}; elétrons = ${eletrons}`);
            resposta = `${nomeIon}: <mark>${el.Z}</mark> prótons, <mark>${A - el.Z}</mark> nêutrons, <mark>${eletrons}</mark> elétrons`;
            resultado.passo('Isótopos: mesmo Z; isóbaros: mesmo A; isótonos: mesmo número de nêutrons; isoeletrônicos: mesmo número de elétrons.', null);
        }
        return resultado.definirResposta(resposta);
    }

    /** Carga típica do íon pelo grupo: 1, 2, 13 → +1, +2, +3; 15, 16, 17 → −3, −2, −1. */
    static cargaTipica(el) {
        if (el.grupo === 1 || el.grupo === 2) return el.grupo;
        if (el.grupo === 13) return 3;
        if (el.grupo >= 15 && el.grupo <= 17) return el.grupo - 18;
        return null;
    }

    ligacao(valores) {
        const f = Formatador.numero;
        const a = TabelaPeriodica.buscar(valores.elemento);
        const b = TabelaPeriodica.buscar(valores.outro);
        const resultado = new Resultado();
        if (TabelaPeriodica.GASES_NOBRES.has(a.simbolo) || TabelaPeriodica.GASES_NOBRES.has(b.simbolo)) {
            throw new ErroEntrada('Gases nobres já são estáveis e quase não fazem ligações.');
        }
        resultado.passo(`${a.nome} (${a.simbolo}): ${a.tipo}, eletronegatividade ${a.eletronegatividade ?? '?'}; ${b.nome} (${b.simbolo}): ${b.tipo}, eletronegatividade ${b.eletronegatividade ?? '?'}`, null);

        let tipo;
        if (a.metal && b.metal) {
            tipo = 'metálica';
            resultado.passo('Metal com metal: os elétrons ficam livres num “mar de elétrons” (ligação metálica).', null);
        } else {
            if (a.eletronegatividade == null || b.eletronegatividade == null) throw new ErroEntrada('Não há eletronegatividade conhecida para um desses elementos.');
            const delta = Math.abs(a.eletronegatividade - b.eletronegatividade);
            resultado.passo(`Δ = |${f(a.eletronegatividade)} − ${f(b.eletronegatividade)}| = ${f(delta)}`);
            if (delta >= 1.7 || a.metal !== b.metal) tipo = 'iônica';
            else if (delta === 0) tipo = 'covalente apolar';
            else tipo = 'covalente polar';
            resultado.passo(tipo === 'iônica'
                ? 'Metal com ametal (ou diferença grande): um elemento doa elétrons e o outro recebe.'
                : 'Os dois são ametais (ou semimetais): compartilham pares de elétrons.', null);
            if (tipo !== 'iônica' && delta > 0) {
                const negativo = a.eletronegatividade > b.eletronegatividade ? a : b;
                resultado.passo(`O polo negativo (δ−) fica no ${negativo.simbolo}, que é mais eletronegativo.`, null);
            }
        }

        let resposta = `Ligação <mark>${tipo}</mark>`;
        if (tipo === 'iônica') {
            const [cation, anion] = a.eletronegatividade < b.eletronegatividade ? [a, b] : [b, a];
            const cc = Elemento.cargaTipica(cation);
            const ca = Elemento.cargaTipica(anion);
            if (cc > 0 && ca < 0) {
                const m = Matematica.mmc(cc, -ca);
                const x = m / cc;
                const y = m / -ca;
                const formula = `${cation.simbolo}${x > 1 ? x : ''}${anion.simbolo}${y > 1 ? y : ''}`;
                resultado
                    .passo(`Cargas: ${cation.simbolo}<sup>${cc > 1 ? cc : ''}+</sup> (grupo ${cation.grupo}) e ${anion.simbolo}<sup>${-ca > 1 ? -ca : ''}−</sup> (grupo ${anion.grupo})`)
                    .passo(`Cruzando as cargas (e simplificando): ${FormulaQuimica.html(formula)}`);
                resposta += ` &nbsp; fórmula <mark>${FormulaQuimica.html(formula)}</mark>`;
            }
        }
        return resultado.definirResposta(resposta);
    }
}
