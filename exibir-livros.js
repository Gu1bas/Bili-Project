 // 1. Unificamos em uma única função que aceita um termo de busca opcional
async function carregarLivrosNoSite(termo = '') {
    try {
        // Define a URL: se tiver busca, adiciona o parâmetro ?busca=
        const url = termo 
            ? `http://127.0.0.1:3000/livros?busca=${termo}` 
            : 'http://127.0.0.1:3000/livros';

        const resposta = await fetch(url);
        const livros = await resposta.json();

        const container = document.getElementById('container-livros');
        container.innerHTML = '';

        //1. Verificação se a lista de livros está vazia
        if (livros.length === 0) {
            //Se não houver livros, exibimos uma mensagem de aviso
            container.innerHTML = `
                <div class="busca-vazia">
                    <p>Nenhum livro encontrado com esse termo. 😕</p>
                    <button onclick="carregarLivrosNoSite()" class="btn-limpar">Ver todo o acervo</button>
                </div>
            `;
            return; //Para o código aqui e não tenta rodar o forEach
        }

        //2.Se houver livros, o código continua e desenha os cards normalmente

        // 2. Construção dos cards (O motor que desenha na tela)
        livros.forEach(livro => {
            const article = document.createElement('article');
            article.classList.add('card-livro');

            article.innerHTML = `
                <a href="ficha-do-livro.html?id=${livro.id}">
                    <div class="capa-placeholder">
                        <img src="http://127.0.0.1:3000/uploads/${livro.capa_url}" alt="${livro.titulo}">
                        <span class="icone-livro">📖</span>
                    </div>
                    <p class="titulo-livro">${livro.titulo}</p>
                </a>   
            `;
            container.appendChild(article);
        });
    } catch (erro) {
        console.error("Erro ao carregar livros:", erro);
    }
}

// 3. Roda a função pela primeira vez (sem busca) ao abrir a página
carregarLivrosNoSite();

// 4. Lógica do Formulário de Busca
const formBusca = document.getElementById('formBuscaInterna');
const campoBusca = document.getElementById('inputBuscaInterna');

if (formBusca) {
    formBusca.addEventListener('submit', async (e) => {
        e.preventDefault();
        const termo = campoBusca.value; 
        
        // Chama a mesma função de cima, mas agora com o filtro
        carregarLivrosNoSite(termo);
    });
}