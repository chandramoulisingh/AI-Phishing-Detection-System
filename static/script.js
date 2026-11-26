/**
 * ========================================================
 * PHISHGUARD — VISUAL IDENTITY & CYBER INTERACTIVE ENGINE
 * ========================================================
 * 
 * Features:
 * 1. Lenis Smooth Scrolling Engine Integration
 * 2. Real-Time Scroll Progress Indicator
 * 3. Minimalist HUD Navigation with Active Section Tracking
 * 4. Mobile Drawer Menu Controller
 * 5. Scroll Reveal Intersection Observer Engine
 * 6. Interactive Prototype URL Scanner with Real-Time Heuristics
 * 7. Preset Target Loaders & Diagnostic State Engine
 */

'use strict';

// Global Lenis Smooth Scroll Instance
let lenis = null;

// Navigation Section Registry
const SECTION_IDS = ['intro', 'threat', 'tech', 'scanner', 'promise'];


// ========================================================
// 1. LENIS SMOOTH SCROLL INITIALIZATION
// ========================================================

function initLenis() {
    // Check if reduced motion is requested
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
        return; // Retain native browser instant scroll behavior
    }

    if (typeof Lenis !== 'undefined') {
        try {
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.0,
                touchMultiplier: 2.0,
                infinite: false,
            });

            function raf(time) {
                if (lenis) {
                    lenis.raf(time);
                }
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        } catch (e) {
            console.warn('Lenis smooth scroll failed to initialize, falling back to native scroll:', e);
        }
    }
}

/**
 * Programmatic Smooth Scroll to Section ID
 * @param {string} sectionId - Target section ID (e.g. 'intro', 'scanner')
 */
function scrollToSection(sectionId) {
    closeMobileMenu();

    const target = document.getElementById(sectionId);
    if (!target) return;

    if (lenis) {
        lenis.scrollTo(target, {
            offset: -10,
            duration: 1.2,
            immediate: false,
        });
    } else {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    }
}


// ========================================================
// 2. SCROLL PROGRESS BAR CONTROLLER
// ========================================================

function updateScrollProgress() {
    const progressBar = document.getElementById('scrollProgressBar');
    if (!progressBar) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}


// ========================================================
// 3. HUD ACTIVE SECTION TRACKER
// ========================================================

function updateActiveNav() {
    const scrollPos = (window.scrollY || document.documentElement.scrollTop) + window.innerHeight * 0.35;
    let activeId = SECTION_IDS[0];

    for (let i = 0; i < SECTION_IDS.length; i++) {
        const section = document.getElementById(SECTION_IDS[i]);
        if (section) {
            const top = section.offsetTop;
            if (scrollPos >= top) {
                activeId = SECTION_IDS[i];
            }
        }
    }

    // Update Desktop Nav Links
    const desktopLinks = document.querySelectorAll('.hud-link');
    desktopLinks.forEach((link) => {
        if (link.getAttribute('data-section') === activeId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Update Mobile Nav Links
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href === `#${activeId}`) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}


// ========================================================
// 4. MOBILE DRAWER NAVIGATION CONTROLLER
// ========================================================

function toggleMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    const toggleBtn = document.getElementById('mobileMenuToggle');
    if (!drawer || !toggleBtn) return;

    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
        closeMobileMenu();
    } else {
        drawer.classList.add('open');
        toggleBtn.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
    }
}

function closeMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    const toggleBtn = document.getElementById('mobileMenuToggle');
    if (drawer) {
        drawer.classList.remove('open');
    }
    if (toggleBtn) {
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
    }
}


// ========================================================
// 5. SCROLL REVEAL OBSERVER ENGINE
// ========================================================

function initScrollReveal() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealElements = document.querySelectorAll('[data-reveal]');

    if (!revealElements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach((el) => el.classList.add('revealed'));
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
    });

    revealElements.forEach((el) => revealObserver.observe(el));
}


// ========================================================
// 6. INTERACTIVE PROTOTYPE URL SCANNER
// ========================================================

let scanTimeout = null;
let progressInterval = null;

