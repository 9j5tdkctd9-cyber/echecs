let board = Array.from({length: 8}, () => Array(8).fill(null))
let currentTurn = 0; // 0 = blanc, 1 = noir
let validMoves = []
let selectedSquare = null;
let lastMove = null;
let moveHistoryList = [];
let gameOver = false;
let boardFlipped = false; // NOUVEAU: état du retournement
let capturedPieces = { 0: [], 1: [] }; // pièces capturées PAR chaque couleur (0=blanc capture des noires, 1=noir capture des blanches)

let playAgainstBot = false;
let botColor = 1; // 0 = bot joue les noirs

// NOUVEAU: droits de roque
let castlingRights = {
    0: { kingside: true, queenside: true },
    1: { kingside: true, queenside: true }
};

let pieces = [
    [[0,3],[0,4],[0,0],[0,7],[0,2],[0,5],[0,1],[0,6],[1,0],[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7]],
    [[7,3],[7,4],[7,0],[7,7],[7,2],[7,5],[7,1],[7,6],[6,0],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7]]
]; // Ordre: D,R,T(a),T(h),F,F,C,C,P*8

const FILES = ['a','b','c','d','e','f','g','h'];

// Pièces SVG intégrées en data URI (style cburnett, pas besoin de fichiers externes)
const PIECE_IMAGES = {
    'wK': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxsaW5lIHgxPSIyMi41IiB5MT0iMTEuNjMiIHgyPSIyMi41IiB5Mj0iNiIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogICAgPGxpbmUgeDE9IjIwIiB5MT0iOCIgeDI9IjI1IiB5Mj0iOCIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogICAgPHBhdGggZD0iTTIyLjUgMjVzNC41LTcuNSAzLTEwLjVjMCAwLTEtMi41LTMtMi41cy0zIDIuNS0zIDIuNWMtMS41IDMgMyAxMC41IDMgMTAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIHN0cm9rZS1saW5lam9pbj0ibWl0ZXIiLz4KICAgIDxwYXRoIGQ9Ik0xMi41IDM3YzUuNSAzLjUgMTQuNSAzLjUgMjAgMHYtN3M5LTQuNSA2LTEwLjVjLTQtNi41LTEzLjUtMy41LTE2IDRWMjd2LTMuNWMtMi41LTcuNS0xMi0xMC41LTE2LTQtMyA2IDYgMTAuNSA2IDEwLjV2NyIvPgogICAgPHBhdGggZD0iTTEyLjUgMzBjNS41LTMgMTQuNS0zIDIwIDAiIGZpbGw9Im5vbmUiLz4KICAgIDxwYXRoIGQ9Ik0xMi41IDMzLjVjNS41LTMgMTQuNS0zIDIwIDAiIGZpbGw9Im5vbmUiLz4KICAgIDxwYXRoIGQ9Ik0xMi41IDM3YzUuNS0zIDE0LjUtMyAyMCAwIiBmaWxsPSJub25lIi8+CiAgPC9nPgo8L3N2Zz4=',
    'wQ': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik05IDI2YzguNS0xLjUgMjEtMS41IDI3IDBsMi41LTEyLjVMMzEgMjVsLTMuNS0xMi41LTUgOC41LTUtOC41TDE0IDI1IDYuNSAxMy41IDkgMjZ6Ii8+CiAgICA8cGF0aCBkPSJNOSAyNmMwIDIgMS41IDIgMi41IDQgMSAxLjUgMSAxIC41IDMuNS0xLjUgMS0xLjUgMi41LTEuNSAyLjUtMS41IDEuNS41IDIuNS41IDIuNSA2LjUgMSAxNi41IDEgMjMgMCAwIDAgMS41LTEgMC0yLjUgMCAwIC41LTEuNS0xLTIuNS0uNS0yLjUtLjUtMiAuNS0zLjUgMS0yIDIuNS0yIDIuNS00LTguNS0xLjUtMTguNS0xLjUtMjcgMHoiLz4KICAgIDxwYXRoIGQ9Ik0xMS41IDMwYzMuNS0xIDE4LjUtMSAyMiAwIiBmaWxsPSJub25lIi8+CiAgICA8cGF0aCBkPSJNMTIgMzMuNWM2LTEgMTUtMSAyMSAwIiBmaWxsPSJub25lIi8+CiAgICA8Y2lyY2xlIGN4PSI2IiBjeT0iMTIiIHI9IjIiLz4KICAgIDxjaXJjbGUgY3g9IjE0IiBjeT0iOSIgcj0iMiIvPgogICAgPGNpcmNsZSBjeD0iMjIuNSIgY3k9IjgiIHI9IjIiLz4KICAgIDxjaXJjbGUgY3g9IjMxIiBjeT0iOSIgcj0iMiIvPgogICAgPGNpcmNsZSBjeD0iMzkiIGN5PSIxMiIgcj0iMiIvPgogIDwvZz4KPC9zdmc+',
    'wR': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik05IDM5aDI3di0zSDl2M3oiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIuNSAzMmwxLjUtMi41aDE3bDEuNSAyLjVIMTIuNXoiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIgMzZ2LTRoMjF2NEgxMnoiLz4KICAgIDxwYXRoIGQ9Ik0xNCAyOS41di0xM2gxN3YxM0gxNHoiIHN0cm9rZS1saW5lY2FwPSJidXR0IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIi8+CiAgICA8cGF0aCBkPSJNMTQgMTYuNUwxMSAxNGgyM2wtMyAyLjVIMTR6IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgPHBhdGggZD0iTTExIDE0VjloNHYyaDVWOWg1djJoNVY5aDR2NUgxMXoiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIgMzUuNWgyMU0xMyAzMS41aDE5TTE0IDI5LjVoMTdNMTQgMTYuNWgxNyIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogIDwvZz4KPC9zdmc+',
    'wB': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxnIGZpbGw9IiNmZmYiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij4KICAgICAgPHBhdGggZD0iTTkgMzZjMy4zOS0uOTcgMTAuMTEuNDMgMTMuNS0yIDMuMzkgMi40MyAxMC4xMSAxLjAzIDEzLjUgMiAwIDAgMS42NS41NCAzIDItLjY4Ljk3LTEuNjUuOTktMyAuNS0zLjM5LS45Ny0xMC4xMS40Ni0xMy41LTEtMy4zOSAxLjQ2LTEwLjExLjAzLTEzLjUgMS0xLjM1NC40OS0yLjMyMy40Ny0zLS41IDEuMzU0LTEuOTQgMy0yIDMtMnoiLz4KICAgICAgPHBhdGggZD0iTTE1IDMyYzIuNSAyLjUgMTIuNSAyLjUgMTUgMCAuNS0xLjUgMC0yIDAtMiAwLTIuNS0yLjUtNC0yLjUtNCA1LjUtMS41IDYtMTEuNS01LTE1LjUtMTEgNC0xMC41IDE0LTUgMTUuNSAwIDAtMi41IDEuNS0yLjUgNCAwIDAtLjUuNSAwIDJ6Ii8+CiAgICAgIDxwYXRoIGQ9Ik0yNSA4YTIuNSAyLjUgMCAxMS01IDAgMi41IDIuNSAwIDExNSAweiIvPgogICAgPC9nPgogICAgPHBhdGggZD0iTTE3LjUgMjZoMTBNMTUgMzBoMTVtLTcuNS0xNC41djVNMjAgMThoNSIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogIDwvZz4KPC9zdmc+',
    'wN': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik0yMiAxMGMxMC41IDEgMTYuNSA4IDE2IDI5SDE1YzAtOSAxMC02LjUgOC0yMSIgZmlsbD0iI2ZmZiIvPgogICAgPHBhdGggZD0iTTI0IDE4Yy4zOCAyLjkxLTUuNTUgNy4zNy04IDktMyAyLTIuODIgNC4zNC01IDQtMS4wNDItLjk0IDEuNDEtMy4wNCAwLTMtMSAwIC4xOSAxLjIzLTEgMi0xIDAtNC4wMDMgMS00LTQgMC0yIDYtMTIgNi0xMnMxLjg5LTEuOSAyLTMuNWMtLjczLS45OTQtLjUtMi0uNS0zIDEtMSAzIDIuNSAzIDIuNWgycy43OC0xLjk5MiAyLjUtM2MxIDAgMSAzIDEgMyIgZmlsbD0iI2ZmZiIvPgogICAgPHBhdGggZD0iTTkuNSAyNS41YS41LjUgMCAxMS0xIDAgLjUuNSAwIDExMSAwem01LjQzMy05Ljc1YS41IDEuNSAzMCAxMC0xLjMtLjc1LjUgMS41IDMwIDEwMS4zLjc1eiIgZmlsbD0iIzMzMyIvPgogIDwvZz4KPC9zdmc+',
    'wP': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPHBhdGggZD0iTTIyLjUgOWMtMi4yMSAwLTQgMS43OS00IDQgMCAuODkuMjkgMS43MS43OCAyLjM4QzE3LjMzIDE2LjUgMTYgMTguNTkgMTYgMjFjMCAyLjAzLjk0IDMuODQgMi40MSA1LjAzQzE1LjQxIDI3LjA5IDExIDMxLjU4IDExIDM5LjVIMzRjMC03LjkyLTQuNDEtMTIuNDEtNy40MS0xMy40N0MyOC4wNiAyNC44NCAyOSAyMy4wMyAyOSAyMWMwLTIuNDEtMS4zMy00LjUtMy4yOC01LjYyLjQ5LS42Ny43OC0xLjQ5Ljc4LTIuMzggMC0yLjIxLTEuNzktNC00LTR6IiBmaWxsPSIjZmZmIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+',
    'bK': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iIzMzMyIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxsaW5lIHgxPSIyMi41IiB5MT0iMTEuNjMiIHgyPSIyMi41IiB5Mj0iNiIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogICAgPGxpbmUgeDE9IjIwIiB5MT0iOCIgeDI9IjI1IiB5Mj0iOCIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIvPgogICAgPHBhdGggZD0iTTIyLjUgMjVzNC41LTcuNSAzLTEwLjVjMCAwLTEtMi41LTMtMi41cy0zIDIuNS0zIDIuNWMtMS41IDMgMyAxMC41IDMgMTAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIHN0cm9rZS1saW5lam9pbj0ibWl0ZXIiLz4KICAgIDxwYXRoIGQ9Ik0xMi41IDM3YzUuNSAzLjUgMTQuNSAzLjUgMjAgMHYtN3M5LTQuNSA2LTEwLjVjLTQtNi41LTEzLjUtMy41LTE2IDRWMjd2LTMuNWMtMi41LTcuNS0xMi0xMC41LTE2LTQtMyA2IDYgMTAuNSA2IDEwLjV2NyIvPgogICAgPHBhdGggZD0iTTEyLjUgMzBjNS41LTMgMTQuNS0zIDIwIDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg4OCIvPgogICAgPHBhdGggZD0iTTEyLjUgMzMuNWM1LjUtMyAxNC41LTMgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODg4Ii8+CiAgICA8cGF0aCBkPSJNMTIuNSAzN2M1LjUtMyAxNC41LTMgMjAgMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODg4Ii8+CiAgPC9nPgo8L3N2Zz4=',
    'bQ': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iIzMzMyIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik05IDI2YzguNS0xLjUgMjEtMS41IDI3IDBsMi41LTEyLjVMMzEgMjVsLTMuNS0xMi41LTUgOC41LTUtOC41TDE0IDI1IDYuNSAxMy41IDkgMjZ6Ii8+CiAgICA8cGF0aCBkPSJNOSAyNmMwIDIgMS41IDIgMi41IDQgMSAxLjUgMSAxIC41IDMuNS0xLjUgMS0xLjUgMi41LTEuNSAyLjUtMS41IDEuNS41IDIuNS41IDIuNSA2LjUgMSAxNi41IDEgMjMgMCAwIDAgMS41LTEgMC0yLjUgMCAwIC41LTEuNS0xLTIuNS0uNS0yLjUtLjUtMiAuNS0zLjUgMS0yIDIuNS0yIDIuNS00LTguNS0xLjUtMTguNS0xLjUtMjcgMHoiLz4KICAgIDxwYXRoIGQ9Ik0xMS41IDMwYzMuNS0xIDE4LjUtMSAyMiAwIiBmaWxsPSJub25lIiBzdHJva2U9IiM4ODgiLz4KICAgIDxwYXRoIGQ9Ik0xMiAzMy41YzYtMSAxNS0xIDIxIDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzg4OCIvPgogICAgPGNpcmNsZSBjeD0iNiIgY3k9IjEyIiByPSIyIi8+CiAgICA8Y2lyY2xlIGN4PSIxNCIgY3k9IjkiIHI9IjIiLz4KICAgIDxjaXJjbGUgY3g9IjIyLjUiIGN5PSI4IiByPSIyIi8+CiAgICA8Y2lyY2xlIGN4PSIzMSIgY3k9IjkiIHI9IjIiLz4KICAgIDxjaXJjbGUgY3g9IjM5IiBjeT0iMTIiIHI9IjIiLz4KICA8L2c+Cjwvc3ZnPg==',
    'bR': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0iIzMzMyIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik05IDM5aDI3di0zSDl2M3oiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIuNSAzMmwxLjUtMi41aDE3bDEuNSAyLjVIMTIuNXoiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIgMzZ2LTRoMjF2NEgxMnoiLz4KICAgIDxwYXRoIGQ9Ik0xNCAyOS41di0xM2gxN3YxM0gxNHoiIHN0cm9rZS1saW5lY2FwPSJidXR0IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIi8+CiAgICA8cGF0aCBkPSJNMTQgMTYuNUwxMSAxNGgyM2wtMyAyLjVIMTR6IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPgogICAgPHBhdGggZD0iTTExIDE0VjloNHYyaDVWOWg1djJoNVY5aDR2NUgxMXoiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+CiAgICA8cGF0aCBkPSJNMTIgMzUuNWgyMU0xMyAzMS41aDE5TTE0IDI5LjVoMTdNMTQgMTYuNWgxNyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjODg4IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIi8+CiAgPC9nPgo8L3N2Zz4=',
    'bB': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxnIGZpbGw9IiMzMzMiIHN0cm9rZS1saW5lY2FwPSJidXR0Ij4KICAgICAgPHBhdGggZD0iTTkgMzZjMy4zOS0uOTcgMTAuMTEuNDMgMTMuNS0yIDMuMzkgMi40MyAxMC4xMSAxLjAzIDEzLjUgMiAwIDAgMS42NS41NCAzIDItLjY4Ljk3LTEuNjUuOTktMyAuNS0zLjM5LS45Ny0xMC4xMS40Ni0xMy41LTEtMy4zOSAxLjQ2LTEwLjExLjAzLTEzLjUgMS0xLjM1NC40OS0yLjMyMy40Ny0zLS41IDEuMzU0LTEuOTQgMy0yIDMtMnoiLz4KICAgICAgPHBhdGggZD0iTTE1IDMyYzIuNSAyLjUgMTIuNSAyLjUgMTUgMCAuNS0xLjUgMC0yIDAtMiAwLTIuNS0yLjUtNC0yLjUtNCA1LjUtMS41IDYtMTEuNS01LTE1LjUtMTEgNC0xMC41IDE0LTUgMTUuNSAwIDAtMi41IDEuNS0yLjUgNCAwIDAtLjUuNSAwIDJ6Ii8+CiAgICAgIDxwYXRoIGQ9Ik0yNSA4YTIuNSAyLjUgMCAxMS01IDAgMi41IDIuNSAwIDExNSAweiIvPgogICAgPC9nPgogICAgPHBhdGggZD0iTTE3LjUgMjZoMTBNMTUgMzBoMTVtLTcuNS0xNC41djVNMjAgMThoNSIgc3Ryb2tlPSIjODg4IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIi8+CiAgPC9nPgo8L3N2Zz4=',
    'bN': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDxwYXRoIGQ9Ik0yMiAxMGMxMC41IDEgMTYuNSA4IDE2IDI5SDE1YzAtOSAxMC02LjUgOC0yMSIgZmlsbD0iIzMzMyIvPgogICAgPHBhdGggZD0iTTI0IDE4Yy4zOCAyLjkxLTUuNTUgNy4zNy04IDktMyAyLTIuODIgNC4zNC01IDQtMS4wNDItLjk0IDEuNDEtMy4wNCAwLTMtMSAwIC4xOSAxLjIzLTEgMi0xIDAtNC4wMDMgMS00LTQgMC0yIDYtMTIgNi0xMnMxLjg5LTEuOSAyLTMuNWMtLjczLS45OTQtLjUtMi0uNS0zIDEtMSAzIDIuNSAzIDIuNWgycy43OC0xLjk5MiAyLjUtM2MxIDAgMSAzIDEgMyIgZmlsbD0iIzMzMyIvPgogICAgPHBhdGggZD0iTTkuNSAyNS41YS41LjUgMCAxMS0xIDAgLjUuNSAwIDExMSAwem01LjQzMy05Ljc1YS41IDEuNSAzMCAxMC0xLjMtLjc1LjUgMS41IDMwIDEwMS4zLjc1eiIgZmlsbD0iI2ZmZiIvPgogIDwvZz4KPC9zdmc+',
    'bP': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0NSA0NSI+CiAgPHBhdGggZD0iTTIyLjUgOWMtMi4yMSAwLTQgMS43OS00IDQgMCAuODkuMjkgMS43MS43OCAyLjM4QzE3LjMzIDE2LjUgMTYgMTguNTkgMTYgMjFjMCAyLjAzLjk0IDMuODQgMi40MSA1LjAzQzE1LjQxIDI3LjA5IDExIDMxLjU4IDExIDM5LjVIMzRjMC03LjkyLTQuNDEtMTIuNDEtNy40MS0xMy40N0MyOC4wNiAyNC44NCAyOSAyMy4wMyAyOSAyMWMwLTIuNDEtMS4zMy00LjUtMy4yOC01LjYyLjQ5LS42Ny43OC0xLjQ5Ljc4LTIuMzggMC0yLjIxLTEuNzktNC00LTR6IiBmaWxsPSIjMzMzIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+'
};
const PIECE_KEYS = { 'D': 'Q', 'R': 'K', 'T': 'R', 'F': 'B', 'C': 'N', 'P': 'P' };
function getPieceImage(type, color) {
    let prefix = (color === 0) ? 'w' : 'b';
    return PIECE_IMAGES[prefix + PIECE_KEYS[type]];
}

