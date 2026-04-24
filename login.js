console.log("O arquivo login.js foi carregado com sucesso!");

const form = document.getElementById('formLogin');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    try {
        //Envia os dados para o servidor Node na porta 3000
        const resposta = await fetch('http://127.0.0.1:3000/login', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({email, senha })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            alert(dados.mensagem);

            // 1. Salva no navegador que o login deu certo
            localStorage.setItem('usuarioLogado', 'true');

            // 2. Decide para onde enviar baseado no nível de acesso do banco
            if (dados.nivel_acesso === 'admin') {
            // Se for admin, vai para o painel de funcionário
            window.location.href = 'painel-funcionario.html';
                } else {
            // Se for usuário comum, vai para a home
            window.location.href = 'home.html';
        }
        } else {
            alert(dados.mensagem); //Exibe "Senha incorreta" ou "Usuário não encontrado"
        }
    } catch (erro) {
        console.error('Erro ao conectar com o servidor:', erro);
        alert('O servidor está desligado ou houve um erro de conexão.');
    }
});

const btnMostrarSenha = document.getElementById('btn-mostrar-senha');
const inputSenha = document.getElementById('senha');

btnMostrarSenha.addEventListener('click', () => {
    // Se o tipo for password, muda para text. Se não, volta para password
    if (inputSenha.getAttribute('type') === 'password') {
        inputSenha.setAttribute('type', 'text');
        btnMostrarSenha.innerText = '🙈';
    }else {
        inputSenha.setAttribute('type', 'password');
        btnMostrarSenha.innerText = '👁️';
    }
});