/**
 * Escapes unsafe characters for safe DOM insertion
 */
function escapeHTML(value) {
    if (!value) return '';
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
        }[char];
    });
}

/**
 * Clears URL input and resets results
 */
function clearURLInput() {
    const urlInput = document.getElementById('urlInput');
    const resultBox = document.getElementById('resultBox');
    const scannerProgress = document.getElementById('scannerProgress');

    if (urlInput) {
        urlInput.value = '';
        urlInput.focus();
    }
    if (resultBox) {
        resultBox.style.display = 'none';
        resultBox.innerHTML = '';
    }
    if (scannerProgress) {
        scannerProgress.style.display = 'none';
    }
    if (progressInterval) clearInterval(progressInterval);
    if (scanTimeout) clearTimeout(scanTimeout);

    const scanButton = document.getElementById('scanButton');
    if (scanButton) {
        scanButton.disabled = false;
        const textSpan = scanButton.querySelector('.scan-text');
        if (textSpan) textSpan.textContent = 'SCAN URL';
    }
}

/**
 * Loads a preset demo URL and triggers scan
 * @param {string} url - Demo link
 */
function loadPreset(url) {
    const urlInput = document.getElementById('urlInput');
    if (!urlInput) return;

    urlInput.value = url;
    scrollToSection('scanner');
    setTimeout(() => {
        scanURL();
    }, 350);
}

/**
 * Main URL Threat Diagnostic Evaluation
 */
