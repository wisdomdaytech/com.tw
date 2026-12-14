// 產品頁導覽：行動版選單與子選單開合（首頁由 script.js 負責）。
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const open = navMenu.classList.toggle('active');
    document.querySelector('.mobile-menu-toggle').setAttribute('aria-expanded', String(open));
    if (!open) closeNavDisclosures();
}
function closeNavDisclosures() {
    document.querySelectorAll('[data-nav-toggle]').forEach(button => {
        button.setAttribute('aria-expanded', 'false');
        button.parentElement.parentElement.classList.remove('nav-open');
    });
}
function closeNavigation() {
    document.querySelector('.nav-menu')?.classList.remove('active');
    document.querySelector('.mobile-menu-toggle')?.setAttribute('aria-expanded', 'false');
    closeNavDisclosures();
}
document.addEventListener('click', event => {
    const button = event.target.closest('[data-nav-toggle]');
    if (button) {
        const item = button.parentElement.parentElement;
        const open = button.getAttribute('aria-expanded') !== 'true';
        closeNavDisclosures();
        item.classList.toggle('nav-open', open);
        button.setAttribute('aria-expanded', String(open));
    } else if (!event.target.closest('.header')) {
        closeNavigation();
    }
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNavigation();
});
window.addEventListener('resize', () => { if (window.innerWidth > 768) closeNavigation(); });
