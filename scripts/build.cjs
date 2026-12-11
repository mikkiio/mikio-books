// Regenerate the published HTML with node scripts/build.cjs.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const data = require('../content/books.json');
const base = 'https://mikkiio.github.io/mikio-books/';
const author = 'Mikio Shirato';
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const social = (key) => base+'social/'+key+'.jpg';
const text = (value) => esc(value);
const profiles = Object.entries(require('../content/social.json')).filter(([,url])=>url);
const links = profiles.map(([name,url])=>{
  if(new URL(url).protocol !== 'https:') throw Error('Expected HTTPS for '+name);
  return '<a rel="me" href="'+esc(url)+'">'+esc(name)+' <span aria-hidden="true">↗</span></a>';
}).join('');
const follow = links ? '<nav class="profiles" aria-label="Social profiles">'+links+'</nav>' : '';
const render = ({title, desc, url, prefix, body, key='books', type='website', schema, missing=false, alt='The three poetry book covers by Mikio Shirato'}) => '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="'+esc(desc)+'">\n<meta name="theme-color" content="#26372e">\n<title>'+esc(title)+'</title>\n'+(missing?'<meta name="robots" content="noindex">\n':'<link rel="canonical" href="'+url+'">\n<meta property="og:type" content="'+type+'">\n<meta property="og:site_name" content="Mikio Shirato">\n<meta property="og:title" content="'+esc(title)+'">\n<meta property="og:description" content="'+esc(desc)+'">\n<meta property="og:url" content="'+url+'">\n<meta property="og:image" content="'+social(key)+'">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="'+esc(alt)+'">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+esc(title)+'">\n<meta name="twitter:description" content="'+esc(desc)+'">\n<meta name="twitter:image" content="'+social(key)+'">\n<meta name="twitter:image:alt" content="'+esc(alt)+'">\n')+
'<link rel="icon" href="'+prefix+'favicon.svg" type="image/svg+xml">\n<link rel="stylesheet" href="'+prefix+'style.css">\n'+(schema?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...schema}).replace(/</g,'\\u003c')+'</script>\n':'')+
'</head>\n<body>\n<a class="skip" href="#main">Skip to content</a>\n<header class="mast"><div class="wrap top"><a class="signature" href="'+prefix+'"><svg aria-hidden="true" width="34" height="32" viewBox="0 0 36 32" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M18 27Q12 22 2 23V8Q12 8 18 14Q24 8 34 8V23Q24 22 18 27V14M18 8V0M10 2l3 5M26 2l-3 5"/></svg>Mikio Shirato</a><nav aria-label="Main"><a class="nav" href="'+prefix+'#books">Books</a><a class="nav" href="'+prefix+'about/">About</a></nav></div></header>\n<main id="main" tabindex="-1">\n'+body+'\n</main>\n<footer class="wrap footer"><small>© '+author+'</small>'+follow+'<a href="'+prefix+'privacy.html">Privacy</a></footer>\n</body>\n</html>\n';
const person = {'@type':'Person','@id':base+'#mikio-shirato',name:author,url:base+'about/',sameAs:profiles.map(([,url])=>url)};
const bookUrl = b => base+'books/'+b.slug+'/';
function bookSchema(b){
 const s={'@type':'Book',name:b.title,url:bookUrl(b),image:base+'covers/'+b.cover+'.webp',author:person,description:b.description,inLanguage:'en',genre:'Poetry'};
 if(b.pdf) { s.bookFormat='https://schema.org/EBook'; s.isAccessibleForFree=true; }
 if(b.date) s.datePublished=b.date;
 if(b.pages) s.numberOfPages=b.pages;
 return s;
}
const cover=(b,prefix)=>'<div class="cover '+b.theme+'"><img src="'+prefix+'covers/'+b.cover+'.webp" width="960" height="1536" alt="'+esc('Cover of '+b.title)+'" decoding="async"></div>';
const info=(b,prefix)=>b.pdf?
 '<a class="dl" href="'+prefix+esc(b.pdf)+'" download aria-label="'+esc('Download '+b.title+' as a free PDF')+'">Download free PDF</a> <a class="open-pdf" href="'+prefix+esc(b.pdf)+'">Open PDF in browser</a>' +
 (b.support?'<a class="support" href="'+esc(b.support)+'" rel="noopener noreferrer">Support my writing <span class="quiet">(optional)</span></a>':''):
 '<p class="coming"><strong>Coming soon.</strong> The PDF will be free to download, with no account or email required.</p>';
