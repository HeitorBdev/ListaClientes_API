const nomeDigitado = document.getElementById("nome");
const emailDigitado = document.getElementById("email");

const lista = document.getElementById("listaClientes");

const btnCadastrar = document.getElementById("cadastrar");
let btnAtualizar = document.getElementById("atualizar");
const btnListar = document.getElementById("listarClientes");

let clienteAtualizadoID = null;  //Guarda o ID do cliente que está sendo atualizado


// Criando Cliente
function criarCliente(){
    if (nomeDigitado.value.trim() === '' || emailDigitado.value.trim() === '') {
        alert('Por favor, preencha todos os campos!');
        return;
    }

    fetch('https://crudcrud.com/api/0003587dad2944b3a5791a26902b6c17/Clientes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nome: nomeDigitado.value,
            email: emailDigitado.value
        })
    })
    .then(dados => {
        if(!dados.ok){
            throw new Error('Erro ao cadastrar cliente');
        }
        return dados.json()
    })
    .then(cliente => {
        console.log('Cliente cadastrado:', cliente)
        alert('Cliente cadastrado com sucesso!')
        limparFormulario()
    })
    .catch(erro => {
        console.error('Erro ao cadastrar cliente:', erro)
        alert('Erro ao cadastrar cliente!')
    });
}

// Listando Clientes
function listarClientes(){
    fetch('https://crudcrud.com/api/0003587dad2944b3a5791a26902b6c17/Clientes')
    .then(clientes => {
        if(!clientes.ok){
            throw new Error('Erro ao listar clientes')
        }
        return clientes.json()
    })
    .then(clientes => {
        lista.innerHTML = ''
        clientes.forEach(cliente => {
            const li = document.createElement('li');
            li.textContent = `Nome: ${cliente.nome} - Email: ${cliente.email}`
            
            //Botao Atulizar
            const btnAtualizar = document.createElement('button')
            btnAtualizar.textContent = 'Atualizar Cadastro'
                btnAtualizar.onclick = () => { console.log('Clique: atualizar (lista)', cliente); atualizarDados(cliente); }

            // Botao Excluir
            const btnExcluir = document.createElement('button')
            btnExcluir.textContent = 'Excluir Cadastro'
            btnExcluir.onclick = () => { console.log('Clique: excluir', cliente._id); excluirCliente(cliente._id); }

            li.appendChild(btnAtualizar)
            li.appendChild(btnExcluir)
            lista.appendChild(li)
        })
    })
    .catch(erro => {
        console.error('Erro ao listar clientes:', erro)
        alert('Erro ao listar clientes!')
    });
}

// Excluir Cliente
function excluirCliente(id){
    fetch(`https://crudcrud.com/api/0003587dad2944b3a5791a26902b6c17/Clientes/${id}`, {
        method: 'DELETE'
    })
    .then(dados => {
        if(!dados.ok){
            throw new Error('Erro ao excluir cliente')
        }
        alert('Cliente excluído com sucesso!')
        listarClientes()
    })
    .catch(erro => {
        console.error('Erro ao excluir cliente:', erro)
        alert('Erro ao excluir cliente!')
    });
}

//Formulario Atualizar Cliente
function atualizarDados(cliente){
    //Preenche o formulário com os dados do cliente selecionado para atualização
    nomeDigitado.value = cliente.nome;
    emailDigitado.value = cliente.email;

    // Guarda o ID do cliente que está sendo atualizado
    clienteAtualizadoID = cliente._id;

    // Habilita o botão de atualizar e desabilita o de cadastrar para evitar confusão
    btnCadastrar.disabled = true;
    if(!btnAtualizar){
        // Se não houver um botão de atualizar, cria um
        const novoBtn = document.createElement('button');
        novoBtn.textContent = 'Atualizar Cliente';
        novoBtn.id = 'atualizar';
        document.body.insertBefore(novoBtn, lista); // Coloca o botão antes da lista
        btnAtualizar = novoBtn;
        btnAtualizar.addEventListener('click', confirmarAtualizacao);
    }
    else{
        btnAtualizar.disabled = false;
    }
}

// Confirmar Atualização
function confirmarAtualizacao(){
    if (!clienteAtualizadoID) {
        alert('Nenhum cliente selecionado para atualização!');
        return;
    }

    const dadosAtualizados = {};

    if (nomeDigitado.value.trim() !== '') dadosAtualizados.nome = nomeDigitado.value;
    if (emailDigitado.value.trim() !== '') dadosAtualizados.email = emailDigitado.value;

    if (Object.keys(dadosAtualizados).length === 0) {  // Nenhum campo foi preenchido
        alert('Por favor, preencha pelo menos um campo para atualizar!');
        return;
    }

    // Obtém o documento atual, mescla campos e faz PUT (substituição) — evita usar PATCH que pode ser bloqueado por CORS
    fetch(`https://crudcrud.com/api/0003587dad2944b3a5791a26902b6c17/Clientes/${clienteAtualizadoID}`)
        .then(res => {
            if (!res.ok) throw new Error('Erro ao obter cliente atual para atualizar');
            return res.json();
        })
        .then(clienteAtual => {
            const payload = {
                nome: dadosAtualizados.nome || clienteAtual.nome,
                email: dadosAtualizados.email || clienteAtual.email
            };
            console.log('confirmarAtualizacao - payload:', payload);
            return fetch(`https://crudcrud.com/api/0003587dad2944b3a5791a26902b6c17/Clientes/${clienteAtualizadoID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        })
        .then(resPut => {
            if (!resPut.ok) throw new Error('Erro ao atualizar cliente (PUT)');
            alert('Cliente atualizado com sucesso!')
            limparFormulario()
            listarClientes()
        })
        .catch(erro => {
            console.error('Erro ao atualizar cliente:', erro)
            alert('Erro ao atualizar cliente!')
        });
}


// Limpar Formulário após cadastro ou atualização
function limparFormulario(){
    nomeDigitado.value = ''
    emailDigitado.value = ''
    clienteAtualizadoID = null;
    btnCadastrar.disabled = false;

    if(btnAtualizar){
        btnAtualizar.disabled = true;
    }
}


// Event listeners
btnCadastrar.addEventListener('click', () => {
    criarCliente();
    console.log('Clicou no botão de cadastrar');
});

btnListar.addEventListener('click', () => {
    listarClientes();
    console.log('Clicou no botão de listar clientes');
});

// Garante que o botão de atualizar existente dispare a confirmação
if (btnAtualizar) {
    btnAtualizar.addEventListener('click', () => { console.log('Clique: atualizar (botão principal)'); confirmarAtualizacao(); });
}


