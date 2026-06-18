// ==================== GAME 1: JUMPING BIRD ====================
class JumpingBird {
    constructor(canvas, updateScoreUI) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.updateScoreUI = updateScoreUI;
        this.init();
    }

    init() {
        this.canvas.width = 400;
        this.canvas.height = 600;
        this.bird = { x: 80, y: 300, radius: 15, velocity: 0, gravity: 0.5 };
        this.pipes = [];
        this.pipeWidth = 60;
        this.pipeGap = 150;
        this.frame = 0;
        this.score = 0;
        this.gameOver = false;
        this.addPipe();
        this.setupControls();
        this.gameLoop();
    }

    addPipe() {
        let minHeight = 80;
        let maxHeight = this.canvas.height - this.pipeGap - minHeight;
        let topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        this.pipes.push({ 
            x: this.canvas.width, 
            topHeight: topHeight, 
            bottomY: topHeight + this.pipeGap, 
            counted: false 
        });
    }

    setupControls() {
        const handleJump = (e) => {
            if (e.type === 'keydown' && e.code !== 'Space') return;
            if (this.gameOver) return;
            this.bird.velocity = -7;
            playSound('jump');
            e.preventDefault();
        };
        this.canvas.addEventListener('click', handleJump);
        window.addEventListener('keydown', handleJump);
        this.cleanup = () => {
            this.canvas.removeEventListener('click', handleJump);
            window.removeEventListener('keydown', handleJump);
        };
    }

    update() {
        if (this.gameOver) return;
        
        this.bird.velocity += this.bird.gravity;
        this.bird.y += this.bird.velocity;
        
        if (this.bird.y + this.bird.radius > this.canvas.height || 
            this.bird.y - this.bird.radius < 0) {
            this.endGame();
        }
        
        for (let pipe of this.pipes) {
            pipe.x -= 3;
            
            if (!pipe.counted && pipe.x + this.pipeWidth < this.bird.x) {
                pipe.counted = true;
                this.score++;
                this.updateScoreUI(this.score);
                playSound('score');
            }
            
            if (this.bird.x + this.bird.radius > pipe.x && 
                this.bird.x - this.bird.radius < pipe.x + this.pipeWidth) {
                if (this.bird.y - this.bird.radius < pipe.topHeight || 
                    this.bird.y + this.bird.radius > pipe.bottomY) {
                    this.endGame();
                }
            }
        }
        
        this.pipes = this.pipes.filter(p => p.x + this.pipeWidth > 0);
        this.frame++;
        
        if (this.frame % 90 === 0) {
            this.addPipe();
        }
    }

    endGame() {
        this.gameOver = true;
        playSound('hit');
        let hs = localStorage.getItem('hs_bird') || 0;
        if (this.score > hs) {
            localStorage.setItem('hs_bird', this.score);
        }
        document.getElementById('gameMessage').innerHTML = '💀 GAME OVER! Skor: ' + this.score + ' 💀<br>Tekan tombol restart di menu untuk main lagi';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Sky
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Pipes
        for (let pipe of this.pipes) {
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.topHeight);
            this.ctx.fillRect(pipe.x, pipe.bottomY, this.pipeWidth, this.canvas.height - pipe.bottomY);
        }
        
        // Bird
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.bird.x, this.bird.y, this.bird.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Eye
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(this.bird.x + 5, this.bird.y - 5, 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = 'black';
        this.ctx.beginPath();
        this.ctx.arc(this.bird.x + 7, this.bird.y - 5, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Score
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 30px Poppins';
        this.ctx.fillText(this.score, this.canvas.width/2 - 15, 50);
    }

    gameLoop() {
        this.update();
        this.draw();
        if (!this.gameOver) {
            requestAnimationFrame(() => this.gameLoop());
        }
    }
}