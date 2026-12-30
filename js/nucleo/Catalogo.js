/**
 * Guarda todos os conteúdos disponíveis e permite buscar e filtrar.
 */
class Catalogo {
    constructor() {
        this.conteudos = new Map();
    }

    registrar(...conteudos) {
        for (const conteudo of conteudos) {
            if (!(conteudo instanceof Conteudo)) {
                throw new Error('Só é possível registrar objetos que herdam de Conteudo.');
            }
            this.conteudos.set(conteudo.id, conteudo);
        }
        return this;
    }

    /** Endereços antigos de conteúdos que mudaram de nome, para links salvos continuarem abrindo. */
    static APELIDOS = {
        'grafico-barras': 'graficos',
    };

    buscar(id) {
        return this.conteudos.get(Catalogo.APELIDOS[id] || id) || null;
    }

    /** Filtra por matéria, por nível (0 = todos) e por texto de busca. */
    filtrar(area = Area.PADRAO, nivel = 0, termo = '') {
        return [...this.conteudos.values()].filter((conteudo) => {
            if (conteudo.area !== area) return false;
            const nivelOk = !nivel || conteudo.nivel === nivel || (nivel < 10 && Math.floor(conteudo.nivel / 10) === nivel);
            const buscaOk = conteudo.combinaCom(termo);
            return nivelOk && buscaOk;
        });
    }
}
