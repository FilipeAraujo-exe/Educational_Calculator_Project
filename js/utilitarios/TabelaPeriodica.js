/**
 * Tabela periódica: nome, massa atômica e eletronegatividade (Pauling) dos 118 elementos,
 * e a distribuição eletrônica pelo diagrama de Linus Pauling.
 * Também completa as massas de FormulaQuimica com os elementos que faltavam.
 */
class TabelaPeriodica {
    static SIMBOLOS = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr '
        + 'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu '
        + 'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr '
        + 'Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');

    static NOMES = ('Hidrogênio Hélio Lítio Berílio Boro Carbono Nitrogênio Oxigênio Flúor Neônio Sódio Magnésio Alumínio Silício Fósforo '
        + 'Enxofre Cloro Argônio Potássio Cálcio Escândio Titânio Vanádio Cromo Manganês Ferro Cobalto Níquel Cobre Zinco Gálio Germânio '
        + 'Arsênio Selênio Bromo Criptônio Rubídio Estrôncio Ítrio Zircônio Nióbio Molibdênio Tecnécio Rutênio Ródio Paládio Prata Cádmio '
        + 'Índio Estanho Antimônio Telúrio Iodo Xenônio Césio Bário Lantânio Cério Praseodímio Neodímio Promécio Samário Európio Gadolínio '
        + 'Térbio Disprósio Hólmio Érbio Túlio Itérbio Lutécio Háfnio Tântalo Tungstênio Rênio Ósmio Irídio Platina Ouro Mercúrio Tálio '
        + 'Chumbo Bismuto Polônio Astato Radônio Frâncio Rádio Actínio Tório Protactínio Urânio Netúnio Plutônio Amerício Cúrio Berquélio '
        + 'Califórnio Einstênio Férmio Mendelévio Nobélio Laurêncio Rutherfórdio Dúbnio Seabórgio Bóhrio Hássio Meitnério Darmstádtio '
        + 'Roentgênio Copernício Nihônio Fleróvio Moscóvio Livermório Tenesso Oganessônio').split(' ');

    static MASSAS = [1, 4, 6.9, 9, 10.8, 12, 14, 16, 19, 20.2, 23, 24.3, 27, 28.1, 31, 32.1, 35.5, 39.9, 39.1, 40.1, 45, 47.9, 50.9, 52,
        54.9, 55.8, 58.9, 58.7, 63.5, 65.4, 69.7, 72.6, 74.9, 79, 79.9, 83.8, 85.5, 87.6, 88.9, 91.2, 92.9, 96, 98, 101.1, 102.9, 106.4,
        107.9, 112.4, 114.8, 118.7, 121.8, 127.6, 126.9, 131.3, 132.9, 137.3, 138.9, 140.1, 140.9, 144.2, 145, 150.4, 152, 157.3, 158.9,
        162.5, 164.9, 167.3, 168.9, 173, 175, 178.5, 180.9, 183.8, 186.2, 190.2, 192.2, 195.1, 197, 200.6, 204.4, 207.2, 209, 209, 210,
        222, 223, 226, 227, 232, 231, 238, 237, 244, 243, 247, 247, 251, 252, 257, 258, 259, 266, 267, 268, 269, 270, 277, 278, 281, 282,
        285, 286, 289, 290, 293, 294, 294];

    /** Eletronegatividade de Pauling (null: gás nobre leve ou sem valor medido). */
    static ELETRONEGATIVIDADE = [2.2, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.9, 2.19, 2.58, 3.16, null,
        0.82, 1, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.9, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3, 0.82, 0.95, 1.22, 1.33, 1.6,
        2.16, 1.9, 2.2, 2.28, 2.2, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, 2.6, 0.79, 0.89, 1.1, 1.12, 1.13, 1.14, 1.13, 1.17, 1.2, 1.2,
        1.1, 1.22, 1.23, 1.24, 1.25, 1.1, 1.27, 1.3, 1.5, 2.36, 1.9, 2.2, 2.2, 2.28, 2.54, 2, 1.62, 1.87, 2.02, 2, 2.2, 2.2, 0.7, 0.9,
        1.1, 1.3, 1.5, 1.38, 1.36, 1.28, 1.13, 1.28, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3];

    static AMETAIS = new Set(['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I', 'At']);
    static GASES_NOBRES = new Set(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og']);
    static SEMIMETAIS = new Set(['B', 'Si', 'Ge', 'As', 'Sb', 'Te', 'Po']);

    /** Ordem do diagrama de Linus Pauling. */
    static SUBNIVEIS = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
    static CABE = { s: 2, p: 6, d: 10, f: 14 };
    static CAMADAS = 'KLMNOPQ';

    static FAMILIAS = {
        1: 'metais alcalinos', 2: 'metais alcalinoterrosos', 13: 'família do boro', 14: 'família do carbono',
        15: 'família do nitrogênio', 16: 'calcogênios', 17: 'halogênios', 18: 'gases nobres',
    };

    /** Busca por símbolo (Fe), nome (ferro) ou número atômico (26). */
    static buscar(texto) {
        const t = String(texto || '').trim();
        if (!t) throw new ErroEntrada('Digite o símbolo (Fe), o nome (ferro) ou o número atômico (26).');
        let i;
        if (/^\d+$/.test(t)) i = Number(t) - 1;
        else {
            const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            i = TabelaPeriodica.SIMBOLOS.findIndex((s) => s.toLowerCase() === t.toLowerCase());
            if (i < 0) i = TabelaPeriodica.NOMES.findIndex((n) => simples(n) === simples(t));
        }
        if (!(i >= 0 && i < 118)) throw new ErroEntrada(`Não achei o elemento “${t}”. Use o símbolo (Na), o nome (sódio) ou o número atômico (1 a 118).`);
        return TabelaPeriodica.elemento(i + 1);
    }

    static elemento(Z) {
        const simbolo = TabelaPeriodica.SIMBOLOS[Z - 1];
        const distribuicao = TabelaPeriodica.distribuir(Z);
        const { periodo, grupo } = TabelaPeriodica.posicao(Z, distribuicao);
        let tipo = 'metal';
        if (TabelaPeriodica.GASES_NOBRES.has(simbolo)) tipo = 'gás nobre';
        else if (simbolo === 'H') tipo = 'hidrogênio (não metal, mas fica no grupo 1)';
        else if (TabelaPeriodica.AMETAIS.has(simbolo)) tipo = 'ametal';
        else if (TabelaPeriodica.SEMIMETAIS.has(simbolo)) tipo = 'semimetal';
        return {
            Z,
            simbolo,
            nome: TabelaPeriodica.NOMES[Z - 1],
            massa: FormulaQuimica.MASSAS[simbolo] ?? TabelaPeriodica.MASSAS[Z - 1],
            eletronegatividade: TabelaPeriodica.ELETRONEGATIVIDADE[Z - 1] ?? null,
            distribuicao,
            periodo,
            grupo,
            tipo,
            metal: tipo === 'metal',
        };
    }

    /** Distribuição de n elétrons pelo diagrama de Pauling: [['1s', 2], ['2s', 2], ...]. */
    static distribuir(eletrons) {
        const lista = [];
        let resto = eletrons;
        for (const sub of TabelaPeriodica.SUBNIVEIS) {
            if (resto <= 0) break;
            const n = Math.min(resto, TabelaPeriodica.CABE[sub[1]]);
            lista.push([sub, n]);
            resto -= n;
        }
        return lista;
    }

    /** Elétrons por camada (K, L, M...). */
    static camadas(distribuicao) {
        const porCamada = [];
        for (const [sub, n] of distribuicao) {
            const camada = Number(sub[0]) - 1;
            porCamada[camada] = (porCamada[camada] || 0) + n;
        }
        return [...porCamada].map((n, i) => [TabelaPeriodica.CAMADAS[i], n || 0]);
    }

    static posicao(Z, distribuicao) {
        const periodo = Math.max(...distribuicao.map(([sub]) => Number(sub[0])));
        const [ultimo, n] = distribuicao[distribuicao.length - 1];
        const letra = ultimo[1];
        let grupo;
        if (Z === 2) grupo = 18;
        else if (letra === 's') grupo = n;
        else if (letra === 'p') grupo = 12 + n;
        else if (letra === 'd') grupo = 2 + n;
        else grupo = 3;
        return { periodo, grupo };
    }

    static texto(distribuicao) {
        return distribuicao.map(([sub, n]) => `${sub}<sup>${n}</sup>`).join(' ');
    }
}

for (const [i, simbolo] of TabelaPeriodica.SIMBOLOS.entries()) {
    if (!(simbolo in FormulaQuimica.MASSAS)) FormulaQuimica.MASSAS[simbolo] = TabelaPeriodica.MASSAS[i];
}
