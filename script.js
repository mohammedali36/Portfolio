// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe all animated elements
document.querySelectorAll('.slide-up, .fade-in').forEach(el => {
    observer.observe(el);
});

// Parallax effect on hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('#hero .relative.z-10');
    
    if (hero && scrolled < window.innerHeight) {
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
    }
});

// Add glowing cursor trail effect
let cursorTrail = [];
const maxTrailLength = 20;

document.addEventListener('mousemove', (e) => {
    const dot = document.createElement('div');
    dot.className = 'cursor-trail';
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    document.body.appendChild(dot);
    
    cursorTrail.push(dot);
    
    if (cursorTrail.length > maxTrailLength) {
        const oldDot = cursorTrail.shift();
        oldDot.remove();
    }
    
    setTimeout(() => {
        dot.style.opacity = '0';
        setTimeout(() => dot.remove(), 500);
    }, 100);
});

// Add cursor trail styles dynamically
const style = document.createElement('style');
style.textContent = `
    .cursor-trail {
        position: fixed;
        width: 6px;
        height: 6px;
        background: radial-gradient(circle, rgba(220, 38, 38, 0.8), transparent);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        transition: opacity 0.5s ease;
    }
`;
document.head.appendChild(style);

// Form submission handler (removed duplicate - see enhanced version below)

// Add hover effect to project cards
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.zIndex = '10';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.zIndex = '1';
    });
});

// Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.style.backgroundImage = `url('${img.dataset.src}')`;
                    imageObserver.unobserve(img);
                }
            }
        });
    });
    
    document.querySelectorAll('.project-image[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Advanced Light Rays Animation
const initLightRays = () => {
    const canvas = document.getElementById('lightRaysCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    const config = {
        raysOrigin: 'top-center',
        raysColor: [220/255, 38/255, 38/255], // Red color
        raysSpeed: 1.5,
        lightSpread: 0.8,
        rayLength: 1.2,
        mouseInfluence: 0.1,
        noiseAmount: 0.1,
        distortion: 0.05
    };
    
    let time = 0;
    const mouse = { x: 0.5, y: 0.5 };
    const smoothMouse = { x: 0.5, y: 0.5 };
    
    // Get ray origin position
    const getRayOrigin = () => {
        const outside = 0.2;
        return {
            x: width * 0.5,
            y: -outside * height,
            dirX: 0,
            dirY: 1
        };
    };
    
    // Noise function
    const noise = (x, y) => {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
        return n - Math.floor(n);
    };
    
    // Calculate ray strength
    const rayStrength = (rayX, rayY, dirX, dirY, coordX, coordY, seedA, seedB, speed) => {
        const dx = coordX - rayX;
        const dy = coordY - rayY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist === 0) return 0;
        
        const dirNormX = dx / dist;
        const dirNormY = dy / dist;
        
        let cosAngle = dirNormX * dirX + dirNormY * dirY;
        
        // Add distortion
        const distortedAngle = cosAngle + config.distortion * Math.sin(time * 2.0 + dist * 0.01) * 0.2;
        
        // Spread factor
        const spreadFactor = Math.pow(Math.max(distortedAngle, 0), 1.0 / Math.max(config.lightSpread, 0.001));
        
        // Length falloff
        const maxDistance = width * config.rayLength;
        const lengthFalloff = Math.max(0, Math.min(1, (maxDistance - dist) / maxDistance));
        
        // Fade falloff
        const fadeFalloff = Math.max(0.5, Math.min(1, (width - dist) / width));
        
        // Base strength with animation
        const baseStrength = Math.max(0, Math.min(1,
            (0.45 + 0.15 * Math.sin(distortedAngle * seedA + time * speed)) +
            (0.3 + 0.2 * Math.cos(-distortedAngle * seedB + time * speed))
        ));
        
        return baseStrength * lengthFalloff * fadeFalloff * spreadFactor;
    };
    
    // Animation loop
    const animate = () => {
        ctx.clearRect(0, 0, width, height);
        
        time += 0.001 * config.raysSpeed;
        
        // Smooth mouse movement
        const smoothing = 0.92;
        smoothMouse.x = smoothMouse.x * smoothing + mouse.x * (1 - smoothing);
        smoothMouse.y = smoothMouse.y * smoothing + mouse.y * (1 - smoothing);
        
        const origin = getRayOrigin();
        
        // Adjust ray direction based on mouse
        let finalDirX = origin.dirX;
        let finalDirY = origin.dirY;
        
        if (config.mouseInfluence > 0) {
            const mouseScreenX = smoothMouse.x * width;
            const mouseScreenY = smoothMouse.y * height;
            const mdx = mouseScreenX - origin.x;
            const mdy = mouseScreenY - origin.y;
            const mlen = Math.sqrt(mdx * mdx + mdy * mdy);
            
            if (mlen > 0) {
                const mouseDirX = mdx / mlen;
                const mouseDirY = mdy / mlen;
                finalDirX = origin.dirX * (1 - config.mouseInfluence) + mouseDirX * config.mouseInfluence;
                finalDirY = origin.dirY * (1 - config.mouseInfluence) + mouseDirY * config.mouseInfluence;
                const len = Math.sqrt(finalDirX * finalDirX + finalDirY * finalDirY);
                finalDirX /= len;
                finalDirY /= len;
            }
        }
        
        // Create image data
        const imageData = ctx.createImageData(width, height);
        const data = imageData.data;
        
        // Render rays (sample every 4 pixels for performance)
        const step = 4;
        for (let y = 0; y < height; y += step) {
            for (let x = 0; x < width; x += step) {
                const coordY = height - y;
                
                const rays1 = rayStrength(origin.x, origin.y, finalDirX, finalDirY, x, coordY, 36.2214, 21.11349, 1.5);
                const rays2 = rayStrength(origin.x, origin.y, finalDirX, finalDirY, x, coordY, 22.3991, 18.0234, 1.1);
                
                let intensity = rays1 * 0.5 + rays2 * 0.4;
                
                // Add noise
                if (config.noiseAmount > 0) {
                    const n = noise(x * 0.01 + time * 0.1, y * 0.01);
                    intensity *= (1.0 - config.noiseAmount + config.noiseAmount * n);
                }
                
                // Brightness gradient
                const brightness = 1.0 - (y / height);
                const r = intensity * (0.1 + brightness * 0.8) * config.raysColor[0];
                const g = intensity * (0.3 + brightness * 0.6) * config.raysColor[1];
                const b = intensity * (0.5 + brightness * 0.5) * config.raysColor[2];
                
                // Fill pixels in step area
                for (let dy = 0; dy < step && y + dy < height; dy++) {
                    for (let dx = 0; dx < step && x + dx < width; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        data[idx] = r * 255;
                        data[idx + 1] = g * 255;
                        data[idx + 2] = b * 255;
                        data[idx + 3] = intensity * 255;
                    }
                }
            }
        }
        
        ctx.putImageData(imageData, 0, 0);
        requestAnimationFrame(animate);
    };
    
    // Mouse move handler
    const handleMouseMove = (e) => {
        mouse.x = e.clientX / width;
        mouse.y = e.clientY / height;
    };
    
    // Resize handler
    const handleResize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    
    animate();
};

