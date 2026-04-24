const formRegistro = document.getElementById('formRegistro');

formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const dados = {
        nome: document.getElementById('nome').value,
        email: document.getElementById('email').value,
        senha: document.getElementById('senha').value
    };

    const resposta = await fetch('http://127.0.0.1:3000/registrar', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify(dados) //Transforma o objeto JS em texto Json
    });

    const resultado = await resposta.json();
    alert(resultado.mensagem);

    if (resposta.ok) {
        window.location.href = 'login.html'; //Redireciona para o login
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