// Fonction utilitaire pour comparer des positions dans un tableau
function containsPosition(arr, pos) {
    return arr.some(m => m[0] === pos[0] && m[1] === pos[1]);
}

// Vérifie si une case est attaquée par les pièces de couleur "attacker"
// Utilise deplacements_pieces avec includeCastling=false pour éviter la récursion infinie
function isSquareAttacked(attacker, row, col) {
    for (let x = 0; x < pieces[attacker].length; x++) {
        let pi = pieces[attacker][x][0];
        let pj = pieces[attacker][x][1];
        if (pi < 0) continue;
        if (board[pi][pj] == null) continue;
        let de = deplacements_pieces(x, attacker, pi, pj, false);
        if (containsPosition(de, [row, col])) {
            return true;
        }
    }
    return false;
}

function initGame() {
    board = Array.from({length: 8}, () => Array(8).fill(null));
    board[0][0] = ['T',0]; board[0][1] = ['C',0]; board[0][2] = ['F',0]; board[0][3] = ['D',0];
    board[0][4] = ['R',0]; board[0][5] = ['F',0]; board[0][6] = ['C',0]; board[0][7] = ['T',0];
    for (let i = 0; i < 8; i++) {
        board[1][i] = ['P',0];
        board[6][i] = ['P',1];
    }
    board[7][0] = ['T',1]; board[7][1] = ['C',1]; board[7][2] = ['F',1]; board[7][3] = ['D',1];
    board[7][4] = ['R',1]; board[7][5] = ['F',1]; board[7][6] = ['C',1]; board[7][7] = ['T',1];

    pieces = [
        [[0,3],[0,4],[0,0],[0,7],[0,2],[0,5],[0,1],[0,6],[1,0],[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7]],
        [[7,3],[7,4],[7,0],[7,7],[7,2],[7,5],[7,1],[7,6],[6,0],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7]]
    ];
    castlingRights = {
        0: { kingside: true, queenside: true },
        1: { kingside: true, queenside: true }
    };
    currentTurn = 0;
    selectedSquare = null;
    validMoves = [];
    moveHistoryList = [];
    gameOver = false;
    capturedPieces = { 0: [], 1: [] };
    renderBoard();
    renderCapturedPieces();
    updateUI();
    updateHistory();
}

