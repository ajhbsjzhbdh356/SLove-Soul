import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './Button';

// Type Definitions
interface Bubble {
    id: number;
    row: number;
    col: number;
    color: string;
}

interface FlyingBubble {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
}

interface AnimatedBubble extends Bubble {
    animationState: 'popping' | 'dropping';
    startTime: number;
}

interface BubbleShooterGameProps {
    onGameEnd: (score: number) => void;
}

// --- Game Constants ---
const BUBBLE_RADIUS = 18;
const GRID_ROWS = 14;
const GRID_COLS = 16;
const COLORS = ['#F72585', '#4361EE', '#4CC9F0', '#FCA311', '#70E000'];
const ROW_HEIGHT = BUBBLE_RADIUS * Math.sqrt(3);
const GAME_WIDTH = (GRID_COLS + 0.5) * BUBBLE_RADIUS * 2;
const GAME_HEIGHT = (GRID_ROWS - 1) * ROW_HEIGHT + 2 * BUBBLE_RADIUS + 100; // Extra space for shooter
const SHOOTER_Y = GAME_HEIGHT - BUBBLE_RADIUS - 20;

// --- Helper Functions ---

// Get bubble's pixel coordinates from grid coordinates
const getBubbleCoords = (row: number, col: number) => {
    const x = BUBBLE_RADIUS * (2 * col + 1 + (row % 2));
    const y = BUBBLE_RADIUS + row * ROW_HEIGHT;
    return { x, y };
};

const getNeighbors = (bubble: Bubble, allBubbles: Bubble[]): Bubble[] => {
    const neighbors: Bubble[] = [];
    const isEvenRow = bubble.row % 2 === 0;
    const neighborOffsets = isEvenRow
        ? [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]
        : [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]];

    for (const [dr, dc] of neighborOffsets) {
        const neighborRow = bubble.row + dr;
        const neighborCol = bubble.col + dc;
        const neighbor = allBubbles.find(b => b.row === neighborRow && b.col === neighborCol);
        if (neighbor) {
            neighbors.push(neighbor);
        }
    }
    return neighbors;
};

const findFloatingBubbles = (currentBubbles: Bubble[]): Bubble[] => {
    const connected = new Set<number>();
    const toProcess: Bubble[] = currentBubbles.filter(b => b.row === 0);
    
    toProcess.forEach(b => connected.add(b.id));

    let i = 0;
    while(i < toProcess.length) {
        const currentBubble = toProcess[i];
        i++;
        
        const neighbors = getNeighbors(currentBubble, currentBubbles);
        for (const neighbor of neighbors) {
            if (!connected.has(neighbor.id)) {
                connected.add(neighbor.id);
                toProcess.push(neighbor);
            }
        }
    }

    return currentBubbles.filter(b => !connected.has(b.id));
};

