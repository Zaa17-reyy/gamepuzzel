// ==================== GAME 4: SUPER MARIO (Double Jump + Fireball) ====================
class SuperMarioGame {
    constructor(canvas, updateScoreUI) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.updateScoreUI = updateScoreUI;
        this.init();
    }

    init() {
        this.canvas.width = 900;
        this.canvas.height = 500;
        this.levelWidth = 2800;
        this.cameraX = 0;
        
        // Platforms
        this.platforms = [
            { x: 0, y: 450, width: this.levelWidth, height: 50 },
            { x: 200, y: 400, width: 80, height: 20 },
            { x: 400, y: 370, width: 60, height: 20 },
            { x: 600, y: 340, width: 80, height: 20 },
            { x: 800, y: 310, width: 60, height: 20 },
            { x: 1000, y: 370, width: 80, height: 20 },
            { x: 1200, y: 340, width: 60, height: 20 },
            { x: 1400, y: 310, width: 80, height: 20 },
            { x: 1600, y: 370, width: 60, height: 20 },
            { x: 1800, y: 340, width: 80, height: 20 },
            { x: 2000, y: 400, width: 60, height: 20 },
            { x: 2200, y: 370, width: 80, height: 20 },
            { x: 2400, y: 340, width: 60, height: 20 },
            { x: 2600, y: 400, width: 80, height: 20 }
        ];
        
        // Mario properties
        this.mario = {
            x: 100, y: 0, width: 32, height: 32,
            vx: 0, vy: 0, onGround: true,
            jumpsLeft: 2, facingRight: true,
            canShoot: false, invincibleFrames: 0
        };
        
        // Game objects
        this.coins = [];
        this.enemies = [];
        this.powerups = [];
        this.fireballs = [];
        
        // Game state
        this.score = 0;
        this.lives = 3;
        this.gameRunning = true;
        this.gameWin = false;
        this.gravity = 0.8;
        this.shootCooldown = 0;
        this.doubleJumpEffect = 0;
        
        // Controls
        this.keys = { a: false, d: false };
        
        this.generateCoins();
        this.generateEnemies();
        this.generatePowerups();
        this.mario.y = this.getGroundY(100);
        this.setupControls();
        this.gameLoop();
    }

    getGroundY(x) {
        for (let platform of this.platforms) {
            if (x + this.mario.width > platform.x && x < platform.x + platform.width) {
                return platform.y - this.mario.height;
            }
        }
        return 450 - this.mario.height;
    }

    generateCoins() {
        this.coins = [];
        for (let i = 0; i < 30; i++) {
            this.coins.push({
                x: 150 + i * 90,
                y: 340 - (i % 3) * 30,
                width: 12, height: 12,
                collected: false
            });
        }
    }

    generateEnemies() {
        this.enemies = [
            { x: 400, y: 420, width: 28, height: 28, direction: 0.6, type: 'goomba', startX: 350, endX: 550 },
            { x: 800, y: 280, width: 28, height: 28, direction: 0.7, type: 'goomba', startX: 750, endX: 950 },
            { x: 1400, y: 280, width: 28, height: 28, direction: -0.6, type: 'goomba', startX: 1350, endX: 1550 },
            { x: 2000, y: 370, width: 28, height: 28, direction: 0.6, type: 'goomba', startX: 1950, endX: 2150 },
            { x: 2400, y: 310, width: 28, height: 32, direction: -0.7, type: 'koopa', startX: 2350, endX: 2550 }
        ];
    }

    generatePowerups() {
        this.powerups = [
            { x: 600, y: 320, width: 20, height: 20, type: 'flower', collected: false },
            { x: 1500, y: 280, width: 20, height: 20, type: 'flower', collected: false },
            { x: 2300, y: 310, width: 20, height: 20, type: 'flower', collected: false }
        ];
    }

    setupControls() {
        const keyDown = (e) => {
            if (e.key === 'a') this.keys.a = true;
            if (e.key === 'd') this.keys.d = true;
            if (e.key === 'w') {
                e.preventDefault();
                this.jump();
            }
            if (e.key === 'f') {
                e.preventDefault();
                this.shoot();
            }
        };
        
        const keyUp = (e) => {
            if (e.key === 'a') this.keys.a = false;
            if (e.key === 'd') this.keys.d = false;
        };
        
        window.addEventListener('keydown', keyDown);
        window.addEventListener('keyup', keyUp);
        
        this.cleanup = () => {
            window.removeEventListener('keydown', keyDown);
            window.removeEventListener('keyup', keyUp);
        };
    }

    jump() {
        if (!this.gameRunning || this.gameWin) return;
        
        if (this.mario.onGround) {
            // First jump from ground
            this.mario.vy = -9;
            this.mario.onGround = false;
            this.mario.jumpsLeft = 1;
            playSound('jump');
        } else if (this.mario.jumpsLeft > 0 && !this.mario.onGround) {
            // DOUBLE JUMP in air!
            this.mario.vy = -8;
            this.mario.jumpsLeft = 0;
            this.doubleJumpEffect = 15;
            playSound('doubleJump');
            document.getElementById('gameMessage').innerHTML = '🦘 DOUBLE JUMP! 🦘';
            setTimeout(() => {
                if (document.getElementById('gameMessage').innerHTML === '🦘 DOUBLE JUMP! 🦘')
                    document.getElementById('gameMessage').innerHTML = '';
            }, 500);
        }
    }

    shoot() {
        if (!this.mario.canShoot || this.shootCooldown > 0 || !this.gameRunning || this.gameWin) {
            if (!this.mario.canShoot) {
                document.getElementById('gameMessage').innerHTML = '🌸 Ambil bunga dulu untuk menembak! 🌸';
                setTimeout(() => {
                    if (document.getElementById('gameMessage').innerHTML === '🌸 Ambil bunga dulu untuk menembak! 🌸')
                        document.getElementById('gameMessage').innerHTML = '';
                }, 1500);
            }
            return;
        }
        
        this.fireballs.push({
            x: this.mario.x + (this.mario.facingRight ? this.mario.width : -15),
            y: this.mario.y + 15,
            width: 12, height: 12,
            direction: this.mario.facingRight ? 7 : -7,
            vy: -2
        });
        this.shootCooldown = 25;
        playSound('score');
    }

    update() {
        if (!this.gameRunning || this.gameWin) return;
        
        // Cooldowns
        if (this.shootCooldown > 0) this.shootCooldown--;
        if (this.doubleJumpEffect > 0) this.doubleJumpEffect--;
        if (this.mario.invincibleFrames > 0) this.mario.invincibleFrames--;
        
        // Horizontal movement
        this.mario.vx = 0;
        if (this.keys.a) this.mario.vx = -4;
        if (this.keys.d) this.mario.vx = 4;
        this.mario.x += this.mario.vx;
        
        if (this.mario.vx !== 0) this.mario.facingRight = this.mario.vx > 0;
        this.mario.x = Math.max(20, Math.min(this.mario.x, this.levelWidth - this.mario.width - 20));
        
        // Gravity
        this.mario.vy += this.gravity;
        this.mario.y += this.mario.vy;
        this.mario.onGround = false;
        
        // Platform collision
        for (let platform of this.platforms) {
            if (this.mario.y + this.mario.height > platform.y && 
                this.mario.y + this.mario.height < platform.y + platform.height + 15 &&
                this.mario.x + this.mario.width > platform.x && 
                this.mario.x < platform.x + platform.width && 
                this.mario.vy > 0) {
                this.mario.y = platform.y - this.mario.height;
                this.mario.onGround = true;
                this.mario.vy = 0;
                this.mario.jumpsLeft = 2; // Reset double jump
            }
        }
        
        // Fall to death
        if (this.mario.y > 520) {
            this.lives--;
            this.updateUI();
            if (this.lives <= 0) {
                this.endGame();
            } else {
                this.respawn();
            }
        }
        
        // Coins collection
        for (let coin of this.coins) {
            if (!coin.collected && 
                this.mario.x < coin.x + coin.width && this.mario.x + this.mario.width > coin.x &&
                this.mario.y < coin.y + coin.height && this.mario.y + this.mario.height > coin.y) {
                coin.collected = true;
                this.score += 10;
                this.updateUI();
                playSound('coin');
            }
        }
        
        // Power-ups
        for (let powerup of this.powerups) {
            if (!powerup.collected && 
                this.mario.x < powerup.x + powerup.width && this.mario.x + this.mario.width > powerup.x &&
                this.mario.y < powerup.y + powerup.height && this.mario.y + this.mario.height > powerup.y) {
                powerup.collected = true;
                this.mario.canShoot = true;
                playSound('powerup');
                document.getElementById('gameMessage').innerHTML = '🔥 MARIO DAPAT BOLA API! Tekan F untuk menembak! 🔥';
                setTimeout(() => {
                    if (document.getElementById('gameMessage').innerHTML === '🔥 MARIO DAPAT BOLA API! Tekan F untuk menembak! 🔥')
                        document.getElementById('gameMessage').innerHTML = '';
                }, 2000);
            }
        }
        
        // Enemies
        for (let i = 0; i < this.enemies.length; i++) {
            let enemy = this.enemies[i];
            enemy.x += enemy.direction;
            if (enemy.x <= enemy.startX || enemy.x >= enemy.endX) {
                enemy.direction *= -1;
            }
            
            if (this.mario.x < enemy.x + enemy.width && this.mario.x + this.mario.width > enemy.x &&
                this.mario.y < enemy.y + enemy.height && this.mario.y + this.mario.height > enemy.y) {
                
                if (this.mario.invincibleFrames > 0) {
                    this.enemies.splice(i, 1);
                    this.score += 30;
                    this.updateUI();
                    i--;
                } else if (this.mario.vy > 0 && this.mario.y + this.mario.height - 10 < enemy.y + enemy.height) {
                    this.enemies.splice(i, 1);
                    this.score += 30;
                    this.updateUI();
                    this.mario.vy = -8;
                    playSound('kill');
                    i--;
                } else {
                    this.lives--;
                    this.updateUI();
                    playSound('hit');
                    if (this.lives <= 0) {
                        this.endGame();
                    } else {
                        this.respawn();
                    }
                    break;
                }
            }
        }
        
        // Fireballs
        for (let i = 0; i < this.fireballs.length; i++) {
            let fb = this.fireballs[i];
            fb.x += fb.direction;
            fb.vy += this.gravity * 0.6;
            fb.y += fb.vy;
            
            if (fb.x > this.levelWidth || fb.x < 0 || fb.y > 550) {
                this.fireballs.splice(i, 1);
                i--;
                continue;
            }
            
            for (let j = 0; j < this.enemies.length; j++) {
                if (fb.x + fb.width > this.enemies[j].x && fb.x < this.enemies[j].x + this.enemies[j].width &&
                    fb.y + fb.height > this.enemies[j].y && fb.y < this.enemies[j].y + this.enemies[j].height) {
                    this.enemies.splice(j, 1);
                    this.fireballs.splice(i, 1);
                    this.score += 30;
                    this.updateUI();
                    i--;
                    break;
                }
            }
        }
        
        // Camera follow
        this.cameraX = Math.max(0, Math.min(this.mario.x - 350, this.levelWidth - this.canvas.width));
        
        // Win condition
        if (this.mario.x > 2700) {
            this.gameWin = true;
            playSound('win');
            document.getElementById('gameMessage').innerHTML = '🎉 SELAMAT! KAMU MENYELESAIKAN LEVEL! 🎉';
        }
    }

    respawn() {
        this.mario.x = 100;
        this.mario.y = this.getGroundY(100);
        this.mario.vy = 0;
        this.mario.canShoot = false;
        this.mario.jumpsLeft = 2;
        this.mario.invincibleFrames = 60;
        this.updateUI();
        document.getElementById('gameMessage').innerHTML = '💔 Nyawa berkurang! 💔';
        setTimeout(() => {
            if (document.getElementById('gameMessage').innerHTML === '💔 Nyawa berkurang! 💔')
                document.getElementById('gameMessage').innerHTML = '';
        }, 1000);
    }

    endGame() {
        this.gameRunning = false;
        playSound('hit');
        document.getElementById('gameMessage').innerHTML = '💀 GAME OVER! Skor: ' + this.score + ' 💀';
    }

    updateUI() {
        this.updateScoreUI(this.score);
        const collectedCoins = this.coins.filter(c => c.collected).length;
        document.getElementById('gameStats').innerHTML = `
            <div>⭐ Skor: <span id="currentScore">${this.score}</span></div>
            <div>❤️ Nyawa: <span id="lives">${this.lives}</span></div>
            <div>🪙 Koin: <span id="coins">${collectedCoins}</span></div>
        `;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Sky
        this.ctx.fillStyle = '#0a0a2a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Stars
        this.ctx.fillStyle = 'white';
        for (let i = 0; i < 80; i++) {
            this.ctx.fillRect((i * 113 + Date.now() / 20) % this.canvas.width, (i * 47) % this.canvas.height, 1.5, 1.5);
        }
        
        // Moon
        this.ctx.fillStyle = '#FFEAA7';
        this.ctx.beginPath();
        this.ctx.arc(750, 60, 35, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Platforms
        for (let platform of this.platforms) {
            let drawX = platform.x - this.cameraX;
            if (drawX + platform.width > 0 && drawX < this.canvas.width) {
                this.ctx.fillStyle = '#8B4513';
                this.ctx.fillRect(drawX, platform.y, platform.width, platform.height);
                this.ctx.fillStyle = '#228B22';
                this.ctx.fillRect(drawX, platform.y - 5, platform.width, 5);
            }
        }
        
        // Coins
        for (let coin of this.coins) {
            if (!coin.collected) {
                let drawX = coin.x - this.cameraX;
                if (drawX > -20 && drawX < this.canvas.width + 20) {
                    let bounceY = coin.y + Math.sin(Date.now() * 0.008) * 3;
                    this.ctx.fillStyle = '#FFD700';
                    this.ctx.beginPath();
                    this.ctx.ellipse(drawX + 6, bounceY + 6, 8, 8, 0, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        }
        
        // Power-ups
        for (let powerup of this.powerups) {
            if (!powerup.collected) {
                let drawX = powerup.x - this.cameraX;
                if (drawX > -20 && drawX < this.canvas.width + 20) {
                    let bounceY = powerup.y + Math.sin(Date.now() * 0.01) * 3;
                    this.ctx.fillStyle = '#FF69B4';
                    this.ctx.fillRect(drawX, bounceY, 20, 20);
                    this.ctx.fillStyle = '#FFD700';
                    this.ctx.font = '18px "Segoe UI Emoji"';
                    this.ctx.fillText('🌸', drawX + 3, bounceY + 16);
                }
            }
        }
        
        // Enemies
        for (let enemy of this.enemies) {
            let drawX = enemy.x - this.cameraX;
            if (drawX > -40 && drawX < this.canvas.width + 40) {
                if (enemy.type === 'goomba') {
                    this.ctx.fillStyle = '#8B4513';
                    this.ctx.fillRect(drawX, enemy.y, 28, 22);
                    this.ctx.fillStyle = '#FFFFFF';
                    this.ctx.fillRect(drawX + 6, enemy.y + 3, 5, 5);
                    this.ctx.fillRect(drawX + 17, enemy.y + 3, 5, 5);
                    this.ctx.fillStyle = '#000000';
                    this.ctx.fillRect(drawX + 7, enemy.y + 4, 3, 3);
                    this.ctx.fillRect(drawX + 18, enemy.y + 4, 3, 3);
                } else if (enemy.type === 'koopa') {
                    this.ctx.fillStyle = '#2ECC71';
                    this.ctx.fillRect(drawX, enemy.y, 28, 28);
                    this.ctx.fillStyle = '#F5DEB3';
                    this.ctx.fillRect(drawX + 6, enemy.y + 8, 6, 8);
                    this.ctx.fillRect(drawX + 16, enemy.y + 8, 6, 8);
                    this.ctx.fillStyle = '#000000';
                    this.ctx.fillRect(drawX + 8, enemy.y + 10, 3, 3);
                    this.ctx.fillRect(drawX + 18, enemy.y + 10, 3, 3);
                }
            }
        }
        
        // Fireballs
        for (let fb of this.fireballs) {
            let drawX = fb.x - this.cameraX;
            if (drawX > -20 && drawX < this.canvas.width + 20) {
                this.ctx.fillStyle = '#FF4500';
                this.ctx.beginPath();
                this.ctx.ellipse(drawX + 6, fb.y + 6, 8, 6, 0, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.fillStyle = '#FFD700';
                this.ctx.beginPath();
                this.ctx.ellipse(drawX + 4, fb.y + 5, 4, 3, 0, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
        
        // Mario
        let marioX = this.mario.x - this.cameraX;
        
        if (this.doubleJumpEffect > 0) {
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#FFD700';
        }
        
        let drawMario = !(this.mario.invincibleFrames > 0 && Math.floor(Date.now() / 50) % 2 === 0);
        
        if (drawMario) {
            // Body
            this.ctx.fillStyle = '#E52525';
            this.ctx.fillRect(marioX, this.mario.y, 28, 28);
            
            // Overall
            this.ctx.fillStyle = '#2525E5';
            this.ctx.fillRect(marioX, this.mario.y + 18, 28, 10);
            
            // Face
            this.ctx.fillStyle = '#F5DEB3';
            this.ctx.fillRect(marioX + 6, this.mario.y + 4, 16, 14);
            
            // Eyes
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.fillRect(marioX + 8, this.mario.y + 6, 5, 5);
            this.ctx.fillRect(marioX + 15, this.mario.y + 6, 5, 5);
            this.ctx.fillStyle = '#000000';
            this.ctx.fillRect(marioX + 9, this.mario.y + 7, 3, 3);
            this.ctx.fillRect(marioX + 16, this.mario.y + 7, 3, 3);
            
            // Mustache
            this.ctx.fillStyle = '#8B4513';
            this.ctx.fillRect(marioX + 11, this.mario.y + 12, 6, 2);
            
            // Button
            this.ctx.fillStyle = '#FFD700';
            this.ctx.fillRect(marioX + 12, this.mario.y + 22, 4, 4);
        }
        
        this.ctx.shadowBlur = 0;
        
        // Double jump indicator
        if (this.mario.jumpsLeft > 0 && !this.mario.onGround) {
            this.ctx.fillStyle = '#9b59b6';
            this.ctx.font = 'bold 14px Poppins';
            this.ctx.fillText('🦘', marioX - 10, this.mario.y + 15);
        }
        
        // Flag
        let flagX = 2750 - this.cameraX;
        if (flagX > -50 && flagX < this.canvas.width + 50) {
            this.ctx.fillStyle = '#C0C0C0';
            this.ctx.fillRect(flagX, 380, 5, 70);
            this.ctx.fillStyle = '#FF0000';
            this.ctx.fillRect(flagX + 3, 380, 35, 28);
            this.ctx.fillStyle = '#FFFF00';
            this.ctx.fillRect(flagX + 12, 390, 18, 10);
        }
        
        // Progress bar
        let progress = (this.mario.x / this.levelWidth) * 200;
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(10, 70, 200, 10);
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(10, 70, progress, 10);
        
        // UI Text
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 14px Poppins';
        this.ctx.fillText('🔥 ' + (this.mario.canShoot ? 'Siap tembak (F)' : 'Ambil bunga'), 10, 60);
        
        if (!this.gameRunning) {
            this.ctx.font = 'bold 28px Poppins';
            this.ctx.fillStyle = 'red';
            this.ctx.fillText('GAME OVER', this.canvas.width/2 - 85, this.canvas.height/2 - 50);
        } else if (this.gameWin) {
            this.ctx.font = 'bold 28px Poppins';
            this.ctx.fillStyle = '#FFD700';
            this.ctx.fillText('YOU WIN!', this.canvas.width/2 - 70, this.canvas.height/2 - 50);
        }
    }

    gameLoop() {
        this.update();
        this.draw();
        if (!this.gameWin && this.gameRunning) {
            requestAnimationFrame(() => this.gameLoop());
        }
    }
}