async function carregarDetalhesLivro() {
    //1. Pega o ID da URL (ex: ?id=5)
    const urlParams = new URLSearchParams(window.location.search);
    const idLivro = urlParams.get('id');

    if (!idLivro) return;

    try {
        //2.Busca os dados desse livro no servidor
        const resposta = await fetch(`http://127.0.0.1:3000/livro/${idLivro}`);
        const livro = await resposta.json();
        
        //Preenchendo os campos com os nomes das colunas do banco de dados
        document.getElementById('detalhe-titulo').innerText = livro.titulo;
        document.getElementById('detalhe-autor').innerText = `Autor: ${livro.autor}`;
        document.getElementById('detalhe-isbn').innerText = `ISBN: ${livro.isbn || 'N/A'}`;
        document.getElementById('detalhe-sinopse').innerText = livro.sinopse || 'Sem descrição disponível.'
        document.getElementById('detalhe-capa').src = `http://127.0.0.1:3000/uploads/${livro.capa_url}`;
   
        //Detalhes da lista
        document.getElementById('detalhe-genero').innerText = livro.genero || 'Geral';
        document.getElementById('detalhe-paginas').innerText = livro.paginas || '--';
        document.getElementById('detalhe-ano').innerText = livro.ano_publicacao || '--';

        //Lógica de Status
        const statusElement = document.getElementById('detalhe-status');
        if (livro.status) {
            statusElement.innerText = "Disponível para Empréstimo";
            statusElement.style.color = "green";
        } else {
            statusElement.innerText = "Emprestado"
            statusElement.style.color = "red"
        }

    } catch (erro) {
        console.error("Erro ao carregar detalhes:", erro);
        document.getElementById('detalhe-titulo').innerText = "Erro ao carregar livro.";
    }
}

carregarDetalhesLivro();