async function scanURL() {
    const urlInput = document.getElementById('urlInput');
    const resultBox = document.getElementById('resultBox');
    const scannerProgress = document.getElementById('scannerProgress');
    const progressStatusText = document.getElementById('progressStatusText');
    const progressFill = document.getElementById('progressFill');
    const scanButton = document.getElementById('scanButton');

    if (!urlInput) return;

    let rawURL = urlInput.value.trim();

    if (!rawURL) {
        urlInput.focus();
        return;
    }

    // Add protocol if the user hasn't entered one
    let formattedURL = rawURL;

    if (!/^https?:\/\//i.test(formattedURL)) {
        formattedURL = 'https://' + formattedURL;
    }

    // Validate URL format
    let parsedURL;

    try {
        parsedURL = new URL(formattedURL);
    } catch (e) {
        if (resultBox) {
            resultBox.style.display = 'block';
            resultBox.innerHTML = `
                <div class="result-card state-danger">
                    <div class="result-header-row">
                        <div class="result-badge badge-danger">
                            <span class="badge-icon">✕</span>
                            <span>INVALID FORMAT</span>
                        </div>
                    </div>
                    <p style="color: var(--color-bright-red); font-family: var(--font-mono); font-size: 13px; margin: 0;">
                        Invalid URL format. Please check the address and try again.
                    </p>
                </div>
            `;
        }
        return;
    }

    // Only allow HTTP and HTTPS URLs
    if (!['http:', 'https:'].includes(parsedURL.protocol)) {
        if (resultBox) {
            resultBox.style.display = 'block';
            resultBox.innerHTML = `
                <div class="result-card state-danger">
                    <div class="result-header-row">
                        <div class="result-badge badge-danger">
                            <span class="badge-icon">✕</span>
                            <span>INVALID PROTOCOL</span>
                        </div>
                    </div>
                    <p style="color: var(--color-bright-red); font-family: var(--font-mono); font-size: 13px; margin: 0;">
                        Only HTTP and HTTPS URLs can be scanned.
                    </p>
                </div>
            `;
        }
        return;
    }

    // Clear previous scan timers
    if (progressInterval) clearInterval(progressInterval);
    if (scanTimeout) clearTimeout(scanTimeout);

    // Hide previous results
    if (resultBox) {
        resultBox.style.display = 'none';
        resultBox.innerHTML = '';
    }

    // Show scanner progress UI
    if (scannerProgress) {
        scannerProgress.style.display = 'block';
    }

    if (progressFill) {
        progressFill.style.width = '12%';
    }

    if (progressStatusText) {
        progressStatusText.textContent = 'INITIALIZING AI THREAT ENGINE...';
    }

    // Disable scan button during analysis
    if (scanButton) {
        scanButton.disabled = true;

        const textSpan = scanButton.querySelector('.scan-text');
        if (textSpan) textSpan.textContent = 'ANALYZING...';
    }

    // Progress animation while real API is processing
    const stages = [
        { pct: 30, text: 'EXTRACTING URL FEATURES...' },
        { pct: 55, text: 'ANALYZING DOMAIN STRUCTURE...' },
        { pct: 75, text: 'RUNNING RANDOM FOREST CLASSIFIER...' },
        { pct: 90, text: 'CALCULATING THREAT PROBABILITY...' }
    ];

    let currentStage = 0;

    progressInterval = setInterval(() => {
        if (currentStage < stages.length) {
            if (progressFill) {
                progressFill.style.width = `${stages[currentStage].pct}%`;
            }

            if (progressStatusText) {
                progressStatusText.textContent = stages[currentStage].text;
            }

            currentStage++;
        }
    }, 400);

    try {
        // REAL REQUEST TO FLASK ML BACKEND
        const response = await fetch('/api/scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url: formattedURL
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Scan request failed.');
        }

        // Stop progress animation
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }

        if (progressFill) {
            progressFill.style.width = '100%';
        }

        if (progressStatusText) {
            progressStatusText.textContent = 'AI ANALYSIS COMPLETE.';
        }

        // Small delay so the completion state is visible
        await new Promise(resolve => setTimeout(resolve, 350));

        if (scannerProgress) {
            scannerProgress.style.display = 'none';
        }

        // Restore scan button
        if (scanButton) {
            scanButton.disabled = false;

            const textSpan = scanButton.querySelector('.scan-text');
            if (textSpan) textSpan.textContent = 'SCAN URL';
        }

        // Render REAL model output
        renderMLResult(data, parsedURL.hostname);

    } catch (error) {
        console.error('PhishGuard API Error:', error);

        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }

        if (scannerProgress) {
            scannerProgress.style.display = 'none';
        }

        if (scanButton) {
            scanButton.disabled = false;

            const textSpan = scanButton.querySelector('.scan-text');
            if (textSpan) textSpan.textContent = 'SCAN URL';
        }

        if (resultBox) {
            resultBox.style.display = 'block';

            resultBox.innerHTML = `
                <div class="result-card state-danger">
                    <div class="result-header-row">
                        <div class="result-badge badge-danger">
                            <span class="badge-icon">✕</span>
                            <span>SCAN FAILED</span>
                        </div>
                    </div>

                    <p style="color: var(--color-bright-red); font-family: var(--font-mono); font-size: 13px; margin: 0;">
                        ${escapeHTML(error.message)}
                    </p>

                    <p style="color: var(--color-body); font-size: 12px; margin-top: 10px;">
                        Make sure the PhishGuard Flask backend is running and try again.
                    </p>
                </div>
            `;
        }
    }
}


/**
 * Render results received from the actual Random Forest model
 */
