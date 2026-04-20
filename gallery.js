// Gallery system for jobs/projects
class GallerySystem {
    constructor() {
        this.featuredJobs = [];
        this.jobs = [];
        this.currentJobId = null;
        this.currentImageIndex = 0;
        this.currentImageCount = 0;
        this.modal = null;
        this.init();
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchTracking = false;
    }

    async init() {
        await this.loadJobs();
        this.renderGallery();
        this.setupEventListeners();
    }

    async loadJobs() {
        try {
            const [featuredResponse, jobsResponse] = await Promise.all([
                fetch('media/featured-jobs/featured-jobs.json'),
                fetch('media/jobs/jobs.json')
            ]);

            if (featuredResponse.ok) {
                const featuredData = await featuredResponse.json();
                this.featuredJobs = featuredData.jobs || [];
            } else {
                this.featuredJobs = [];
            }

            if (!jobsResponse.ok) throw new Error('Failed to load jobs.json');
            const jobsData = await jobsResponse.json();
            this.jobs = jobsData.jobs || [];
        } catch (error) {
            console.error('Error loading jobs:', error);
            this.featuredJobs = [];
            this.jobs = [];
        }
    }

    renderGallery() {
        this.renderCards('featuredGalleryGrid', this.featuredJobs, true);

        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;

        const featuredIds = new Set(this.featuredJobs.map(job => Number(job.id)));

        const sortedJobs = [...this.jobs].sort((a, b) => {
            const aId = Number(a.id);
            const bId = Number(b.id);
            return bId - aId;
        }).filter(job => !featuredIds.has(Number(job.id)));

        this.renderCards('galleryGrid', sortedJobs, false);

        // Add animation observer
        this.setupIntersectionObserver();
    }

    renderCards(gridId, jobs, featured = false) {
        const galleryGrid = document.getElementById(gridId);
        if (!galleryGrid) return;

        galleryGrid.innerHTML = '';

        jobs.forEach(job => {
            const card = document.createElement('div');
            card.className = 'gallery-card animated';
            card.dataset.jobId = job.id;
            card.innerHTML = `
                <div class="gallery-card-image-container">
                    <img 
                        src="media/jobs/${job.id}/cover.png" 
                        alt="${job.title}" 
                        class="gallery-card-image"
                        onerror="this.onerror=null;this.src='media/jobs/${job.id}/cover.jpg';this.onerror=function(){this.onerror=null;this.src='media/jobs/${job.id}/1.jpg';this.onerror=function(){this.onerror=null;this.src='media/jobs/${job.id}/1.png';this.onerror=function(){this.onerror=null;this.src='https://via.placeholder.com/300?text=Image+${job.id}';}}}"
                    >
                    <div class="gallery-card-overlay">
                        <button class="gallery-card-arrow" data-job-id="${job.id}" title="View Project">
                            <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
                <h3 class="gallery-card-title">${job.title}</h3>
            `;
            galleryGrid.appendChild(card);
        });
    }

    setupIntersectionObserver() {
        const cards = document.querySelectorAll('.gallery-card');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, { threshold: 0.1 });

