const formAdicionar = document.querySelector('#formAdicionar')
const modelo = document.querySelector('#modelo')
const placa = document.querySelector('#placa')
const ano = document.querySelector('#ano')
const status = document.querySelector('#status')
const urlFoto = document.querySelector('#urlFoto')

formAdicionar.addEventListener('submit', async (e)=>{
    e.preventDefault()
    console.log('Está entrando no form')
    const token = localStorage.getItem('token')
    console.log(token)

    const novo_veiculo = {
        modelo: modelo.value,
        placa: placa.value,
        ano: ano.value,
        status: status.value,
        foto: urlFoto.value
    }

    try{
        const response = await fetch('http://127.0.0.1:5000/veiculos', {
        method: 'POST', 
        headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        body: JSON.stringify(novo_veiculo)
    })
        const data = await response.json()
        console.log(data.mensagem)
        alert(data.mensagem)
        window.location.href = "../resources/resources.html"
    }catch (erro){
        console.error(erro)
    }
})