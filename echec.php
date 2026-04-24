<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="UTF-8">
    <title>Jeu d'Échecs</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style_echec.css?v=3">
</head>

<body>
  <div class="game-container">
    <div class="board-wrapper">
      <div class="board-header">&#9812; Échecs &#9818;</div>
      <div class="captured-bar" id="capturedTop"></div>
      <div class="board" id="board"></div>
      <div class="captured-bar" id="capturedBottom"></div>
    </div>

    <div class="side-panel">
      <div>
        <div class="turn-indicator">
          <div class="turn-dot white" id="turnDot"></div>
          <span id="turnText">Trait aux Blancs</span>
        </div>
        <div class="status-text" id="statusText"></div>
      </div>

      <div>
        <div class="section-label">Historique</div>
        <div class="move-history" id="moveHistory"></div>
      </div>

      <div class="btn-group">
        <button class="btn-flip" onclick="flipBoard()">
          <span class="flip-icon">&#x21C5;</span> Retourner l'échiquier
        </button>
        <button class="btn-bot" id="btnBot" onclick="toggleBot()">
          Jouer contre le bot : OFF
        </button>
        <div style="margin: 10px 0; text-align: center;">
            <label for="depthSelect">Profondeur : </label>
            <select id="depthSelect">
                <option value="2">2 (rapide)</option>
                <option value="3">3</option>
                <option value="4" selected>4 (par défaut)</option>
                <option value="5">5 (lent)</option>
            </select>
        </div>
        <button id="serverToggle" onclick="toggleServer()">Serveur : EN LIGNE</button>
        <button class="btn-reset" onclick="initGame()">Nouvelle Partie</button>
      </div>
    </div>
  </div>

  <script src="correction.js"></script>
</body>
</html>