// ==========================================
// ✨ MAGIC PARTICLE HAND
// ==========================================

// Canvas
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Webcam
const video = document.getElementById("video");

// Gesture status
const gestureStatus = document.getElementById("gestureStatus");

// ==========================================
// Variables
// ==========================================

let particles = [];

let handX = window.innerWidth / 2;
let handY = window.innerHeight / 2;

let handDetected = false;
let isPinching = false;
let isOpenHand = false;

const PARTICLE_COUNT = 700;

// ==========================================
// Canvas size
// ==========================================

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


// ==========================================
// Particle Class
// ==========================================

class Particle {

    constructor() {
        this.reset();
    }

    reset() {

        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;

        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;

        this.size = Math.random() * 2.5 + 0.5;

        this.angle = Math.random() * Math.PI * 2;

        this.speed = Math.random() * 0.02 + 0.005;

        this.hue = Math.random() * 100 + 180;

        this.alpha = Math.random() * 0.7 + 0.3;
    }


    // ==========================================
    // Update particle
    // ==========================================

    update() {

        if (handDetected) {

            const dx = handX - this.x;
            const dy = handY - this.y;

            const distance = Math.sqrt(
                dx * dx + dy * dy
            );


            // ======================================
            // 🤏 PINCH MODE
            // ======================================

            if (isPinching) {

                const force =
                    Math.max(0, 1 - distance / 500);

                this.vx +=
                    (dx / (distance + 1)) *
                    force *
                    2;

                this.vy +=
                    (dy / (distance + 1)) *
                    force *
                    2;
            }


            // ======================================
            // ✋ EXPLOSION MODE
            // ======================================

            else if (isOpenHand) {

                if (distance < 400) {

                    const force =
                        (1 - distance / 400) * 2.5;

                    this.vx -=
                        (dx / (distance + 1)) *
                        force;

                    this.vy -=
                        (dy / (distance + 1)) *
                        force;
                }
            }


            // ======================================
            // ☝️ MAGIC MODE
            // ======================================

            else {

                if (distance < 280) {

                    const force =
                        (1 - distance / 280) * 0.5;

                    this.vx +=
                        (dx / (distance + 1)) *
                        force;

                    this.vy +=
                        (dy / (distance + 1)) *
                        force;
                }
            }
        }


        // ==========================================
        // Natural movement
        // ==========================================

        this.x += this.vx;
        this.y += this.vy;


        // Friction
        this.vx *= 0.96;
        this.vy *= 0.96;


        // Floating movement
        this.x +=
            Math.sin(
                Date.now() * this.speed + this.angle
            ) * 0.15;

        this.y +=
            Math.cos(
                Date.now() * this.speed + this.angle
            ) * 0.15;


        // ==========================================
        // Screen wrapping
        // ==========================================

        if (this.x < -20) {
            this.x = canvas.width + 20;
        }

        if (this.x > canvas.width + 20) {
            this.x = -20;
        }

        if (this.y < -20) {
            this.y = canvas.height + 20;
        }

        if (this.y > canvas.height + 20) {
            this.y = -20;
        }
    }


    // ==========================================
    // Draw particle
    // ==========================================

