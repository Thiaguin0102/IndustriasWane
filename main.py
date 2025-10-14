from flask import Flask, jsonify, request, make_response
import mysql.connector
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta

app = Flask(__name__)

app.config["JWT_SECRET_KEY"] = "minha_chave_super_secreta"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=1)
jwt = JWTManager(app)
CORS(app, origins="*", supports_credentials=True,
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])

# Configuração do banco
configuracao_do_BD = {
    "host": "localhost",
    "user": "root",
    "password": "Thiaguindo085",
    "database": "industriaswayne"
}

# Checar LOGIN -  Concluído✅
def get_Usuario(email):
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor(dictionary=True)
    janela.execute("SELECT * FROM usuarios WHERE email = %s", (email,))
    usuario = janela.fetchone()
    janela.close()
    conexao.close()
    return usuario

@app.route('/login', methods = ['POST'])
def login():
    dados = request.json
    usuario = get_Usuario(dados["email"])
    print("DEBUG usuario:", usuario)
    
    if usuario and usuario['senha'] == dados['senha']: 
        token = create_access_token(identity=usuario["cargo"])
        return jsonify({"mensagem": "Login ok", "access_token": token, "cargo": usuario['cargo']})
    
    return jsonify({"erro": "Credenciais inválidas"}), 401

# Usuários
@app.route("/usuario", methods=["GET"])
def listarUsuarios():
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor(dictionary=True)
    janela.execute("SELECT * FROM usuarios")
    usuarios = janela.fetchall()
    janela.close()
    conexao.close()
    return jsonify(usuarios)

# ADICIONAR FUNCIONÁRIO ✅
@app.route("/usuario", methods=["POST"])
@jwt_required()
def adicionar_funcionario():
    novo = request.json 
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor()
    sql = "INSERT INTO usuarios (nome, email, senha, cargo) VALUES (%s, %s, %s, %s)"
    valores = (novo["nome"], novo["email"], novo["senha"], novo["cargo"])
    janela.execute(sql, valores)
    conexao.commit()
    janela.close()
    conexao.close()
    return jsonify({"mensagem": "Funcionário inserido com sucesso!"})

@app.route("/usuario/<int:id>", methods=["DELETE", "OPTIONS"])
def excluir_usuario_api(id):
    if request.method == "OPTIONS":
        response = jsonify({"ok": True})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.headers.add("Access-Control-Allow-Methods", "DELETE, OPTIONS")
        return response, 200
    return excluir_usuario_delete(id)

