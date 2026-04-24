"""
server.py — Serveur Flask qui reçoit une position FEN et renvoie le meilleur coup.

Architecture :
    [Ton site JS]  --POST /api/move {"fen": "..."}-->  [Ce serveur Flask]
    [Ton site JS]  <--{"move": "e2e4", "source": "book"}--  [Ce serveur Flask]

Lancement :
    pip install flask flask-cors
    python server.py

Le serveur tourne sur http://localhost:5000
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from polyglot_reader import PolyglotBook, SimpleBoard, polyglot_hash
from engine import search_best_move

app = Flask(__name__)

# CORS : autorise ton site JS à appeler cette API depuis le navigateur.
# Sans ça, le navigateur bloque les requêtes cross-origin.
CORS(app)

# ── Chargement du livre d'ouvertures ───────────────────────────────
# Change le chemin si ton .bin est ailleurs
BOOK_PATH = "komodo.bin"
try:
    book = PolyglotBook(BOOK_PATH)
    print(f"Livre d'ouvertures chargé : {book}")
except FileNotFoundError:
    book = None
    print(f"Livre introuvable ({BOOK_PATH}), le serveur fonctionnera sans livre.")


def choose_move(fen: str, depth: int = 4) -> dict:
    """
    Choisit le meilleur coup pour une position donnée.

    Retourne un dict :
        {"move": "e2e4", "source": "book"}   si le coup vient du livre
        {"move": "e2e4", "source": "engine"} si le coup vient de la recherche
        {"move": None, "error": "..."}        si aucun coup trouvé

    C'est ici que tu brancheras ta recherche (Shannon + minimax).
    """
    board = SimpleBoard.from_fen(fen)

    # 1. Essaye le livre d'ouvertures
    if book is not None:
        entry = book.weighted_random(board)
        if entry is not None:
            return {
                "move": entry.move['uci'],
                "source": "book",
                "weight": entry.weight,
            }

    # 2. Sinon, recherche minimax + Shannon
    result = search_best_move(fen, depth=depth)
    result["source"] = "engine"
    return result


# ── Routes de l'API ────────────────────────────────────────────────

@app.route('/api/move', methods=['POST'])
def get_move():
    """
    Reçoit une position FEN, renvoie le coup à jouer.

    Requête :
        POST /api/move
        Content-Type: application/json
        {"fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"}

    Réponse :
        {"move": "e2e4", "source": "book"}
    """
    data = request.get_json()

    if not data or 'fen' not in data:
        return jsonify({"error": "Champ 'fen' manquant"}), 400

    fen = data['fen']
    depth = data.get('depth', 4)  # profondeur optionnelle, défaut = 4

    try:
        result = choose_move(fen, depth)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Vérifie que le serveur tourne."""
    return jsonify({
        "status": "ok",
        "book_loaded": book is not None,
        "book_entries": len(book) if book else 0,
    })


# ── Lancement ──────────────────────────────────────────────────────

if __name__ == '__main__':
    print()
    print("=== Serveur d'échecs ===")
    print("  API :  http://localhost:5000/api/move")
    print("  Test : http://localhost:5000/api/health")
    print()
    app.run(debug=True, port=5000)