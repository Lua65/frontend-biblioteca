
import { useState, useEffect } from "react";

function CadastroLivros() {
    const [titulo, setTitulo] = useState("");
    const [autor, setAutor] = useState("");
    const [anoPublicacao, setAnoPublicacao] = useState("");
    const [livros, setLivros] = useState([]);
    const [idEdicao, setIdEdicao] = useState(null);

    const url = "http://localhost:9090/livros";

    // GET - Busca os livros ao abrir a tela
    async function listar() {
        const resposta = await fetch(url);
        const dados = await resposta.json();
        setLivros(dados);
    }

    useEffect(() => {
        listar();
    }, []);

    // POST - Cadastra um novo livro
    async function cadastrar() {
        const novoLivro = {
            titulo: titulo.trim(),
            autor: autor.trim(),
            anoPublicacao: Number(anoPublicacao)
        };

        const resposta = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoLivro)
        });

        const livroSalvo = await resposta.json();
        setLivros((anteriores) => [...anteriores, livroSalvo]);
    }

    // Habilita a edição
    function habilitarEdicao(livro) {
        setTitulo(livro.titulo);
        setAutor(livro.autor);
        setAnoPublicacao(String(livro.anoPublicacao));
        setIdEdicao(livro.id);
    }

    // PUT - Edita um livro
    async function editar() {
        const livroAtualizado = {
            titulo: titulo.trim(),
            autor: autor.trim(),
            anoPublicacao: Number(anoPublicacao)
        };

        const resposta = await fetch(`${url}/${idEdicao}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(livroAtualizado)
        });

        const livroSalvo = await resposta.json();

        setLivros((anteriores) =>
            anteriores.map((livro) =>
                livro.id === idEdicao ? livroSalvo : livro
            )
        );
    }

    // DELETE - Remove um livro pelo ID
    async function remover(id) {
        await fetch(`${url}/${id}`, {
            method: "DELETE"
        });

        setLivros((anteriores) =>
            anteriores.filter((livro) => livro.id !== id)
        );

        if (id === idEdicao) {
            limpar();
        }
    }

    // Limpa os campos
    function limpar() {
        setTitulo("");
        setAutor("");
        setAnoPublicacao("");
        setIdEdicao(null);
    }

    // Salvar - Cadastra ou edita
    async function salvar() {
        if (
            titulo.trim() === "" ||
            autor.trim() === "" ||
            anoPublicacao === ""
        ) {
            return;
        }

        if (
            !Number.isInteger(Number(anoPublicacao)) ||
            Number(anoPublicacao) <= 0
        ) {
            return;
        }

        if (idEdicao === null) {
            await cadastrar();
        } else {
            await editar();
        }

        limpar();
    }

    // Tela
    return (
        <section>
            <h1>Cadastro de livros</h1>

            <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título do livro"
            />

            <input
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Autor"
            />

            <input
                type="number"
                value={anoPublicacao}
                onChange={(e) => setAnoPublicacao(e.target.value)}
                placeholder="Ano de publicação"
            />

            <button onClick={salvar}>Salvar</button>

            {idEdicao !== null && (
                <button onClick={limpar}>
                    Cancelar edição
                </button>
            )}

            <ul>
                {livros.map((livro) => (
                    <li key={livro.id}>
                        {livro.titulo} - {livro.autor} ({livro.anoPublicacao})

                        <button onClick={() => remover(livro.id)}>
                            Remover
                        </button>

                        <button onClick={() => habilitarEdicao(livro)}>
                            Alterar
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default CadastroLivros;
