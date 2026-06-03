const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

app.use(express.static(path.join(__dirname)));

// CONEXÃO COM O BANCO DE DADOS DA AZURE
const db = mysql.createConnection({
    host: 'mysql-server-davi.mysql.database.azure.com', 
    user: 'azureuser',       
    password: 'prova@p2', 
    database: 'db_davi',
    port: 3306,
    ssl: {
        rejectUnauthorized: false
    }
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL da Azure:', err);
        return;
    }
    console.log('Conectado com sucesso ao banco de dados db_davi na Azure!');
});

app.post('/api/alunos', async (req, res) => {
    const { nome_complete, usuario_acesso, senha_hash, email_aluno, observacao } = req.body;

    if (!nome_complete || !usuario_acesso || !senha_hash || !email_aluno) {
        return res.status(400).json({ erro: 'Todos os campos obrigatórios devem ser preenchidos.' });
    }

    try {
        const hash = await bcrypt.hash(senha_hash, 10);
        const query = `INSERT INTO alunos (nome_complete, usuario_acesso, senha_hash, email_aluno, observacao) VALUES (?, ?, ?, ?, ?)`;
        
        db.execute(query, [nome_complete, usuario_acesso, hash, email_aluno, observacao || null], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ erro: 'Usuário de acesso ou E-mail já cadastrado.' });
                }
                console.error(err);
                return res.status(500).json({ erro: 'Erro ao salvar os dados no banco Azure.' });
            }
            return res.status(201).json({ mensagem: 'Aluno cadastrado com sucesso!' });
        });
    } catch (error) {
        return res.status(500).json({ erro: 'Erro no processamento interno dos dados.' });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Servidor ativo na porta ${PORT}`);
});