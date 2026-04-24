"""
engine.py — Moteur de recherche minimax avec élagage alpha-beta OPTIMISÉ.

Améliorations par rapport à la version de base :
  - Table de transposition (cache des positions déjà évaluées)
  - Iterative deepening (recherche progressive)
  - Killer moves (mémorise les bons coups silencieux)
  - Quiescence search (évalue les captures en fin de recherche)

Utilisation :
    from engine import search_best_move
    result = search_best_move("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", depth=4)
    print(result)
"""

import chess
import time

# ── Évaluation (formule de Shannon) ──────────────────────────────

PIECE_VALUES = {
    chess.PAWN:   100,
    chess.KNIGHT: 300,
    chess.BISHOP: 300,
    chess.ROOK:   500,
    chess.QUEEN:  900,
    chess.KING:   0,
}

# Tables pièce-case (perspective blanche, index 0=a1, 63=h8)
PAWN_TABLE = [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10,-20,-20, 10, 10,  5,
     5, -5,-10,  0,  0,-10, -5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5,  5, 10, 25, 25, 10,  5,  5,
    10, 10, 20, 30, 30, 20, 10, 10,
    50, 50, 50, 50, 50, 50, 50, 50,
     0,  0,  0,  0,  0,  0,  0,  0,
]

KNIGHT_TABLE = [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
]

BISHOP_TABLE = [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
]

ROOK_TABLE = [
     0,  0,  0,  5,  5,  0,  0,  0,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     5, 10, 10, 10, 10, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
]

QUEEN_TABLE = [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -10,  5,  5,  5,  5,  5,  0,-10,
      0,  0,  5,  5,  5,  5,  0, -5,
     -5,  0,  5,  5,  5,  5,  0, -5,
    -10,  0,  5,  5,  5,  5,  0,-10,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
]

KING_TABLE = [
     20, 30, 10,  0,  0, 10, 30, 20,
     20, 20,  0,  0,  0,  0, 20, 20,
    -10,-20,-20,-20,-20,-20,-20,-10,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
]

# Table du roi en fin de partie (il doit aller au centre)
KING_ENDGAME_TABLE = [
    -50,-30,-30,-30,-30,-30,-30,-50,
    -30,-20,-10,  0,  0,-10,-20,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-30,  0,  0,  0,  0,-30,-30,
    -50,-30,-30,-30,-30,-30,-30,-50,
]

PIECE_TABLES = {
    chess.PAWN:   PAWN_TABLE,
    chess.KNIGHT: KNIGHT_TABLE,
    chess.BISHOP: BISHOP_TABLE,
    chess.ROOK:   ROOK_TABLE,
    chess.QUEEN:  QUEEN_TABLE,
    chess.KING:   KING_TABLE,
}


def is_endgame(board: chess.Board) -> bool:
    """Détecte si on est en fin de partie (peu de matériel)."""
    queens = len(board.pieces(chess.QUEEN, chess.WHITE)) + len(board.pieces(chess.QUEEN, chess.BLACK))
    minor = (len(board.pieces(chess.KNIGHT, chess.WHITE)) + len(board.pieces(chess.BISHOP, chess.WHITE)) +
             len(board.pieces(chess.KNIGHT, chess.BLACK)) + len(board.pieces(chess.BISHOP, chess.BLACK)))
    return queens == 0 or (queens <= 2 and minor <= 2)


def evaluate(board: chess.Board) -> int:
    """
    Évalue une position. Score positif = avantage blanc, négatif = avantage noir.
    Score en centipions.
    """
    if board.is_checkmate():
        return -10000 if board.turn == chess.WHITE else 10000
    if board.is_stalemate() or board.is_insufficient_material():
        return 0
    if board.can_claim_draw():
        return 0

    endgame = is_endgame(board)
    score = 0

    for square in chess.SQUARES:
        piece = board.piece_at(square)
        if piece is None:
            continue

        # Valeur matérielle
        value = PIECE_VALUES[piece.piece_type]

        # Bonus positionnel
        if piece.piece_type == chess.KING and endgame:
            table = KING_ENDGAME_TABLE
        else:
            table = PIECE_TABLES[piece.piece_type]

        if piece.color == chess.WHITE:
            value += table[square]
        else:
            value += table[chess.square_mirror(square)]

        if piece.color == chess.WHITE:
            score += value
        else:
            score -= value

    return score


