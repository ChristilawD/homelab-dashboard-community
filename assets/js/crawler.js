/* ============================================================
   Homelab Dashboard (community) · assets/js/crawler.js
   Crawler theme extras — Dungeon Crawler Carl flavour,
   shown only while data-theme="crawler" (themes.css also
   hard-gates every element created here):
   - System announcement ticker along the bottom, rotating
     flavour lines plus a state-aware line read from the Kuma
     rows status.js renders (.krow .st.down) — this file
     narrates status, it never writes it.
   - NEW ACHIEVEMENT! toast when the Crawler theme is entered
     (including page load with it already saved).
   - Party Chat panel above the Party Status section,
     rotating character quotes (random next quote, click to
     advance, pauses on hover).
   - Party regalia: Carl's heart boxers draped on the hero,
     Princess Donut's crest sealed onto the Party Status
     section (parent of the panel, so its clip-path chamfer
     cannot crop the crest; repositioned on resize).
   Rotation pauses while the tab is hidden.
   Load order: after theme.js (watches data-theme changes),
   before dashboard.js. Classic script (no modules).
   ============================================================ */
(function(){
  var FLAVOR=[
    'Welcome, Crawler. The dungeon is watching.',
    'NEW QUEST: Hydrate. Reward: continued existence.',
    'Princess Donut reminds you that she is, in fact, royalty.',
    'Safe rooms are for resting, Crawler. Not for camping forever.',
    'The System AI has noted your excellent taste in dashboards.',
    'Loot boxes will not open themselves. Neither will tickets.',
    'The System AI is watching. It has taken a particular interest in your feet, Crawler.',
    'NEW ACHIEVEMENT! Still Alive. Reward: another day. Spend it wisely, Crawler.',
    'Princess Donut has requested a throne. The request is under review. It will be approved.',
    'Mongo has been fed. Mongo is no longer appalled. Temporarily.',
    'The Borant Corporation reminds you that participation is mandatory and enthusiasm is encouraged.',
    'Warning: barefoot crawler detected. The System AI has been notified. It is thrilled.',
    'Reminder: the safe room has no checkout time. The dungeon, however, is patient.'
  ];
  /* Party Chat quote library — the crawlers, in their own words. */
  var QUOTES=[
    {who:'Princess Donut', color:'#ff7ab8', text:'Mongo is appalled!'},
    {who:'Princess Donut', color:'#ff7ab8', text:'This is an outrage!'},
    {who:'Carl', color:'#37e0ff', text:'Goddammit, Donut.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I AM YELLING, CARL!'},
    {who:'Carl', color:'#37e0ff', text:'You will not break me.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Cats don’t shoot lasers from their eyes either, but here we are, Carl. Mama needs a night off.'},
    {who:'System AI', color:'#f5c542', text:'Mana Toast. This is toast. It refills your mana. That’s it. Nothing more. Fuck you.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Don’t gaslight me, Jesus!'},
    {who:'Carl', color:'#37e0ff', text:'If we get to the point where we don’t help each other anymore, that’s when we stop being human.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'YOU’RE MUCH TOO POOR TO BE TALKING TO ME LIKE THIS!'},
    {who:'Mordecai', color:'#b8a88e', text:'Your creature crapped in my mother’s ashes. This is so not worth it. Not worth it at all.'},
    {who:'Carl', color:'#37e0ff', text:'Did we really just start a meth war between the goblins and the llamas?'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Can you please stop shouting? It upsets Mongo.'},
    {who:'System AI', color:'#f5c542', text:'Reward: I SAID THE GHOST OF STEVE IRWIN SMILES DOWN UPON YOU.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I can’t be held accountable for everything I’ve said to a stripper, Carl!'},
    {who:'Carl', color:'#37e0ff', text:'You’re not going to break me. You might hurt me, or kill me, but you’re not going to break me.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'THEY DANGLE, CARL. YOU KNOW HOW I FEEL ABOUT THINGS THAT DANGLE.'},
    {who:'Prepotente', color:'#e8e0cc', text:'AAAH!!!'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I am already one of God’s most perfect creatures. I was born a cat, and I will die a cat.'},
    {who:'System AI', color:'#f5c542', text:'Question: What’s the only thing standing between an innocent child and a happy, fulfilling life? Answer: You. The answer is you.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I’m a cat. Cats don’t wear pants.'},
    {who:'Mordecai', color:'#b8a88e', text:'You can always leave the party. That crown is on her head, not yours.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Biscuits, Mordecai! I need to make biscuits!'},
    {who:'The Cookbook', color:'#d98a4a', text:'Hello, Crawler. Together, we will burn it all to the ground.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'THAT’S NOT THE SAME THING, CARL.'},
    {who:'System AI', color:'#f5c542', text:'New achievement! You’ve killed an armed mob with your bare fucking hands! Holy crap, dude. That’s kinda fucked up. Reward: Bronze Weapon Box!'},
    {who:'Zev', color:'#3fd9b6', text:'It’s not fair. You know it. I know it. The cat knows it. But believe it or not, I am on your side.'},
    {who:'Zev', color:'#3fd9b6', text:'Once the AI notices you, it’s difficult to get it to un-notice you.'},
    {who:'Zev', color:'#3fd9b6', text:'We are all part of the same inexorable machine. All of us are afraid.'},
    {who:'Carl', color:'#37e0ff', text:'Go fuck yourself, Zev.'},
    {who:'Carl', color:'#37e0ff', text:'You have already taken everything from us. Do not ask us to give more than we have. We are not going to fight or survive on your schedule.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Being eaten by a bugbear makes me uncomfortable, Carl... take one for your princess.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'THIS MUSIC IS MAKING MY HEAD HURT. WHY CAN’T THEY PLAY SOMETHING GOOD? LIKE OASIS.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'CARL IT IS ANOTHER VILE MURDERER.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I wasn’t just going to abandon you, Carl. Who do you think I am? Miss Beatrice?'},
    {who:'Princess Donut', color:'#ff7ab8', text:'We’re having a moment here, Carl. Don’t ruin it.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'You tried to kill Katia you fucking bitch!'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Really, Katia. If you need to borrow a sanitary napkin, just ask.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'Look at how beautiful she is. She’s like a vision of pure elegance.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'No, I suppose not. You couldn’t even keep one woman interested.'},
    {who:'Princess Donut', color:'#ff7ab8', text:'I have been grievously injured in battle... I can feel my life fading away, Carl... Miss Beatrice is going to be most displeased with you.'},
    {who:'Carl', color:'#37e0ff', text:'Cats are assholes. I get it. But do you know why people like cats, despite their asshole-ness? It’s because they don’t fucking talk.'},
    {who:'Carl', color:'#37e0ff', text:'Glurp, glurp, motherfucker.'},
    {who:'System AI', color:'#f5c542', text:'Reward: You’ve received a Platinum ‘It’s Not My Fault You Fish-Headed Assholes Don’t Properly Program Your Quests’ Box.'},
    {who:'System AI', color:'#f5c542', text:'Warning: This isn’t Dr. Phil. Pick your prize. You have ten minutes to choose, or you will forfeit your choice.'},
    {who:'System AI', color:'#f5c542', text:'New Achievement! War Criminal. You have killed more than 20 non-combatants in a single attack.'},
    {who:'System AI', color:'#f5c542', text:'The last time the walls shook like this was when your mom came over for a visit.'},
    {who:'The Cookbook', color:'#d98a4a', text:'They will not break me. Fuck them all. They will not break me. But I will break them.'},
    {who:'The Cookbook', color:'#d98a4a', text:'There is no shame in wanting to be alone yet also wanting the comfort and the strength of your brethren.'},
    {who:'Elle', color:'#b388ff', text:'Yo. Whose dick do I gotta suck to get another drink? Christ.'}
  ];
  var ticker=null, tickerMsg=null, toast=null, toastTimer=null, regalia=false;
  var quotePanel=null, quoteBody=null, quoteWho=null, quoteText=null;
  var quoteIdx=0, quoteTimer=null, quoteHover=false, quoteFading=false;
  var rotateTimer=null, flavorIdx=0, turn=0, wasCrawler=false;

  function isCrawler(){ return document.documentElement.getAttribute('data-theme')==='crawler'; }
  function anyDown(){ return !!document.querySelector('.kuma-grid .krow .st.down'); }
  function stateLine(){
    return anyDown()
      ? 'A party member has fallen. Mongo is appalled.'
      : 'All party members standing. Floor cleared. The Borant Corporation thanks you for your participation.';
  }
  function ensureEls(){
    if(!ticker){
      ticker=document.createElement('div');
      ticker.className='crawl-ticker';
      ticker.setAttribute('aria-hidden','true');
      var tag=document.createElement('span');
      tag.className='ct-tag';
      tag.textContent='SYSTEM ANNOUNCEMENT:';
      tickerMsg=document.createElement('span');
      tickerMsg.className='ct-msg';
      ticker.appendChild(tag);
      ticker.appendChild(tickerMsg);
      document.body.appendChild(ticker);
    }
    if(!toast){
      toast=document.createElement('div');
      toast.className='crawl-toast';
      toast.setAttribute('aria-hidden','true');
      var head=document.createElement('div');
      head.className='ct-head';
      head.textContent='NEW ACHIEVEMENT!';
      var body=document.createElement('div');
      body.className='ct-body';
      body.textContent='Safe Room Entered. Reward: one (1) moment of peace. Do not waste it, Crawler.';
      toast.appendChild(head);
      toast.appendChild(body);
      document.body.appendChild(toast);
    }
    if(!regalia){
      regalia=true;
      /* Carl's heart boxers, draped over the weather card. */
      var hero=document.querySelector('header.hero');
      if(hero){
        var boxers=document.createElement('div');
        boxers.className='crawl-boxers';
        boxers.title='Carl’s lucky boxers. Do not ask.';
        boxers.innerHTML='<svg viewBox="0 0 100 84" aria-hidden="true">'
          +'<defs><pattern id="crawlHearts" width="19" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">'
          +'<path d="M9.5 15.5 C4.2 11 2.8 7.6 4.7 5.2 C6.3 3.2 9.1 3.5 9.5 5.4 C9.9 3.5 12.7 3.2 14.3 5.2 C16.2 7.6 14.8 11 9.5 15.5 Z" fill="#d93a3a"/>'
          +'</pattern></defs>'
          +'<path d="M12 10 H88 L92 38 L88 74 H59 L50 46 L41 74 H12 L8 38 Z" fill="#f3ecdd" stroke="#2a2018" stroke-width="2.5" stroke-linejoin="round"/>'
          +'<path d="M12 10 H88 L92 38 L88 74 H59 L50 46 L41 74 H12 L8 38 Z" fill="url(#crawlHearts)"/>'
          +'<rect x="11" y="9" width="78" height="11" fill="#cfd6dd" stroke="#2a2018" stroke-width="2.5"/>'
          +'<rect x="11" y="13.5" width="78" height="2.4" fill="#8fa3b5"/>'
          +'<path d="M14 67 H40 M60 67 H86" stroke="#2a2018" stroke-width="2" opacity=".45"/>'
          +'</svg>';
        hero.appendChild(boxers);
      }
      /* Princess Donut's crest, sealed onto the Party Status panel.
         Appended to the panel's parent section: the panel's own
         clip-path chamfer would crop anything overhanging it. */
      var panel=document.querySelector('.kuma-panel');
      if(panel && panel.parentNode){
        var donut=document.createElement('div');
        donut.className='crawl-donut';
        donut.title='Princess Donut the Queen Anne Chonk approves this dashboard.';
        donut.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'
          +'<circle cx="50" cy="50" r="46" fill="#1a1512" stroke="#f5c542" stroke-width="3"/>'
          +'<circle cx="50" cy="50" r="39" fill="none" stroke="#ff7ab8" stroke-width="1.6" opacity=".75"/>'
          +'<g fill="#ff7ab8">'
          +'<ellipse cx="50" cy="64" rx="15" ry="12"/>'
          +'<ellipse cx="31" cy="48" rx="6.5" ry="8.5" transform="rotate(-18 31 48)"/>'
          +'<ellipse cx="42.5" cy="41" rx="6.5" ry="9" transform="rotate(-6 42.5 41)"/>'
          +'<ellipse cx="57.5" cy="41" rx="6.5" ry="9" transform="rotate(6 57.5 41)"/>'
          +'<ellipse cx="69" cy="48" rx="6.5" ry="8.5" transform="rotate(18 69 48)"/>'
          +'</g>'
          +'<path d="M35 31 L41 19 L47.5 27.5 L50 16 L52.5 27.5 L59 19 L65 31 Z" fill="#f5c542" stroke="#8a6a1c" stroke-width="1.8" stroke-linejoin="round"/>'
          +'<rect x="35" y="30" width="30" height="4.5" rx="1.5" fill="#e0aa2e" stroke="#8a6a1c" stroke-width="1.4"/>'
          +'<circle cx="50" cy="24" r="2.6" fill="#37e0ff"/>'
          +'<circle cx="41" cy="26" r="2" fill="#ff7ab8"/><circle cx="59" cy="26" r="2" fill="#ff7ab8"/>'
          +'</svg>';
        panel.parentNode.classList.add('crawl-crest-host');
        panel.parentNode.appendChild(donut);
        var placeCrest=function(){ donut.style.top=(panel.offsetTop-18)+'px'; };
        placeCrest();
        var crestRt=null;
        window.addEventListener('resize', function(){ clearTimeout(crestRt); crestRt=setTimeout(placeCrest, 180); });
      }
    }
    if(!quotePanel){
      var wrap=document.querySelector('.wrap');
      if(wrap){
        quotePanel=document.createElement('div');
        quotePanel.className='crawl-quotes';
        quotePanel.title='Party Chat — click for the next message';
        quotePanel.innerHTML='<div class="cq-head"><span>Party Chat</span><span class="cq-hint">Click for next message</span></div>'
          +'<div class="cq-body"><span class="cq-chan">[Party] </span><span class="cq-who"></span><span class="cq-text"></span></div>';
        /* Sits directly above the Party Status section. */
        var statusPanel=document.querySelector('.kuma-panel');
        var statusSection=statusPanel ? statusPanel.parentNode : null;
        if(statusSection && statusSection.parentNode===wrap){
          wrap.insertBefore(quotePanel, statusSection);
        } else {
          var footer=wrap.querySelector('footer');
          if(footer) wrap.insertBefore(quotePanel, footer); else wrap.appendChild(quotePanel);
        }
        quoteBody=quotePanel.querySelector('.cq-body');
        quoteWho=quotePanel.querySelector('.cq-who');
        quoteText=quotePanel.querySelector('.cq-text');
        quoteIdx=(Math.random()*QUOTES.length)|0;
        showQuote(quoteIdx);
        quotePanel.addEventListener('click', function(){ nextQuote(); restartQuoteTimer(); });
        quotePanel.addEventListener('mouseenter', function(){ quoteHover=true; });
        quotePanel.addEventListener('mouseleave', function(){ quoteHover=false; });
      }
    }
  }
  function showQuote(i){
    if(!quoteWho || !quoteText) return;
    var q=QUOTES[i%QUOTES.length];
    quoteWho.textContent=q.who+':';
    quoteWho.style.color=q.color;
    quoteText.textContent='“'+q.text+'”';
  }
  function nextQuote(){
    if(!quoteBody || quoteFading) return;
    quoteFading=true;
    quoteBody.classList.add('fading');
    setTimeout(function(){
      /* Random next message, never the same one twice in a row. */
      var next=quoteIdx;
      while(next===quoteIdx && QUOTES.length>1) next=(Math.random()*QUOTES.length)|0;
      quoteIdx=next;
      showQuote(quoteIdx);
      quoteBody.classList.remove('fading');
      quoteFading=false;
    }, 260);
  }
  function restartQuoteTimer(){
    clearInterval(quoteTimer);
    quoteTimer=setInterval(function(){ if(!quoteHover) nextQuote(); }, 14000);
  }
  function showToast(){
    ensureEls();
    /* Restart the transition cleanly on repeat entries. */
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ toast.classList.remove('show'); }, 5200);
  }
  function rotate(){
    if(!tickerMsg) return;
    /* Cadence: two flavour lines, then the state line, repeat. */
    turn++;
    if(turn%3===0) tickerMsg.textContent=stateLine();
    else { tickerMsg.textContent=FLAVOR[flavorIdx%FLAVOR.length]; flavorIdx++; }
  }
  function start(){
    ensureEls();
    flavorIdx=0; turn=0;
    tickerMsg.textContent=stateLine();
    clearInterval(rotateTimer);
    rotateTimer=setInterval(rotate, 7000);
    restartQuoteTimer();
  }
  function stop(){
    clearInterval(rotateTimer);
    rotateTimer=null;
    clearInterval(quoteTimer);
    quoteTimer=null;
    if(toast) toast.classList.remove('show');
    clearTimeout(toastTimer);
  }
  function evaluate(){
    var on=isCrawler() && !document.hidden;
    if(on && !wasCrawler) showToast();
    wasCrawler=isCrawler();
    if(on){ if(!rotateTimer) start(); }
    else stop();
  }
  if(window.MutationObserver){
    new MutationObserver(evaluate).observe(document.documentElement,{attributes:true, attributeFilter:['data-theme']});
  }
  document.addEventListener('visibilitychange', evaluate);
  evaluate();
})();
