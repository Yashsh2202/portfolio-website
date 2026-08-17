// 1. Three.js Setup for Hero Section
function initThreeJS() {
    const container = document.getElementById('hero-3d-container');
    if (!container || typeof THREE === 'undefined') return;

    // Clear placeholder
    container.innerHTML = '';

    // Scene setup
    const scene = new THREE.Scene();

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Create a 3D Medical Cross (made of two boxes)
    const crossGroup = new THREE.Group();

    const geometryVertical = new THREE.BoxGeometry(1, 3, 1);
    const geometryHorizontal = new THREE.BoxGeometry(3, 1, 1);

    // Medical blue material
    const material = new THREE.MeshStandardMaterial({
        color: 0x2563eb, // blue-600
        roughness: 0.2,
        metalness: 0.8,
    });

    const verticalBar = new THREE.Mesh(geometryVertical, material);
    const horizontalBar = new THREE.Mesh(geometryHorizontal, material);

    crossGroup.add(verticalBar);
    crossGroup.add(horizontalBar);
    scene.add(crossGroup);

    // Add particle spheres orbiting the cross
    const particles = new THREE.Group();
    const particleGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });

    for(let i=0; i<5; i++) {
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        particle.position.set(
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4
        );
        particles.add(particle);
    }
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        crossGroup.rotation.x += 0.01;
        crossGroup.rotation.y += 0.01;

        particles.rotation.y -= 0.02;
        particles.rotation.x += 0.01;

        renderer.render(scene, camera);
    }

    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// 2. Multi-Step Form Logic
let currentStep = 1;
const totalSteps = 5;

function updateFormSteps() {
    // Update progress bar
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        // Calculate percentage (step 1 = 25%, step 2 = 50%, etc if 5 steps total but only 3 visible steps handled currently)
        // Since we only implemented 3 visual steps, we adjust the width logic
        const maxImplementedSteps = 3;
        const width = ((currentStep - 1) / (maxImplementedSteps - 1)) * 100;
        progressBar.style.width = `${Math.min(width, 100)}%`;
    }

    // Update indicators
    document.querySelectorAll('.step-indicator').forEach(indicator => {
        const stepNum = parseInt(indicator.getAttribute('data-step'));
        if (stepNum < currentStep) {
            indicator.classList.remove('bg-blue-600', 'bg-gray-300', 'text-gray-600');
            indicator.classList.add('bg-green-500', 'text-white');
            indicator.innerHTML = '✓';
        } else if (stepNum === currentStep) {
            indicator.classList.remove('bg-gray-300', 'bg-green-500', 'text-gray-600');
            indicator.classList.add('bg-blue-600', 'text-white');
            indicator.innerHTML = stepNum;
        } else {
            indicator.classList.remove('bg-blue-600', 'bg-green-500', 'text-white');
            indicator.classList.add('bg-gray-300', 'text-gray-600');
            indicator.innerHTML = stepNum;
        }
    });

    // Update form visibility
    document.querySelectorAll('.form-step').forEach(step => {
        const stepId = parseInt(step.id.split('-')[1]);
        if (stepId === currentStep) {
            step.style.transform = 'translateX(0)';
            step.style.opacity = '1';
        } else if (stepId < currentStep) {
            step.style.transform = 'translateX(-100%)';
            step.style.opacity = '0';
        } else {
            step.style.transform = 'translateX(100%)';
            step.style.opacity = '0';
        }
    });
}

function nextStep(step) {
    currentStep = step;
    updateFormSteps();
}

function prevStep(step) {
    currentStep = step;
    updateFormSteps();
}

// 3. Sticky Navigation Scroll Effect
window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    if (nav) {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    }
});

// 4. Counter Animation Logic
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // Lower is faster

    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = target / speed;

            if (count < target) {
                counter.innerText = Math.ceil(count + inc);
                setTimeout(updateCount, 10);
            } else {
                counter.innerText = target;
            }
        };
        updateCount();
    });
}

// 5. Intersection Observer for Counters
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.5
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initThreeJS();

    // Initialize form steps layout
    updateFormSteps();

    // Observe stats section for counter animation
    const statsSection = document.getElementById('about');
    if (statsSection) {
        observer.observe(statsSection);
    }
});
