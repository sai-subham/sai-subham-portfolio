// --- 1. Scroll Restoration Moved to HTML Head ---

// --- Boot Sequence ---
const bootSequence = document.getElementById('boot-sequence');
if (bootSequence) {
    document.body.style.overflow = 'hidden'; // Prevent scrolling during boot
    
    const lines = [
        "System online.",
        "I'm Sai Subham Sahoo.",
        "You're now inside my system."
    ];
    const lineIds = ['boot-line-1', 'boot-line-2', 'boot-line-3'];
    const bootCursor = document.getElementById('boot-cursor');
    const bootBgData = document.getElementById('boot-bg-data');

    // Fill background with random hex data
    if (bootBgData) {
        let hexData = '';
        const chars = '0123456789ABCDEF0123456789             '; // Extra spaces for vertical gaps
        for(let i=0; i<6000; i++) {
            hexData += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        bootBgData.textContent = hexData;
    }
    
    async function typeText(elementId, text) {
        const el = document.getElementById(elementId);
        el.style.opacity = '1';
        el.appendChild(bootCursor);
        for (let i = 0; i < text.length; i++) {
            const char = text.charAt(i);
            const textNode = document.createTextNode(char);
            el.insertBefore(textNode, bootCursor);
            // Random delay for realistic typing
            await new Promise(r => setTimeout(r, 20 + Math.random() * 30));
        }
    }

    async function startBoot() {
        await new Promise(r => setTimeout(r, 400)); // wait before starting typing
        
        for (let i = 0; i < lines.length; i++) {
            await typeText(lineIds[i], lines[i]);
            await new Promise(r => setTimeout(r, 200)); // wait between lines
        }
        
        await new Promise(r => setTimeout(r, 600)); // wait before fading out
        
        // Fade out and scale up effect
        bootSequence.style.transition = 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out, filter 0.8s ease-in-out';
        bootSequence.style.opacity = '0';
        bootSequence.style.transform = 'scale(1.1)';
        bootSequence.style.filter = 'blur(10px)';
        
        setTimeout(() => {
            bootSequence.remove();
            document.body.style.overflow = ''; // Restore scrolling
        }, 800);
    }
    
    startBoot();
}

// --- 2. Spotlight & Custom Cursor Effect ---
const spotlight = document.querySelector('.spotlight');
const cursor = document.getElementById('custom-cursor');
const cursorFollower = document.getElementById('custom-cursor-follower');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let followerX = window.innerWidth / 2;
let followerY = window.innerHeight / 2;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Spotlight smooth transition
    spotlight.style.background = `radial-gradient(circle at ${mouseX}px ${mouseY}px, rgba(255,215,0,0.15) 0%, rgba(255,215,0,0.05) 15%, transparent 30%)`;

    // Direct cursor update
    if (cursor) {
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    }
});

// Smooth follower animation using GSAP ticker or requestAnimationFrame
function animateFollower() {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    
    if (cursorFollower) {
        cursorFollower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(animateFollower);
}
animateFollower();

// Cursor Hover Effects
const interactables = document.querySelectorAll('a, button, input, textarea, .bat-card');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorFollower.classList.add('scale-150', 'bg-grit/20');
        cursor.classList.add('scale-0');
    });
    el.addEventListener('mouseleave', () => {
        cursorFollower.classList.remove('scale-150', 'bg-grit/20');
        cursor.classList.remove('scale-0');
    });
});



// --- 3. Rain/Fog Canvas Effect ---
const canvas = document.getElementById('rain-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.length = Math.random() * 20 + 10;
        this.speedY = Math.random() * 15 + 10; // Fast downward speed
        this.speedX = (Math.random() - 0.5) * 2; // Slight wind
        this.opacity = Math.random() * 0.3 + 0.1;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;

        if (this.y > height) {
            this.y = -this.length;
            this.x = Math.random() * width;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.speedX, this.y + this.length);
        ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

function initParticles() {
    particles = [];
    const numParticles = Math.floor(width / 5); // Amount of rain based on screen width
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }
}