function save(file, body){const out=path.join(root,file);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,body);}
const aboutCopy = 'Mikio Shirato writes poems about love at a distance, the selves we leave behind, and the small things we remember about people.';
const collectionCard = (book, prefix) =>
 '<li><a class="collection-card" href="'+prefix+'books/'+book.slug+'/">'+
 cover(book,prefix)+'<span><strong>'+esc(book.title)+'</strong><small>'+esc(book.themeLabel)+'</small></span>'+
 '<span class="collection-arrow" aria-hidden="true">↗</span></a></li>';

const seen = new Set();
const approvedPdfs = new Set();
const safeKey = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
for(const b of data){
 if(seen.has(b.slug)) throw Error('Duplicate book slug: '+b.slug); seen.add(b.slug);
 if(b.pages != null && (!Number.isInteger(b.pages) || b.pages < 1)) throw Error('Invalid page count');
 if (b.date) {
  const date = new Date(b.date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== b.date) {
   throw Error('Invalid publication date for ' + b.slug + ': ' + b.date);
  }
 }
 if (!safeKey.test(b.slug) || !safeKey.test(b.cover) || !['cream', 'green', 'rose'].includes(b.theme)) throw Error('Invalid book entry: ' + b.slug);
 for (const asset of ['covers/' + b.cover + '.webp', 'social/' + b.cover + '.jpg']) {
  if (!fs.statSync(path.join(root, asset), {throwIfNoEntry: false})?.isFile()) throw Error('Missing book artwork: ' + asset);
 }
 if(b.pdf && (!/^books\/[a-z0-9-]+\.pdf$/.test(b.pdf)||!fs.statSync(path.join(root,b.pdf), {throwIfNoEntry: false})?.isFile())) throw Error('Approved PDF must exist at a local books/*.pdf path');
 if(b.support && !/^https:\/\/ko-fi\.com\/[A-Za-z0-9_-]+\/?$/.test(b.support)) throw Error('Use a verified Ko-fi profile URL');
 if (b.pdf) approvedPdfs.add(b.pdf);
}

for (const entry of fs.readdirSync(path.join(root, 'books'), {recursive: true, withFileTypes: true})) {
 if (entry.isDirectory() || !/\.pdf$/i.test(entry.name)) continue;
 const relative = path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/');
 if (!approvedPdfs.has(relative)) throw Error('PDF has no release entry: ' + relative);
}

for (const b of data) {
 const prefix='../../';
 const meta=[b.date?'<div><dt>Publication date</dt><dd><time datetime="'+esc(b.date)+'">'+esc(b.date)+'</time></dd></div>':'',b.pages?'<div><dt>Length</dt><dd>'+esc(b.pages)+' pages</dd></div>':''];
 save('books/'+b.slug+'/index.html',render({title:b.title+' | '+author,desc:b.description,url:bookUrl(b),prefix,key:b.cover,type:'book',alt:'Cover of '+b.title,schema:bookSchema(b),body:
 '<div class="wrap book-nav"><a href="'+prefix+'#books">← All books</a></div><article class="wrap book-detail">'+
 '<header class="book-copy"><p class="eyebrow">'+esc(b.themeLabel)+'</p><h1>'+esc(b.title)+'</h1>'+
 '<p class="byline">By <a href="'+prefix+'about/">'+author+'</a></p><p class="book-summary">'+text(b.description)+'</p></header>'+
 '<div class="book-art">'+cover(b,prefix)+'</div><div class="book-editions">'+
 (meta.some(Boolean)?'<dl class="edition-meta">'+meta.join('')+'</dl>':'')+
 (b.excerpt?'<section class="excerpt"><h2>From the book</h2><blockquote>'+esc(b.excerpt)+'</blockquote></section>':'')+
 '<section class="reading" aria-labelledby="edition-heading"><h2 id="edition-heading">The free edition</h2>'+info(b,prefix)+'</section></div></article>'+
 (data.length>1 ? '<section class="wrap collection-list related" aria-labelledby="related-title"><h2 id="related-title">More books by Mikio</h2><ul>'+
 data.filter(other=>other.slug!==b.slug).map(other=>collectionCard(other,prefix)).join('')+'</ul></section>' : '')}));
}
const hasReleasedBooks = data.some(book => book.pdf);
const desc = hasReleasedBooks
 ? 'Explore Mikio Shirato’s poetry collections and download available editions as free PDFs.'
 : 'The poetry bookshelf of Mikio Shirato. Explore the debut collections and find free PDF editions at launch.';
const editionLabel = hasReleasedBooks ? 'Free PDF editions' : 'Free PDFs at release';
const releaseNote = hasReleasedBooks
 ? 'Download available editions directly from their book pages.'
 : 'Each collection will be available as a free PDF on its book page.';