// ===== FONCTIONS DE DÉPLACEMENT =====

function deplacement_pion(c, i, j) {
    let case_possible = []
    let e = (c == 0) ? 1 : -1;

    // Avance simple et double
    if ((i == 1 && e == 1) || (i == 6 && e == -1)) {
        if (board[i+e][j] == null) {
            case_possible.push([i+e, j])
            if (board[i+2*e][j] == null) {
                case_possible.push([i+2*e, j])
            }
        }
    } else {
        if (i+e >= 0 && i+e < 8 && board[i+e][j] == null) {
            case_possible.push([i+e, j])
        }
    }

    // Captures diagonales (seulement s'il y a une pièce adverse)
    if (j+1 < 8 && i+e >= 0 && i+e < 8) {
        if (board[i+e][j+1] != null && board[i+e][j+1][1] != c) {
            case_possible.push([i+e, j+1])
        }
    }
    if (j-1 >= 0 && i+e >= 0 && i+e < 8) {
        if (board[i+e][j-1] != null && board[i+e][j-1][1] != c) {
            case_possible.push([i+e, j-1])
        }
    }
    return case_possible
}

function deplacement_tour(c, i, j) {
    let case_possible = []
    // 4 directions: haut, bas, gauche, droite
    let directions = [[-1,0],[1,0],[0,-1],[0,1]];
    for (let d = 0; d < directions.length; d++) {
        let di = directions[d][0], dj = directions[d][1];
        let x = 1;
        while (i+di*x >= 0 && i+di*x < 8 && j+dj*x >= 0 && j+dj*x < 8 && board[i+di*x][j+dj*x] == null) {
            case_possible.push([i+di*x, j+dj*x]);
            x++;
        }
        if (i+di*x >= 0 && i+di*x < 8 && j+dj*x >= 0 && j+dj*x < 8) {
            if (board[i+di*x][j+dj*x][1] != c) {
                case_possible.push([i+di*x, j+dj*x]);
            }
        }
    }
    return case_possible
}

