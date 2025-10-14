const form = document.querySelector('#form');
const email = document.querySelector('#email');
const senha = document.querySelector('#senha');
const resultado = document.querySelector('#resultado');

async function verificacao() {
    try {
        const response = await fetch("http://127.0.0.1:5000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email.value, senha: senha.value })
        });

        const data = await response.json();

        if (response.ok && data.access_token) {
            localStorage.setItem("token", data.access_token);
            localStorage.setItem("cargo", data.cargo)
            window.location.href = "/tela_inicial/dashboard.html";
        
        } else {
            mostrarErro("Email ou Senha incorretos!");
        }
    } catch (error) {
        console.error(error);
        mostrarErro("Erro ao conectar com o servidor!");
    }
}

function mostrarErro(msg) {
    resultado.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = msg;
    resultado.append(p);
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    resultado.innerHTML = "";
    verificacao();
});
