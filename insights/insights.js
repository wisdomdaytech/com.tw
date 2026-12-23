// AI 實戰觀點：複製按鈕、目錄、列表篩選與搜尋
(() => {
    const flash = (button, text) => {
        const old = button.dataset.label || (button.dataset.label = button.textContent);
        button.textContent = text;
        clearTimeout(button.timer);
        button.timer = setTimeout(() => { button.textContent = old; }, 2000);
    };
    const copyText = async text => {
        try { await navigator.clipboard.writeText(text); return true; } catch (_) {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.cssText = 'position:fixed;opacity:0';
            document.body.append(area);
            area.select();
            const ok = document.execCommand('copy');
            area.remove();
            return ok;
        }
    };
    document.addEventListener('click', async event => {
        const button = event.target.closest('[data-copy],[data-copy-link]');
        if (!button) return;
        const text = button.dataset.copyLink || button.closest('.ax-code').querySelector('code').textContent;
        flash(button, await copyText(text) ? '已複製' : '請手動選取複製');
    });

    // 文章目錄：手機預設收合，桌機標示目前段落
    const toc = document.querySelector('.ax-toc details');
    if (toc) {
        if (window.matchMedia('(max-width: 1000px)').matches) toc.open = false;
        const links = [...toc.querySelectorAll('a')];
        const targets = links.map(a => document.getElementById(a.hash.slice(1)));
        let ticking = false;
        const update = () => {
            ticking = false;
            let current = -1;
            targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top < 140) current = i; });
            links.forEach((a, i) => {
                a.classList.toggle('on', i === current);
                if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            });
        };
        window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
        update();
    }

    // 文章列表
    const grid = document.getElementById('ax-grid');
    if (!grid) return;
    const PAGE = 12;
    const cards = [...grid.children];
    const input = document.getElementById('ax-q');
    const more = document.getElementById('ax-more');
    const empty = document.getElementById('ax-empty');
    const count = document.getElementById('ax-count');
    const filters = [...document.querySelectorAll('[data-f]')];
    const known = new Set(filters.map(b => b.dataset.f));
    let category = '';
    let limit = PAGE;
    const render = () => {
        const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const hits = cards.filter(card => (!category || card.dataset.c === category) && words.every(w => card.dataset.s.includes(w)));
        const shown = new Set(hits.slice(0, limit));
        cards.forEach(card => { card.hidden = !shown.has(card); });
        const rest = hits.length - shown.size;
        more.hidden = rest <= 0;
        more.textContent = `再看 ${Math.min(PAGE, rest)} 篇`;
        empty.hidden = hits.length > 0;
        const active = filters.find(b => b.dataset.f === category);
        filters.forEach(b => b.setAttribute('aria-pressed', String(b === active)));
        count.textContent = `${category ? active.dataset.d + '，' : ''}共 ${hits.length} 篇${rest > 0 ? `，目前顯示 ${shown.size} 篇` : ''}`;
    };
    const readHash = () => {
        const key = location.hash.slice(1);
        category = known.has(key) ? key : '';
        limit = PAGE;
        render();
        const active = filters.find(b => b.dataset.f === category);
        active.parentElement.scrollLeft = Math.max(0, active.offsetLeft - 16);
    };
    filters.forEach(button => button.addEventListener('click', () => {
        history.replaceState(null, '', button.dataset.f ? `#${button.dataset.f}` : location.pathname);
        category = button.dataset.f;
        limit = PAGE;
        render();
    }));
    input.addEventListener('input', () => { limit = PAGE; render(); });
    document.getElementById('ax-reset').addEventListener('click', () => { input.value = ''; category = ''; limit = PAGE; render(); input.focus(); });
    more.addEventListener('click', () => {
        const next = cards.filter(card => !card.hidden).length;
        limit += PAGE;
        render();
        cards.filter(card => !card.hidden)[next]?.querySelector('a').focus({ preventScroll: true });
    });
    window.addEventListener('hashchange', readHash);
    readHash();
    if (category) grid.parentElement.scrollIntoView();
})();