function deplacement_roi(c, i, j, includeCastling) {
    if (includeCastling === undefined) includeCastling = true;
    let case_possible = []
    let directions = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    for (let d = 0; d < directions.length; d++) {
        let ni = i + directions[d][0];
        let nj = j + directions[d][1];
        if (ni >= 0 && ni < 8 && nj >= 0 && nj < 8) {
            if (board[ni][nj] == null || board[ni][nj][1] != c) {
                case_possible.push([ni, nj])
            }
        }
    }

    // Roque (seulement si on n'est pas dans un calcul d'attaque)
    if (!includeCastling) return case_possible;
    let opponent = (c == 0) ? 1 : 0;
    let baseRow = (c == 0) ? 0 : 7;
    if (i == baseRow && j == 4 && !isSquareAttacked(opponent, i, j)) {
        // Petit roque (kingside) : roi va en g (colonne 6)
        if (castlingRights[c].kingside) {
            if (board[baseRow][5] == null && board[baseRow][6] == null) {
                if (!isSquareAttacked(opponent, baseRow, 5) && !isSquareAttacked(opponent, baseRow, 6)) {
                    case_possible.push([baseRow, 6]);
                }
            }
        }
        // Grand roque (queenside) : roi va en c (colonne 2)
        if (castlingRights[c].queenside) {
            if (board[baseRow][3] == null && board[baseRow][2] == null && board[baseRow][1] == null) {
                if (!isSquareAttacked(opponent, baseRow, 3) && !isSquareAttacked(opponent, baseRow, 2)) {
                    case_possible.push([baseRow, 2]);
                }
            }
        }
    }

    return case_possible
}