        cards.forEach(card => observer.observe(card));
    }

    setupEventListeners() {
        // Arrow button clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.gallery-card-arrow')) {
                e.preventDefault();
                e.stopPropagation();
                const jobId = parseInt(e.target.closest('.gallery-card-arrow').dataset.jobId);
                this.openModal(jobId);
            }
            // Card click (mobile-friendly)
            if (e.target.closest('.gallery-card') && !e.target.closest('.gallery-card-arrow')) {
                e.preventDefault();
                const card = e.target.closest('.gallery-card');
                const jobId = parseInt(card.dataset.jobId);
                this.openModal(jobId);
            }
        });

        // Dot navigation
        document.addEventListener('click', (e) => {
            if (e.target.closest('.carousel-dot')) {
                e.preventDefault();
                e.stopPropagation();
                const dot = e.target.closest('.carousel-dot');
                const index = parseInt(dot.dataset.index);
                this.goToSlide(index);
            }
        });

        // Prev/Next modal buttons
        const prevBtn = document.getElementById('jobPrevBtn');
        const nextBtn = document.getElementById('jobNextBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showPreviousImage();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showNextImage();
            });
        }

        const swipeTarget = document.getElementById('jobModal');
        if (swipeTarget) {
            swipeTarget.addEventListener('touchstart', (e) => {
                if (!window.matchMedia('(max-width: 768px)').matches) return;
                const touch = e.changedTouches[0];
                this.touchStartX = touch.clientX;
                this.touchStartY = touch.clientY;
                this.touchTracking = true;
            }, { passive: true });

            swipeTarget.addEventListener('touchend', (e) => {
                if (!window.matchMedia('(max-width: 768px)').matches || !this.touchTracking) return;

                const touch = e.changedTouches[0];
                const deltaX = touch.clientX - this.touchStartX;
                const deltaY = touch.clientY - this.touchStartY;
                const minSwipeDistance = 40;

                this.touchTracking = false;

                if (Math.abs(deltaX) < minSwipeDistance) return;
                if (Math.abs(deltaX) <= Math.abs(deltaY)) return;

                if (deltaX < 0) {
                    this.showNextImage();
                } else {
                    this.showPreviousImage();
                }
            }, { passive: true });

            swipeTarget.addEventListener('touchcancel', () => {
                this.touchTracking = false;
            }, { passive: true });
        }

        // Keyboard navigation while modal is open
        document.addEventListener('keydown', (e) => {
            const modalEl = document.getElementById('jobModal');
            if (!modalEl || !modalEl.classList.contains('show')) return;

            if (e.key === 'ArrowLeft') {
                this.showPreviousImage();
            } else if (e.key === 'ArrowRight') {
                this.showNextImage();
            }
        });
    }

    openModal(jobId) {
        const job = this.jobs.find(j => j.id === jobId);
        if (!job) return;

        this.currentJobId = jobId;
        this.currentImageIndex = 0;
        this.currentImageCount = Number(job.imageCount) || 0;

        // Set modal content
        document.getElementById('modalTitle').textContent = job.title;
        document.getElementById('modalDescription').textContent = job.description;

        // Load images and dots
        this.loadCarouselImages(job);
        this.renderCurrentImage();

        // Create/show modal instance
        const modalElement = document.getElementById('jobModal');
        const existingModal = bootstrap.Modal.getInstance(modalElement);
        if (existingModal) {
            existingModal.hide();
        }

        this.modal = new bootstrap.Modal(modalElement);
        this.modal.show();
    }

    loadCarouselImages(job) {
        const carouselInner = document.getElementById('carouselImages');
        const dotsContainer = document.getElementById('carouselDots');

        carouselInner.innerHTML = '';
        dotsContainer.innerHTML = '';

        // Create one display image container (manual switching, no animation)
        const displayImage = document.createElement('img');
        displayImage.id = 'modalDisplayImage';
        displayImage.className = 'carousel-display-image';
        displayImage.alt = 'Project image';
        carouselInner.appendChild(displayImage);

        // Create dot indicators
        for (let i = 1; i <= job.imageCount; i++) {
            const dot = document.createElement('div');
            dot.className = `carousel-dot ${i === 1 ? 'active' : ''}`;
            dot.dataset.index = i - 1;
            dotsContainer.appendChild(dot);
        }

        this.currentImageIndex = 0;
    }

    goToSlide(index) {
        if (this.currentImageCount <= 0) return;
        if (index < 0 || index >= this.currentImageCount) return;

        this.currentImageIndex = index;
        this.renderCurrentImage();
        this.updateDots();
    }

    showPreviousImage() {
        if (this.currentImageCount <= 0) return;
        const prevIndex = (this.currentImageIndex - 1 + this.currentImageCount) % this.currentImageCount;
        this.goToSlide(prevIndex);
    }

    showNextImage() {
        if (this.currentImageCount <= 0) return;
        const nextIndex = (this.currentImageIndex + 1) % this.currentImageCount;
        this.goToSlide(nextIndex);
    }

    renderCurrentImage() {
        const displayImage = document.getElementById('modalDisplayImage');
        if (!displayImage || !this.currentJobId) return;

        displayImage.alt = `Project image ${this.currentImageIndex + 1}`;
        this.setImageWithFallbacks(displayImage, this.getImagePathsForIndex(this.currentImageIndex), `https://via.placeholder.com/500?text=Image+${this.currentImageIndex + 1}`);
    }

    getImagePathsForIndex(index) {
        if (index === 0) {
            return [
                `media/jobs/${this.currentJobId}/cover.png`,
                `media/jobs/${this.currentJobId}/cover.jpg`,
                `media/jobs/${this.currentJobId}/1.jpg`,
                `media/jobs/${this.currentJobId}/1.png`
            ];
        }

        return [
            `media/jobs/${this.currentJobId}/${index}.png`,
            `media/jobs/${this.currentJobId}/${index}.jpg`
        ];
    }

    setImageWithFallbacks(imageElement, imagePaths, fallbackSrc) {
        const tryNextPath = (pathIndex) => {
            if (pathIndex >= imagePaths.length) {
                imageElement.onerror = null;
                imageElement.src = fallbackSrc;
                return;
            }

            const nextPath = imagePaths[pathIndex];
            imageElement.onerror = () => {
                imageElement.onerror = null;
                tryNextPath(pathIndex + 1);
            };
            imageElement.src = nextPath;
        };

        tryNextPath(0);
    }

    updateDots() {
        // Update dots
        const dots = document.querySelectorAll('.carousel-dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentImageIndex);
        });
    }
}

// Initialize gallery when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new GallerySystem();
});