// Initialize light rays
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightRays);
} else {
    initLightRays();
}

// Preloader - Automatic hide
(function() {
    console.log('Preloader script loaded');
    
    function hidePreloader() {
        const preloader = document.getElementById('preloader');
        console.log('Hiding preloader...', preloader);
        if (preloader) {
            preloader.classList.add('hidden');
            console.log('Preloader hidden class added');
            setTimeout(() => {
                preloader.style.display = 'none';
                console.log('Preloader display none');
            }, 500);
        } else {
            console.error('Preloader element not found!');
        }
    }

    // Method 1: Hide after window fully loads
    window.addEventListener('load', function() {
        console.log('Window loaded, hiding preloader in 1.5s');
        setTimeout(hidePreloader, 1500);
    });

    // Method 2: Fallback - hide after DOM is ready + 2 seconds
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            console.log('DOM loaded, setting fallback timer');
            setTimeout(hidePreloader, 2000);
        });
    } else {
        // DOM already loaded
        console.log('DOM already loaded, setting timer');
        setTimeout(hidePreloader, 2000);
    }
})();

// Scroll Progress Bar
window.addEventListener('scroll', () => {
    const scrollProgress = document.getElementById('scrollProgress');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercentage = (scrollTop / scrollHeight) * 100;
    scrollProgress.style.width = scrollPercentage + '%';
});

// Back to Top Button
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        backToTopBtn.classList.add('visible');
    } else {
        backToTopBtn.classList.remove('visible');
    }
});

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Stats Counter Animation
const animateCounter = (element, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    
    const updateCounter = () => {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
};

// Observe stats section for counter animation
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                animateCounter(stat, target);
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.stat-card')?.parentElement?.parentElement;
if (statsSection) {
    statsObserver.observe(statsSection);
}

// Enhanced Form Submission with Formspree Integration
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = contactForm.querySelector('.submit-btn');
        const originalText = btn.textContent;
        
        // Validate form
        const inputs = contactForm.querySelectorAll('input, textarea');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                input.style.borderColor = 'rgba(220, 38, 38, 1)';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 2000);
            }
        });
        
        if (!isValid) {
            btn.textContent = 'PLEASE FILL ALL FIELDS';
            btn.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.5), rgba(153, 27, 27, 0.5))';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2000);
            return;
        }
        
        btn.textContent = 'SENDING...';
        btn.style.opacity = '0.7';
        btn.disabled = true;
        
        try {
            // Send form data to Formspree
            const formData = new FormData(contactForm);
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                btn.textContent = 'MESSAGE SENT!';
                btn.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.8), rgba(22, 163, 74, 0.8))';
                contactForm.reset();
                
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.opacity = '1';
                    btn.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.8), rgba(153, 27, 27, 0.8))';
                    btn.disabled = false;
                }, 3000);
            } else {
                throw new Error('Failed to send message');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            btn.textContent = 'FAILED TO SEND';
            btn.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.8), rgba(153, 27, 27, 0.8))';
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.opacity = '1';
                btn.disabled = false;
            }, 3000);
        }
    });
}

// Smooth reveal on scroll for all elements
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.slide-up, .fade-in').forEach(el => {
    revealObserver.observe(el);
});

// Add keyboard navigation for accessibility
document.addEventListener('keydown', (e) => {
    // Press 'T' to scroll to top
    if (e.key === 't' || e.key === 'T') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Press 'B' to scroll to bottom
    if (e.key === 'b' || e.key === 'B') {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
});

// Performance optimization: Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

console.log('🎨 Portfolio loaded successfully');
console.log('💡 Keyboard shortcuts: Press "T" for top, "B" for bottom');
