(() => {
  const pageLanguage = document.documentElement.lang === 'en' ? 'en' : 'uk';
  const saved = localStorage.getItem('kitchen-language') || 'en';

  const setTranslationCookie = (targetLanguage) => {
    document.cookie = `googtrans=/${pageLanguage}/${targetLanguage};path=/`;
  };

  const applyLanguage = (targetLanguage) => {
    localStorage.setItem('kitchen-language', targetLanguage);

    document.documentElement.lang = targetLanguage;
    document.querySelectorAll('.language-toggle button').forEach(button => {
      button.classList.toggle('active', button.dataset.lang === targetLanguage);
    });

    const categoryLabels = targetLanguage === 'uk'
      ? { desserts: 'Десерти', soups: 'Супи', meals: 'Страви', sauces: 'Соуси', breads: 'Випічка' }
      : { desserts: 'Desserts', soups: 'Soups', meals: 'Meals', sauces: 'Sauces', breads: 'Bread' };
    document.querySelectorAll('.sticky-category-nav a[data-category]').forEach(link => {
      const label = categoryLabels[link.dataset.category];
      if (label) link.textContent = label;
    });

    const search = document.querySelector('.recipe-search');
    if (search) {
      search.placeholder = targetLanguage === 'uk' ? 'Пошук рецептів' : 'Search recipes';
      search.setAttribute('aria-label', targetLanguage === 'uk' ? 'Пошук рецептів' : 'Search recipes');
    }

    setTranslationCookie(targetLanguage);

    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      combo.value = targetLanguage;
      combo.dispatchEvent(new Event('change'));
    }

    if (targetLanguage === pageLanguage) {
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/';
      if (document.querySelector('body').classList.contains('translated-ltr') || document.querySelector('body').classList.contains('translated-rtl')) {
        location.reload();
      }
    }
  };

  const navbar = document.createElement('header');
  navbar.className = 'sticky-site-nav';

  const depth = window.location.pathname.includes('/recipes/') ? '../../' :
                window.location.pathname.includes('/main/') ? '../' : '';

  const home = document.createElement('a');
  home.className = 'sticky-home';
  home.href = depth + 'index.html';
  home.setAttribute('aria-label', 'Home');
  home.innerHTML = '<span>🏠</span><span>Julia\'s Kitchen</span>';

  const categories = document.createElement('nav');
  categories.className = 'sticky-category-nav';
  categories.setAttribute('aria-label', 'Recipe categories');
  categories.innerHTML =
    '<a href="' + depth + 'main/desserts.html" data-category="desserts">Desserts</a>' +
    '<a href="' + depth + 'main/soups.html" data-category="soups">Soups</a>' +
    '<a href="' + depth + 'main/meals.html" data-category="meals">Meals</a>' +
    '<a href="' + depth + 'main/sauces.html" data-category="sauces">Sauces</a>' +
    '<a href="' + depth + 'main/breads.html" data-category="breads">Bread</a>';

  const path = window.location.pathname;
  let activeCategory = ['desserts','soups','meals','sauces','breads']
    .find(category => path.includes('/' + category + '.') || path.includes('/' + category + '/'));
  if (!activeCategory) {
    activeCategory = path.includes('/recipes/desserts/') ? 'desserts' :
      path.includes('/recipes/soups/') ? 'soups' :
      path.includes('/recipes/meals/') ? 'meals' :
      path.includes('/recipes/sauces/') ? 'sauces' :
      path.includes('/recipes/breads/') ? 'breads' : null;
  }
  if (activeCategory) {
    const activeLink = categories.querySelector('[data-category="' + activeCategory + '"]');
    if (activeLink) activeLink.classList.add('active');
  }

  const controls = document.createElement('div');
  controls.className = 'sticky-controls';

  const search = document.createElement('input');
  search.type = 'search';
  search.className = 'recipe-search';
  search.placeholder = saved === 'uk' ? 'Пошук рецептів' : 'Search recipes';
  search.setAttribute('aria-label', saved === 'uk' ? 'Пошук рецептів' : 'Search recipes');

  const toggle = document.createElement('div');
  toggle.className = 'language-toggle';
  toggle.setAttribute('aria-label', 'Recipe language');
  toggle.innerHTML = '<button type="button" data-lang="uk" aria-label="Українська">УКР</button><button type="button" data-lang="en" aria-label="English">АНГЛ</button>'; 

  controls.appendChild(search);
  controls.appendChild(toggle);
  navbar.appendChild(home);
  navbar.appendChild(categories);
  navbar.appendChild(controls);
  document.body.insertBefore(navbar, document.body.firstChild);

  if (saved === 'uk') applyLanguage('uk');

  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    document.querySelectorAll('.card').forEach(card => {
      const name = card.textContent.toLocaleLowerCase();
      card.classList.toggle('search-hidden', Boolean(query) && !name.includes(query));
    });
  });

  toggle.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => applyLanguage(button.dataset.lang));
  });

  const hidden = document.createElement('div');
  hidden.id = 'google_translate_element';
  hidden.style.display = 'none';
  document.body.appendChild(hidden);

  window.googleTranslateElementInit = () => {
    new google.translate.TranslateElement({
      pageLanguage,
      includedLanguages: 'en,uk',
      autoDisplay: false
    }, 'google_translate_element');

    setTimeout(() => {
      toggle.querySelectorAll('button').forEach(button => {
        button.classList.toggle('active', button.dataset.lang === saved);
      });

      if (saved !== pageLanguage) {
        applyLanguage(saved);
      }
    }, 500);
  };

  const translateScript = document.createElement('script');
  translateScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  translateScript.async = true;
  document.head.appendChild(translateScript);
})();