function deplacement_cavalier(c, i, j) {
    let case_possible = []
    let sauts = [[-2,1],[-1,2],[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1]];
    for (let k = 0; k < sauts.length; k++) {
        let ni = i + sauts[k][0];
        let nj = j + sauts[k][1];
        if (ni >= 0 && ni < 8 && nj >= 0 && nj < 8) {
            if (board[ni][nj] == null || board[ni][nj][1] != c) {
                case_possible.push([ni, nj])
            }
        }
    }
    return case_possible
}

function deplacement_fou(c, i, j) {
    let case_possible = []
    let directions = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (let d = 0; d < directions.length; d++) {
        let di = directions[d][0], dj = directions[d][1];
        let x = 1;
        while (i+di*x >= 0 && i+di*x < 8 && j+dj*x >= 0 && j+dj*x < 8 && board[i+di*x][j+dj*x] == null) {
            case_possible.push([i+di*x, j+dj*x]);
            x++;
        }
        if (i+di*x >= 0 && i+di*x < 8 && j+dj*x >= 0 && j+dj*x < 8) {
            if (board[i+di*x][j+dj*x][1] != c) {
                case_possible.push([i+di*x, j+dj*x]);
            }
        }
    }
    return case_possible
}

// 0=Dame 1=Roi 2=Tour(a) 3=Tour(h) 4,5=Fou 6,7=Cavalier 8-15=Pions
function deplacements_pieces(n, c, i, j, includeCastling) {
    if (includeCastling === undefined) includeCastling = true;
    if (n == 0) {
        return deplacement_fou(c,i,j).concat(deplacement_tour(c,i,j));
    } else if (n == 1) {
        return deplacement_roi(c,i,j, includeCastling);
    } else if (n < 4) {
        return deplacement_tour(c,i,j);
    } else if (n < 6) {
        return deplacement_fou(c,i,j);
    } else if (n < 8) {
        return deplacement_cavalier(c,i,j);
    } else {
        return deplacement_pion(c,i,j);
    }
}

// ===== LOGIQUE D'ÉCHEC =====

function echec(c) {
    let piece_qui_mettent_echec = []
    let position_piece_qui_mettent_echec = []
    let s = c;
    let t = (c == 0) ? 1 : 0;

    let i_roi = pieces[s][1][0];
    let j_roi = pieces[s][1][1];

    for (let x = 0; x < pieces[t].length; x++) {
        let pi = pieces[t][x][0];
        let pj = pieces[t][x][1];
        if (pi < 0) continue;
        if (board[pi][pj] == null) continue;
        let de = deplacements_pieces(x, t, pi, pj, false);
        if (containsPosition(de, [i_roi, j_roi])) {
            piece_qui_mettent_echec.push(x);
            position_piece_qui_mettent_echec.push([pi, pj]);
        }
    }
    return [piece_qui_mettent_echec, position_piece_qui_mettent_echec];
}

function isMoveSafe(c, n, fromI, fromJ, toI, toJ) {
    let captured = board[toI][toJ];
    let original = board[fromI][fromJ];

    board[toI][toJ] = original;
    board[fromI][fromJ] = null;

    let oldPos = pieces[c][n].slice();
    pieces[c][n] = [toI, toJ];

    let capturedIdx = -1;
    let capturedColor = -1;
    if (captured) {
        capturedColor = captured[1];
        for (let x = 0; x < pieces[capturedColor].length; x++) {
            if (pieces[capturedColor][x][0] === toI && pieces[capturedColor][x][1] === toJ) {
                capturedIdx = x;
                pieces[capturedColor][x] = [-1, -1];
                break;
            }
        }
    }

    let [pi, po] = echec(c);

    // Restaurer
    pieces[c][n] = oldPos;
    if (capturedIdx >= 0) {
        pieces[capturedColor][capturedIdx] = [toI, toJ];
    }
    board[fromI][fromJ] = original;
    board[toI][toJ] = captured;

    return pi.length === 0;
}

// ===== COUPS POSSIBLES =====