function animateRain() {
    ctx.clearRect(0, 0, width, height);
    
    // Add subtle gradient fog overlay
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(5, 5, 5, 0.2)');
    gradient.addColorStop(1, 'rgba(5, 5, 5, 0.8)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    requestAnimationFrame(animateRain);
}

initParticles();
animateRain();


// --- 4. Fetch GitHub Projects (sai-subham) ---
async function fetchGitHubProjects() {
    const username = 'sai-subham';
    const grid = document.getElementById('projects-grid');
    
    try {
        // Fetch repositories sorted by recently updated
        const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch repositories');
        }
        
        const repos = await response.json();
        grid.innerHTML = ''; // Clear loading text
        
        repos.forEach((repo, index) => {
            // Create a card for each repo
            const delay = index * 0.1; // Staggered delay for animation
            const topicsHTML = repo.topics ? repo.topics.map(topic => `<span class="text-[10px] bg-slate px-2 py-1 border border-gray-700 rounded-sm uppercase">${topic}</span>`).join('') : '';
            
            // Use homepage if available, otherwise html_url
            const targetUrl = repo.homepage ? repo.homepage : repo.html_url;

            const card = document.createElement('div');
            card.className = 'bg-black/60 backdrop-blur-sm border border-gray-800 p-6 rounded bat-card flex flex-col h-full opacity-0 transform translate-y-10 group';
            card.onclick = () => window.open(targetUrl, '_blank');
            
            card.innerHTML = `
                <div class="flex justify-between items-start mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFD700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-folder"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
                    <a href="${targetUrl}" target="_blank" class="text-gray-500 group-hover:text-white transition-colors" onclick="event.stopPropagation();">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-external-link"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
                    </a>
                </div>
                <h3 class="text-xl font-bold font-mono text-white mb-2 scramble-text" data-original="${repo.name}">${repo.name}</h3>
                <p class="text-gray-400 text-sm mb-6 flex-grow">${repo.description || 'No description provided. Classified data.'}</p>
                <div class="flex flex-wrap gap-2 mt-auto">
                    ${repo.language ? `<span class="text-[10px] text-grit border border-grit/30 px-2 py-1 rounded-sm uppercase tracking-widest">${repo.language}</span>` : ''}
                    ${topicsHTML}
                </div>
            `;
            
            grid.appendChild(card);
            
            // Apply 3D tilt to the dynamic card
            apply3DTilt(card);
            
            // GSAP Animation for Card Reveal
            gsap.to(card, {
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 80%',
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: delay,
                ease: 'power3.out',
                onComplete: () => {
                    // Trigger text scramble effect when card is revealed
                    const titleEl = card.querySelector('.scramble-text');
                    scrambleText(titleEl);
                }
            });
        });
        
    } catch (error) {
        console.error('Error fetching repos:', error);
        grid.innerHTML = `
            <div class="col-span-full text-center text-red-500 border border-red-500/50 p-8 rounded bg-red-500/10 font-mono">
                [ERROR] Failed to decrypt files from GitHub. connection_refused.
            </div>
        `;
    }
}


// --- 5. Custom Text Scramble Effect ---
const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+';

function scrambleText(element) {
    const originalText = element.getAttribute('data-original') || element.innerText;
    let iterations = 0;
    
    const interval = setInterval(() => {
        element.innerText = originalText
            .split('')
            .map((letter, index) => {
                if (index < iterations) {
                    return originalText[index];
                }
                return characters[Math.floor(Math.random() * characters.length)];
            })
            .join('');
            
        if (iterations >= originalText.length) {
            clearInterval(interval);
        }
        
        iterations += 1 / 3; // Controls speed of reveal
    }, 30);
}

// --- 6. Initialize GSAP ScrollTriggers ---
gsap.registerPlugin(ScrollTrigger);

// Reveal elements on scroll
const revealElements = document.querySelectorAll('.reveal-element');
revealElements.forEach((el) => {
    gsap.fromTo(el, 
        { opacity: 0, y: 30 },
        {
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
            },
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out'
        }
    );
});

// Run fetch on load
fetchGitHubProjects();

// --- 7. Random Thunder Effect ---
function triggerThunder() {
    const flash = document.getElementById('thunder-flash');
    if (flash) {
        flash.classList.remove('flash-anim');
        void flash.offsetWidth; // trigger reflow
        flash.classList.add('flash-anim');
    }
    
    // Schedule next thunder randomly between 3 to 12 seconds
    const nextTime = Math.random() * 9000 + 3000;
    setTimeout(triggerThunder, nextTime);
}

// Start thunder
setTimeout(triggerThunder, 2000);

// --- 8. Contact Form Handling ---
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = 'TRANSMITTING...';
        submitBtn.disabled = true;

        emailjs.sendForm('service_jlry7eg', 'template_22gf9ek', contactForm)
            .then(() => {
                alert("⚡ Transmission successful. Message received.");
                contactForm.reset();
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }, (error) => {
                console.error('FAILED...', error);
                const errorMessage = error.text || error.message || JSON.stringify(error) || "Unknown error";
                alert("❌ Transmission failed. Reason: " + errorMessage);
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            });
    });
}

// --- 9. Active Navigation Link Highlighting ---
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a[href^="#"]');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('text-grit');
        link.classList.add('text-gray-300');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('text-grit');
            link.classList.remove('text-gray-300');
        }
    });
});

// --- 10. 3D Tilt Hover Effect for Cards ---
function apply3DTilt(card) {
    card.addEventListener('mouseenter', () => {
        // Faster transition when entering/moving
        card.style.transition = 'transform 0.1s ease-out, background 0.1s ease-out';
    });

    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // X position within the card
        const y = e.clientY - rect.top;  // Y position within the card

        // Calculate rotation limits (max tilt 10 degrees)
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        
        // Add dynamic highlight glow following the mouse
        card.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,215,0,0.05) 0%, rgba(0,0,0,0.6) 60%)`;
    });

    card.addEventListener('mouseleave', () => {
        // Slower transition when snapping back
        card.style.transition = 'transform 0.5s ease-out, background 0.5s ease-out';
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        // Reset background back to default based on card class
        if (card.classList.contains('bg-black/50') || card.classList.contains('bg-black/60') || card.classList.contains('bg-black/40')) {
            card.style.background = '';
        } else {
            card.style.background = '';
        }
    });
}

// Apply to all statically rendered cards on load
document.querySelectorAll('.bat-card').forEach(card => {
    apply3DTilt(card);
});
