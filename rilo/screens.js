(() => {
  const links = [...document.querySelectorAll('a.rilo-screen')];
  if (!links.length) return;

  // The project carousel detaches these figures and restores them on return.
  const gallery = document.querySelector('.phone-shots');
  if (gallery && CSS.supports('selector(:has(+ .phone-picker))')) {
    const picker = document.createElement('div');
    picker.className = 'phone-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', '切换 Rilo 手机界面');
    function select(index) {
      links.forEach((link, i) => {
        link.closest('figure').classList.toggle('is-current', i === index);
        picker.children[i].setAttribute('aria-pressed', i === index);
      });
    }
    links.forEach((link, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = link.nextElementSibling.textContent.split('·').pop().trim();
      button.addEventListener('click', () => select(index));
      picker.append(button);
    });
    picker.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const i = links.findIndex(link => link.closest('figure').classList.contains('is-current'));
      const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length;
      select(next);
      picker.children[next].focus();
    });
    select(0);
    gallery.after(picker);
  }

  // Plain image links still work without JS or native dialog support.
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const viewer = document.createElement('dialog');
  viewer.id = 'rilo-viewer';
  viewer.setAttribute('aria-labelledby', 'screen-title');
  viewer.innerHTML = `
    <img alt="">
    <div class="screen-tools">
      <button type="button" aria-label="上一张"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
      <button type="button" aria-label="下一张"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
      <span class="screen-title" id="screen-title" aria-live="polite"></span>
      <button type="button" autofocus aria-label="关闭大图"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
    </div>`;
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  const title = viewer.querySelector('.screen-title');
  const [prev, next, close] = viewer.querySelectorAll('button');
  let index = 0;
  function show(i) {
    index = (i + links.length) % links.length;
    const link = links[index];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    title.textContent = link.dataset.screen + ' · ' + (index + 1) + '/' + links.length;
  }
  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
    });
  });
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  close.onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === image) viewer.close();
  });
})();
