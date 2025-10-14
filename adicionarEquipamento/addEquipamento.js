const formAdicionar = document.querySelector('#formAdicionar')
const nome = document.querySelector('#nome')
const numSerie = document.querySelector('#numSerie')
const status = document.querySelector('#status')
const urlFoto = document.querySelector('#urlFoto')
const qntd = document.querySelector('#qntd')


formAdicionar.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const token = localStorage.getItem('token')

    const novo_equipamento = {
        nome: nome.value,
        numero_serie: numSerie.value,
        status: status.value,
        foto: urlFoto.value,
        qntd: qntd.value
    }

    try{
        const response = await fetch('http://127.0.0.1:5000/equipamentos', {
        method: 'POST', 
        headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        body: JSON.stringify(novo_equipamento)
    })
        const data = await response.json()
        console.log(data.mensagem)
        alert(data.mensagem)
        window.location.href = "../resources/resources.html"
    }catch (erro){
        console.error(erro)
    }
})