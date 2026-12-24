/**
 * Desenha contas armadas, como no caderno (números inteiros e não negativos).
 * O resultado é um bloco <pre class="armada"> com fonte de largura fixa,
 * para que unidade fique embaixo de unidade, dezena embaixo de dezena...
 */
class ContaArmada {
    static bloco(linhas) {
        return `<pre class="armada">${linhas.join('\n')}</pre>`;
    }

    static traco(largura) {
        return '─'.repeat(largura);
    }

    /** Pode armar? Só inteiros não negativos e de tamanho razoável. */
    static podeArmar(...numeros) {
        return numeros.every((n) => Number.isInteger(n) && n >= 0 && n < 1e12);
    }

    /**
     *     347
     *   +  23
     *   ─────
     *     370
     */
    static adicao(a, b) {
        const resultado = String(a + b);
        const largura = Math.max(String(a).length, String(b).length, resultado.length) + 2;
        return ContaArmada.bloco([
            String(a).padStart(largura),
            '+ ' + String(b).padStart(largura - 2),
            ContaArmada.traco(largura),
            resultado.padStart(largura),
        ]);
    }

    static subtracao(a, b) {
        const resultado = String(a - b);
        const largura = Math.max(String(a).length, String(b).length, resultado.length) + 2;
        return ContaArmada.bloco([
            String(a).padStart(largura),
            '- ' + String(b).padStart(largura - 2),
            ContaArmada.traco(largura),
            resultado.padStart(largura),
        ]);
    }

    /**
     *     347
     *   ×  23
     *   ─────
     *    1041
     *   +694
     *   ─────
     *    7981
     */
    static multiplicacao(a, b) {
        const A = String(a);
        const B = String(b);
        const resultado = String(a * b);

        // Um produto parcial para cada algarismo de b, deslocado uma casa para a esquerda.
        const parciais = [...B].reverse().map((algarismo, casa) => String(a * Number(algarismo)) + ' '.repeat(casa));
        const largura = Math.max(A.length + 2, B.length + 2, resultado.length + 1, ...parciais.map((p) => p.length + 2));

        const linhas = [
            A.padStart(largura),
            '× ' + B.padStart(largura - 2),
            ContaArmada.traco(largura),
        ];

        if (parciais.length > 1) {
            parciais.forEach((parcial, i) => {
                const ultimo = i === parciais.length - 1;
                linhas.push(ultimo ? '+' + parcial.padStart(largura - 1) : parcial.padStart(largura));
            });
            linhas.push(ContaArmada.traco(largura));
        }

        linhas.push(resultado.padStart(largura));
        return ContaArmada.bloco(linhas);
    }

    /**
     * Método da chave:
     *    347 │ 23
     *   -23  └───
     *    117   15
     *   -115
     *      2
     */
    static divisao(a, b) {
        const D = String(a);
        const passos = [];
        let atual = 0;
        let quociente = '';

        for (let i = 0; i < D.length; i++) {
            atual = atual * 10 + Number(D[i]);
            // Ainda não dá para dividir: junta mais um algarismo.
            if (quociente === '' && atual < b && i < D.length - 1) continue;

            const q = Math.floor(atual / b);
            const produto = q * b;
            const resto = atual - produto;
            const proximo = i < D.length - 1 ? D[i + 1] : '';
            quociente += q;

            passos.push({ texto: '-' + produto, fim: i });
            passos.push({ texto: String(resto) + proximo, fim: proximo ? i + 1 : i });
            atual = resto;
        }

        // Escreve o texto com o último algarismo embaixo da coluna "fim" do dividendo.
        const largura = D.length + 1;
        const esquerda = (texto, fim) => (' '.repeat(Math.max(fim + 2 - texto.length, 0)) + texto).padEnd(largura);
        const chave = Math.max(String(b).length, quociente.length) + 1;

        const linhas = [esquerda(D, D.length - 1) + ' │ ' + b];
        passos.forEach((passo, k) => {
            let linha = esquerda(passo.texto, passo.fim);
            if (k === 0) linha += ' └' + ContaArmada.traco(chave);
            if (k === 1) linha += '   ' + quociente;
            linhas.push(linha);
        });

        return ContaArmada.bloco(linhas);
    }
}
