// Questions lead to a reply from the same shift, and then to its service scene.
const people = [
  {
    name: 'Ника', image: 'nika', role: 'Механик · диски и сезонная замена',
    alt: 'Ника с короткими медными кудрями на вечерней смене у Суры',
    greeting: 'Этот сливовый универсал у нас с весны. Хозяин долго выбирал цвет кузова. Теперь очередь дисков.',
    questions: [
      {ask: 'Какой цвет ему пойдёт?', reply: 'Я бы взяла тёплую бронзу. Под лампой она тихая, а выкатишь на набережную — и спицы подхватят последний свет.', service: 'paint', link: 'Посмотреть покраску'},
      {ask: 'Когда менять комплект?', reply: 'У Суры утро холоднее, чем во дворах. Привози оба комплекта, посмотрим протектор, поставим сезонный и отбалансируем.', service: 'season', link: 'Посмотреть сезонную замену'}
    ]
  },
  {
    name: 'Семён', image: 'semen', role: 'Старший мастер · шиномонтаж',
    alt: 'Седовласый старший мастер Семён на рабочем посту',
    greeting: 'Вчера парень приехал: на мосту руль дрожит, в городе всё тихо. Начали с колеса. На стенде оно разговорчивее хозяина.',
    questions: [
      {ask: 'Откуда эта дрожь?', reply: 'Вот колесо на валу. Раскручу — станок покажет, где добавить груз. Потом ещё один прогон, уже для проверки.', service: 'balance', link: 'Увидеть балансировку'},
      {ask: 'А если шина спускает?', reply: 'Мелкий прокол снаружи легко пропустить. Снимем шину и посмотрим изнутри. По одному следу на протекторе обещать ремонт рано.', service: 'repair', link: 'Посмотреть ремонт'},
      {ask: 'Куда деть второй комплект?', reply: 'За хранение у нас Ника. Покажет, как подписывает комплект и ставит его на стеллаж. Осенью найдём именно твои четыре, даже если на соседней полке такие же.', service: 'store', link: 'Посмотреть хранение'}
    ]
  }
];
const section = document.getElementById('crew');
if (section) {
  section.classList.add('shift-crew');
  section.setAttribute('aria-labelledby','crew-heading');
  section.innerHTML = `
    <div class="crew-shell">
      <div class="crew-topline"><span>ШМ58 / Люди мастерской</span><span>Пенза · берег Суры</span></div>
      <div class="crew-spread"><div class="crew-casting"><h2 id="crew-heading">Выберите мастера<span>.</span></h2><div class="crew-choose" role="group" aria-label="С кем поговорить"></div></div>
        <figure class="crew-picture">
          <img class="crew-portrait" width="960" height="1000" loading="lazy" alt="">
          <figcaption><span class="crew-live"></span> <strong class="crew-signature"></strong></figcaption>
        </figure>
        <div class="crew-conversation">
          

          <div class="crew-lines" aria-live="polite" aria-atomic="true">
            <p class="crew-job"></p><blockquote class="crew-speech"></blockquote>
          </div>
          <div class="crew-questions" role="group" aria-label="Задать вопрос"></div>
          <a class="crew-service" href="#shift" hidden></a>
        </div>
      </div>
    </div>`;
  const find = selector => section.querySelector(selector);
  const names = find('.crew-choose'), questions = find('.crew-questions'), photo = find('.crew-portrait'), link = find('.crew-service'), speech = find('.crew-speech');
  let service = '';
  function setReply(person, index) {
    const answer = person.questions[index];
    [...questions.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === index)));
    speech.textContent = '«' + (answer?.reply || person.greeting) + '»';
    service = answer?.service || '';
    link.hidden = !answer;
    link.textContent = answer ? answer.link + ' ↘' : '';
  }
  function selectPerson(index) {
    const person = people[index];
    [...names.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    section.dataset.speaker = person.image;
    find('.crew-signature').textContent=person.name;
    if(photo.complete && photo.naturalWidth && !matchMedia('(prefers-reduced-motion:reduce)').matches){
      const outgoing=photo.cloneNode(false);
      outgoing.removeAttribute('loading');outgoing.setAttribute('aria-hidden','true');
      outgoing.style.objectPosition=photo.dataset.position||'center 8%';
      photo.parentNode.querySelector('.crew-outgoing')?.remove();
      outgoing.className='crew-portrait crew-outgoing';photo.after(outgoing);
      const nextImage=person.image;
      requestAnimationFrame(()=>photo.decode().catch(()=>{}).then(()=>{
        if(section.dataset.speaker===nextImage&&outgoing.isConnected)outgoing.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}).finished.then(()=>outgoing.remove());
      }));
    }
    photo.dataset.position=person.image==='nika'?'center 8%':'center 16%';
    photo.src = 'media/' + person.image + '.webp'; photo.alt = person.alt;
    find('.crew-job').textContent = person.role;
    questions.replaceChildren(...person.questions.map((entry, n) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = entry.ask;
      b.addEventListener('click', () => setReply(person, n)); return b;
    }));
    setReply(person, -1);
  }
  people.forEach((person, i) => {
    const b = document.createElement('button'); b.type = 'button'; const label=document.createElement('span'),name=document.createElement('strong'),specialty=document.createElement('small');
    name.textContent=person.name;specialty.textContent=i===0?'Диски и сезонная замена':'Балансировка и ремонт';
    label.append(name,specialty);b.append(label);
    b.addEventListener('click', () => selectPerson(i)); names.append(b);
  });
  link.addEventListener('click', () => { if (service) window.dispatchEvent(new CustomEvent('district-service',{detail:service})); });
  selectPerson(0);
}
