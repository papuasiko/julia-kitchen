(() => {
  const saved = localStorage.getItem('kitchen-language') || 'en';

  const setCookie = (lang) => {
    document.cookie = `googtrans=/uk/${lang};path=/`;
  };

  const applyLanguage = (lang) => {
    localStorage.setItem('kitchen-language', lang);
    document.querySelectorAll('.language-toggle button').forEach(button => {
      button.classList.toggle('active', button.dataset.lang === lang);
    });

    setCookie(lang);
    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      combo.value = lang;
      combo.dispatchEvent(new Event('change'));
    }
  };

  const utility = document.createElement('div');
  utility.className = 'utility-bar';

  const search = document.createElement('input');
  search.type = 'search';
  search.className = 'recipe-search';
  search.placeholder = 'Search recipes';
  search.setAttribute('aria-label', 'Search recipes');

  const toggle = document.createElement('div');
  toggle.className = 'language-toggle';
  toggle.setAttribute('aria-label', 'Recipe language');
  toggle.innerHTML = '<button type="button" data-lang="uk">UA</button><button type="button" data-lang="en">EN</button>';
  utility.appendChild(search);
  utility.appendChild(toggle);
  document.body.appendChild(utility);

  const filterCards = () => {
    const query = search.value.trim().toLocaleLowerCase();
    document.querySelectorAll('.card').forEach(card => {
      const name = card.textContent.toLocaleLowerCase();
      card.classList.toggle('search-hidden', Boolean(query) && !name.includes(query));
    });
  };

  search.addEventListener('input', filterCards);

  toggle.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => applyLanguage(button.dataset.lang));
  });

  const hidden = document.createElement('div');
  hidden.id = 'google_translate_element';
  hidden.style.display = 'none';
  document.body.appendChild(hidden);

  window.googleTranslateElementInit = () => {
    new google.translate.TranslateElement({
      pageLanguage: 'uk',
      includedLanguages: 'en,uk',
      autoDisplay: false
    }, 'google_translate_element');

    setTimeout(() => {
      document.querySelectorAll('.language-toggle button').forEach(button => {
        button.classList.toggle('active', button.dataset.lang === saved);
      });
      applyLanguage(saved);
    }, 700);
  };

  const script = document.createElement('script');
  script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  document.head.appendChild(script);
})();
