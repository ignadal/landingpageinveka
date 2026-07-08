// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// --- Modal WhatsApp Logic ---
function openWAModal(event) {
    event.preventDefault();
    document.getElementById('waModal').classList.add('active');
}

function closeWAModal() {
    document.getElementById('waModal').classList.remove('active');
}

// Tutup modal jika user klik area gelap di luar box modal
window.onclick = function(event) {
    const modal = document.getElementById('waModal');
    if (event.target == modal) {
        closeWAModal();
    }
};

// --- Hero Animations ---
gsap.from(".hero-title", { y: 60, opacity: 0, duration: 1, delay: 0.2, ease: "power3.out" });
gsap.from(".hero-subtitle", { y: 30, opacity: 0, duration: 1, delay: 0.4, ease: "power3.out" });
gsap.from(".hero-buttons", { y: 30, opacity: 0, duration: 1, delay: 0.6, ease: "power3.out", stagger: 0.2 });

/* 
 * -------------------------------------------------------------
 * THREE.JS - TRUE 3D HAMMER ANIMATION
 * -------------------------------------------------------------
 */

// 1. Setup Scene, Camera, Renderer
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();
// Biar background canvas transparan
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 15;

// 2. Lighting (Membuat material terlihat premium & metalik)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

const redLight = new THREE.PointLight(0xdc2626, 2, 50);
redLight.position.set(-5, 0, 5);
scene.add(redLight);

// 3. Build Procedural 3D Hammer
// Buat grup kontainer utama untuk digerakkan oleh Scroll (GSAP)
const hammerGroup = new THREE.Group();
scene.add(hammerGroup);

// Buat grup inner untuk animasi idle (mengambang)
const hammer = new THREE.Group();
hammerGroup.add(hammer);

// Material
const metalMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x888888, 
    metalness: 0.8, 
    roughness: 0.2 
});
const redMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xdc2626, 
    metalness: 0.2, 
    roughness: 0.5 
});
const blackGripMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x111111, 
    metalness: 0.1, 
    roughness: 0.8 
});

// Gagang Utama (Merah)
const handleGeo = new THREE.CylinderGeometry(0.25, 0.2, 5, 32);
const handle = new THREE.Mesh(handleGeo, redMaterial);
handle.position.y = 0.5; // Memanjang dari Y=3 hingga Y=-2
hammer.add(handle);

// Grip Bawah (Hitam)
const gripGeo = new THREE.CylinderGeometry(0.23, 0.21, 2.5, 32);
const grip = new THREE.Mesh(gripGeo, blackGripMaterial);
grip.position.y = -0.75; // Menutupi setengah bagian bawah gagang
hammer.add(grip);

// === Kepala Palu (Profil 2D Asli yang Diekstrusi menjadi 3D) ===
// Menggunakan metode Shape agar lekukan cakar dan ukuran pemukul benar-benar 
// menyerupai palu dunia nyata (tidak terlihat aneh/seperti rakitan kotak).

const headShape = new THREE.Shape();

// Mulai dari bawah mata palu (tengah)
headShape.moveTo(-0.4, -0.4);

// Leher pemukul (bawah)
headShape.lineTo(-1.2, -0.25);

// Bagian pemukul membesar di ujung (seperti palu asli)
headShape.lineTo(-1.2, -0.55);
headShape.lineTo(-1.7, -0.55); // Maju ke wajah pemukul
headShape.lineTo(-1.7, 0.55);  // Tinggi pemukul (lebih besar)
headShape.lineTo(-1.2, 0.55);  // Mundur ke leher
headShape.lineTo(-1.2, 0.25);

// Leher pemukul (atas)
headShape.lineTo(-0.4, 0.4);

// Atas mata palu
headShape.lineTo(0.4, 0.4);

// Kurva atas Cakar (Melengkung halus ke bawah)
headShape.quadraticCurveTo(1.3, 0.4, 1.9, -0.8);

// Ujung cakar
headShape.lineTo(1.85, -0.85);

// Kurva bawah Cakar (kembali ke mata palu)
headShape.quadraticCurveTo(1.0, -0.1, 0.4, -0.4);

// Ekstrusi shape menjadi 3D
const extrudeSettings = {
    depth: 0.6, // Ketebalan kepala palu
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 2,
    bevelSize: 0.04,
    bevelThickness: 0.04
};

const headGeo = new THREE.ExtrudeGeometry(headShape, extrudeSettings);
// Geser sumbu Z agar kepala palu tepat berada di tengah gagang
headGeo.translate(0, 0, -0.3);

const head = new THREE.Mesh(headGeo, metalMaterial);
head.position.y = 2.8; // Pas di ujung gagang
hammer.add(head);

// Posisi awal hammerGroup (Kontainer utama)
hammerGroup.rotation.z = -Math.PI / 4;
hammerGroup.rotation.y = Math.PI / 6;
hammerGroup.position.set(0, 8, 0); // Di atas layar
hammerGroup.scale.set(1.4, 1.4, 1.4); // <-- Memperbesar ukuran palu 40% lebih besar

