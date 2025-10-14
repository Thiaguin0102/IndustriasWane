const formAdicionar = document.querySelector('#formAdicionar')
const nome = document.querySelector('#nome')
const email = document.querySelector('#email')
const senha = document.querySelector('#senha')
const cargo = document.querySelector('#cargo')


formAdicionar.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const token = localStorage.getItem('token')

    const novo_equipamento = {
        nome: nome.value,
        email: email.value,
        senha: senha.value,
        cargo: cargo.value
    }

    try{
        const response = await fetch('http://127.0.0.1:5000/usuario', {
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
        window.location.href = "../employee/employee.html"
    }catch (erro){
        console.error(erro)
    }
})