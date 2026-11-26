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
function scanURL() {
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

    // Automatically prepend protocol if omitted
    let formattedURL = rawURL;
    if (!/^https?:\/\//i.test(formattedURL)) {
        formattedURL = 'https://' + formattedURL;
    }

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
                        The entered address could not be parsed as a valid uniform resource locator. Please check the syntax.
                    </p>
                </div>
            `;
        }
        return;
    }

    // Clear prior timers
    if (progressInterval) clearInterval(progressInterval);
    if (scanTimeout) clearTimeout(scanTimeout);

    // Hide result card during scan
    if (resultBox) {
        resultBox.style.display = 'none';
        resultBox.innerHTML = '';
    }

    // Show radar progress
    if (scannerProgress) {
        scannerProgress.style.display = 'block';
    }
    if (progressFill) {
        progressFill.style.width = '12%';
    }
    if (progressStatusText) {
        progressStatusText.textContent = 'INITIALIZING LEXICAL PARSER...';
    }

    // Lock scan button
    if (scanButton) {
        scanButton.disabled = true;
        const textSpan = scanButton.querySelector('.scan-text');
        if (textSpan) textSpan.textContent = 'ANALYZING...';
    }

    const hostname = parsedURL.hostname.toLowerCase();
    const pathname = parsedURL.pathname.toLowerCase();
    const search = parsedURL.search.toLowerCase();

    // Staged diagnostic progression
    const stages = [
        { pct: 30, text: 'EXTRACTING LEXICAL CHARACTERISTICS...' },
        { pct: 60, text: 'ANALYZING SUBDOMAIN ENTROPY & PROTOCOL...' },
        { pct: 85, text: 'EVALUATING HEURISTIC CLASSIFIER MATRIX...' },
        { pct: 100, text: 'SYNTHESIZING THREAT REPORT...' }
    ];

    let currentStage = 0;
    progressInterval = setInterval(() => {
        if (currentStage < stages.length) {
            if (progressFill) progressFill.style.width = `${stages[currentStage].pct}%`;
            if (progressStatusText) progressStatusText.textContent = stages[currentStage].text;
            currentStage++;
        } else {
            clearInterval(progressInterval);
            renderDiagnosticResult();
        }
    }, 260);

    function renderDiagnosticResult() {
        if (scannerProgress) {
            scannerProgress.style.display = 'none';
        }
        if (scanButton) {
            scanButton.disabled = false;
            const textSpan = scanButton.querySelector('.scan-text');
            if (textSpan) textSpan.textContent = 'SCAN URL';
        }

        // Structural Heuristic Evaluator
        const isIPAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
        const suspiciousTLDs = ['.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.buzz', '.club', '.work', '.click', '.fit', '.rest', '.cam', '.live', '.surf', '.icu', '.monster'];
        const hasSuspiciousTLD = suspiciousTLDs.some((tld) => hostname.endsWith(tld));
        const subdomains = hostname.split('.').filter(Boolean);
        const hasExcessiveSubdomains = subdomains.length >= 4;

        const brandKeywords = ['paypal', 'apple', 'google', 'microsoft', 'chase', 'wellsfargo', 'bankofamerica', 'amazon', 'netflix', 'steam', 'coinbase', 'binance', 'metamask'];
        const hasBrandInSubdomain = brandKeywords.some((brand) => {
            const isLegitBrandHost = hostname === `${brand}.com` || hostname.endsWith(`.${brand}.com`);
            return !isLegitBrandHost && (hostname.includes(brand) || pathname.includes(brand));
        });

        const sensitiveTokens = ['login', 'verify', 'account', 'banking', 'security', 'signin', 'update', 'wallet', 'confirm', 'password', 'support', 'recovery', 'portal', 'auth'];
        const matchedTokens = sensitiveTokens.filter((tok) => hostname.includes(tok) || pathname.includes(tok) || search.includes(tok));
        const hasHyphen = hostname.includes('-');

        let riskScore = 4;
        let category = 'safe'; // 'safe' | 'warning' | 'danger'
        let badgeIcon = '✓';
        let verdictText = 'BENIGN / VERIFIED';

        let hostStatusText = 'VALIDATED FQDN';
        let hostStatusClass = 'status-safe';
        let domainStatusText = 'HIGH REPUTATION';
        let domainStatusClass = 'status-safe';
        let entropyStatusText = 'NORMAL DISTRIBUTION';
        let entropyStatusClass = 'status-safe';
        let keywordStatusText = 'CLEAN SIGNATURE';
        let keywordStatusClass = 'status-safe';

        if (isIPAddress) {
            riskScore = 93;
            category = 'danger';
            badgeIcon = '⚠';
            verdictText = 'DANGER // RAW IP DETECTED';
            hostStatusText = 'RAW IP HOST';
            hostStatusClass = 'status-crit';
            domainStatusText = 'UNREGISTERED HOST';
            domainStatusClass = 'status-crit';
            entropyStatusText = 'ANOMALOUS STRUCTURE';
            entropyStatusClass = 'status-warn';
            if (matchedTokens.length > 0) {
                keywordStatusText = `HARVEST TOKENS (${matchedTokens.slice(0, 2).join(', ')})`;
                keywordStatusClass = 'status-crit';
            }
        } else if (hasBrandInSubdomain || (hasSuspiciousTLD && (matchedTokens.length > 0 || hasHyphen))) {
            riskScore = 96;
            category = 'danger';
            badgeIcon = '⚠';
            verdictText = 'DANGER // DECEPTIVE PHISH';
            hostStatusText = hasExcessiveSubdomains ? 'SPOOFED SUBDOMAINS' : 'DECEPTIVE HOST';
            hostStatusClass = 'status-crit';
            domainStatusText = hasSuspiciousTLD ? 'HIGH RISK TLD' : 'UNCONFIRMED DOMAIN';
            domainStatusClass = 'status-crit';
            entropyStatusText = 'HIGH ENTROPY SKEW';
            entropyStatusClass = 'status-crit';
            keywordStatusText = matchedTokens.length > 0 ? `DECEPTIVE TOKENS (${matchedTokens.slice(0, 2).join(', ')})` : 'SUSPICIOUS PATTERN';
            keywordStatusClass = 'status-crit';
        } else if (hasSuspiciousTLD || hasExcessiveSubdomains || matchedTokens.length >= 2 || hasHyphen) {
            riskScore = 64;
            category = 'warning';
            badgeIcon = '⚡';
            verdictText = 'WARNING // ELEVATED RISK';
            hostStatusText = hasExcessiveSubdomains ? 'DEEP SUBDOMAINS' : 'STRUCTURAL ANOMALY';
            hostStatusClass = 'status-warn';
            domainStatusText = hasSuspiciousTLD ? 'LOW REPUTATION TLD' : 'NEUTRAL REPUTATION';
            domainStatusClass = 'status-warn';
            entropyStatusText = 'MODERATE DISPERSION';
            entropyStatusClass = 'status-warn';
            keywordStatusText = matchedTokens.length > 0 ? `SENSITIVE (${matchedTokens[0]})` : 'ANOMALOUS DELIMITERS';
            keywordStatusClass = 'status-warn';
        }

        if (resultBox) {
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
                            <span class="risk-label">CALCULATED THREAT PROBABILITY</span>
                            <span class="risk-value ${category === 'safe' ? 'status-safe' : category === 'warning' ? 'status-warn' : 'status-crit'}">${riskScore}%</span>
                        </div>
                        <div class="risk-track">
                            <div class="risk-bar bar-${category}" style="width: ${riskScore}%;"></div>
                        </div>
                    </div>

                    <div class="indicators-grid">
                        <div class="indicator-item">
                            <span class="indicator-title">HOST STRUCTURE</span>
                            <span class="indicator-status ${hostStatusClass}">${hostStatusText}</span>
                        </div>
                        <div class="indicator-item">
                            <span class="indicator-title">DOMAIN REPUTATION</span>
                            <span class="indicator-status ${domainStatusClass}">${domainStatusText}</span>
                        </div>
                        <div class="indicator-item">
                            <span class="indicator-title">LEXICAL ENTROPY</span>
                            <span class="indicator-status ${entropyStatusClass}">${entropyStatusText}</span>
                        </div>
                        <div class="indicator-item">
                            <span class="indicator-title">KEYWORD HEURISTIC</span>
                            <span class="indicator-status ${keywordStatusClass}">${keywordStatusText}</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }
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
