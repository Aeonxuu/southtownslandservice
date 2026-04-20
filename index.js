// ============================
// SMOOTH SCROLLING
// ============================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================
// ANIMATIONS ON SCROLL
// ============================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animated');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe elements for animation on scroll
document.addEventListener('DOMContentLoaded', function() {
    const aboutBoxes = document.querySelectorAll('.about-box');
    const serviceCards = document.querySelectorAll('.service-card');
    const contactBoxes = document.querySelectorAll('.contact-box');

    aboutBoxes.forEach(box => observer.observe(box));
    serviceCards.forEach(card => observer.observe(card));
    contactBoxes.forEach(box => observer.observe(box));
});

// ============================
// NAVBAR AUTO COLLAPSE ON MOBILE
// ============================
document.querySelectorAll('.navbar-nav a').forEach(link => {
    link.addEventListener('click', function() {
        const navbarToggle = document.querySelector('.navbar-toggler');
        const navbarCollapse = document.querySelector('.navbar-collapse');
        
        if (navbarCollapse.classList.contains('show')) {
            navbarToggle.click();
        }
    });
});

// ============================
// NAVBAR SCROLL EFFECT
// ============================
let lastScrollPosition = 0;
const navbar = document.querySelector('.navbar-custom');

window.addEventListener('scroll', function() {
    const currentScrollPosition = window.scrollY;
    
    if (currentScrollPosition > 100) {
        navbar.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.4)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.3)';
    }
    
    lastScrollPosition = currentScrollPosition;
});

// ============================
// FADE IN ANIMATION CLASS
// ============================
const style = document.createElement('style');
style.textContent = `
    .animated {
        animation: fadeInUp 0.6s ease-in-out !important;
    }
`;
document.head.appendChild(style);

// ============================
// BUTTON HOVER EFFECTS
// ============================
document.querySelectorAll('[class*="btn-"]').forEach(button => {
    button.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.3s ease';
    });
});

// ============================
// NAVIGATION ACTIVE LINK
// ============================
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.navbar-nav a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
});

// Add active link styling
const navStyle = document.createElement('style');
navStyle.textContent = `
    .navbar-nav .nav-link.active {
        color: #d4af37 !important;
        border-bottom: 2px solid #d4af37;
    }
`;
document.head.appendChild(navStyle);

// ============================
// VIDEO FALLBACK FOR SLOWER CONNECTIONS
// ============================
document.addEventListener('DOMContentLoaded', function() {
    const video = document.querySelector('.hero-video');
    if (video) {
        video.addEventListener('error', function() {
            console.log('Video failed to load, applying fallback background');
            const heroSection = document.querySelector('.hero-section');
            if (heroSection) {
                heroSection.style.backgroundImage = 'linear-gradient(135deg, rgba(47, 43, 39, 0.8), rgba(0, 0, 0, 0.8))';
            }
        });
    }
});

// ============================
// MOBILE MENU TOUCH FRIENDLY
// ============================
if (window.innerWidth <= 768) {
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
        link.style.padding = '0.75rem 0.5rem';
    });
}

// ============================
// PAGE LOAD ANIMATION
// ============================
window.addEventListener('load', function() {
    document.body.style.opacity = '1';
});

// Initial page opacity
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s ease-in';
