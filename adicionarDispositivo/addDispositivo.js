const formAdicionar = document.querySelector('#formAdicionar')
const tipo = document.querySelector('#tipo')
const codigo = document.querySelector('#codigo')
const status = document.querySelector('#status')
const urlFoto = document.querySelector('#urlFoto')
const local = document.querySelector('#local')


formAdicionar.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const token = localStorage.getItem('token')

    const novo_dispositivo = {
        tipo: tipo.value,
        codigo: codigo.value,
        status: status.value,
        foto: urlFoto.value,
        local: local.value
    }

    try{
        const response = await fetch('http://127.0.0.1:5000/dispoSeguranca', {
        method: 'POST', 
        headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        body: JSON.stringify(novo_dispositivo)
    })
        const data = await response.json()
        console.log(data.mensagem)
        alert(data.mensagem)
        window.location.href = "../resources/resources.html"
    }catch (erro){
        console.error(erro)
    }
})