function getValidMovesForSquare(row, col) {
    let piece = board[row][col];
    if (!piece) return [];
    let c = piece[1];
    for (let x = 0; x < pieces[c].length; x++) {
        if (pieces[c][x][0] === row && pieces[c][x][1] === col) {
            let de = deplacements_pieces(x, c, row, col);
            let safe = [];
            for (let y = 0; y < de.length; y++) {
                if (isMoveSafe(c, x, row, col, de[y][0], de[y][1])) {
                    safe.push(de[y]);
                }
            }
            return safe;
        }
    }
    return [];
}

function prochains_coup(c) {
    let liste_coup = [];
    for (let x = 0; x < 16; x++) {
        let i_x = pieces[c][x][0];
        let j_x = pieces[c][x][1];
        if (i_x < 0) continue;
        if (board[i_x][j_x] == null) continue;
        let de = deplacements_pieces(x, c, i_x, j_x);
        for (let y = 0; y < de.length; y++) {
            if (isMoveSafe(c, x, i_x, j_x, de[y][0], de[y][1])) {
                liste_coup.push([x, de[y][0], de[y][1]]);
            }
        }
    }
    return liste_coup;
}

// ===== RETOURNER L'ÉCHIQUIER =====

function flipBoard() {
    boardFlipped = !boardFlipped;
    renderBoard();
    renderCapturedPieces();
}

// ===== AFFICHAGE =====

function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';

    let allMoves = [];
    if (selectedSquare) {
        allMoves = getValidMovesForSquare(selectedSquare[0], selectedSquare[1]);
    }

    let [echecPieces, echecPos] = echec(currentTurn);
    let kingInCheck = echecPieces.length > 0;
    let kingRow = pieces[currentTurn][1][0];
    let kingCol = pieces[currentTurn][1][1];

    for (let displayRow = 0; displayRow < 8; displayRow++) {
        for (let displayCol = 0; displayCol < 8; displayCol++) {
            
            // CORRECTION ICI : 
            // Si le plateau n'est pas retourné, row = displayRow et col = displayCol
            // Si le plateau est retourné, on inverse les deux.
            let row = boardFlipped ? displayRow : (7 - displayRow);
            let col = boardFlipped ? (7 - displayCol) : displayCol;

            const sq = document.createElement('div');
            const isLight = (row + col) % 2 === 0;
            sq.className = `square ${isLight ? 'light' : 'dark'}`;

            // ... (reste du code de surbrillance identique)
            if (lastMove) {
                if ((row === lastMove[0] && col === lastMove[1]) || (row === lastMove[2] && col === lastMove[3])) {
                    sq.classList.add('last-move');
                }
            }
            if (selectedSquare && selectedSquare[0] === row && selectedSquare[1] === col) {
                sq.classList.add('selected');
            }
            if (kingInCheck && row === kingRow && col === kingCol) {
                sq.classList.add('in-check');
            }
            if (selectedSquare && containsPosition(allMoves, [row, col])) {
                const target = board[row][col];
                if (target && target[1] !== currentTurn) {
                    sq.classList.add('capture-move');
                } else {
                    sq.classList.add('valid-move');
                }
            }

            const piece = board[row][col];
            if (piece) {
                const pieceEl = document.createElement('img');
                pieceEl.className = 'piece';
                pieceEl.src = getPieceImage(piece[0], piece[1]);
                pieceEl.alt = piece[0];
                pieceEl.draggable = false;
                sq.appendChild(pieceEl);
            }

            // Coordonnées
            if (displayCol === 0) {
                const rank = document.createElement('span');
                rank.className = 'coord coord-rank';
                // Adaptation du libellé des rangées (1-8)
                rank.textContent = row + 1; 
                sq.appendChild(rank);
            }
            if (displayRow === 7) {
                const file = document.createElement('span');
                file.className = 'coord coord-file';
                file.textContent = FILES[col];
                sq.appendChild(file);
            }

            sq.addEventListener('click', () => onSquareClick(row, col));
            boardEl.appendChild(sq);
        }
    }
}

// Ordre de tri des pièces capturées (par valeur décroissante)
const PIECE_ORDER = { 'D': 0, 'T': 1, 'F': 2, 'C': 3, 'P': 4 };

function renderCapturedPieces() {
    // En haut : pièces capturées par le joueur du haut (noir normalement, blanc si retourné)
    // En bas : pièces capturées par le joueur du bas
    let topColor = boardFlipped ? 0 : 1;  // qui est en haut
    let bottomColor = boardFlipped ? 1 : 0; // qui est en bas
    // Les pièces capturées PAR le joueur du haut sont des pièces adverses (couleur du bas)
    let topCaptured = capturedPieces[topColor].slice().sort((a, b) => PIECE_ORDER[a] - PIECE_ORDER[b]);
    let bottomCaptured = capturedPieces[bottomColor].slice().sort((a, b) => PIECE_ORDER[a] - PIECE_ORDER[b]);

    let topEl = document.getElementById('capturedTop');
    let bottomEl = document.getElementById('capturedBottom');
    if (!topEl || !bottomEl) return;

    topEl.innerHTML = '';
    bottomEl.innerHTML = '';

    // Les pièces capturées PAR noir sont des pièces blanches, et vice versa
    let topPieceColor = bottomColor; // couleur des pièces capturées par le joueur du haut
    let bottomPieceColor = topColor; // couleur des pièces capturées par le joueur du bas

    for (let p of topCaptured) {
        let img = document.createElement('img');
        img.className = 'captured-piece';
        img.src = getPieceImage(p, topPieceColor);
        img.alt = p;
        img.draggable = false;
        topEl.appendChild(img);
    }
    for (let p of bottomCaptured) {
        let img = document.createElement('img');
        img.className = 'captured-piece';
        img.src = getPieceImage(p, bottomPieceColor);
        img.alt = p;
        img.draggable = false;
        bottomEl.appendChild(img);
    }
}

