const express = require('express');
const cors = require('cors');
const pool = require('./db'); //Importa a conexão criada em db.js
const multer = require('multer'); //Importa a biblioteca para lidar com uploads
const path = require('path'); //Bilioteca nativa do node para lidar com caminhos de pasta

const app = express();

app.use(cors());
app.use(express.json()); //Permite que o Node entenda dados em JSON
app.use(express.urlencoded({ extended: true })); // Middleware para entender dados vindos de formulários padrão (opcional, mas recomendado)

//CONFIGURAÇÃO DO MULTER: Onde e como salvar as fotos das capas
const storage = multer.diskStorage ({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); //Define que as fotos vãp para a pasta 'uploads'
    },
    filename: (req, file, cb) => {
        //Cria um nome único usando a data atual + nome original para não sobrescrever arquivos
        const nomeArquivo = Date.now() + '-' + file.originalname;
        cb(null, nomeArquivo);
    }
});

const upload = multer({ storage: storage }); //Ativa a configuração de armazenamento

//ROTA PARA CADASTRAR LIVROS
app.post('/cadastrar-livro', upload.single('capa'), async (req, res) => {
    //req.body contém os textos; req.file contém a foto
    const { titulo, autor, isbn, categoria } = req.body;
    const capa_url = req.file ? req.file.filename : null; //Pega o nome do arquivo salvo

    try {
        //O comando SQL 'INSERT' coloca os dados na tabela que criei no pgAdmin
        const novoLivro = await pool.query(
            'INSERT INTO livros (titulo, autor, isbn, categoria, capa_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [titulo, autor, isbn, categoria, capa_url] //Os '$' evitam ataques de hackers (SQL Injection)
        );

        res.json({ mensagem: 'Livro cadastrado com sucesso!', livro: novoLivro.rows[0] });
    } catch (err) {
        console.error("Erro ao inserir no banco:", err.message);
        res.status(500).json({ mensagem: 'Erro ao cadastrar livro.' });
    }
});

//FAZ A PASTA 'UPLOADS' SER ACESSÍVEL PELO NAVEGADOR (Para ver as capas depois)
app.use('/uploads', express.static('uploads'));

app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor rodando em https://127.0.0.1:3000');
});

//ROTA DE LOGIN
app.post('/login', async (req, res) => {
    const { email, senha } = req.body;
    console.log("Tentativa de login para:", email); // Isso vai aparecer no terminal do VS Code

    try {
        // Busca o usuário. Certifique-se que o nome da tabela é 'usuarios'
        const resultado = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);

        if (resultado.rows.length === 0) {
            console.log("Usuário não encontrado no banco.");
            return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
        }

        const usuario = resultado.rows[0];

        if (usuario.senha === senha) {
            console.log("Login realizado com sucesso para:", email);
            return res.json({ 
                mensagem: 'Login realizado!', 
                nivel_acesso: usuario.nivel_acesso 
            });
        } else {
            console.log("Senha incorreta.");
            return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
        }

    } catch (err) {
        console.error("ERRO DETALHADO NO SERVIDOR:", err.message); // Verifique o terminal do VS Code após o erro!
        res.status(500).json({ mensagem: 'Erro interno no servidor.', detalhe: err.message });
    }
});

// Força o servidor a rodar especificamente no IP 0.0.0.0 (todos as interfaces)
app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor rodando em http://127.0.0.1:3000');
});

//ROTA PARA BUSCAR TODOS OS LIVROS
app.get('/livros', async (req, res) => {
    //1.Pegar o termo de busca que vem da URL (ex: ?busca=harry)
    const { busca } = req.query;

    try {
        let consultaSql = 'SELECT * FROM livros';
        let parametros = [];

        //2.Se o usuário digitou algo na busca, mudamos o comando SQL
        if (busca) {
            //O 'ILIKE' busca sem diferenciar maiúsculos de minúsculos
            // O '%' serve para achar a palavra em qualquer lugar do texto
            consultaSql += ' WHERE titulo ILIKE $1 OR autor ILIKE $1 ORDER BY id DESC';
            parametros = [`%${busca}%`];
        } else {
            consultaSql += ' ORDER BY id DESC';
        }

        const resultado = await pool.query(consultaSql, parametros);
        res.json(resultado.rows);
    }catch (err) {
        console.error("Erro na busca:", err.message);
        res.status(500).json({ mensagem: 'Erro ao buscar livros.' });
    }
});

//ROTA PARA BUSCAR UM LIVRO ESPECÍFICO PELO ID
app.get('/livro/:id', async (req, res) => {
    const { id } = req.params; //Pega o ID que vem na URL (ex: /livro/5)
    try {
        const resultado = await pool.query('SELECT * FROM livros WHERE id = $1', [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: 'Livro não encontrado' });
        }
        res.json(resultado.rows[0]); //Retorna apenas o livro encontrado
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ mensagem: 'Erro no servidor' });
    }
});

//ROTA DE CADASTRO DE USUÁRIO
app.post('/registrar', async (req, res) => {
    const { nome, email, senha } = req.body;

    try {
        //Inserção do usuário incluindo o nível_acesso padrão
        const novoUsuario = await pool.query(
            'INSERT INTO usuarios (nome, email, senha, nivel_acesso) VALUES ($1, $2, $3, $4) RETURNING *',
            [nome ,email, senha, 'leitor'] //Define todo novo cadastro como 'leitor'
        );

        res.status(201).json({ mensagem: "Usuário cadastrado com sucesso!", usuario: novoUsuario.rows[0] });
    } catch (err) {
        if (err.code == '23505') {
            return res.status(400).json({ mensagem: "Este e-mail já está cadastrado." });
        }
        console.error(err.message);
        res.status(500).json({ mensagem: "Erro ao registrar usuário." });
    }
});

//ROTA PARA ATULIZAR O STATUS DO LIVRO NO PAINEL ADMIN
app.patch('/livros/:id/status', async (req, res) => {
    const { id } = req.params;
    const { novoStatus } = req.body; //Recebe 'Disponível' ou 'Emprestado'
    
    try {
        //Executa o comando no banco de dados
        const resultado = await pool.query(
            'UPDATE livros SET status = $1 WHERE id = $2 RETURNING *',
            [novoStatus, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: "Livro não encontrado." });
        }

        console.log(`Livro ${id} atualizado para: ${novoStatus}`);
        res.json({ mensagem: "Status atualizado com sucesso!", livro: resultado.rows[0] });

    } catch (err) {
        console.error("Erro ao atualiar status no banco:", err.message);
        res.status(500).json({ mensagem: "Erro interno no servidor." });
    }
});