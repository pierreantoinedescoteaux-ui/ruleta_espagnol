import { subjectLinks, contextsFor } from './connections.js';
import { libraryItems } from './library.js';
import { pauseVoice } from './voice-input.js';

// The book offers vocabulary only. Related situations and navigation between
// narrower and broader groups are available from the topic itself.
export function relatedBooks(source) {
  if(source.reviewOnly || source.id?.startsWith('mine:'))return [];
  return subjectLinks(source).categories;
}

export function vocabularyLabel({title,target},st){
  const count=libraryItems(target,st.notebook.cards).length;
  return title+' · '+count+(count===1?' fiche':' fiches');
}

export function mountRelatedBooks(dialog,body,source,st,save,bookEntry,practice) {
  const books=relatedBooks(source);
  if(!books.length)return;
  const nav=document.createElement('nav');
  nav.className='book-links';
  const labelText='Vocabulaire lié';
  nav.setAttribute('aria-label',labelText);
  const category=document.createElement('strong');
  category.textContent=labelText;
  nav.append(category);
  body.append(nav);
  const heading=dialog.querySelector('header strong');
  const original=heading.textContent, label=dialog.getAttribute('aria-label');
  function action(parent,title){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=title;
    parent.append(button);
    return button;
  }
  function silence(){
    pauseVoice();
    window.speechSynthesis?.cancel();
  }
  // Switch pages in this book. Keep the original entries connected so
  // favorites, familiarity, open rows and the review filter stay in sync.
  for(const related of books){
    const {title,target}=related;
    const link=action(nav,vocabularyLabel(related,st));
    link.setAttribute('aria-label',title);
    link.onclick=()=>{
      silence();
      const offset=dialog.scrollTop;
      const page=document.createElement('div');
      page.className=body.className+' book-related';
      if(!dialog.classList.contains('free-book'))page.classList.add('free-book');
      const cards=libraryItems(target,st.notebook.cards);
      const back=action(page,'‹ '+(source.label || source.title));
      back.className='book-return';
      // A related category can contain many irrelevant cards. Offer the
      // short detour only where explicit context membership is available.
      const subset=cards.filter(c=>contextsFor(c).includes(source.id));
      if(practice && subset.length>=2){
        const drill=action(page,'Pratiquer · '+subset.length+' mots');
        drill.className='quiz-next book-subset';
        drill.onclick=()=>{
          silence();
          const round=practice(related,subset);
          round.addEventListener('close',()=>{if(dialog.open)drill.focus({preventScroll:true})},{once:true});
        };
      }
      for(const item of cards)bookEntry(page,item,st,save,{title});
      body.hidden=true;
      body.after(page);
      heading.textContent=title+' · '+cards.length+(cards.length===1?' fiche':' fiches');
      dialog.setAttribute('aria-label',heading.textContent);
      dialog.scrollTop=0;
      back.focus({preventScroll:true});
      function restore(event){
        event.preventDefault();
        silence();
        dialog.removeEventListener('cancel',restore);
        page.remove();
        body.hidden=false;
        heading.textContent=original;
        dialog.setAttribute('aria-label',label);
        dialog.scrollTop=offset;
        link.focus({preventScroll:true});
      }
      back.onclick=restore;
      dialog.addEventListener('cancel',restore);
    };
  }
}