function updateUI() {
    document.getElementById('turnDot').className = `turn-dot ${currentTurn === 0 ? 'white' : 'black'}`;
    document.getElementById('turnText').textContent =
        currentTurn === 0 ? 'Trait aux Blancs' : 'Trait aux Noirs';

    // Vérifier échec et mat / pat
    let [echecPieces] = echec(currentTurn);
    let coups = prochains_coup(currentTurn);
    let statusEl = document.getElementById('statusText');
    if (coups.length === 0) {
        if (echecPieces.length > 0) {
            statusEl.textContent = (currentTurn === 0 ? 'Noirs' : 'Blancs') + ' gagnent par échec et mat !';
            statusEl.className = 'status-text alert';
            gameOver = true;
        } else {
            statusEl.textContent = 'Pat ! Match nul.';
            statusEl.className = 'status-text alert';
            gameOver = true;
        }
    } else if (echecPieces.length > 0) {
        statusEl.textContent = 'Échec !';
        statusEl.className = 'status-text alert';
    } else {
        statusEl.textContent = '';
        statusEl.className = 'status-text';
    }
}

function updateHistory() {
    const historyEl = document.getElementById('moveHistory');
    historyEl.innerHTML = '';
    for (let i = 0; i < moveHistoryList.length; i += 2) {
        const pair = document.createElement('div');
        pair.className = 'move-pair';
        let num = document.createElement('span');
        num.className = 'move-number';
        num.textContent = (Math.floor(i/2) + 1) + '.';
        pair.appendChild(num);

        let whiteMove = document.createElement('span');
        whiteMove.className = 'white-move';
        whiteMove.textContent = moveHistoryList[i];
        pair.appendChild(whiteMove);

        if (i+1 < moveHistoryList.length) {
            let blackMove = document.createElement('span');
            blackMove.className = 'black-move';
            blackMove.textContent = moveHistoryList[i+1];
            pair.appendChild(blackMove);
        }
        historyEl.appendChild(pair);
    }
    historyEl.scrollTop = historyEl.scrollHeight;
}

// ===== GESTION DES CLICS =====

function onSquareClick(row, col) {
    if (gameOver) return;
    const piece = board[row][col];

    if (selectedSquare) {
        let moves = getValidMovesForSquare(selectedSquare[0], selectedSquare[1]);

        if (containsPosition(moves, [row, col])) {
            const [oldRow, oldCol] = selectedSquare;
            const movingPiece = board[oldRow][oldCol];
            let c = movingPiece[1];
            let moveText = '';

            // Trouver l'indice de la pièce dans pieces
            let pieceIdx = -1;
            for (let x = 0; x < pieces[c].length; x++) {
                if (pieces[c][x][0] === oldRow && pieces[c][x][1] === oldCol) {
                    pieceIdx = x;
                    break;
                }
            }

            // NOUVEAU: Détecter le roque (le roi bouge de 2 cases)
            let isCastle = (movingPiece[0] === 'R' && Math.abs(col - oldCol) === 2);

            // Mettre à jour les droits de roque
            if (movingPiece[0] === 'R') {
                castlingRights[c].kingside = false;
                castlingRights[c].queenside = false;
            }
            if (movingPiece[0] === 'T') {
                let baseRow = (c == 0) ? 0 : 7;
                if (oldRow === baseRow && oldCol === 0) castlingRights[c].queenside = false;
                if (oldRow === baseRow && oldCol === 7) castlingRights[c].kingside = false;
            }

            // Mettre à jour pieces pour la pièce qui bouge
            if (pieceIdx >= 0) {
                pieces[c][pieceIdx] = [row, col];
            }

            // Si capture, marquer la pièce capturée
            if (board[row][col]) {
                let capturedPiece = board[row][col];
                let ec = capturedPiece[1];
                // Ajouter aux pièces capturées PAR le joueur qui joue
                capturedPieces[c].push(capturedPiece[0]);
                for (let x = 0; x < pieces[ec].length; x++) {
                    if (pieces[ec][x][0] === row && pieces[ec][x][1] === col) {
                        pieces[ec][x] = [-1, -1];
                        break;
                    }
                }
                // Si une tour est capturée, retirer le droit de roque correspondant
                if (capturedPiece[0] === 'T') {
                    let capturedColor = capturedPiece[1];
                    let capturedBaseRow = (capturedColor == 0) ? 0 : 7;
                    if (row === capturedBaseRow && col === 0) castlingRights[capturedColor].queenside = false;
                    if (row === capturedBaseRow && col === 7) castlingRights[capturedColor].kingside = false;
                }
            }

            // Effectuer le coup
            board[row][col] = movingPiece;
            board[oldRow][oldCol] = null;

            // NOUVEAU: Si roque, déplacer aussi la tour
            if (isCastle) {
                let baseRow = (c == 0) ? 0 : 7;
                if (col === 6) { // Petit roque
                    board[baseRow][5] = board[baseRow][7];
                    board[baseRow][7] = null;
                    // Mettre à jour pieces pour la tour h (index 3)
                    pieces[c][3] = [baseRow, 5];
                    moveText = 'O-O';
                } else if (col === 2) { // Grand roque
                    board[baseRow][3] = board[baseRow][0];
                    board[baseRow][0] = null;
                    // Mettre à jour pieces pour la tour a (index 2)
                    pieces[c][2] = [baseRow, 3];
                    moveText = 'O-O-O';
                }
            }

            if (!moveText) {
                moveText = `${FILES[oldCol]}${(c==0)?(oldRow+1):(8-oldRow)} → ${FILES[col]}${(c==0)?(row+1):(8-row)}`;
            }

            lastMove = [oldRow, oldCol, row, col];
            currentTurn = currentTurn === 0 ? 1 : 0;
            if (playAgainstBot && currentTurn === botColor && !gameOver) {
                setTimeout(askEngineForMove, 300);
            }
            selectedSquare = null;
            validMoves = [];
            moveHistoryList.push(moveText);

            renderBoard();
            renderCapturedPieces();
            updateUI();
            updateHistory();
        } else {
            if (piece && piece[1] === currentTurn) {
                selectedSquare = [row, col];
                renderBoard();
            } else {
                selectedSquare = null;
                renderBoard();
            }
        }
    } else {
        if (piece && piece[1] === currentTurn) {
            selectedSquare = [row, col];
            renderBoard();
        }
    }
}