save('index.html',render({title:'Books by '+author,desc,url:base,prefix:'./',schema:{'@graph':[person,{'@type':'CollectionPage',name:'Books by '+author,url:base,author:person,mainEntity:{'@type':'ItemList',itemListElement:data.map((b,i)=>({'@type':'ListItem',position:i+1,item:bookSchema(b)}))}}]},body:
 '<section class="hero" aria-labelledby="title"><div class="wrap stage"><div><p class="kicker">Poetry collections</p><h1 id="title">Mikio <br><em>Shirato</em></h1><p class="blurb">Poems about distance, who we hoped to become, and falling in love again.</p>'+follow+'</div><div class="display">'+
 data.slice(0, 3).map(b=>'<a href="./books/'+b.slug+'/" aria-label="'+esc('View '+b.title)+'">'+cover(b,'./')+'</a>').join('')+'</div></div></section>\n'+
 '<section id="books" class="wrap library" aria-labelledby="list-title">'+
 '<div class="section-head"><h2 id="list-title">The books</h2><span>'+editionLabel+'</span></div>'+
 '<div class="shelf">\n'+data.map(b=>
  '<article class="catalog-book"><div class="catalog-cover '+esc(b.theme)+'">'+cover(b,'./')+'</div>'+
  '<div class="catalog-copy"><p class="shelf-theme">'+esc(b.themeLabel)+'</p>'+
  '<h3><a href="./books/'+b.slug+'/">'+esc(b.title)+' <span aria-hidden="true">↗</span></a></h3>'+
  '<p>'+text(b.description)+'</p></div><div class="actions">'+
  (b.pdf ? '<a class="dl" href="./'+esc(b.pdf)+'" download aria-label="'+esc('Download '+b.title+' as a free PDF')+'">Download free PDF</a>' : '<span class="status">Coming soon</span>')+
  '</div></article>').join('\n')+'</div></section>\n'+
 '<div class="wrap author-notes"><section id="about" class="note" aria-labelledby="about-title"><div><h2 id="about-title">About the author</h2><p>'+aboutCopy+'</p><a class="note-link" href="./about/">More about the author <span aria-hidden="true">↗</span></a></div></section>\n'+
 '<section class="note download-note" aria-labelledby="note-title"><div><h2 id="note-title">Read freely</h2><p>'+releaseNote+' No account or email needed.</p></div></section></div>'}));
save('about/index.html',render({title:'About Mikio Shirato',desc:aboutCopy,url:base+'about/',prefix:'../',schema:{'@type':'AboutPage',mainEntity:person},body:
 '<div class="wrap book-nav"><a href="../#books">← All books</a></div>'+
 '<article class="wrap about-page"><header class="about-intro"><p class="eyebrow">About the author</p><h1>Mikio <em>Shirato</em></h1><p>'+aboutCopy+'</p></header>'+
 '<section class="collection-list about-library" aria-labelledby="about-books-title"><h2 id="about-books-title">The poetry collections</h2><ul>'+
 data.map(book=>collectionCard(book,'../')).join('')+'</ul></section></article>'+
 '<div class="wrap author-notes"><section class="note" aria-labelledby="about-read-title"><h2 id="about-read-title">Reading the books</h2><p>'+releaseNote+' No account or email needed.</p></section>'+
 '<section class="note" aria-labelledby="about-connect-title"><h2 id="about-connect-title">Find Mikio online</h2>'+follow+'</section></div>'}));
save('privacy.html',render({title:'Privacy | '+author,desc:'Privacy information for the Mikio Shirato poetry bookshelf.',url:base+'privacy.html',prefix:'./',body:'<article class="wrap plain"><h1>Privacy</h1><p>This site does not ask you to sign up, provide an email, or pay for downloads. It does not include analytics or advertising scripts.</p><p>GitHub Pages hosts the site. GitHub handles information associated with visits as described in its <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a>.</p><p>If an optional support link is added later, the provider will handle any information you give it under its own privacy policy.</p><p><a href="./">Return to the bookshelf</a></p></article>'}));
save('404.html',render({title:'Page not found | '+author,desc:'Page not found.',prefix:'/mikio-books/',missing:true,body:'<article class="wrap plain"><p class="eyebrow">Page not found</p><h1>Not on this shelf.</h1><p>That page may have moved. All the books are on the bookshelf.</p><p><a href="/mikio-books/#books">Back to the books</a></p></article>'}));
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[base,...data.map(bookUrl),base+'about/',base+'privacy.html'].map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
