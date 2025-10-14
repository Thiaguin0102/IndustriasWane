const lista = document.querySelector('#lista')
const btn_veiculos = document.querySelector('#btn_veiculos')
const btn_equipamentos = document.querySelector('#btn_equipamentos')
const btn_dispositivos = document.querySelector('#btn_dispositivos')

function criarP(texto){
    const p = document.createElement('p')
    p.innerHTML = texto
    return p
}

// VEÍCULO
async function exibirVeiculo() {
    const response = await fetch('http://127.0.0.1:5000/veiculos');
    const data =  await response.json()
    lista.innerHTML = ''
    const cargo = localStorage.getItem('cargo')

    if (cargo === 'administrador'){
        const img_adicionar = document.createElement('img')
        img_adicionar.src = 'https://img.icons8.com/?size=100&id=1501&format=png&color=FFFFFF'
        img_adicionar.id = 'adicionar'
        img_adicionar.className = 'adicionar'

        lista.append(img_adicionar)
        img_adicionar.onclick = ()=> window.location.href = '../adicionarVeiculo/addVeiculo.html'
    }

    data.forEach( e => {
        const card = document.createElement('div')
        card.className = 'card'

        const img_carro = document.createElement('img')
        img_carro.src = e.foto

        const titulo_carro = document.createElement('h2')
        titulo_carro.textContent = e.modelo

        const placa = criarP(`<span>Placa:</span> ${e.placa}`)

        const ano = criarP(`<span>Ano:</span> ${e.ano}`)

        const status = criarP(`<span>Status:</span> ${(e.status).toUpperCase()}`)
        card.append(img_carro, titulo_carro, placa, ano, status)

        if (cargo === 'administrador') {
            const btnExcluir = document.createElement('button')
            btnExcluir.className = 'excluir'
            btnExcluir.textContent = 'Excluir'
            btnExcluir.onclick = () => excluir_veiculo(e.id)

            const btnEditar = document.createElement('button')
            btnEditar.className = 'editar'
            btnEditar.textContent = 'Editar'
            btnEditar.onclick = () => editar_veiculo(e.id)
            card.append(btnEditar, btnExcluir)
        }
        lista.append(card)
    });
}

async function editar_veiculo(id) {
    const token = localStorage.getItem('token')
    if (!token) {
        alert("Você precisa estar logado para editar veículos")
        return
    }

    const modelo = prompt('Digite o novo modelo:')
    const ano = Number(prompt('Digite o novo ano:'))
    const placa = prompt('Digite a nova placa:')
    const status = prompt('Digite o novo status:')

    if (!modelo || !ano || !placa || !status) {
        alert('Preencha todos os campos!')
        return
    }

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/veiculos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ modelo, ano, placa, status })
        })

        const dados = await resposta.json()
        if (resposta.ok) {
            alert(dados.mensagem)
        } else {
            alert(dados.erro || "Erro ao editar veículo")
        }
    } catch (erro) {
        console.error("Erro ao editar veículo:", erro)
        alert("Erro ao editar veículo. Verifique o console.")
    }
}