// --- Game Component ---
export const BubbleShooterGame: React.FC<BubbleShooterGameProps> = ({ onGameEnd }) => {
    const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameOver'>('ready');
    const [bubbles, setBubbles] = useState<Bubble[]>([]);
    const [shooterBubble, setShooterBubble] = useState<Bubble | null>(null);
    const [nextBubble, setNextBubble] = useState<Bubble | null>(null);
    const [flyingBubble, setFlyingBubble] = useState<FlyingBubble | null>(null);
    const [score, setScore] = useState(0);
    const [animatedBubbles, setAnimatedBubbles] = useState<AnimatedBubble[]>([]);

    const gameLoopRef = useRef<number>();
    const lastTimeRef = useRef<number>();

    // Get a random color from the available colors in the grid
    const getRandomColor = useCallback((currentBubbles: Bubble[]) => {
        const distinctColors = [...new Set(currentBubbles.map(b => b.color))];
        if (distinctColors.length === 0) return COLORS[Math.floor(Math.random() * COLORS.length)];
        return distinctColors[Math.floor(Math.random() * distinctColors.length)];
    }, []);

    // Initialize the game state
    const startGame = useCallback(() => {
        const initialBubbles: Bubble[] = [];
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < (row % 2 === 0 ? GRID_COLS : GRID_COLS -1); col++) {
                 initialBubbles.push({
                    id: row * GRID_COLS + col,
                    row,
                    col,
                    color: COLORS[Math.floor(Math.random() * COLORS.length)],
                });
            }
        }

        setBubbles(initialBubbles);
        setShooterBubble({ id: Date.now(), row: -1, col: -1, color: getRandomColor(initialBubbles) });
        setNextBubble({ id: Date.now() + 1, row: -1, col: -1, color: getRandomColor(initialBubbles) });
        setFlyingBubble(null);
        setScore(0);
        setAnimatedBubbles([]);
        setGameState('playing');
    }, [getRandomColor]);


    // Game over logic
    const checkGameOver = useCallback((newBubbles: Bubble[]) => {
        const isGameOver = newBubbles.some(b => b.row >= GRID_ROWS - 1);
        if (isGameOver) {
            setGameState('gameOver');
            onGameEnd(score);
        }
    }, [onGameEnd, score]);

    // Main game loop for animations
    const gameLoop = useCallback((time: number) => {
        if (lastTimeRef.current) {
            const deltaTime = time - lastTimeRef.current;

            // Animate flying bubble
            setFlyingBubble(fb => {
                if (!fb) return null;

                const newX = fb.x + fb.vx * (deltaTime / 16);
                const newY = fb.y + fb.vy * (deltaTime / 16);

                // Wall bounce
                if (newX - BUBBLE_RADIUS < 0 || newX + BUBBLE_RADIUS > GAME_WIDTH) {
                    fb.vx *= -1;
                }
                
                return { ...fb, x: newX, y: newY };
            });
        }
        lastTimeRef.current = time;
        gameLoopRef.current = requestAnimationFrame(gameLoop);

    }, []);

     useEffect(() => {
        if (gameState === 'playing') {
            gameLoopRef.current = requestAnimationFrame(gameLoop);
        }
        return () => {
            if (gameLoopRef.current) {
                cancelAnimationFrame(gameLoopRef.current);
            }
        };
    }, [gameState, gameLoop]);
    
    // Logic to find and remove matched bubbles is moved before the useEffect that uses it.
    const handleMatches = useCallback((newBubble: Bubble, currentBubbles: Bubble[]) => {
        const cluster: Bubble[] = [];
        const toProcess: Bubble[] = [newBubble];
        const processed = new Set<number>([newBubble.id]);
    
        let i = 0;
        while(i < toProcess.length) {
            const current = toProcess[i];
            i++;
            cluster.push(current);
    
            const neighbors = getNeighbors(current, currentBubbles);
            for(const neighbor of neighbors) {
                if (!processed.has(neighbor.id) && neighbor.color === newBubble.color) {
                    processed.add(neighbor.id);
                    toProcess.push(neighbor);
                }
            }
        }
        
        if (cluster.length >= 3) {
            const matchedBubbles = cluster;
            const matchedIds = new Set(matchedBubbles.map(b => b.id));
            
            setAnimatedBubbles(prev => [...prev, ...matchedBubbles.map(b => ({...b, animationState: 'popping' as const, startTime: Date.now()}))]);
            
            setTimeout(() => {
                 let remainingBubbles = currentBubbles.filter(b => !matchedIds.has(b.id));
                 
                 const floatingBubbles = findFloatingBubbles(remainingBubbles);
                 const floatingIds = new Set(floatingBubbles.map(b => b.id));
                 
                 setAnimatedBubbles(prev => [...prev, ...floatingBubbles.map(b => ({...b, animationState: 'dropping' as const, startTime: Date.now()}))]);
                 
                 setTimeout(() => {
                      remainingBubbles = remainingBubbles.filter(b => !floatingIds.has(b.id));
                      setBubbles(remainingBubbles);
                      checkGameOver(remainingBubbles);

                      const poppedCount = matchedBubbles.length;
                      const droppedCount = floatingBubbles.length;
                      setScore(s => s + poppedCount * 10 + droppedCount * 20);

                        setShooterBubble(nextBubble);
                        setNextBubble({ id: Date.now() + 1, row: -1, col: -1, color: getRandomColor(remainingBubbles) });
                 }, 300); 
            }, 300);

        } else {
             setBubbles(currentBubbles);
             checkGameOver(currentBubbles);
            setShooterBubble(nextBubble);
            setNextBubble({ id: Date.now() + 1, row: -1, col: -1, color: getRandomColor(currentBubbles) });
        }
    }, [checkGameOver, getRandomColor, nextBubble]);

     // Collision detection and handling
    useEffect(() => {
        if (!flyingBubble) return;

        let collision = false;
        
        // Top wall collision
        if(flyingBubble.y - BUBBLE_RADIUS < 0) {
            collision = true;
        }

        // Collision with other bubbles
        for (const bubble of bubbles) {
            const { x: bx, y: by } = getBubbleCoords(bubble.row, bubble.col);
            const dx = flyingBubble.x - bx;
            const dy = flyingBubble.y - by;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < BUBBLE_RADIUS * 2) {
                collision = true;
                break;
            }
        }

        if (collision) {
            // Stop the flying bubble
            const flyingBubbleInstance = flyingBubble;
            setFlyingBubble(null);

            // Find nearest grid position
            let closestRow = -1;
            let closestCol = -1;
            let minDistance = Infinity;

            for (let row = 0; row < GRID_ROWS; row++) {
                for (let col = 0; col < (row % 2 === 0 ? GRID_COLS : GRID_COLS - 1); col++) {
                    // check if cell is empty
                    if (bubbles.find(b => b.row === row && b.col === col)) continue;
                    
                    const { x: cellX, y: cellY } = getBubbleCoords(row, col);
                    const dx = flyingBubbleInstance.x - cellX;
                    const dy = flyingBubbleInstance.y - cellY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < minDistance) {
                        minDistance = distance;
                        closestRow = row;
                        closestCol = col;
                    }
                }
            }
            
            if (closestRow !== -1) {
                const newBubble: Bubble = {
                    id: Date.now(),
                    row: closestRow,
                    col: closestCol,
                    color: flyingBubbleInstance.color,
                };
                
                const newBubbles = [...bubbles, newBubble];

                // Check for matches
                handleMatches(newBubble, newBubbles);
            }
        }
    }, [flyingBubble, bubbles, handleMatches]);
    
    // Handle shooting
    const handleShoot = (e: React.MouseEvent<SVGSVGElement>) => {
        if (gameState !== 'playing' || flyingBubble || !shooterBubble) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const angle = Math.atan2(e.clientY - rect.top - SHOOTER_Y, e.clientX - rect.left - (GAME_WIDTH / 2));
        
        // prevent shooting straight up or down too much
        if (angle > -0.1 || angle < -Math.PI + 0.1) return;
        
        const speed = 15;
        const newFlyingBubble: FlyingBubble = {
            id: shooterBubble.id,
            x: GAME_WIDTH / 2,
            y: SHOOTER_Y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: shooterBubble.color,
        };

        setFlyingBubble(newFlyingBubble);
        setShooterBubble(null);
    };

    if (gameState === 'ready' || gameState === 'gameOver') {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center bg-brand-primary/10 rounded-xl p-4">
                 <h3 className="text-3xl font-bold font-serif text-brand-primary mb-4">Bubble Pop!</h3>
                {gameState === 'gameOver' && <p className="text-xl mb-4">Final Score: {score}</p>}
                <Button onClick={startGame}>{gameState === 'ready' ? 'Start Game' : 'Play Again'}</Button>
            </div>
        )
    }

    return (
        <div style={{ position: 'relative', width: GAME_WIDTH, height: GAME_HEIGHT, backgroundColor: '#FFE3BB', borderRadius: '16px', overflow: 'hidden' }}>
             <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}>
                <defs>
                    <radialGradient id="grad-bg" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                        <stop offset="0%" stopColor="#FFE3BB" stopOpacity={1} />
                        <stop offset="100%" stopColor="#FFA673" stopOpacity={1} />
                    </radialGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#grad-bg)" />
            </svg>
            <svg width={GAME_WIDTH} height={GAME_HEIGHT} style={{ position: 'absolute', top: 0, left: 0 }} onClick={handleShoot}>
                {/* Fixed Bubbles */}
                {bubbles.map(bubble => {
                    const { x, y } = getBubbleCoords(bubble.row, bubble.col);
                    return <circle key={bubble.id} cx={x} cy={y} r={BUBBLE_RADIUS} fill={bubble.color} />;
                })}
                {/* Flying Bubble */}
                {flyingBubble && <circle cx={flyingBubble.x} cy={flyingBubble.y} r={BUBBLE_RADIUS} fill={flyingBubble.color} />}
                {/* Shooter */}
                {shooterBubble && <circle cx={GAME_WIDTH / 2} cy={SHOOTER_Y} r={BUBBLE_RADIUS} fill={shooterBubble.color} />}
                {/* Next Bubble */}
                {nextBubble && <circle cx={50} cy={GAME_HEIGHT - 40} r={BUBBLE_RADIUS * 0.8} fill={nextBubble.color} stroke="white" strokeWidth={2}/>}
                 <text x="85" y={GAME_HEIGHT - 32} fill="white" fontSize="14" fontWeight="bold">Next</text>
                 <text x={GAME_WIDTH - 80} y={GAME_HEIGHT - 32} fill="white" fontSize="20" fontWeight="bold" textAnchor="end">Score: {score}</text>
            </svg>
        </div>
    );
};