    draw() {

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `hsla(${this.hue}, 100%, 70%, ${this.alpha})`;

        ctx.shadowBlur = 15;

        ctx.shadowColor =
            `hsl(${this.hue}, 100%, 70%)`;

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}


// ==========================================
// Create particles
// ==========================================

for (let i = 0; i < PARTICLE_COUNT; i++) {

    particles.push(
        new Particle()
    );
}


// ==========================================
// Draw energy around hand
// ==========================================

function drawEnergyCircle() {

    if (!handDetected) {
        return;
    }

    let radius = 80;


    // Pinch
    if (isPinching) {
        radius = 50;
    }


    // Open hand
    if (isOpenHand) {
        radius = 130;
    }


    const gradient =
        ctx.createRadialGradient(
            handX,
            handY,
            0,
            handX,
            handY,
            radius
        );


    gradient.addColorStop(
        0,
        "rgba(255,255,255,0.9)"
    );

    gradient.addColorStop(
        0.2,
        "rgba(100,200,255,0.5)"
    );

    gradient.addColorStop(
        0.5,
        "rgba(150,80,255,0.2)"
    );

    gradient.addColorStop(
        1,
        "rgba(100,100,255,0)"
    );


    ctx.beginPath();

    ctx.arc(
        handX,
        handY,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = gradient;

    ctx.fill();
}


// ==========================================
// Draw connecting lines
// ==========================================

function drawConnections() {

    if (!handDetected) {
        return;
    }

    particles.forEach((particle) => {

        const dx = particle.x - handX;
        const dy = particle.y - handY;

        const distance =
            Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {

            ctx.beginPath();

            ctx.moveTo(
                particle.x,
                particle.y
            );

            ctx.lineTo(
                handX,
                handY
            );

            ctx.strokeStyle =
                `rgba(120,180,255,${0.25 * (1 - distance / 150)})`;

            ctx.lineWidth = 0.5;

            ctx.stroke();
        }
    });
}


// ==========================================
// Animation
// ==========================================

function animate() {

    // Slight transparent background
    ctx.fillStyle =
        "rgba(2, 2, 10, 0.20)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Update particles
    particles.forEach((particle) => {

        particle.update();

        particle.draw();

    });


    // Connections
    drawConnections();


    // Energy
    drawEnergyCircle();


    requestAnimationFrame(animate);
}

animate();


// ==========================================
// MediaPipe Hands
// ==========================================

const hands = new Hands({

    locateFile: (file) => {

        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;

    }

});


hands.setOptions({

    maxNumHands: 1,

    modelComplexity: 1,

    minDetectionConfidence: 0.6,

    minTrackingConfidence: 0.6

});


// ==========================================
// Hand results
// ==========================================

hands.onResults((results) => {

    if (
        results.multiHandLandmarks &&
        results.multiHandLandmarks.length > 0
    ) {

        // Hand found
        handDetected = true;


        // Get hand landmarks
        const landmarks =
            results.multiHandLandmarks[0];


        // ======================================
        // ☝️ Index finger position
        // ======================================

        const indexFinger =
            landmarks[8];


        const targetX =
            (1 - indexFinger.x) *
            canvas.width;


        const targetY =
            indexFinger.y *
            canvas.height;


        // Smooth movement
        handX +=
            (targetX - handX) *
            0.35;


        handY +=
            (targetY - handY) *
            0.35;


        // ======================================
        // 🤏 Pinch detection
        // ======================================

        const thumb =
            landmarks[4];

        const index =
            landmarks[8];


        const pinchDistance =
            Math.sqrt(

                Math.pow(
                    thumb.x - index.x,
                    2
                ) +

                Math.pow(
                    thumb.y - index.y,
                    2
                )

            );


        isPinching =
            pinchDistance < 0.06;


        // ======================================
        // ✋ Open hand detection
        // ======================================

        const wrist =
            landmarks[0];

        const middleFinger =
            landmarks[12];

        const ringFinger =
            landmarks[16];

        const pinkyFinger =
            landmarks[20];


        const middleDistance =
            distance3D(
                wrist,
                middleFinger
            );


        const ringDistance =
            distance3D(
                wrist,
                ringFinger
            );


        const pinkyDistance =
            distance3D(
                wrist,
                pinkyFinger
            );


        isOpenHand =
            middleDistance > 0.30 &&
            ringDistance > 0.28 &&
            pinkyDistance > 0.25 &&
            !isPinching;


        // ======================================
        // Gesture status
        // ======================================

        if (isPinching) {

            gestureStatus.textContent =
                "🤏 PINCH MODE";

        }

        else if (isOpenHand) {

            gestureStatus.textContent =
                "✋ EXPLOSION MODE";

        }

        else {

            gestureStatus.textContent =
                "✨ MAGIC MODE";

        }

    }

    else {

        // No hand
        handDetected = false;

        isPinching = false;

        isOpenHand = false;


        gestureStatus.textContent =
            "✨ SHOW YOUR HAND";
    }

});


// ==========================================
// Distance calculation
// ==========================================

function distance3D(a, b) {

    const dx =
        a.x - b.x;

    const dy =
        a.y - b.y;

    const dz =
        (a.z || 0) -
        (b.z || 0);


    return Math.sqrt(
        dx * dx +
        dy * dy +
        dz * dz
    );
}


// ==========================================
// Camera
// ==========================================

const camera =
    new Camera(video, {

        onFrame: async () => {

            try {

                await hands.send({
                    image: video
                });

            }

            catch (error) {

                console.error(
                    "Hand tracking error:",
                    error
                );

            }
        },


        width: 1280,

        height: 720

    });


// ==========================================
// Start camera
// ==========================================

camera.start();


// ==========================================
// Camera permission
// ==========================================

if (
    navigator.mediaDevices &&
    navigator.mediaDevices.getUserMedia
) {

    navigator.mediaDevices
        .getUserMedia({
            video: true
        })

        .then(() => {

            console.log(
                "✅ Camera permission granted!"
            );

        })

        .catch((error) => {

            console.error(
                "❌ Camera permission denied:",
                error
            );

            if (gestureStatus) {

                gestureStatus.textContent =
                    "⚠️ CAMERA ACCESS NEEDED";

            }

            alert(
                "Please allow camera permission to use Magic Particle Hand."
            );

        });

}