async function excluir_veiculo(id) {
    const token = localStorage.getItem("token");
    console.log(token)
    if (!token) {
        alert("Você precisa estar logado para excluir veículos.");
        return;
    }

    const response = await fetch(`http://127.0.0.1:5000/veiculos/${id}`, {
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
        exibirVeiculo();
    }
}

btn_veiculos.addEventListener('click', (e)=>{
    e.preventDefault()
    exibirVeiculo();
})

// EQUIPAMENTOS
async function exibirEquipamentos(){
    const response = await fetch('http://127.0.0.1:5000/equipamentos')
    const data = await response.json()
    lista.innerHTML = ''
    const cargo = localStorage.getItem('cargo');
    
    if (cargo === 'administrador'){
        const img_adicionar = document.createElement('img')
        img_adicionar.src = 'https://img.icons8.com/?size=100&id=1501&format=png&color=FFFFFF'
        img_adicionar.id = 'adicionar'
        img_adicionar.className = 'adicionar'

        lista.append(img_adicionar)
        img_adicionar.onclick = ()=> window.location.href = '../adicionarEquipamento/addEquipamento.html'
    }

    data.forEach(e => {
        const card = document.createElement('div')
        card.className = 'card'

        const img_equipamento = document.createElement('img')
        img_equipamento.src = e.foto

        const titulo_equipamento = document.createElement('h2')
        titulo_equipamento.textContent = e.nome

        const num_serie = criarP(`<span>Série:</span> ${e.numero_serie}`)
        
        const quantidade = criarP(`<span>Quantidade:</span> ${e.qntd}`)

        const status = criarP(`<span>Status:</span> ${(e.status).toUpperCase()}`)

        card.append(img_equipamento, titulo_equipamento, num_serie, quantidade, status)

        if (cargo === 'administrador') {
            const btnExcluir = document.createElement('button');
            btnExcluir.className = 'excluir';
            btnExcluir.textContent = 'Excluir';
            btnExcluir.onclick = () => excluir_equipamento(e.id);

            const btnEditar = document.createElement('button');
            btnEditar.className = 'editar';
            btnEditar.textContent = 'Editar';
            btnEditar.onclick = () => editar_equipamento(e.id)

            card.append(btnEditar, btnExcluir);
        }

        lista.append(card)
    });
}

async function editar_equipamento(id) {
    const token = localStorage.getItem('token')
    if (!token) {
        alert("Você precisa estar logado para editar o equipamentos")
        return
    }

    const novo_nome = prompt('Digite o novo nome:',)
    const novo_numero_serie = prompt('Digite o novo número de série:')
    const novo_status = prompt('Digite o novo status:')
    const novo_qntd = Number(prompt('Digite a nova quantidade:'))

    const equipamentoEditado = {
        nome: novo_nome,
        numero_serie: novo_numero_serie,
        status: novo_status,
        qntd: novo_qntd,
    }

    // Envia a atualização para o backend
    const response = await fetch(`http://127.0.0.1:5000/equipamentos/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(equipamentoEditado)
    })

    if (response.ok) {
        alert("Equipamento atualizado com sucesso!")
    } else {
        const erro = await response.json()
        alert("Erro ao atualizar equipamento: " + erro.mensagem)
    }
}

async function excluir_equipamento(id) {
    const token = localStorage.getItem("token");
    console.log(token)
    if (!token) {
        alert("Você precisa estar logado para excluir equipamentos.");
        return;
    }

    const response = await fetch(`http://127.0.0.1:5000/equipamentos/${id}`, {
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
        exibirEquipamentos();
    }
}

btn_equipamentos.addEventListener('click', (e)=>{
    e.preventDefault()
    exibirEquipamentos()
})


async function exibirDispositivosSeg() {
    const response = await fetch('http://127.0.0.1:5000/dispoSeguranca')
    const data = await response.json()
    lista.innerHTML = ''
    const cargo = localStorage.getItem('cargo')

    if (cargo === 'administrador'){
        const img_adicionar = document.createElement('img')
        img_adicionar.src = 'https://img.icons8.com/?size=100&id=1501&format=png&color=FFFFFF'
        img_adicionar.id = 'adicionar'
        img_adicionar.className = 'adicionar'

        lista.append(img_adicionar)
        img_adicionar.onclick = ()=> window.location.href = '../adicionarDispositivo/addDispositivo.html'
    }
    
    data.forEach(e => {
        const card = document.createElement('div')
        card.className = 'card'

        const img_dispositivoSeg = document.createElement('img')
        img_dispositivoSeg.src = e.foto

        const titulo_dispositivoSeg = document.createElement('h2')
        titulo_dispositivoSeg.textContent = e.tipo

        const codigo = criarP(`<span>Código:</span> ${e.codigo}`)

        const local = criarP(`<span>Local:</span> ${e.local}`)

        const status = criarP(`<span>Status:</span> ${(e.status).toUpperCase()}`)

        card.append(img_dispositivoSeg, titulo_dispositivoSeg, codigo, local, status)

        if (cargo === 'administrador') {
            const btnExcluir = document.createElement('button')
            btnExcluir.className = 'excluir'
            btnExcluir.textContent = 'Excluir'
            btnExcluir.onclick = () => excluir_dispositivoSeg(e.id)

            const btnEditar = document.createElement('button')
            btnEditar.className = 'editar'
            btnEditar.textContent = 'Editar'
            btnEditar.onclick = () => editar_dispositivo(e.id)
            card.append(btnEditar, btnExcluir)
        }

        lista.append(card)
    });
}

async function excluir_dispositivoSeg(id) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Você precisa estar logado para excluir dispositivo.");
        return;
    }

    const response = await fetch(`http://127.0.0.1:5000/dispoSeguranca/${id}`, {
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
        exibirDispositivosSeg();
    }
}

async function editar_dispositivo(id) {
    const token = localStorage.getItem('token')
    if (!token) {
        alert("Você precisa estar logado para editar dispositivos")
        return
    }

    const tipo = prompt('Digite o novo tipo:')
    const codigo = prompt('Digite o novo codigo:')
    const status = prompt('Digite a nova status:')
    const local = prompt('Digite o novo local:')

    if (!tipo || !codigo || !status || !local) {
        alert('Preencha todos os campos!')
        return
    }

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/dispoSeguranca/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ tipo, codigo, status, local })
        })

        const dados = await resposta.json()
        if (resposta.ok) {
            alert(dados.mensagem)
        } else {
            alert(dados.erro || "Erro ao editar Dispositivo")
        }
    } catch (erro) {
        console.error("Erro ao editar dispositivo:", erro)
        alert("Erro ao editar Dispositivo. Verifique o console.")
    }
}

btn_dispositivos.addEventListener('click', (e)=>{
    e.preventDefault()
    exibirDispositivosSeg()
})

