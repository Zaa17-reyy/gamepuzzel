// ==================== GAME 2: MOBIL-MOBILAN ====================
class RacingCar {
    constructor(canvas, updateScoreUI) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.updateScoreUI = updateScoreUI;
        this.init();
    }

    init() {
        this.canvas.width = 400;
        this.canvas.height = 600;
        this.car = { x: 180, y: 520, width: 40, height: 60 };
        this.enemies = [];
        this.score = 0;
        this.speed = 3;
        this.gameOver = false;
        this.leftPressed = false;
        this.rightPressed = false;
        this.setupControls();
        this.gameLoop();
    }

    setupControls() {
        const keyHandler = (e, value) => {
            if (e.key === 'ArrowLeft') this.leftPressed = value;
            if (e.key === 'ArrowRight') this.rightPressed = value;
            e.preventDefault();
        };
        window.addEventListener('keydown', (e) => keyHandler(e, true));
        window.addEventListener('keyup', (e) => keyHandler(e, false));
        this.cleanup = () => {
            window.removeEventListener('keydown', keyHandler);
            window.removeEventListener('keyup', keyHandler);
        };
    }

    update() {
        if (this.gameOver) return;
        
        if (this.leftPressed && this.car.x > 20) this.car.x -= 5;
        if (this.rightPressed && this.car.x < this.canvas.width - this.car.width - 20) this.car.x += 5;
        
        this.score++;
        this.updateScoreUI(Math.floor(this.score / 60));
        this.speed = 3 + Math.floor(this.score / 600);
        
        if (Math.random() < 0.02) {
            this.enemies.push({ 
                x: Math.random() * (this.canvas.width - 40), 
                y: -60, 
                width: 40, 
                height: 60 
            });
        }
        
        for (let i = 0; i < this.enemies.length; i++) {
            this.enemies[i].y += this.speed;
            
            if (this.enemies[i].y > this.canvas.height) {
                this.enemies.splice(i, 1);
                i--;
                continue;
            }
            
            if (this.enemies[i].x < this.car.x + this.car.width && 
                this.enemies[i].x + this.enemies[i].width > this.car.x &&
                this.enemies[i].y < this.car.y + this.car.height && 
                this.enemies[i].y + this.enemies[i].height > this.car.y) {
                this.endGame();
            }
        }
    }

    endGame() {
        this.gameOver = true;
        playSound('hit');
        let finalScore = Math.floor(this.score / 60);
        let hs = localStorage.getItem('hs_car') || 0;
        if (finalScore > hs) {
            localStorage.setItem('hs_car', finalScore);
        }
        document.getElementById('gameMessage').innerHTML = '💥 GAME OVER! Skor: ' + finalScore + ' 💥<br>Tekan tombol restart di menu untuk main lagi';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Road
        this.ctx.fillStyle = '#34495e';
        this.ctx.fillRect(40, 0, this.canvas.width - 80, this.canvas.height);
        
        // Road lines
        this.ctx.fillStyle = '#f1c40f';
        for (let i = 0; i < 20; i++) {
            this.ctx.fillRect(this.canvas.width/2 - 5, (i * 50 + Date.now()/10) % this.canvas.height, 10, 25);
        }
        
        // Player Car
        this.ctx.fillStyle = '#3498db';
        this.ctx.fillRect(this.car.x, this.car.y, this.car.width, this.car.height);
        
        // Enemy Cars
        this.ctx.fillStyle = '#e74c3c';
        for (let enemy of this.enemies) {
            this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        }
        
        // Score
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 20px Poppins';
        this.ctx.fillText('Skor: ' + Math.floor(this.score/60), 10, 30);
        this.ctx.fillText('Kecepatan: ' + Math.floor(this.speed * 10), 10, 55);
    }

    gameLoop() {
        this.update();
        this.draw();
        if (!this.gameOver) {
            requestAnimationFrame(() => this.gameLoop());
        }
    }
}
