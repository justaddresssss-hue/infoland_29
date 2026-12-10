(function () {
    'use strict';

    var carousel = document.querySelector('.carousel');
    if (!carousel) return;

    var track = carousel.querySelector('.carousel-track');
    var cards = Array.prototype.slice.call(track.querySelectorAll('.carousel-card'));
    var prevBtn = carousel.querySelector('.carousel-btn-prev');
    var nextBtn = carousel.querySelector('.carousel-btn-next');
    var dotsBox = document.querySelector('.carousel-dots');
    if (!cards.length) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function gapSize() {
        var styles = getComputedStyle(track);
        var gap = parseFloat(styles.columnGap || styles.gap);
        return isNaN(gap) ? 0 : gap;
    }

    function step() {
        return cards[0].getBoundingClientRect().width + gapSize();
    }

    function maxScroll() {
        return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function scrollToIndex(index) {
        var left = Math.max(0, Math.min(index * step(), maxScroll()));
        track.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    function currentIndex() {
        var s = step();
        if (!s) return 0;
        return Math.round(track.scrollLeft / s);
    }

    /* ---------- Точки ---------- */
    var dots = [];
    if (dotsBox) {
        dotsBox.innerHTML = '';
        cards.forEach(function (card, index) {
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', 'Особенность ' + (index + 1));
            dot.addEventListener('click', function () {
                scrollToIndex(index);
            });
            dotsBox.appendChild(dot);
            dots.push(dot);
        });
    }

    function update() {
        var index = currentIndex();
        dots.forEach(function (dot, i) {
            dot.classList.toggle('active', i === index);
        });
        if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
        if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll() - 2;
    }

    /* ---------- Стрелки ---------- */
    if (prevBtn) {
        prevBtn.addEventListener('click', function () {
            scrollToIndex(currentIndex() - 1);
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', function () {
            scrollToIndex(currentIndex() + 1);
        });
    }

    /* ---------- Клавиатура ---------- */
    track.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            scrollToIndex(currentIndex() - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            scrollToIndex(currentIndex() + 1);
        }
    });

    /* ---------- Скролл и ресайз ---------- */
    var ticking = false;
    track.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            update();
            ticking = false;
        });
    }, { passive: true });

    window.addEventListener('resize', function () {
        var index = currentIndex();
        scrollToIndex(index);
        update();
    });

    update();
})();
