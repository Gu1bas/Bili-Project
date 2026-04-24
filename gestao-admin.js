async function carregarLivrosParaGestao() {
    try {
        const resposta = await fetch('http://127.0.0.1:3000/livros');
        const livros = await resposta.json();

        const tabela = document.getElementById('corpo-tabela-admin');
        tabela.innerHTML = ''; //Limpa a tabela antes de carregar

        livros.forEach(livro => {
            const tr = document.createElement('tr');

            //Definimos a cor da badge baseada no status
            const classeStatus = livro.status === 'Disponível' ? 'disponivel' : 'emprestado';
            const textoBotao = livro.status === 'Disponível' ? 'Marcar como Emprestado' : 'Marcar como Disponível';

            tr.innerHTML = `
            <td>${livro.titulo}</td>
            <td>${livro.autor}</td>
            <td><span class="status-badge ${classeStatus}">${livro.status}</span></td>
            <td>
                <button class="btn-status" onclick="alternarStatus(${livro.id}, '${livro.status}')">
                    ${textoBotao}
                </button>
            </td>
            `;
            tabela.appendChild(tr);
        });
    } catch (erro) {
        console.error("Erro ao carregar gestão:", erro);
    }
}

//Função para atualizar o status no banco de dados
async function alternarStatus(id, statusAtual) {
    const novoStatus = statusAtual === 'Disponível' ? 'Emprestado' : 'Disponível';

    try {
        const resposta = await fetch(`http://127.0.0.1:3000/livros/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ novoStatus })
        });

        if (resposta.ok) {
            carregarLivrosParaGestao(); //Recarrega a tabela após atualizar
        }
    } catch (erro) {
        console.error("Erro ao atualizar status:", erro);
    }
}

//Inicia a carga ao abrir o painel
carregarLivrosParaGestao();