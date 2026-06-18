// ==================== GAME 3: PUZZLE 3x3 ====================
class SlidingPuzzle {
    constructor(canvas, updateScoreUI) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.updateScoreUI = updateScoreUI;
        this.init();
    }

    init() {
        this.canvas.width = 360;
        this.canvas.height = 360;
        this.size = 3;
        this.tileSize = 120;
        this.tiles = [];
        this.moves = 0;
        this.gameWon = false;
        this.initTiles();
        this.shuffle();
        this.draw();
        this.setupControls();
    }

    initTiles() {
        this.tiles = [];
        for (let i = 0; i < this.size * this.size; i++) {
            this.tiles.push(i);
        }
    }

    shuffle() {
        for (let i = 0; i < 200; i++) {
            let empty = this.tiles.indexOf(this.size * this.size - 1);
            let neighbors = this.getNeighbors(empty);
            let random = neighbors[Math.floor(Math.random() * neighbors.length)];
            [this.tiles[empty], this.tiles[random]] = [this.tiles[random], this.tiles[empty]];
        }
        this.moves = 0;
        this.updateScoreUI(this.moves);
    }

    getNeighbors(index) {
        let row = Math.floor(index / this.size);
        let col = index % this.size;
        let neighbors = [];
        if (row > 0) neighbors.push(index - this.size);
        if (row < this.size - 1) neighbors.push(index + this.size);
        if (col > 0) neighbors.push(index - 1);
        if (col < this.size - 1) neighbors.push(index + 1);
        return neighbors;
    }

    setupControls() {
        this.canvas.onclick = (e) => {
            if (this.gameWon) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            const mouseX = (e.clientX - rect.left) * scaleX;
            const mouseY = (e.clientY - rect.top) * scaleY;
            const col = Math.floor(mouseX / this.tileSize);
            const row = Math.floor(mouseY / this.tileSize);
            const clickedIndex = row * this.size + col;
            const emptyIndex = this.tiles.indexOf(this.size * this.size - 1);
            
            if (this.getNeighbors(emptyIndex).includes(clickedIndex)) {
                [this.tiles[emptyIndex], this.tiles[clickedIndex]] = [this.tiles[clickedIndex], this.tiles[emptyIndex]];
                this.moves++;
                this.updateScoreUI(this.moves);
                this.draw();
                this.checkWin();
                playSound('score');
            }
        };
    }

    checkWin() {
        let win = true;
        for (let i = 0; i < this.tiles.length - 1; i++) {
            if (this.tiles[i] !== i) {
                win = false;
                break;
            }
        }
        
        if (win && !this.gameWon) {
            this.gameWon = true;
            playSound('win');
            let hs = localStorage.getItem('hs_puzzle') || 0;
            if (this.moves < hs || hs === 0) {
                localStorage.setItem('hs_puzzle', this.moves);
            }
            document.getElementById('gameMessage').innerHTML = '🎉 PUZZLE SELESAI! Langkah: ' + this.moves + ' 🎉';
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'];
        
        for (let i = 0; i < this.tiles.length; i++) {
            let row = Math.floor(i / this.size);
            let col = i % this.size;
            let x = col * this.tileSize;
            let y = row * this.tileSize;
            let value = this.tiles[i];
            
            if (value !== this.size * this.size - 1) {
                // Gradient background
                const gradient = this.ctx.createLinearGradient(x, y, x + this.tileSize, y + this.tileSize);
                gradient.addColorStop(0, colors[value % colors.length]);
                gradient.addColorStop(1, colors[(value + 4) % colors.length]);
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(x, y, this.tileSize - 2, this.tileSize - 2);
                
                // Number
                this.ctx.fillStyle = 'white';
                this.ctx.font = 'bold 45px Poppins';
                this.ctx.fillText(value + 1, x + 40, y + 75);
            } else {
                // Empty tile
                this.ctx.fillStyle = '#1a1a2e';
                this.ctx.fillRect(x, y, this.tileSize - 2, this.tileSize - 2);
            }
        }
    }
}