// 3.5 Particle System (Animasi Angin / Percikan Besi)
const particlesCount = 400; // Jumlah partikel
const particlesGeometry = new THREE.BufferGeometry();
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i+=3) {
    // Menyebar partikel di area luas (-20 hingga 20)
    posArray[i] = (Math.random() - 0.5) * 40;     // x
    posArray[i+1] = (Math.random() - 0.5) * 40;   // y
    posArray[i+2] = (Math.random() - 0.5) * 20;   // z
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Material partikel (titik debu/percikan berwarna merah/gelap)
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.15,
    color: 0xdc2626, // Warna merah khas besi panas/UD Mekar Jaya
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending // Efek sedikit menyala
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// 4. Render Loop
const clock = new THREE.Clock();
function tick() {
    const elapsedTime = clock.getElapsedTime();
    
    // Idle animation (floating & slight rotation) hanya pada objek inner
    hammer.position.y = Math.sin(elapsedTime * 2) * 0.2;
    hammer.rotation.x = Math.sin(elapsedTime * 1.5) * 0.1;

    // Wind Animation (Partikel bergerak tertiup angin ke kanan atas)
    const positions = particlesMesh.geometry.attributes.position.array;
    for(let i = 0; i < particlesCount; i++) {
        let i3 = i * 3;
        
        // Kecepatan tiupan angin (x ke kanan, y ke atas)
        positions[i3] += 0.03;       // x
        positions[i3 + 1] += 0.015;  // y
        
        // Jika partikel keluar batas, reset kembali ke kiri/bawah
        if (positions[i3] > 20) positions[i3] = -20;
        if (positions[i3 + 1] > 20) positions[i3 + 1] = -20;
    }
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    
    // Sedikit memutar seluruh grup partikel agar terlihat lebih dinamis
    particlesMesh.rotation.y = elapsedTime * 0.02;

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
}
tick();

// 5. GSAP ScrollTrigger for 3D Hammer
const hammerTl = gsap.timeline({
    scrollTrigger: {
        trigger: ".story-section",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5, // Mengikuti native scroll dengan sedikit delay agar halus
    }
});

// Animasikan hammerGroup secara berurutan. 
// Menggunakan "sine.inOut" membuat path tidak kaku/V-shape,
// melainkan melengkung mulus (kurva) saat palu berbelok dari kiri ke kanan.
// Posisi Y diset agar turun bertahap (0 -> -2 -> -4 -> -10) supaya tidak bolak-balik naik turun.

// Step 1: Muncul ke layar kanan
hammerTl.to(hammerGroup.position, { x: 3, y: 0, z: 2, duration: 1, ease: "sine.inOut" }, "step1")
        .to(hammerGroup.rotation, { z: Math.PI / 8, y: -Math.PI / 4, duration: 1, ease: "sine.inOut" }, "step1");

// Step 2: Ayunan melengkung ke kiri bawah
hammerTl.to(hammerGroup.position, { x: -3.5, y: -2, z: 4, duration: 1, ease: "sine.inOut" }, "step2")
        .to(hammerGroup.rotation, { z: -Math.PI / 2.5, y: Math.PI / 6, duration: 1, ease: "sine.inOut" }, "step2");

// Step 3: Ayunan melengkung ke kanan bawah
hammerTl.to(hammerGroup.position, { x: 3.5, y: -4, z: 1, duration: 1, ease: "sine.inOut" }, "step3")
        .to(hammerGroup.rotation, { z: Math.PI / 6, y: -Math.PI / 3, duration: 1, ease: "sine.inOut" }, "step3");

// Step 4: Menghilang ke bawah
hammerTl.to(hammerGroup.position, { x: 0, y: -10, z: -5, duration: 1, ease: "power2.in" }, "step4")
        .to(hammerGroup.rotation, { z: 0, y: 0, duration: 1, ease: "power2.in" }, "step4");

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// --- Element Reveal Animations ---

gsap.utils.toArray('.story-step').forEach(step => {
    gsap.from(step.querySelector('.glass-card'), {
        scrollTrigger: {
            trigger: step,
            start: "top 75%",
            end: "bottom 25%",
            toggleActions: "play reverse play reverse"
        },
        y: 100,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });
});

gsap.from(".feature-card", {
    scrollTrigger: {
        trigger: ".products-section",
        start: "top 65%"
    },
    y: 60,
    opacity: 0,
    duration: 1,
    stagger: 0.2, 
    ease: "back.out(1.2)"
});

gsap.from(".contact-container", {
    scrollTrigger: {
        trigger: ".contact-section",
        start: "top 70%"
    },
    y: 50,
    opacity: 0,
    duration: 1,
    ease: "power3.out"
});

// --- FAQ Interaction (Netflix Style Accordion) ---
document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
        const faqItem = button.parentElement;
        
        // Cek jika FAQ item ini sudah terbuka
        const isActive = faqItem.classList.contains('active');
        
        // (Opsional) Tutup semua FAQ lain yang sedang terbuka
        document.querySelectorAll('.faq-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Jika sebelumnya belum terbuka, maka buka FAQ ini
        if (!isActive) {
            faqItem.classList.add('active');
        }
    });
});

// --- Product Carousel Logic ---
const carousel = document.getElementById('productCarousel');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

if (carousel && prevBtn && nextBtn) {
    // Fungsi untuk mendapatkan jarak geser (lebar 1 card + gap)
    const getScrollAmount = () => {
        const card = carousel.querySelector('.product-card');
        if (!card) return 300; // fallback
        const cardWidth = card.offsetWidth;
        // Ambil nilai gap dari CSS, default ke 32px (2rem)
        const gap = parseFloat(window.getComputedStyle(carousel).gap) || 32;
        return cardWidth + gap;
    };

    nextBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
    });
}
