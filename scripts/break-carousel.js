/* One-adventure-at-a-time carousel for the BREAK!! page. */
(() => {
  const root = document.querySelector('[data-break-carousel]');
  if (!root) return;

  const slides = [...root.querySelectorAll('.bp-adv')];
  if (slides.length === 0) return;

  const prev = root.querySelector('.bp-advprev');
  const next = root.querySelector('.bp-advnext');
  let index = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
  const ARTIST_URLS = {
    "Pavel Shipilin": "https://www.artstation.com/artwork/RYZoOO",
    "Jan Urschel": "https://gumroad.com/janurschel",
    "Ryo Yambe": "https://characterdesignreferences.com/artist-of-the-week-14/ryo-yambe",
    "Matt Forsyth": "https://www.artstation.com/artwork/xDR9DX",
    "Isaac Jadraque": "https://characterdesignreferences.tumblr.com/post/177517348187/art-by-isaac-jadraque-julys-theme",
    "margotxxrose": "https://imgur.com/gallery/horror-artist-sketchbook-practice-gc7X71C",
    "Ann Maulina": "https://ann_maulina.artstation.com/albums/817972",
    "Lei Chu": "https://www.artstation.com/artwork/QXQnJL",
    "Travis Hanson": "https://www.beanleafpress.com/",
    "Matt Rhodes": "https://mattrhodes.artstation.com/projects/bqXvv?album_id=77988",
    "Sable": "https://www.shed-works.co.uk/sable",
    "Etienne Hebinger": "https://vk.com/@cglab-etienne-hebinger-pipeline",
    "Ru": "https://www.artstation.com/artwork/xDrQLE",
    "Maria Sadre": "https://www.artstation.com/artwork/yDD1Qx",
    "Andrey Egorov": "https://www.behance.net/gallery/7913437/Ice-World",
    "Slawek Fedorczuk": "https://www.artstation.com/slawo"
  };

  slides.forEach(slide => {
    const date = slide.querySelector('.bp-date');
    if (date) date.remove();

    const body = slide.querySelector('.bp-advbody');
    const heading = body?.querySelector('h3');
    const links = body?.querySelector('.bp-advlinks');
    if (heading && links) heading.after(links);

    const thumb = slide.querySelector('.bp-thumb');
    const art = slide.querySelector('.bp-art');
    if (!thumb || slide.querySelector('.bp-advcredit')) return;

    const credit = document.createElement('span');
    credit.className = 'bp-advcredit';
    if (art) {
      const label = "Art: ";
      const name = art.textContent.trim().replace(/^Art:\s*/, "");
      const url = ARTIST_URLS[name];
      credit.append(document.createTextNode(label));
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = name;
        credit.append(link);
      } else {
        credit.append(document.createTextNode(name));
      }
      art.remove();
    }
    thumb.after(credit);
  });

  const status = document.createElement('p');
  status.className = 'bp-advstatus';
  status.setAttribute('aria-live', 'polite');
  root.append(status);

  const render = () => {
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      if (active) slide.removeAttribute('inert');
      else slide.setAttribute('inert', '');
    });

    const title = slides[index].querySelector('h3')?.textContent.trim() || '';
    status.textContent = `Adventure ${index + 1} of ${slides.length}: ${title}`;
  };

  const go = delta => {
    index = (index + delta + slides.length) % slides.length;
    render();
  };

  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));

  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    }
  });

  render();
})();