initGame();

// ══════════════════════════════════════════════════════════════════
// API BRIDGE — Lien entre ton échiquier JS et le serveur Python
// Ajoute ce code à la fin de ton fichier correction.js
// ══════════════════════════════════════════════════════════════════

// Adresse de ton serveur Python
// En local : "http://localhost:5000"
// Sur alwaysdata : adapte l'URL quand tu déploieras
let API_URL = "https://louisbonvoisin.alwaysdata.net/api";
const LOCAL_URL = "http://localhost:5000/api";
const REMOTE_URL = "https://louisbonvoisin.alwaysdata.net/api";
let useLocalServer = false;

function toggleServer() {
    useLocalServer = !useLocalServer;
    API_URL = useLocalServer ? LOCAL_URL : REMOTE_URL;
    document.getElementById("serverToggle").textContent = 
        useLocalServer ? "Serveur : MON PC" : "Serveur : EN LIGNE";
}
// ── Conversion du board en FEN ───────────────────────────────────


const PIECE_FR_TO_FEN = {
    'R': 'k',  // Roi
    'D': 'q',  // Dame
    'T': 'r',  // Tour
    'F': 'b',  // Fou (Bishop)
    'C': 'n',  // Cavalier (kNight)
    'P': 'p'   // Pion
};

function boardToFEN() {
    // Champ 1 : pièces
    let fen = "";
    for (let row = 0; row < 8; row++) {
        let empty = 0;
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (!piece) {
                empty++;
            } else {
                if (empty > 0) {
                    fen += empty;
                    empty = 0;
                }
                let letter = PIECE_FR_TO_FEN[piece[0]];
                if (piece[1] === 1) letter = letter.toUpperCase(); // 1 = blanc
                fen += letter;
            }
        }
        if (empty > 0) fen += empty;
        if (row < 7) fen += "/";
    }

    // Champ 2 : trait
    const turn = currentTurn === 1 ? 'w' : 'b';

    // Champ 3 : roque
    let castling = "";
    if (castlingRights[1]?.kingside)  castling += "K";
    if (castlingRights[1]?.queenside) castling += "Q";
    if (castlingRights[0]?.kingside)  castling += "k";
    if (castlingRights[0]?.queenside) castling += "q";
    if (castling === "") castling = "-";

    // Champ 4 : en passant (- pour l'instant)
    const enPassant = "-";

    return `${fen} ${turn} ${castling} ${enPassant} 0 1`;
}

// ── Demande un coup au serveur Python ────────────────────────────

async function askEngineForMove() {
    const fen = boardToFEN();
    if (!fen) {
        console.error("boardToFEN() n'est pas encore implémenté !");
        return;
    }

    console.log("FEN envoyé :", fen);
    
    try {
        const depth = parseInt(document.getElementById("depthSelect").value) || 4;
        const response = await fetch(`${API_URL}/move`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fen: fen, depth: depth }),
        });

        const data = await response.json();
        console.log("Réponse du serveur :", data);

        if (data.move) {
            applyEngineMove(data.move);
        } else {
            console.log("Aucun coup trouvé :", data.error);
        }
    } catch (err) {
        console.error("Erreur de communication avec le serveur :", err);
    }
}

function toggleBot() {
    playAgainstBot = !playAgainstBot;
    const btn = document.getElementById('btnBot');
    btn.textContent = playAgainstBot 
        ? "Jouer contre le bot : OUI" 
        : "Jouer contre le bot : NON";

    // Si on active le bot et c'est son tour, il joue
    if (playAgainstBot && currentTurn === botColor && !gameOver) {
        setTimeout(askEngineForMove, 300);
    }
}


// ── Applique le coup du moteur sur ton échiquier ─────────────────

function applyEngineMove(uci) {
    console.log("applyEngineMove appelé avec :", uci);
    // Parse le coup UCI : "e2e4" → from(col=4,row=6) to(col=4,row=4)
    const fromCol  = uci.charCodeAt(0) - 97;     // 'a'=0 ... 'h'=7
    const fromRow  = 8 - parseInt(uci[1]);         // '1'→row 7, '8'→row 0
    const toCol    = uci.charCodeAt(2) - 97;
    const toRow    = 8 - parseInt(uci[3]);
    const promotion = uci.length > 4 ? uci[4] : null;

    // Simule un clic sur la case de départ puis sur la case d'arrivée
    // (ça utilise ta propre logique de déplacement)
    console.log("Clic 1:", fromRow, fromCol, "Clic 2:", toRow, toCol);
    onSquareClick(fromRow, fromCol);   // sélectionne la pièce
    onSquareClick(toRow, toCol);       // joue le coup

    // Si c'est une promotion, il faudra adapter selon ta gestion
    // (ton code gère peut-être déjà la promotion via un popup)
}


// ── Appel automatique : quand c'est au tour de l'IA ──────────────
// Appelle askEngineForMove() après chaque coup du joueur humain.
//
// OPTION 1 : Le joueur est blanc, l'IA est noire
// → Ajoute ceci dans ta fonction qui gère la fin d'un coup :
//
//   if (currentTurn === 'black' && !gameOver) {
//       setTimeout(askEngineForMove, 300);  // petit délai pour le rendu
//   }
//
// OPTION 2 : Bouton manuel pour tester
// → Ajoute un bouton dans ton HTML :
//   <button onclick="askEngineForMove()">Coup de l'IA</button>