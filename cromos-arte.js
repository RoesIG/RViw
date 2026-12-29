'use strict';
// Originales de imprenta en una retícula de diez puntos. @ indica centro y radio, Q y C son curvas.
// Cada motivo separa el relieve, las reservas, el esmalte y el trazo fino.
const rvArt=(()=>{
 const paths=`
ticket 12 82 84Q65 86L88 18 16Q35 14|43 54 64 55 56 45 36 35 24 34||62 63M65 66M67 68
reel @558M48 98 99 49|@551@522@742@672@372@242
chair 15 12Q10 30L60Q80 82L85M16 86 88 89 79 78 28 29 19||05 25 27 07M75 95 97 77|32 34M52 54M72 74
projector @233@634M15 75 78 18M85 94 98 87|@231@632||38 29M68 79M26 46
palace 18 13 23 21 30 41 44 64 61 70 81 83 93 98 68 66Q55 46L48|24 34 37 27M74 84 87 77|09 99 98 08M33 50 73|32 33M72 73
crown 02 34 50 74 92 87 17M18 88 89 19|54 65 56 45|@021@921@501|25 26M75 76
sink 05 95Q98 68L69 39 38Q08 05M24 21Q40 61L62 52Q41 32L34||62Q44 64Q84 62|26 37
pie 40Q00 04Q09 49Q99 95L45||50 54 94Q90 50|45 27
rocket 16Q30 90Q97 38M15 04 33M48 59 76|@632|@631M16Q09 09Q29 38Q18 16|25 47
dice 11 81 88 18|@221@721@551@271@771|81 92 97 88
pencil 09 16 61 83 38M70 81 91 82|09 17 28||27 72M58 98
scale 40 50 58 78 79 29 28 48M12 91 92 13M06 46Q29 06M65 95Q87 65|||06 23 46M65 82 95
laurel 59Q08 11Q37 58Q77 91Q98 59||24Q03 01Q24 24M36Q06 04Q25 36M48Q19 17M84Q93 91Q74 84M76Q96 94Q85 76M68Q99 97M51 63 73 64 65 54 45 44 33 43
bin 13 83 79 29M11 41 40 60 61 80 91 12|||34 38M54 58M74 78
prism 50 98 08|52 27 87|52 87 56|27 56 52
moon 60C01 07 39Q79 96Q36 60||72 83 93 84 75 64 53 63M@271@461
ladder 19 30 40 29M69 80 90 79|||18 68M26 76M24 74M32 82
stamp 26Q55 33C00 90 63Q55 76L96 98 18 16||19 99 98 18|27 77
masks 02 51Q77 37Q07 02|13 23 24M33 42 44M25Q37 54Q35 25|64 94Q89 48Q68 64|65 66M85 76M57Q66 77
snail @456M08 58Q87 74Q93 95Q99 59L09||@851|45C33 26 46C76 72 32M74 63M84 92
play 20 95 29|32 75 37|43 65 46
popcorn 13 83 79 29|23 33 49 39M53 63 59 49M73 83 79 69|@232@423@622@832@532
soda 23 83 79 39M12 92 93 13M42 60 80 81 61 52|@563|54Q37 57Q77 54
clock @558M12Q10 30L41M61 70Q90 92|@556|@551|53 55 76
sun @555M50 62 42M59 68 48M05 24 26M95 84 86||11 32 23M81 73 62M18 26 37M88 76 67
rewind 05 41 44 81 89 45 48|||25 33
loop 16Q00 50L82 91 94 63 72Q20 26M95Q99 58L28 19 16 47 38Q88 85
remote 31 81 69 19|@542M36 56 57 37|@521@541
tape 12 92 98 18|13 83 86 16|@352@752|28 37 67 78M35 45M75 65
heart 59C08 00 52C90 99 59||58 53Q80 84Q86 58|24 32
clown @557M32 40 62||@552@242@842|33 44M73 64M37Q58 77
magnet 11 31 35Q37 55Q75 65L61 81 86Q88 58Q18 15||11 31 33 13M61 81 83 63|12 32M62 82M71 73
ferris @548@546||@542@501@581@141@941@221@821@761@361|29 54 79M14 94M50 58M22 76M36 82
glasses 02 44 54 92 96Q78 65L55 45Q28 16|13 44Q37 25M83 64Q77 75
pretzel 39 15C02 30 52C80 92 85L69 58 85Q82 63L76 27 43Q12 25L48|54 46 66
ghost 19 14Q10 50Q90 94L99 77 59 37|@341@741@561
candle 34 64 68 88 89 19 18 38M53Q30 60Q73 53||34 64 66 55 45 47 37
house 04 50 72 71 81 83 94 84 89 19 14|49 46 66 69M24 34 36 26M74 84 86 76|@531
bat 01Q24 41L43 53 61Q74 91L85Q65 76Q56 59Q46 26Q35 15|34 44 45M74 64 65
skull 27C07 00 50C90 97 77L79 29|@342@742M55 46 66||48 49M68 69
bolt 40 80 54 84 29 46 16||61 34 44
bomb @467M53 61 83 74||81 90 91 92 82 73|25 34
car 05 24 32 62 74 95 97 07|34 42 52 54M64 63 74|@272@772|15 25M85 95
volcano 09 33 63 99|19 35 29|33 63 85 54 57 44 26M@512@321@711
meteor 06 40 32 80 62 92 58Q19 06|@364|@362
drop 50Q84 86Q89 59Q19 16Q14 50||53Q88 58|26 37
smile @558|@341@741M25Q59 85Q56 25
planet @556|24 73 84 26|24Q06 54Q93 72Q95 65Q07 24
castle 11 21 22 32 31 41 43 53 51 60 71 73 83 81 91 99 19|49 46Q55 66L69M24 34 36 26M74 84 86 76
brush 36 80 91 47||09Q28 16Q35 47Q49 09|45 56
compass @558@557M27 44 72 65|@551|27 44 65
rose 56Q16 12L32 50 72 82Q96 56||59Q19 06Q46 59Q66 96Q89 59|32 64 72M45 63M56 59
key @635M18 44 65 47 58 49 38 29 19 08|@722
rainbow 07C00 90 97L87C80 20 27||37Q50 77L67Q53 47
flask 30 70 71 61 64 99 09 34 31 31|41 51 54 76 36 44|18 35 76 88M@451
cloud 27C07 04 24Q22 42C50 90 84Q97 87|||26 66
umbrella 05Q00 50Q90 95Q84 75Q54 35Q14 05||35Q40 50Q60 75Q54 35|55 58Q49 38
trophy 21 81Q85 66L68 78 89 29 38 48 46Q15 21||52 63 73 64 65 54 45 44 33 43|22 02Q05 35M82 92Q95 65
kite 50 83 57 13||50 53 13M53 83 57|57Q39 79
storm 05Q02 23Q40 72Q92 95||44 64 56 76 39 47 37
comet @274M15Q20 90Q51 34||45 92Q76 47
stairs 09 07 27 25 45 43 63 61 91 99||07 27 29 09M43 63 69 49
slide 11 31C51 57 97L99C39 53 33L13|||13 19M33 39M15 35M17 37
copy 10 60 62 22 27 17M33 93 99 39|||44 84M45 85M47 67
wave 09Q10 62Q91 94Q73 65Q57 99||19Q33 54Q36 68
cactus 49 41Q50 61L69M47Q17 15L13 23 25Q26 46M66Q96 94L92 72 74Q75 65||@311
sparks 41 54 85 56 49 36 05 34||80 82 93 84 85 74 63 72M@771
flag 10 20 29 19M22Q40 61Q82 91L95Q86 65Q44 26||22Q40 61L65Q44 26
train 21Q50 81L88 28M37 47 39 19M67 77 99 79|32 72 75 35M@361@661
globe @558|23 41 42 24 35 45 56 48 36 14M62 83 84 75 67 54 73
hourglass 10 80 81 11M18 88 89 19M21 71Q73 55Q78 78L28Q27 45Q23 21|31 61Q54 54Q34 31M38Q52 68|38 56 68
rabbit 34C10 40 43L53C60 90 74C99 09 34|@351@651|46 66 57
calendar 12 92 99 19M20 30 32 22M60 70 72 62|24 84 88 28|36 46 75 47
vinyl @558|@557|@553|24Q23 42M57Q77 86M45 55
camera 02 32 41 61 72 92 98 08|@555|@553@831|44 53
sunrise 16Q10 50Q90 86M06 96 97 07||27 77 78 28M38 68 69 39|50 51M12 23M92 83
halfmoon @558|51Q91 95Q99 59|@331@751@361
buoy @558@554||41 61 63 43M47 67 69 49M14 34 36 16M74 94 96 76
owl 10 32 72 90 87Q59 26|@343@743|@341@741M45 65 56
domino 20 70 79 29|@321@631@361@681@571||25 75
bookmark 21 81 89 57 29|52 63 73 64 65 54 45 44 33 43
butterfly 54C00 07 35C17 39 56C69 99 65C97 90 54||@332@732|56 53 42M53 62
seal @546M36 19 48 47M76 89 58 57|@544|34 45 72 46
journal 20 80 89 29|32 72 74 34|55 75 79 68 59|12 22M15 25M17 27
library 11 21 29 19M30 50 59 39M52 72 98 79|||12 22M38 58M64 73
balloon 46C02 10 50C90 92 66M47 67 69 49||46Q30 50Q70 56|36 47M66 67
phoenix 00 44 42 51 62 52 54 90 75 94 66 69 57 39 46 04 24||22 55 82 57
anchor 43 53 58 77 76 95Q99 59Q19 05L36 37 48M@523M23 73 74 24|@521
coin @558|@556|@555|52 75 58 35Z
elevator 10 90 99 19|23 83 88 28M22 31 42M51 71 62|43 53 59 49
parachute 05Q00 50Q90 95M@572||35Q50 65|15 57 95M35 57 65M57 59
diamond 03 21 71 93 59||33 51 73 59|03 93M21 59 71
rock 08 13 40 82 97 69 19||08 34 40 13M34 82 69
yin @558|51Q91 95Q99 59Q79 77Q75 55Q35 33Q31 51M@571|@531
lightning 05 34 40 56 72 84 95 75 69 54 46
star 50 63 93 76 88 57 29 36 03 43||50 55 88 57 29 55 03 43
stars 32 44 54 45 47 36 17 25 04 24||70 82 93 83 75 64 53 62M66 77 88 78 69 58 47
telescope 05 71 94 17M70 80 93 84|||55 29M55 79M55 59M43 55
nebula 94Q50 44Q20 06Q59 66Q89 94|@553|@552
galaxy 18Q01 51Q91 95Q50 35Q26 67Q07 14M92Q99 59Q19 15Q59 75Q73 43Q83 96||@552
fan 59 14Q50 94||59 22 41M59 72 61|48 68
lantern 13 51 83 73 68 89 19 38 23M@511|34 64 67 37|57Q35 54Q76 57
medal 00 30 64 35M60 90 65 53M@566|@564|54 65 75 66 67 56 47 46 35 45
ribbons 54Q10 13Q06 46L18 38 49 56 69 78 99 66Q96 83Q80 54|13Q32 34L14M83Q72 64L84|@552
palette 95C91 01 16Q19 59Q78 66Q55 86Q95 95|@362|@242@522@632
bouquet 14 84 69 49||@333@733@522@543|34 68M47 65
gem 50 82 86 59 16 12||50 63 59 33|12 33 63 82M16 33M86 63
mountain 09 32 55 61 99|18 35 36 45 68M55 66 74 88 68|@211
tools 08 53Q51 70L62 73 92Q95 74L19||11 20 43 34M57 66 98 89
aurora 01Q46 90L86Q51 15||13Q66 82L77 59 37|24 26M54 57M73 75
mask 11Q52 91Q98 59Q08 11|23 44Q35 23M83 64Q75 83M26Q59 86Q57 26
crowd @523@242@842M08Q04 36L28M98Q94 76L78||29Q24 54Q74 79
marquee 03 51 93 97 59 07|13 83 86 16|54 65 76 66 57 46 36 45M@251@751
theater 00 90 99 69Q78 87Q55 51L41Q45 27Q38 39L09||11Q55 91M29 56 89
pin 59Q14 14Q10 50Q90 84Q88 59|@534|@532
bridge 06 96 97 07M11 21 29 19M71 81 89 79|||05 21Q59 81L95M34 36M55 56M74 76
suitcase 02 92 99 09M32 30 60 62|41 51 52 42|12 32 39 19M62 82 89 69|05 95
table 11 91 99 19|23 83 88 28|33 43 48 38M63 73 78 68M25 85 86 26
podium 05 35 39 09M43 63 69 49M76 96 99 79||50 61 71 62 52 42 31 41
mirror 50C10 17 47L48 38 39 79 78 58 57C87 90 50|51C21 26 56C86 81 51|35 62 63 46
tv 03 93 99 09|14 74 78 18|@841@861|31 53 71M28 19M78 89
clapper 14 94 99 19M02 80 92 13|26 86 88 28||22 33M41 52M61 72M25 85
stack 03 51 93 55M05 14 56 84 95 57||07 16 58 86 97 59
tower 32 50 62 64 79 29 44 34|42 52 54 44M38 55 68|34 74 75 35
film 01 91 99 09|13 43 47 17M53 83 87 57||12 22M32 42M52 62M72 82M18 28M38 48M58 68M78 88
race 10 20 29 19M21 91 97 27|21 31 33 23M51 71 73 53M33 53 55 35M73 93 95 75M25 35 37 27M55 75 77 57
sunburst 50 63 81 74 95 76 89 67 59 47 18 36 05 34 11 43|@554|@552
box 03 51 93 97 59 07||55 93 97 59|03 55 93M22 74 76
feather 19 26Q10 90L83 64 84 67 37|||28 72
scissors @273@773M26 80 73 36M76 20 33 66|@272@772|@541
folder 02 32 53 93 98 08||14 94 88 08|26 56
shelf 11 91 99 19|22 82 85 25M26 86 88 28|32 42 45 35M53 73 75 55M66 76 78 68
chain 15 51Q70 82Q94 55L54 73Q82 62L26Q18 47L56 57 38Q09 15||36 63 74 47
net 11 81 88 18|22 72 77 27||14 41M17 71M38 83M68 86M16 38M13 68M31 86M61 83
pyramid 50 97 49 07||50 49 97|16 47 85M33 45 73
scroll 11 81Q91 93L83 88Q89 69L19 07 27 22||07 57 69 19|33 63M34 74M36 56
ship 06 96 88 29M40 15 45||51 85 55|37 67
shuffle 02 32 67 87 86 97 89 88 68 23 03||07 27 45 56 38 08M54 62 82 81 93 84 83 73 64
puzzle 12 32Q50 62L82 84Q65 86L89 69Q57 39L19 16Q35 14
orbit @554@221@861|||12C05 89 86Q83 12ZM71C40 19 38Q78 71
radio 03 93 99 09|@364M54 84 86 56|@671@871|23 70
record @558|@557|@555
atlas 02Q21 53Q81 92L98Q77 59Q27 08||53Q81 92L98Q77 59|53 59M14 33 24 46 37 26 25M64 83 85 77
pen 09 24 52 74 58M62 80 92 83|@461||18 46
envelope 02 92 98 08||02 56 92|02 56 92M08 35M98 65
typewriter 06 96 99 09M14 84 86 16M20 70 74 24|17 87 88 18|37 67 68 38|32 62M25 75
stopwatch @567M31 71 72 32|@565|53 56 77Q83 53|56 65
tent 09 51 99|39 54 79|51 99 79 54
diadem 03Q59 93L87 27M@534|51 63 55 43|52 63 54 43M28 78 79 29
infinity 54C10 08 56C98 90 54M45C13 17 45M65C83 87 65
`.trim().split(/\n/);
 function expand(s,k){
   return s?s.replace(/M@/g,'@').replace(/(?:^|M)(?=\d)/g,'M').replace(/@(\d)(\d)(\d)|(\d)(\d)/g,(_,x,y,r,a,b)=>{
     if(a!=null)return ' '+(a*10+5)+' '+(b*10+5)+' ';
     const n=+r*5;
     return `M${x*10+5-n} ${y*10+5}a${n} ${n} 0 1 0 ${2*n} 0a${n} ${n} 0 1 0 -${2*n} 0Z`;
   })+(k===3?'':'Z'):'';
 }
 const art=Object.fromEntries(paths.map(line=>[line.split(' ')[0],line.slice(line.indexOf(' ')+1).split('|').map(expand)]));

 // Detalles de línea para huecos que requieren precisión por debajo de una unidad.
 art.ticket=['M6 20H94V39a11 11 0 0 0 0 22V80H6V61a11 11 0 0 0 0-22Z',
  'M38 29L43 43L58 44L46 54L50 68L38 59L25 68L30 54L18 44L33 43Z','',
  'M66 20V26M66 36V42M66 52V58M66 68V74'];
 art.clock=['M50 13a41 41 0 1 1 0 82a41 41 0 1 1 0-82M7 23Q9 4 28 4L35 10ZM65 10L72 4Q91 4 93 23Z',
  'M50 20a34 34 0 1 0 0 68a34 34 0 1 0 0-68','M47 28H53V52L70 63L66 68L47 56Z'];
 art.heart=['M50 92C-39 23 19-18 50 26C81-18 139 23 50 92Z','','M50 78V36Q73 5 84 35Q92 48 50 78Z','M17 38Q20 24 31 28'];
 art.dice[1]='M31 21a7 7 0 1 1 0 14a7 7 0 1 1 0-14M69 21a7 7 0 1 1 0 14a7 7 0 1 1 0-14M50 43a7 7 0 1 1 0 14a7 7 0 1 1 0-14M31 65a7 7 0 1 1 0 14a7 7 0 1 1 0-14M69 65a7 7 0 1 1 0 14a7 7 0 1 1 0-14';
 const colors=['#c8d8e8','#56ebaf','#6fbdff','#c296ff','#ffce65'];
 const names=['Común','Inusual','Rara','Épica','Legendaria'];
 const skies=[
  ['#120e2c','#71418e','#fca973'],['#0d192f','#16658d','#5cffe8'],['#220f28','#a03958','#ffb371'],
  ['#0e1932','#3744b3','#fd93cc'],['#170d24','#9146b6','#ffda87'],['#081824','#226366','#aef89a'],
  ['#1e133a','#4d53b4','#87eeff'],['#250e20','#a84331','#ffd959'],['#0f1137','#584286','#eda7ff']
 ];
 let serial=0;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const id=n=>'Nº '+String(n).padStart(3,'0');
 const star=(x,y,r)=>`M${x} ${y-r}l${r*.26} ${r*.74} ${r*.74} ${r*.26} -${r*.74} ${r*.26} -${r*.26} ${r*.74} -${r*.26} -${r*.74} -${r*.74} -${r*.26} ${r*.74} -${r*.26}Z`;
 const fill=s=>'url(#a'+s+')';
 const opening=(i,color,p,q,r)=>`<svg class="rc-print" width="300" height="450" viewBox="0 0 300 450" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="a${i}" x2=".86" y2=".82"><stop stop-color="${color}"/><stop offset=".2" stop-color="#fff"/><stop offset=".41" stop-color="${color}"/><stop offset=".54" stop-color="${q}"/><stop offset=".74" stop-color="${color}"/><stop offset=".94" stop-color="#fff2d4"/><stop offset="1" stop-color="${color}"/></linearGradient>
 <linearGradient id="a${i}g" x2="0" y2="1"><stop stop-color="${p}"/><stop offset=".39" stop-color="${q}"/><stop offset=".63" stop-color="${r}"/><stop offset=".82" stop-color="${p}"/></linearGradient>
 <radialGradient id="a${i}h"><stop stop-color="${r}"/><stop offset="1" stop-color="${r}" stop-opacity="0"/></radialGradient>
 <clipPath id="a${i}b"><rect x="5" y="5" width="290" height="440" rx="14"/></clipPath></defs>
 <rect x="1" y="1" width="298" height="448" rx="18" fill="${fill(i)}"/>
 <g clip-path="${fill(i+'b')}"><rect width="300" height="450" fill="${fill(i+'g')}"/>`;
 const frame=i=>`</g><g fill="none" stroke="${fill(i)}"><rect x="10" y="10" width="280" height="430" rx="11"/><path d="M14 396V54L54 14H246L286 54V396L246 436H54Z" opacity=".62"/>${repeat(4,j=>`<g transform="translate(${j%2*300} ${j>1?450:0}) scale(${j%2?-1:1} ${j>1?-1:1})"><path d="M15 64V16H63L38 24L24 38ZM15 42L42 16M18 72L18 87"/><path fill="${fill(i)}" d="${star(29,29,10)}"/></g>`)}</g></svg>`;
 function back(){
  const i=++serial,m=fill(i);
  return opening(i,'#e1cefe','#0d0b24','#483572','#251b47')+`<path fill="#100e21" opacity=".43" d="M0 0H300V450H0Z"/>
  <g transform="translate(150 225)" fill="none" stroke="${m}">
  <path d="M0 -206L134 0L0 206L-134 0ZM0 -181L126 0L0 181L-126 0Z"/>
  ${repeat(12,j=>`<ellipse rx="43" ry="183" transform="rotate(${j*15})" opacity=".34"/>`)}
  <circle r="105" fill="#20183a" stroke-width="2"/><circle r="98" stroke-dasharray="1 6" stroke-width="5"/>
  <circle r="88" fill="${fill(i+'h')}"/><circle r="82"/>
  ${repeat(8,j=>`<path transform="rotate(${j*45})" fill="#130f25" d="M0 -77Q35 -73 55 -54L14 8L-22 -15Z"/>`)}
  <path fill="${m}" d="${star(0,0,56)}${star(0,139,18)}${star(0,-139,18)}${star(0,-191,10)}${star(0,191,10)}"/>
  <path d="M0 -20L10 0L0 20L-10 0Z" fill="#20182e"/></g>`+frame(i);
 }
 function scene(c,i,p,q,r,rand){
   const type=(c.id*7+Math.floor(c.id/9))%5;
   const ridge=(y,l,n)=>repeat(n+1,j=>`L${Math.round(300*j/n)} ${Math.floor(y-rand()*l)}`);
   const pent=repeat(6,j=>`M${j*70-44} 351L150 216`);
   const cloud=repeat(3,j=>`M0 ${170+j*20}l${rand()*95|0} 0 50 3h-152Z M300 ${137+j*24}l-${rand()*77|0} 1 -45 4h135Z`);
   const lights=repeat(31,k=>star(19+Math.floor(rand()*262),36+Math.floor(rand()*185),k%5?1.65:4.7));
   const skyline=repeat(21,j=>{const h=20+Math.floor(rand()*71);return `M${15*j} 309v-${h}h4v-6h6v6h6v${h}Z`});
   const routes=[
    `<path d="M0 278${ridge(290,52,11)}V340H0Z"/><path d="M126 242Q215 250 140 268T200 310L178 315Q52 277 135 266T126 242" fill="${r}"/>`,
    `<path d="${skyline}"/><path stroke="${r}" opacity=".65" d="${repeat(38,()=>`M${rand()*298|0} ${279+rand()*25|0}v4`)}"/>`,
    `<path d="M0 253H300V351H0Z"/><path stroke="${r}" opacity=".76" d="${repeat(28,()=>`M${78+rand()*109|0} ${254+rand()*44|0}h${rand()*41|0}`)}"/>`,
    `<path d="M0 260L60 234L120 291L234 216L300 265V350H0Z"/><path fill="${r}" opacity=".7" d="M234 216L207 262L228 241L257 254Z M60 234L25 266L55 251L72 264Z"/>`,
    `<path d="M0 255H300V320H0Z"/><path fill="none" stroke="${r}" d="${pent}M0 260H300M0 275H300M0 299H300" opacity=".4"/>`
   ];
   return `<circle cx="150" cy="167" r="157" fill="${fill(i+'h')}" opacity=".85"/>
   <path d="${lights}" fill="#fff8de"/><path d="${cloud}" fill="${r}" opacity=".48"/>
   <g transform="translate(150 164)" stroke="${r}" fill="none"><circle r="102"/><circle r="108" stroke-dasharray="1 5"/>${repeat(20,j=>`<path transform="rotate(${18*j})" d="M-2 -110L0 -${122+Math.floor(rand()*32)}L2 -110Z" fill="${r}" stroke="none" opacity=".49"/>`)}</g>
   <path fill="${q}" opacity=".63" d="M0 251${ridge(273,59,14)}V330H0Z"/><g fill="${p}">${routes[type]}</g>
   <path fill="${p}" d="M0 321V243L150 305L300 243V450H0Z"/><path fill="${q}" opacity=".34" d="M0 250L150 311L300 250V261L150 315L0 261Z"/>
   <path fill="none" stroke="${fill(i)}" d="M14 244L150 301L286 244M14 254L150 308L286 254"/>`;
 }
 const lines=(s,limit)=>{
   if(s.length<=limit)return [s];
   const split=s.split(' ').slice(1).map((_,j)=>s.split(' ').slice(0,j+1).join(' ').length).sort((a,b)=>Math.abs(a-s.length/2)-Math.abs(b-s.length/2))[0];
   return split?[s.slice(0,split),s.slice(split+1)]:[s];
 };
 function trim(c,m){
   if(c.r<3)return '';
   return `<g fill="${m}">${repeat(2,j=>`<g transform="translate(${j*300} 0) scale(${j?-1:1} 1)">
    <path d="M16 277L42 290L23 287L16 298ZM16 381L26 392L46 398L16 397ZM16 50L51 16H85L74 20L53 21Z"/>
    <path fill="none" stroke="${m}" d="M19 316V302L27 293L74 302M19 372V381L30 390"/>
    ${c.r===4?`<path d="M14 67L40 39L24 83L18 130ZM14 183L19 208L35 240L14 228ZM18 255L91 289L50 282ZM68 437L90 429L130 437Z"/>
    <path d="${star(24,157,21)}${star(33,105,7)}${star(38,211,6)}${star(83,416,6)}"/>
    <path d="M18 241L40 281L112 301M25 90L48 36L80 23" stroke="${m}" fill="none"/>`:''}</g>`)}</g>`;
 }
 function front(c){
   const i=++serial,m=fill(i),color=colors[c.r];
   let seed=c.id*1387;
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   const [p,q,r]=skies[c.r===4?7:(c.id*5+Math.floor(c.id/8))%skies.length];
   const t=lines(c.name,18),d=lines(c.line,31);
   const paths=art[c.art],ring=['prism','ferris','net','compass','infinity','pretzel'].includes(c.art);
   const motif=paths.map((v,k)=>v?`<path fill="${[m,p,r,'none'][k]}" fill-rule="${!k&&ring?'evenodd':'nonzero'}" d="${v}" stroke="${k===0?'#fff8e6':p}" stroke-width="${[.7,.3,.6,3.4][k]}" stroke-linejoin="round" stroke-linecap="round"/>`:'').join('');
   return opening(i,color,p,q,r)+scene(c,i,p,q,r,rand)+trim(c,m)+`
   <g transform="translate(65 73) scale(1.7)"><path d="${paths[0]}" transform="translate(0 4)" stroke="${p}" stroke-width="3" stroke-linejoin="round" fill="${p}" fill-rule="${ring?'evenodd':'nonzero'}"/>${motif}</g>
   <g text-anchor="middle" font-family="Arial,sans-serif" fill="${color}"><path fill="${p}" d="M81 10H219L193 45H107Z"/><path fill="none" stroke="${m}" d="M81 10L107 45H193L219 10"/>
   <text x="150" y="34" font-size="14" font-weight="bold" letter-spacing="2">${id(c.id)}</text>
   <g transform="translate(150 284)">${repeat(c.r+1,j=>`<path fill="${m}" stroke="${p}" stroke-width=".9" d="${star((j-c.r/2)*18,0,10)}"/>`)}</g>
   ${t.map((s,j)=>`<text font-family="Georgia,serif" font-size="${Math.min(26,425/s.length)}" font-weight="bold" fill="#fffaf0" x="150" y="${t.length>1?330+j*25:345}">${esc(s)}</text>`).join('')}
   ${d.map((s,j)=>`<text font-size="${Math.min(15,443/s.length)}" fill="#f6f1ff" x="150" y="${d.length>1?378+j*18:386}">${esc(s)}</text>`).join('')}
   <path stroke="${m}" d="M43 416H76M224 416H257"/>
   <text x="151" y="422" letter-spacing="3" font-weight="bold" font-size="13">${names[c.r].toUpperCase()}</text></g>`+frame(i);
 }
 return {names,colors,id,front,back};
})();

