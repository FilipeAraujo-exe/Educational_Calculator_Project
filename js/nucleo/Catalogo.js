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

    buscar(id) {
        return this.conteudos.get(id) || null;
    }

    /** Filtra por nível (0 = todos) e por texto de busca. */
    filtrar(nivel = 0, termo = '') {
        return [...this.conteudos.values()].filter((conteudo) => {
            const nivelOk = !nivel || conteudo.nivel === nivel;
            const buscaOk = conteudo.combinaCom(termo);
            return nivelOk && buscaOk;
        });
    }
}