# ── Table de transposition ───────────────────────────────────────

TT_EXACT = 0
TT_ALPHA = 1
TT_BETA  = 2

transposition_table = {}
MAX_TT_SIZE = 500_000


def tt_lookup(key, depth, alpha, beta):
    """Cherche la position dans la table de transposition."""
    entry = transposition_table.get(key)
    if entry is None:
        return False, 0, None

    tt_depth, tt_score, tt_flag, tt_move = entry

    if tt_depth >= depth:
        if tt_flag == TT_EXACT:
            return True, tt_score, tt_move
        elif tt_flag == TT_ALPHA and tt_score <= alpha:
            return True, tt_score, tt_move
        elif tt_flag == TT_BETA and tt_score >= beta:
            return True, tt_score, tt_move

    return False, 0, tt_move


def tt_store(key, depth, score, flag, best_move):
    """Stocke une position dans la table de transposition."""
    if len(transposition_table) > MAX_TT_SIZE:
        transposition_table.clear()
    transposition_table[key] = (depth, score, flag, best_move)


def board_key(board: chess.Board) -> str:
    """Clé unique pour une position."""
    return board.fen()


# ── Killer moves ─────────────────────────────────────────────────

killer_moves = [[None, None] for _ in range(64)]


def store_killer(move, ply):
    """Stocke un killer move pour cette profondeur."""
    if move != killer_moves[ply][0]:
        killer_moves[ply][1] = killer_moves[ply][0]
        killer_moves[ply][0] = move


# ── Tri des coups amélioré ───────────────────────────────────────

def order_moves(board: chess.Board, ply: int = 0, tt_move=None) -> list:
    """
    Trie les coups pour maximiser les coupures alpha-beta.
    Ordre : coup TT → captures (MVV-LVA) → killer moves → coups normaux
    """
    moves = list(board.legal_moves)

    def move_score(move):
        if tt_move and move == tt_move:
            return 10000

        score = 0

        if board.is_capture(move):
            victim = board.piece_at(move.to_square)
            attacker = board.piece_at(move.from_square)
            if victim and attacker:
                score += 5000 + PIECE_VALUES[victim.piece_type] * 10 - PIECE_VALUES[attacker.piece_type]
            else:
                score += 5000

        if move.promotion:
            score += 6000
            if move.promotion == chess.QUEEN:
                score += 800

        if not board.is_capture(move) and ply < 64:
            if move == killer_moves[ply][0]:
                score += 4000
            elif move == killer_moves[ply][1]:
                score += 3500

        return score

    moves.sort(key=move_score, reverse=True)
    return moves


# ── Quiescence Search ────────────────────────────────────────────

def quiescence(board: chess.Board, alpha: int, beta: int, stats: dict) -> int:
    """
    Recherche de quiescence : continue les captures pour éviter l'effet d'horizon.
    """
    stats['nodes'] += 1

    stand_pat = evaluate(board)

    if stand_pat >= beta:
        return beta
    if stand_pat > alpha:
        alpha = stand_pat

    capture_moves = [m for m in board.legal_moves if board.is_capture(m)]

    def capture_score(move):
        victim = board.piece_at(move.to_square)
        attacker = board.piece_at(move.from_square)
        if victim and attacker:
            return PIECE_VALUES[victim.piece_type] * 10 - PIECE_VALUES[attacker.piece_type]
        return 0

    capture_moves.sort(key=capture_score, reverse=True)

    for move in capture_moves:
        # Delta pruning : si même la meilleure capture ne peut pas améliorer alpha
        victim = board.piece_at(move.to_square)
        if victim and stand_pat + PIECE_VALUES[victim.piece_type] + 200 < alpha:
            continue

        board.push(move)
        score = -quiescence(board, -beta, -alpha, stats)
        board.pop()

        if score >= beta:
            stats['cutoffs'] += 1
            return beta
        if score > alpha:
            alpha = score

    return alpha


# ── Recherche Negamax avec Alpha-Beta ────────────────────────────

