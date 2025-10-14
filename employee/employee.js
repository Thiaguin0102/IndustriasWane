const listaDeFuncionario = document.querySelector("#listaFuncionarios")

function criarP(texto){
    const p = document.createElement('p')
    p.innerHTML = texto
    return p
}

async function exibirFuncionarios() {
    const response = await fetch('http://127.0.0.1:5000/usuario')
    const data = await response.json()
    listaDeFuncionario.innerHTML = ''
    const cargo = localStorage.getItem('cargo')
    
    if (cargo === 'administrador'){
        const img_adicionar = document.createElement('img')
        img_adicionar.src = 'https://img.icons8.com/?size=100&id=1501&format=png&color=FFFFFF'
        img_adicionar.id = 'adicionar'
        img_adicionar.className = 'adicionar'

        listaDeFuncionario.append(img_adicionar)
        img_adicionar.onclick = ()=> window.location.href = '../adicionarFuncionario/addFuncionario.html'
    }

    data.forEach(e => {
        const card = document.createElement('div')
        card.className = 'card'

        const nome = document.createElement('h2')
        nome.textContent = e.nome
        
        const cargoFuncionario = criarP(`<span>Status:</span> ${(e.cargo).toUpperCase()}`)
        
        const email = criarP(`<span>Email:</span> ${e.email}`)
        card.append(nome, email,cargoFuncionario)
        
        if (cargo === 'administrador'){
            const senha = criarP(`<span>Senha:</span> ${e.senha}`)
            card.appendChild(senha)
        }else{
            const senha = criarP('<span>Senha:</span> *******')
            card.appendChild(senha)
        }


        if (cargo === 'administrador') {
            const btnExcluir = document.createElement('button')
            btnExcluir.className = 'excluir'
            btnExcluir.textContent = 'Excluir'
            btnExcluir.onclick = () => excluir_funcionario(e.id)

            const btnEditar = document.createElement('button')
            btnEditar.className = 'editar'
            btnEditar.textContent = 'Editar'
            btnEditar.onclick = () => editar_funcionario(e.id)
            card.append(btnEditar, btnExcluir)
        }
        listaDeFuncionario.append(card)
    });
}

async function excluir_funcionario(id) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Você precisa estar logado para excluir dispositivo.");
        return;
    }

    const response = await fetch(`http://127.0.0.1:5000/usuario/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    let data;
    try {
        data = await response.json();
    } catch (e) {
        alert("Erro: resposta inválida do servidor.");
        return;
    }

    alert(data.mensagem || data.erro || "Erro desconhecido");
    if (response.ok) {
        exibirFuncionarios();
    }
}

async function editar_funcionario(id) {
    const token = localStorage.getItem('token')
    if (!token) {
        alert("Você precisa estar logado para editar dispositivos")
        return
    }

    const nome = prompt('Editar nome do Funcionário:')
    const email = prompt('Editar email do Funcionário:')
    const senha = prompt('Editar senha do Funcionário:')
    const cargo = prompt('Editar cargo do Funcionário:')

    if (!nome || !email || !senha || !cargo) {
        alert('Preencha todos os campos!')
        return
    }

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/usuario/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ nome, email, senha, cargo })
        })

        const dados = await resposta.json()
        if (resposta.ok) {
            alert(dados.mensagem)
        } else {
            alert(dados.erro || "Erro ao editar Funcionário")
        }
    } catch (erro) {
        console.error("Erro ao editar funcionário:", erro)
        alert("Erro ao editar Funcionário. Verifique o console.")
    }
}
exibirFuncionarios()