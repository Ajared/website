// Launch-list dialog (#notify): email-only sign-up, separate from the inquiry form
document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('notify');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const form = document.getElementById('notify-form');
    const done = document.getElementById('notify-done');
    const status = document.getElementById('notify-status');
    const submitBtn = document.getElementById('notify-submit');
    const email = form.elements.email;
    const list = form.elements.list.value;
    let opener = null;
    dialog.tabIndex = -1;

    function open() {
        form.hidden = false;
        done.hidden = true;
        status.hidden = true;
        document.getElementById('notify-page').value = location.href.split('#')[0];
        if (!dialog.open) { dialog.showModal(); email.focus(); }
        if (window.dataLayer) window.dataLayer.push({ event: 'notify_open', notify_list: list });
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href="#notify"]');
        if (!link) return;
        e.preventDefault();
        opener = link;
        open();
    });

    const openFromHash = () => { if (location.hash === '#notify') open(); };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);

    dialog.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) { dialog.close(); return; }
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dialog.close();
    });

    dialog.addEventListener('close', () => {
        if (location.hash === '#notify') history.replaceState(null, '', location.pathname + location.search);
        if (opener) opener.focus();
        opener = null;
    });

    email.addEventListener('input', () => {
        email.removeAttribute('aria-invalid');
        form.elements._replyto.value = email.value;
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!email.checkValidity()) {
            email.setAttribute('aria-invalid', 'true');
            email.reportValidity();
            return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        status.hidden = true;

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            });
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.errors ? data.errors.map(x => x.message).join(', ') : 'Sign-up failed.');
            }
            if (window.dataLayer) window.dataLayer.push({ event: 'notify_submit', notify_list: list });
            email.value = '';
            form.hidden = true;
            done.hidden = false;
            done.querySelector('[data-close]').focus();
        } catch (err) {
            status.hidden = false;
            status.textContent = '';
            status.append(err.message + ' Please email ');
            const mail = document.createElement('a');
            mail.href = 'mailto:innovation@ajared.ca';
            mail.textContent = 'innovation@ajared.ca';
            status.append(mail, ' directly.');
        }
        submitBtn.textContent = 'Notify me ↗';
        submitBtn.disabled = false;
    });
});