def negamax(board: chess.Board, depth: int, alpha: int, beta: int,
            ply: int, stats: dict) -> int:
    """
    Negamax avec alpha-beta, table de transposition, et killer moves.
    Le score est toujours du point de vue du joueur qui a le trait.
    """
    stats['nodes'] += 1
    alpha_orig = alpha

    # Lookup table de transposition
    key = board_key(board)
    found, tt_score, tt_move = tt_lookup(key, depth, alpha, beta)
    if found and ply > 0:  # Ne pas couper à la racine
        stats['tt_hits'] += 1
        return tt_score

    # Condition d'arrêt
    if depth == 0:
        score = quiescence(board, alpha, beta, stats)
        # Convertir en score relatif au joueur actuel
        if board.turn == chess.BLACK:
            score = -score
        return score

    if board.is_game_over():
        if board.is_checkmate():
            return -10000 + ply  # Préférer les mats rapides
        return 0  # Pat ou nulle

    # Explorer les coups
    moves = order_moves(board, ply, tt_move)
    best_score = -float('inf')
    best_move = None

    for move in moves:
        board.push(move)
        score = -negamax(board, depth - 1, -beta, -alpha, ply + 1, stats)
        board.pop()

        if score > best_score:
            best_score = score
            best_move = move

        alpha = max(alpha, score)

        if alpha >= beta:
            stats['cutoffs'] += 1
            if not board.is_capture(move) and ply < 64:
                store_killer(move, ply)
            break

    # Stocker dans la table de transposition
    if best_score <= alpha_orig:
        tt_flag = TT_ALPHA
    elif best_score >= beta:
        tt_flag = TT_BETA
    else:
        tt_flag = TT_EXACT

    tt_store(key, depth, best_score, tt_flag, best_move)

    return best_score


# ── Point d'entrée principal ─────────────────────────────────────

def search_best_move(fen: str, depth: int = 4) -> dict:
    """
    Cherche le meilleur coup avec iterative deepening.

    L'iterative deepening cherche d'abord à profondeur 1, puis 2, etc.
    Avantages :
      - Le tri des coups s'améliore à chaque itération (grâce à la TT)
      - On a toujours un coup prêt même si le temps est limité
      - C'est souvent PLUS RAPIDE que chercher directement à la profondeur max
    """
    global killer_moves
    killer_moves = [[None, None] for _ in range(64)]
    transposition_table.clear()

    board = chess.Board(fen)

    if board.is_game_over():
        return {"move": None, "error": "La partie est terminée"}

    stats = {'nodes': 0, 'cutoffs': 0, 'tt_hits': 0}
    start_time = time.time()

    best_move = None
    best_score = 0

    # Iterative deepening
    for current_depth in range(1, depth + 1):
        current_best_move = None
        current_best_score = -float('inf')

        moves = order_moves(board, 0, best_move)

        for move in moves:
            board.push(move)
            score = -negamax(board, current_depth - 1, -float('inf'), float('inf'),
                             1, stats)
            board.pop()

            if score > current_best_score:
                current_best_score = score
                current_best_move = move

        best_move = current_best_move
        best_score = current_best_score

    elapsed_ms = int((time.time() - start_time) * 1000)

    # Convertir le score en point de vue blanc
    final_score = best_score if board.turn == chess.WHITE else -best_score

    return {
        "move": best_move.uci() if best_move else None,
        "score": final_score,
        "depth": depth,
        "nodes": stats['nodes'],
        "cutoffs": stats['cutoffs'],
        "tt_hits": stats['tt_hits'],
        "time_ms": elapsed_ms,
    }


# ── Test ─────────────────────────────────────────────────────────

if __name__ == '__main__':
    import sys

    fen = sys.argv[1] if len(sys.argv) > 1 else "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    depth = int(sys.argv[2]) if len(sys.argv) > 2 else 4

    print(f"Position : {fen}")
    print(f"Profondeur : {depth}")
    print(f"Recherche en cours...")
    print()

    result = search_best_move(fen, depth=depth)

    print(f"Meilleur coup : {result['move']}")
    print(f"Score : {result['score']} centipions")
    print(f"Nœuds évalués : {result['nodes']}")
    print(f"Branches élaguées : {result['cutoffs']}")
    print(f"Hits table transpo : {result['tt_hits']}")
    print(f"Temps : {result['time_ms']} ms")