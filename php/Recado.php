<?php
class Recado {
    private $db;
    private $table = "recados";

    public function __construct($database) {
        $this->db = $database;
    }

    private function sanitize($data) {
        return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
    }

    public function create($titulo, $mensagem) {
        try {
            $titulo = $this->sanitize($titulo);
            $mensagem = $this->sanitize($mensagem);

            if (empty($titulo) || empty($mensagem)) {
                return ['success' => false, 'message' => 'Dados inválidos'];
            }

            $query = "INSERT INTO {$this->table} (titulo, mensagem, status) VALUES (:titulo, :mensagem, 0)";

            $stmt = $this->db->prepare($query);
            $stmt->bindParam(':titulo', $titulo);
            $stmt->bindParam(':mensagem', $mensagem);

            if ($stmt->execute()) {
                return ['success' => true, 'id' => $this->db->lastInsertId()];
            }

            return ['success' => false, 'message' => 'Erro ao criar'];

        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Erro', 'error' => $e->getMessage()];
        }
    }

    public function readAll() {
        try {
            $query = "SELECT * FROM {$this->table} ORDER BY status DESC, data_criacao DESC";
            $stmt = $this->db->prepare($query);
            $stmt->execute();
            return $stmt->fetchAll();
        } catch (PDOException $e) {
            return [];
        }
    }

    public function readOne($id) {
        try {
            $query = "SELECT * FROM {$this->table} WHERE id = :id LIMIT 1";
            $stmt = $this->db->prepare($query);
            $stmt->bindParam(':id', $id, PDO::PARAM_INT);
            $stmt->execute();
            return $stmt->fetch();
        } catch (PDOException $e) {
            return null;
        }
    }

    public function update($id, $titulo, $mensagem) {
        try {
            $titulo = $this->sanitize($titulo);
            $mensagem = $this->sanitize($mensagem);

            if (empty($titulo) || empty($mensagem)) {
                return ['success' => false, 'message' => 'Dados inválidos'];
            }

            $query = "UPDATE {$this->table} SET titulo = :titulo, mensagem = :mensagem WHERE id = :id";

            $stmt = $this->db->prepare($query);
            $stmt->bindParam(':titulo', $titulo);
            $stmt->bindParam(':mensagem', $mensagem);
            $stmt->bindParam(':id', $id, PDO::PARAM_INT);

            if ($stmt->execute()) {
                return ['success' => true];
            }

            return ['success' => false, 'message' => 'Erro ao atualizar'];

        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Erro', 'error' => $e->getMessage()];
        }
    }

    public function delete($id) {
        try {
            $query = "DELETE FROM {$this->table} WHERE id = :id";
            $stmt = $this->db->prepare($query);
            $stmt->bindParam(':id', $id, PDO::PARAM_INT);

            if ($stmt->execute()) {
                return ['success' => true];
            }

            return ['success' => false, 'message' => 'Erro ao excluir'];

        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Erro', 'error' => $e->getMessage()];
        }
    }

    public function toggleFavorite($id, $status) {
        try {
            $status = (int)$status;
            
            if ($status !== 0 && $status !== 1) {
                return ['success' => false, 'message' => 'Status inválido'];
            }

            $query = "UPDATE {$this->table} SET status = :status WHERE id = :id";

            $stmt = $this->db->prepare($query);
            $stmt->bindParam(':status', $status, PDO::PARAM_INT);
            $stmt->bindParam(':id', $id, PDO::PARAM_INT);

            if ($stmt->execute()) {
                return ['success' => true];
            }

            return ['success' => false, 'message' => 'Erro'];

        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Erro', 'error' => $e->getMessage()];
        }
    }
}
?>