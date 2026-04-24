// 1. Selecionar o formulário pelo ID que defini no HTML
const form = document.getElementById('formCadastroLivro');

// 2. Criação do ouvinte que espera o clique no botão de cadastrar
form.addEventListener('submit', async (e) => {
    e.preventDefault(); //Evita que a página recarregue e limpe os dados antes da hora

    // 3. O FormData é um objeto especial que empacota TEXTOS e ARQUIVOS (a foto)
    //Ele lê automaticamente todos os campos que tem o atributo 'name' no HTML
    const formData = new FormData(form);

    try {
        //4. Fazemos a requisição para a rota que criei no app.js
        const resposta = await fetch('http://127.0.0.1:3000/cadastrar-livro', {
            method: 'POST',
            body: formData //Envia o pacote completo para o Node
        });

        //5. Transformo a resposta do servidor em um objeto que o JS entenda
        const dados = await resposta.json();

        if (resposta.ok) {
            alert(dados.mensagem); //"Livro cadastrado com sucesso!"
            form.reset(); //Limpa todos os campos para o próximo livro
        } else {
            alert('Erro: ' + dados.mensagem);
        }
    } catch (erro) {
        console.error('Erro ao conectar com o servidor:', erro);
        alert('O servidor está desligado ou houve um erro de rede.')
    }
});