// Public identity and discovery data. Keep it consistent with the visible catalog.
import {albums as catalogAlbums} from "./album.mjs";
const releasedTitles = catalogAlbums.flatMap(a=>a.tracks).filter(t=>t.releaseDate&&t.spotify).map(t=>"《"+t.title+"》").join("、");
export const origin = 'https://masadra.shaochi.me/';
export const creatorId = 'https://shaochi.me/#person';
export const projectId = origin + '#masadra';
export const websiteId = origin + '#website';
export const gaId = 'G-WRZT1W5JNW'; // Resume BaseLayout default GA4 stream.
export const projectDescription = '瑪薩札 MASADRA 是 ShaoChi 與 AI 共同探索的原創音樂計畫，以虛擬雙主唱、部落鼓點、低沉吟唱與搖滾探索生活與存在。正式串流藝人名稱為 ShaoChi。';
export const faq = [
 ['瑪薩札 MASADRA 是什麼？', projectDescription],
 ['《萬般答案》在探討什麼？', '首張概念專輯《萬般答案》（A Thousand Answers）由十一首歌組成，從社會、人性、時間與存在走向自由。自由，不是終於找到了答案，而是終於可以擁有自己的答案。'],
 ['在哪裡聆聽瑪薩札的音樂？', '已正式發行的'+releasedTitles+'可在 Spotify 與其他音樂平台聆聽；部分歌曲已有 YouTube 官方 MV。完整專輯發行及其他串流連結將於確認後更新。']
];
export const albumPath = a => 'albums/'+a.slug+'/';
export const trackPath = t => 'tracks/'+t.slug+'/';
const id = x => ({'@id':x});
const url = p => new URL(p,origin).href;
const person = {'@type':'Person','@id':creatorId,name:'ShaoChi Lung',alternateName:['ShaoChi','龍劭琪'],url:'https://shaochi.me/'};
const project = {'@type':'MusicGroup','@id':projectId,name:'瑪薩札',alternateName:'MASADRA',url:origin,description:projectDescription,founder:id(creatorId),image:url('assets/album.webp'),genre:['Rock','Tribal rock']};
const website = {'@type':'WebSite','@id':websiteId,url:origin,name:'瑪薩札 MASADRA',inLanguage:'zh-Hant-TW',publisher:id(creatorId),about:id(projectId)};
const albumEntity = a => ({'@type':'MusicAlbum','@id':url(albumPath(a))+'#album',url:url(albumPath(a)),name:a.title,alternateName:a.english,description:a.concept,image:url(a.cover),byArtist:id(creatorId),about:id(projectId),numTracks:a.tracks.length,track:a.tracks.map(t=>id(url(albumPath(a)+trackPath(t))+'#recording'))});
const recording = (a,t) => ({'@type':'MusicRecording','@id':url(albumPath(a)+trackPath(t))+'#recording',url:url(albumPath(a)+trackPath(t)),name:t.title,description:t.intro,image:url('assets/covers/'+t.cover+'.webp'),byArtist:id(creatorId),about:id(projectId),inAlbum:id(url(albumPath(a))+'#album'),...(t.releaseDate?{datePublished:t.releaseDate.replaceAll('.','-')}:{})});
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function head({name,desc,relative='',image='assets/album.webp',imageAlt='萬般答案正式專輯封面',album,track}) {
 const canonical=url(relative), isHome=!relative;
 const albumNode=albumEntity(album);
 const recs=album.tracks.map(t=>recording(album,t));
 const main=track?recording(album,track):isHome?project:albumNode;
 const crumbs=[{name:'首頁',item:origin},...(!isHome?[{name:album.title,item:url(albumPath(album))}]:[]),...(track?[{name:track.title,item:canonical}]:[])];
 const graph=[person,project,website,...(track?[{...albumNode,track:undefined},main]:[albumNode,...recs]),{'@type':'WebPage','@id':canonical+'#page',url:canonical,name,description:desc,inLanguage:'zh-Hant-TW',isPartOf:id(websiteId),mainEntity:id(main['@id']),...(!isHome?{breadcrumb:id(canonical+'#breadcrumb')}:{})},...(!isHome?[{'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))}]:[])];
 const metas={'og:site_name':'瑪薩札 MASADRA','og:type':'website','og:locale':'zh_TW','og:title':name,'og:description':desc,'og:url':canonical,'og:image':url(image),'og:image:alt':imageAlt};
 const twitter={'twitter:card':'summary_large_image','twitter:title':name,'twitter:description':desc,'twitter:image':url(image),'twitter:image:alt':imageAlt};
 return '<link rel="canonical" href="'+canonical+'"><meta name="robots" content="index, follow, max-image-preview:large">'+Object.entries(metas).map(([k,v])=>'<meta property="'+k+'" content="'+escape(v)+'">').join('')+Object.entries(twitter).map(([k,v])=>'<meta name="'+k+'" content="'+escape(v)+'">').join('')+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script><script async src="https://www.googletagmanager.com/gtag/js?id='+gaId+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","'+gaId+'",{allow_google_signals:false,allow_ad_personalization_signals:false});</script>';
}
export function discoveryFiles(albums){
 const pages=[origin,...albums.flatMap(a=>[url(albumPath(a)),...a.tracks.map(t=>url(albumPath(a)+trackPath(t)))])];
 return {
 'robots.txt':'User-agent: *\nAllow: /\n\nSitemap: '+origin+'sitemap.xml\n',
 'sitemap.xml':'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'<url><loc>'+p+'</loc></url>').join('\n')+'\n</urlset>\n',
 'llms.txt':'# 瑪薩札 MASADRA\n\n> '+projectDescription+'\n\n官方網站：'+origin+'\n創作者：ShaoChi Lung（龍劭琪），正式串流藝人名稱 ShaoChi。\n創作者個人網站：https://shaochi.me/\n語言：繁體中文（zh-Hant-TW）\n\n## 專輯與歌曲｜官方創作手記\n\n'+albums.map(a=>'- ['+a.title+' / '+a.english+']('+url(albumPath(a))+') — '+a.motto+' '+a.concept+'\n'+a.tracks.map((t,i)=>'  '+(i+1)+'. ['+t.title+']('+url(albumPath(a)+trackPath(t))+') — '+t.intro+(t.releaseDate?' 已發行：'+t.releaseDate+'。':'')+(t.spotify?' Spotify：'+t.spotify.split('?')[0]:'')+(t.hyperfollow?' 其他音樂平台：'+t.hyperfollow:'')+(t.mv?' 官方 MV：'+t.mv:'')).join('\n')).join('\n\n')+'\n\n## 常見問題\n\n'+faq.map(([q,a])=>'- '+q+' '+a).join('\n')+'\n\n## 資訊界線\n\n正式發行日期與串流連結僅列已確認資訊；未確認的專輯發行不應推斷為已發行。創作日期不等於發行日期。完整歌詞尚待核對。網站內容供閱讀與引用，不另授予未公開音樂、影像或角色素材使用權。\n'
 };
}