# EXCLUIR USUÁRIO ✅
@jwt_required()
def excluir_usuario_delete(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem excluir."}), 403
    
    try:
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = "DELETE FROM usuarios WHERE id = %s"
        janela.execute(sql, (id,))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Funcionário excluído com sucesso!"}), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500

# EDITAR FUNCIONARIO ✅
@app.route("/usuario/<int:id>", methods=["PUT"])
@jwt_required()
def editar_funcionario(id):

    cargo = get_jwt_identity()
    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem editar."}), 403

    if request.method == "OPTIONS":
        return jsonify({"mensagem": "Requisição OPTIONS permitida."}), 200

    try:
        dados = request.get_json(force=True)
        nome = dados.get("nome")
        email = dados.get("email")
        senha = dados.get("senha")
        cargo = dados.get("cargo")

        if not all([nome, email, senha, cargo]):
            return jsonify({"erro": "Todos os campos (nome, email, senha e cargo) são obrigatórios."}), 400
        
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = """
            UPDATE usuarios
            SET nome = %s, email = %s, senha = %s, cargo = %s
            WHERE id = %s
        """
        janela.execute(sql, (nome, email, senha, cargo, id))
        conexao.commit()
        janela.close()
        conexao.close()

        if janela.rowcount == 0:
            return jsonify({"mensagem": "Nenhum funcionário encontrado com esse ID."}), 404

        return jsonify({"mensagem": "Funcionário editado com sucesso!"}), 200

    except mysql.connector.Error as err:
        return jsonify({"erro": f"Erro no banco de dados: {err}"}), 500

    except Exception as e:
        return jsonify({"erro": f"Erro inesperado: {e}"}), 500

# Veículos
# EXIBIR VEÍCULOS ✅
@app.route("/veiculos", methods=["GET"])
def listar_veiculos():
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor(dictionary=True)
    janela.execute("SELECT * FROM veiculos")
    veiculos = janela.fetchall()
    janela.close()
    conexao.close()
    return jsonify(veiculos)

# ADICIONAR VEÍCULO ✅
@app.route("/veiculos", methods=["POST"])
@jwt_required()
def adicionar_veiculo():
    novo = request.json 
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor()
    sql = "INSERT INTO veiculos (modelo, placa, ano, status, foto) VALUES (%s, %s, %s, %s, %s)"
    valores = (novo["modelo"], novo["placa"], novo["ano"], novo["status"], novo["foto"])
    janela.execute(sql, valores)
    conexao.commit()
    janela.close()
    conexao.close()
    return jsonify({"mensagem": "Veículo inserido com sucesso!"})

# EXCLUIR VEÍCULO ✅
@app.route("/veiculos/<int:id>", methods=["DELETE", "OPTIONS"])
def excluir_veiculo_api(id):
    if request.method == "OPTIONS":
        response = jsonify({"ok": True})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.headers.add("Access-Control-Allow-Methods", "DELETE, OPTIONS")
        return response, 200
    return excluir_veiculo_delete(id)

@jwt_required()
def excluir_veiculo_delete(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem excluir."}), 403
    
    try:
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = "DELETE FROM veiculos WHERE id = %s"
        janela.execute(sql, (id,))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Veículo excluído com sucesso!"}), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500
    
# EDITAR VEÍCULO
@app.route("/veiculos/<int:id>", methods=["PUT"])
@jwt_required()
def editar_veiculo(id):

    cargo = get_jwt_identity()
    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem editar."}), 403

    if request.method == "OPTIONS":
        return jsonify({"mensagem": "Requisição OPTIONS permitida."}), 200

    try:
        dados = request.get_json(force=True)
        modelo = dados.get("modelo")
        placa = dados.get("placa")
        ano = dados.get("ano")
        status = dados.get("status")

        if not all([modelo, placa, ano, status]):
            return jsonify({"erro": "Todos os campos (modelo, placa, ano e status) são obrigatórios."}), 400
        
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = """
            UPDATE veiculos
            SET modelo = %s, placa = %s, ano = %s, status = %s
            WHERE id = %s
        """
        janela.execute(sql, (modelo, placa, ano, status, id))
        conexao.commit()
        janela.close()
        conexao.close()

        if janela.rowcount == 0:
            return jsonify({"mensagem": "Nenhum veículo encontrado com esse ID."}), 404

        return jsonify({"mensagem": "Veículo editado com sucesso!"}), 200

    except mysql.connector.Error as err:
        return jsonify({"erro": f"Erro no banco de dados: {err}"}), 500

    except Exception as e:
        return jsonify({"erro": f"Erro inesperado: {e}"}), 500

# EQUIPAMENTOS

# EXIBIR EQUIPAMENTOS ✅
@app.route("/equipamentos", methods=["GET"])
def listarEquipamentos():
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor(dictionary=True)
    sql = "SELECT * FROM equipamentos"
    janela.execute(sql)
    equipamentos = janela.fetchall()
    janela.close()
    conexao.close()
    return jsonify(equipamentos)

# ADICIONAR EQUIPAMENTO ✅
@app.route("/equipamentos", methods=["POST"])
@jwt_required()
def adicionar_equipamento():
    novo = request.json 
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor()
    sql = "INSERT INTO equipamentos (nome, numero_serie, status, foto, qntd) VALUES (%s, %s, %s, %s, %s)"
    valores = (novo["nome"], novo["numero_serie"], novo["status"], novo["foto"], novo["qntd"])
    janela.execute(sql, valores)
    conexao.commit()
    janela.close()
    conexao.close()
    return jsonify({"mensagem": "Equipamento inserido com sucesso!"})

# DELETAR EQUIPAMENTO ✅
@app.route("/equipamentos/<int:id>", methods=["DELETE", "OPTIONS"])
def excluir_equipamento_api(id):
    if request.method == "OPTIONS":
        response = jsonify({"ok": True})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.headers.add("Access-Control-Allow-Methods", "DELETE, OPTIONS")
        return response, 200
    return excluir_equipamento_delete(id)

@jwt_required()
def excluir_equipamento_delete(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem excluir."}), 403
    
    try:
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = "DELETE FROM equipamentos WHERE id = %s"
        janela.execute(sql, (id,))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Equipamento excluído com sucesso!"}), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500

# ADICIONAR EQUIPAMENTO ❌

# EDITAR EQUIPAMENTO ❌
@app.route("/equipamentos/<int:id>", methods=["PUT"])
@jwt_required()
def editar_equipamento_put(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem editar."}), 403

    try:
        dados = request.get_json()
        nome = dados.get("nome")
        numero_serie = dados.get("numero_serie")
        status = dados.get("status")
        qntd = dados.get("qntd")
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = """
            UPDATE equipamentos
            SET nome = %s, numero_serie = %s, status = %s, qntd = %s
            WHERE id = %s
        """
        if nome is None or numero_serie is None or status is None or qntd is None:
            return jsonify({"erro": "Dados incompletos para edição."}), 400
        janela.execute(sql, (nome, numero_serie, status, qntd, id))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Equipamento editado com sucesso!"}), 200

    except Exception as e:
        return jsonify({"erro": str(e)}), 500

#DISPOSITIVO DE SEGURANÇA
# LISTAR EQUPAMENTOS DE SEGURANÇA ✅
@app.route('/dispoSeguranca', methods = ['GET'])
def listarEquiSeguranca():
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor(dictionary=True)
    janela.execute('SELECT * FROM dispositivos_seguranca')
    dispositivos = janela.fetchall()
    janela.close()
    conexao.close()
    return jsonify(dispositivos)

# EXCLUIR DISPOSITIVOS DE SEGURANÇA ✅
@app.route("/dispoSeguranca/<int:id>", methods=["DELETE", "OPTIONS"])
def excluir_dispositivo_api(id):
    if request.method == "OPTIONS":
        response = jsonify({"ok": True})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.headers.add("Access-Control-Allow-Methods", "DELETE, OPTIONS")
        return response, 200
    return excluir_dispositivo_delete(id)

@jwt_required()
def excluir_dispositivo_delete(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem excluir."}), 403
    
    try:
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = "DELETE FROM dispositivos_seguranca WHERE id = %s"
        janela.execute(sql, (id,))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Dispositivo excluído com sucesso!"}), 200
    except Exception as e:
        return jsonify({"erro": str(e)}), 500

# EDITAR EQUIPAMENTOS DE SEGURANÇA ✅
@app.route("/dispoSeguranca/<int:id>", methods=["PUT"])
@jwt_required()
def editar_dispoSeguranca_put(id):
    cargo = get_jwt_identity()

    if cargo != "administrador":
        return jsonify({"erro": "Permissão negada. Apenas administradores podem editar."}), 403

    try:
        dados = request.get_json()
        tipo = dados.get("tipo")
        codigo = dados.get("codigo")
        status = dados.get("status")
        local = dados.get("local")
        conexao = mysql.connector.connect(**configuracao_do_BD)
        janela = conexao.cursor()
        sql = """
            UPDATE dispositivos_seguranca
            SET tipo = %s, codigo = %s, status = %s, local = %s
            WHERE id = %s
        """
        if tipo is None or codigo is None or status is None or local is None:
            return jsonify({"erro": "Dados incompletos para edição."}), 400
        janela.execute(sql, (tipo, codigo, status, local, id))
        conexao.commit()
        janela.close()
        conexao.close()
        return jsonify({"mensagem": "Dispositivo editado com sucesso!"}), 200

    except Exception as e:
        return jsonify({"erro": str(e)}), 500

# ADICIONAR EQUIPAMENTO DISPOSITIVO✅
@app.route("/dispoSeguranca", methods=["POST"])
@jwt_required()
def adicionar_dispositivo():
    novo = request.json 
    conexao = mysql.connector.connect(**configuracao_do_BD)
    janela = conexao.cursor()
    sql = "INSERT INTO dispositivos_seguranca (tipo, codigo, status, foto, local) VALUES (%s, %s, %s, %s, %s)"
    valores = (novo["tipo"], novo["codigo"], novo["status"], novo["foto"], novo["local"])
    janela.execute(sql, valores)
    conexao.commit()
    janela.close()
    conexao.close()
    return jsonify({"mensagem": "Dispositivo inserido com sucesso!"})

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = make_response()
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        return response, 200

if __name__ == "__main__":
    app.run(debug=True)