function renderMLResult(data, hostname) {
    const resultBox = document.getElementById('resultBox');

    if (!resultBox) return;

    const isPhishing = data.prediction === 'PHISHING';

    const riskLevel = (data.risk_level || 'LOW').toUpperCase();

    let category = 'safe';
    let badgeIcon = '✓';

    if (riskLevel === 'HIGH' || isPhishing) {
        category = 'danger';
        badgeIcon = '⚠';
    } else if (riskLevel === 'MEDIUM') {
        category = 'warning';
        badgeIcon = '⚡';
    }

    const verdictText = isPhishing
        ? 'THREAT DETECTED // PHISHING'
        : 'ANALYSIS COMPLETE // LEGITIMATE';

    const riskScore = Number(data.risk_score) || 0;

    const riskColorClass = category === 'safe'
        ? 'status-safe'
        : category === 'warning'
            ? 'status-warn'
            : 'status-crit';

    const hostStatusText = isPhishing
        ? 'SUSPICIOUS HOST'
        : 'HOST ANALYZED';

    const domainStatusText = riskLevel === 'HIGH'
        ? 'HIGH RISK'
        : riskLevel === 'MEDIUM'
            ? 'MODERATE RISK'
            : 'LOW RISK';

    const entropyStatusText = isPhishing
        ? 'SUSPICIOUS URL PATTERN'
        : 'MODEL ANALYSIS COMPLETE';

    const keywordStatusText = isPhishing
        ? 'THREAT PATTERN DETECTED'
        : 'NO THREAT CLASSIFICATION';

    resultBox.style.display = 'block';

    resultBox.innerHTML = `
        <div class="result-card state-${category}">

            <div class="result-header-row">

                <div class="result-badge badge-${category}">
                    <span class="badge-icon">${badgeIcon}</span>
                    <span>${verdictText}</span>
                </div>

                <div class="result-domain-meta">
                    HOST: <code>${escapeHTML(hostname)}</code>
                </div>

            </div>

            <div class="risk-meter-wrap">

                <div class="risk-meter-header">
                    <span class="risk-label">AI PHISHING RISK SCORE</span>

                    <span class="risk-value ${riskColorClass}">
                        ${riskScore}%
                    </span>
                </div>

                <div class="risk-track">
                    <div
                        class="risk-bar bar-${category}"
                        style="width: ${Math.min(100, Math.max(0, riskScore))}%;"
                    ></div>
                </div>

            </div>

            <div class="indicators-grid">

                <div class="indicator-item">
                    <span class="indicator-title">MODEL VERDICT</span>
                    <span class="indicator-status ${isPhishing ? 'status-crit' : 'status-safe'}">
                        ${isPhishing ? 'PHISHING DETECTED' : 'LEGITIMATE'}
                    </span>
                </div>

                <div class="indicator-item">
                    <span class="indicator-title">RISK LEVEL</span>
                    <span class="indicator-status ${riskColorClass}">
                        ${escapeHTML(riskLevel)}
                    </span>
                </div>

                <div class="indicator-item">
                    <span class="indicator-title">HOST ANALYSIS</span>
                    <span class="indicator-status ${isPhishing ? 'status-crit' : 'status-safe'}">
                        ${hostStatusText}
                    </span>
                </div>

                <div class="indicator-item">
                    <span class="indicator-title">AI MODEL</span>
                    <span class="indicator-status status-safe">
                        ${escapeHTML(data.model || 'Random Forest')}
                    </span>
                </div>

            </div>

        </div>
    `;
}


// ========================================================
// 7. INITIALIZATION BOOTSTRAP
// ========================================================

function initializeApp() {
    // 1. Initialize Smooth Scrolling
    initLenis();

    // 2. Initialize Scroll Reveals
    initScrollReveal();

    // 3. Scroll Listeners (Throttled via requestAnimationFrame)
    let isTicking = false;
    window.addEventListener('scroll', () => {
        if (!isTicking) {
            window.requestAnimationFrame(() => {
                updateScrollProgress();
                updateActiveNav();
                isTicking = false;
            });
            isTicking = true;
        }
    }, { passive: true });

    // Initial triggers for progress & nav state
    updateScrollProgress();
    updateActiveNav();

    // 4. Mobile Menu Toggle Listener
    const mobileToggle = document.getElementById('mobileMenuToggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileMenu();
        });
    }

    // Close mobile menu on outside click
    document.addEventListener('click', (e) => {
        const drawer = document.getElementById('mobileDrawer');
        const mobileToggle = document.getElementById('mobileMenuToggle');
        if (drawer && drawer.classList.contains('open')) {
            if (!drawer.contains(e.target) && (!mobileToggle || !mobileToggle.contains(e.target))) {
                closeMobileMenu();
            }
        }
    });

    // Close mobile menu on Escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMobileMenu();
        }
    });

    // 5. URL Input Enter Key Handler
    const urlInput = document.getElementById('urlInput');
    if (urlInput) {
        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                scanURL();
            }
        });
    }
}

// DOM Ready Hook
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
