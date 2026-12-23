// База з конспектів. Щоб додати слова, допиши рядок у потрібну тему.
// @код|назва|урок    ~ на початку = зовсім базове, не питаємо    = на початку = співзвучне, одразу питаємо з української на польську    третє поле = група близьких синонімів
const WORDS = `
@cechy|Характер людини|Урок 24–25
=spokojny|спокійний
szczery|щирий
kulturalny|вихований
uprzejmy|ввічливий
nieuprzejmy|неввічливий
odpowiedzialny|відповідальний
arogancki|зарозумілий
nieufny|недовірливий|trust
podejrzliwy|підозріливий (який нікому не вірить)|trust
fałszywy|фальшивий, нещирий|false
dwulicowy|дволикий|false
=naiwny|наївний
łatwowierny|легковірний
pomysłowy|винахідливий|creative
kreatywny|творчий|creative
cierpliwy|терплячий
obowiązkowy|сумлінний, обов'язковий
prawdomówny|правдивий (про людину)
@wyglad|Зовнішність|Урок 24–25
gruby|товстий|fat
szczupły|стрункий, худорлявий|thin
tęgi|огрядний, дебелий|fat
puszysty|пухкенький (делікатно про людину)|fat
otyły|огрядний, з ожирінням|fat
przy kości|повнуватий («при тілі»)|fat
pulchny|пухкий|fat
=tłusty|жирний|fat
zaokrąglony|округлий|fat
opasły|опасистий|fat
chudy|худий|thin
smukły|стрункий, витончений|thin
wiotki|тендітний, гнучкий|thin
patykowaty|худий, як палиця|thin
szczupłowaty|худорлявий|thin
kościsty|кістлявий|thin
wychudzony|виснажений, дуже худий|thin
drobny|дрібний, тендітний|thin
@smak|Їжа та смак|Урок 24–25
potrawa|страва
smaczny|смачний|tasty
niesmaczny|несмачний|bad
przepyszny|надзвичайно смачний|tasty
smakowity|апетитний|tasty
apetyczny|апетитний|tasty
niedobry|несмачний, недобрий|bad
nieapetyczny|неапетитний|bad
niejadalny|неїстівний|bad
niestrawny|важкий для травлення
pozbawiony smaku|позбавлений смаку|bad
niebo w gębie|неймовірна смакота (ідіома, дослівно «небо в роті»)|yum
rarytas|делікатес|yum
pycha|смакота|yum
odżywianie|харчування
spożywanie|споживання
posiłki|прийоми їжі
kolacja|вечеря
ciasto|тістечко, пиріг; тісто
mieć kaca|мати похмілля
@czasowniki|Дієслова з лекцій|Урок 4, 24–25
wrócić|повернутися
potrzebować|потребувати
przyrządzić|приготувати (страву)|cook
ugotować|зварити, приготувати|cook
czuć się|почуватися
zapominać|забувати
wydawać|витрачати, видавати
wydać|витратити, видати
rozdawać|роздавати
cofnąć się|відступити, повернутися назад
umawiać się|домовлятися про зустріч
uwielbiać|обожнювати|love
przepadać za czymś|дуже любити щось|love
zapisywać się|записуватися
odczuwać brak|відчувати нестачу
szykować się|готуватися, збиратися
obawiać się|побоюватися, переживати
spotykać|зустрічати
spędzać|проводити (час)
@inne|Корисні слова|Урок 4, 24–25
ładowarka|зарядний пристрій
światła|світлофор, світло
skrzyżowanie|перехрестя
dwie ulice ze światłami|дві вулиці зі світлофорами
wyzwanie|виклик (складне завдання)
zakończenie|завершення
=eksperyment|експеримент
wniosek|заява; висновок
niestety|на жаль
szkoda|шкода
dawniej|раніше, колись
=bardzo|дуже
plac zabaw|дитячий майданчик
spacer|прогулянка
=herbata|чай
@rozmowne|Розмовні дієслова|Цікаві дієслова
załatwić|залагодити, вирішити справу
zapomnieć|забути
zapamiętać|запам'ятати
marudzić|скиглити, бурчати, вередувати
gadać|теревенити, базікати
wkurzać się|дратуватися, біситися
pukać|стукати (у двері)
leniuchować|байдикувати
ogarniać|розуміти, справлятися (розм.)
kombinować|хитрувати, шукати вихід, крутитися
@zwroty|Фрази для розмови|Zwroty popularne
=Cześć!|Привіт! / Бувай!
=Dzień dobry!|Добрий день!
=Dobry wieczór!|Добрий вечір!
Dobranoc!|На добраніч!
Co słychać?|Як справи? Що чути?|how
Jak się masz?|Як ти? Як маєшся?|how
Co u ciebie?|Що в тебе нового?|how
Wszystko dobrze, a u ciebie?|Усе добре, а в тебе?
Miło cię widzieć!|Приємно тебе бачити!
Dawno się nie widzieliśmy!|Давно не бачилися!
Do zobaczenia!|До зустрічі!|bye
Do zobaczenia jutro!|До зустрічі завтра!|bye
Na razie!|Бувай! (розмовне)|bye
=Do widzenia!|До побачення!|bye
Trzymaj się!|Тримайся! Бувай!|bye
Miłego dnia!|Гарного дня!
Miłego wieczoru!|Гарного вечора!
Miłego weekendu!|Гарних вихідних!
Wszystkiego dobrego!|Усього найкращого!
Do jutra!|До завтра!|bye
@czas|Час і годинник|Урок 25
wkrótce|незабаром
=nigdy|ніколи
później|пізніше
raz|один раз
teraz|зараз, тепер
przed|перед, до
zawsze|завжди
potem|потім
wiele razy|багато разів
wcześnie|рано (не пізно)
czasami|іноді, часом
późno|пізно
Od jak dawna?|Відколи? Як давно?
Która godzina?|Котра година?
O której?|О котрій годині?
zegarek|наручний годинник|clock
zegar|настінний годинник|clock
=minuta|хвилина
=sekunda|секунда
kwadrans|чверть години, 15 хвилин
wpół do|пів на (про час)
dokładnie|рівно, точно|exact
równo|рівно|exact
południe|полудень; південь
po południu|по обіді
wieczorem|увечері
=w nocy|вночі
północ|північ
Nie mam czasu.|Я не маю часу.
Spóźniam się.|Я запізнююсь.
@kalendarz|Місяці, дні, пори року|Таблиця, урок 8
styczeń|січень
=luty|лютий
marzec|березень
kwiecień|квітень
maj|травень
czerwiec|червень
lipiec|липень
sierpień|серпень
wrzesień|вересень
październik|жовтень
=listopad|листопад
grudzień|грудень
=poniedziałek|понеділок
=wtorek|вівторок
=środa|середа
=czwartek|четвер
=piątek|п'ятниця
=sobota|субота
niedziela|неділя
wiosna|весна
lato|літо
jesień|осінь
=zima|зима
@agd|Техніка вдома|Урок 21
=telewizor|телевізор
=radio|радіо
wieża stereo|музичний центр
słuchawki|навушники
=konsola do gier|ігрова приставка
=projektor|проєктор
odtwarzacz DVD|DVD-програвач
=soundbar|саундбар
sprzęt AGD|побутова техніка
lodówka|холодильник
kuchenka|кухонна плита
zmywarka|посудомийна машина
pralka|пральна машина
kuchenka mikrofalowa|мікрохвильова піч
czajnik elektryczny|електричний чайник
=toster|тостер
ekspres do kawy|кавоварка
=blender|блендер
=mikser|міксер
odkurzacz|пилосос
żelazko|праска
klimatyzator|кондиціонер
=wentylator|вентилятор
oczyszczacz powietrza|очищувач повітря
nawilżacz powietrza|зволожувач повітря
osuszacz powietrza|осушувач повітря
grzejnik elektryczny|електричний обігрівач
robot sprzątający|робот-пилосос
@obrazek|Опис картинки|ДЗ 21
Na obrazku widzę…|На картинці я бачу…
Na pierwszym planie|На передньому плані
W tle|На задньому плані
Po lewej stronie|З лівого боку
Po prawej stronie|З правого боку
Dzieci bawią się na podwórku.|Діти граються на подвір'ї.
chłopiec w kapeluszu|хлопчик у капелюсі
dziewczynka w sukience|дівчинка в сукні
=mały piesek|маленький песик
kolorowa piłka|різнокольоровий м'яч
rzucać piłką|кидати м'яч
bawić się z psem|гратися з собакою
=duże drzewo|велике дерево
=zielona trawa|зелена трава
doniczki z kwiatami|горщики з квітами
@sport|Спорт|Урок 20
jazda konna|верхова їзда
=badminton|бадмінтон
=golf|гольф
=hokej|хокей
=karate|карате
=judo|дзюдо
taniec|танці, танець
jazda na nartach|катання на лижах
łyżwiarstwo|катання на ковзанах
wspinaczka|скелелазіння
=surfing|серфінг
skoki narciarskie|стрибки на лижах
@zwierzeta|Тварини|Урок 11
=pies|собака
=kot|кіт
=królik|кролик
chomik|хом'як
świnka morska|морська свинка
=papuga|папуга
=rybka|рибка
żółw|черепаха
mysz|миша
=krowa|корова
=koń|кінь
=świnia|свиня
owca|вівця
=koza|коза
kura|курка
=kaczka|качка
gęś|гуска
osioł|осел
=lew|лев
=tygrys|тигр
=słoń|слон
=żyrafa|жирафа
niedźwiedź|ведмідь
=lis|лисиця
wilk|вовк
=jeleń|олень
małpa|мавпа
pszczoła|бджола
=motyl|метелик
mrówka|мураха
=pająk|павук
ślimak|равлик
=żaba|жаба
=jaszczurka|ящірка
wąż|змія
biedronka|сонечко (жучок)
konik polny|коник (комаха)
=delfin|дельфін
wieloryb|кит
rekin|акула
ośmiornica|восьминіг
=krab|краб
=krewetka|креветка
=meduza|медуза
wydra|видра
=pingwin|пінгвін
@miasto|Об'єкти в місті|Урок 10
kamienica|кам'яниця, старовинний будинок
blok|багатоквартирний будинок, багатоповерхівка
urząd miasta|міська рада, мерія
wieżowiec|хмарочос, висотка
centrum handlowe|торговий центр
=kościół|костел, церква
=szpital|лікарня
=ambasada|посольство
=konsulat|консульство
=dom|будинок, дім
mieszkanie|квартира
przedszkole|дитячий садок
=szkoła|школа
przychodnia lekarska|поліклініка
gabinet dentystyczny|стоматологічний кабінет
=poczta|пошта
=restauracja|ресторан
sklep|магазин
cmentarz|кладовище, цвинтар
@rodzina|Родина|Урок 8
=rodzina|родина, сім'я
rodzice|батьки
=matka|мати
ojciec|батько
mąż|чоловік (у шлюбі)
=żona|дружина
=syn|син
=córka|донька
=dziecko|дитина
=brat|брат
=siostra|сестра
rodzeństwo|брати і сестри (одним словом)
bliźniaki / bliźnięta|близнюки, двійнята
dziadkowie|дідусь і бабуся
=dziadek|дідусь
=babcia|бабуся
wnuk|онук
wnuczka|онука
wujek / wuj|дядько
ciocia / ciotka|тітка
kuzyn|двоюрідний брат
kuzynka|двоюрідна сестра
bratanek|племінник, син брата
bratanica|племінниця, донька брата
siostrzeniec|племінник, син сестри
siostrzenica|племінниця, донька сестри
bratowa|братова, дружина брата
krewni|родичі
ojciec chrzestny|хрещений батько
matka chrzestna|хрещена мати
chrześniak|похресник
chrześnica|похресниця
ojczym|вітчим
macocha|мачуха
pasierb|пасинок
pasierbica|падчерка
przodek|предок
pokolenie|покоління
teściowie|свекри, тесть і теща
teść|свекор, тесть
teściowa|свекруха, теща
zięć|зять
synowa|невістка
szwagier|швагер, чоловік сестри
szwagierka|зовиця, своячениця
@owoce|Овочі та фрукти|Урок 5
marchewka|морква
ziemniak|картопля
ogórek|огірок
=pomidor|помідор
=cebula|цибуля
=czosnek|часник
=kapusta|капуста
papryka|перець (овоч)
kalafior|цвітна капуста
=brokuł|броколі
=burak|буряк
sałata|салат, латук
=groszek|горох
=fasola|квасоля
dynia|гарбуз
jabłko|яблуко
gruszka|груша
=banan|банан
pomarańcza|апельсин
=mandarynka|мандарин
=cytryna|лимон
truskawka|полуниця
=malina|малина
borówka|лохина, чорниця
=winogrono|виноград
arbuz|кавун
melon|диня
brzoskwinia|персик
=śliwka|слива
=wiśnia|вишня
@katy|Кути (геометрія)|Окрема нотатка
kąt ostry|гострий кут
kąt prosty|прямий кут
kąt rozwarty|тупий кут
kąt półpełny|розгорнутий кут
kąt pełny|повний кут
@tekst|Слова з текстів|Тексти
kojarzyć się|асоціюватися
ciekawy|цікавий
opisać|описати
pochodzić od|походити від
pasować do|пасувати до
starożytny|стародавній
fale|хвилі
granatowy|темно-синій
dopiero|лише, тільки (про час)
marynarz|моряк
przynajmniej|принаймні, щонайменше
świetnie|чудово
następnie|далі, після цього
odpoczywać|відпочивати
wolny czas|вільний час
`;

// тема|речення з ___|правильні через /|неправильні через ,|пояснення   (! на початку = лише вибір)
const CLOZE = `
gsyn|Mój brat dużo ćwiczy i jest bardzo ___.|szczupły|gruby,arogancki,niesmaczny|
gsyn|Ta zupa jest naprawdę ___. Chcę jeszcze jedną porcję!|smaczna|smaczny,smaczne,niesmaczna|zupa жіночого роду, тому smaczna.
gsyn|Nie lubię tego chłopaka. Jest bardzo ___ i myśli, że jest najlepszy.|arogancki|cierpliwy,uprzejmy,szczery|
gsyn|Moja babcia jest bardzo ___. Nigdy się nie denerwuje.|spokojna|spokojny,arogancka,spokojne|babcia жіночого роду, тому spokojna.
gsyn|On zawsze dotrzymuje słowa. Jest bardzo ___.|odpowiedzialny|nieufny,fałszywy,odpowiedzialna|dotrzymywać słowa = дотримувати слова.
gsyn|Kasia ma dużo ciekawych pomysłów. Jest bardzo ___.|pomysłowa/kreatywna|pomysłowy,cierpliwa,niesmaczna|pomysł = ідея, звідси pomysłowa.
gsyn|Po prostu nie ufam obcym ludziom. Jestem ___.|nieufny/nieufna|naiwny,łatwowierny,szczery|ufać = довіряти.
gsyn|Mój sąsiad jest bardzo ___. Zawsze mówi „dzień dobry” i „dziękuję”.|kulturalny/uprzejmy|arogancki,dwulicowy,gruby|
gsyn|Muszę ___ obiad dla całej rodziny.|przyrządzić/ugotować|wrócić,zapominać,czuć się|
gsyn|Nie mogę naładować telefonu. Gdzie jest moja ___?|ładowarka|potrawa,zakończenie,ładowarkę|
gsyn|Musimy ___ się na kurs języka polskiego.|zapisać/zapisywać|czuć,wydawać,cofnąć|
gsyn|Na tym ___ musisz skręcić w lewo.|skrzyżowaniu|skrzyżowanie,skrzyżowania,posiłku|na + місцевий відмінок: na skrzyżowaniu.
gsyn|Nie mam pieniędzy, ponieważ dużo ich ___.|wydaję|wracam,gotuję,wydawać|wydawać → ja wydaję.
gsyn|Po pracy chcę ___ do domu.|wrócić|umówić,rozdać,wracam|
gsyn|Cześć! Jak się dzisiaj ___?|czujesz|czuję,czuć,czuje|czuć się: ja czuję się, ty czujesz się.
gsyn|Nie mogę naładować telefonu. Nie mam ___.|ładowarki|ładowarka,ładowarkę,ładowarką|nie mam + родовий: ładowarki.
gsyn|Uwielbiam jeść ___ potrawy.|smaczne/przepyszne|smaczny,smaczna,smacznych|
gsyn|Granatowy ___ się z elegancją i spokojem.|kojarzy|pochodzi,pasuje,opisał|kojarzyć się z = асоціюватися з.
gsyn|Granatowy dobrze ___ do wielu rzeczy.|pasuje|pochodzi,kojarzy,opisuje|pasować do + родовий.
gsyn|Słowo „granatowy” ___ od owocu granatu.|pochodzi|pasuje,kojarzy,opisuje|pochodzić od + родовий.
gasp|Codziennie ___ kawę rano. (ja: pić / wypić)|piję|wypiję,wypiłem,pił|codziennie = щодня, повторювана дія: недоконаний вид.
gasp|Wczoraj ___ kawę z mlekiem i wyszedłem z domu. (ja: pić / wypić)|wypiłem|piję,wypiję,pić|Завершена дія в минулому: доконаний вид.
gasp|Teraz mama ___ obiad. (gotować / ugotować)|gotuje|ugotuje,ugotowała,gotuję|teraz = дія триває зараз: недоконаний вид.
gasp|Jutro ___ obiad dla rodziny. (ja: gotować / ugotować)|ugotuję|gotowałem,ugotowałem,ugotuje|Одна завершена дія в майбутньому: ugotuję.
gasp|Zawsze ___ książki wieczorem. (ja: czytać / przeczytać)|czytam|przeczytam,przeczytałem,czyta|zawsze = звичка: недоконаний вид.
gasp|Wczoraj ___ całą książkę. (ja: czytać / przeczytać)|przeczytałem/przeczytałam|czytam,przeczytam,przeczyta|cała książka: дію доведено до кінця.
gasp|Teraz ___ pokój. (ja: sprzątać / posprzątać)|sprzątam|posprzątam,posprzątałem,sprząta|teraz: недоконаний вид.
gasp|W tę sobotę ___ całe mieszkanie. (ja: sprzątać / posprzątać)|posprzątam|sprzątałem,posprzątałem,posprząta|Майбутній результат: posprzątam.
gasp|Ona często ___ zakupy. (robić / zrobić)|robi|zrobi,zrobiła,robię|często: недоконаний вид.
gasp|Jutro ___ zakupy w supermarkecie. (ja: robić / zrobić)|zrobię|robiłem,zrobiłem,zrobi|
gkal|Spotkamy się w ___. (środa)|środę|środa,środy,środzie|w + знахідний: środa → w środę.
gkal|Nie pracuję w ___. (niedziela)|niedzielę|niedziela,niedzieli,niedzielą|w niedzielę = у неділю.
gkal|W ___ rano śpię dłużej. (sobota)|sobotę|sobota,soboty,sobotą|w sobotę = у суботу.
gkal|!Mam lekcję ___ wtorek.|we|w,na,do|Перед wt- кажемо we: we wtorek.
gkal|!Szkoła zaczyna się ___ wrześniu.|we|w,na,do|Перед wrz- кажемо we: we wrześniu.
gkal|!Mam lekcję ___ czwartek.|w|we,na,do|w czwartek, без «we».
gdo|!Idziemy ___ kawiarni.|do|na|Будівля → do.
gdo|!Idziemy do kawiarni ___ kawę.|na|do|Мета → na.
gdo|!Idę ___ lekarza.|do|na|Людина → do.
gdo|!Idę do lekarza ___ badanie.|na|do|Мета → na.
gdo|!Idziemy ___ stadion.|na|do|Відкрите місце → na.
gdo|!Idziemy ___ kina.|do|na|Будівля → do.
gdo|!Jedziemy ___ Hiszpanii.|do|na|Країна → do.
gdo|!Jedziemy ___ Paryża.|do|na|Місто → do.
gdo|!Jedziemy ___ Maltę.|na|do|Острів → na.
gdo|!Jedziemy ___ Mazury.|na|do|Регіон → na.
gdo|!Jedziemy do Hiszpanii ___ wakacje.|na|do|Мета → na.
gdo|!Idę ___ pocztę.|na|do|Виняток: na pocztę.
gdo|!Idę ___ dworzec.|na|do|Виняток: na dworzec.
gdo|!Jadę ___ lotnisko.|na|do|Виняток: na lotnisko.
gdo|!Idę ___ uniwersytet.|na|do|Виняток: na uniwersytet.
gdo|!Jadę ___ Węgry.|na|do|Країна-виняток: na Węgry, na Litwę, na Łotwę, na Słowację, na Białoruś.
gdo|!Jadę ___ Słowację.|na|do|Країна-виняток: na Słowację.
gdo|!Jadę ___ Litwę.|na|do|Країна-виняток: na Litwę.
gdo|!Jadę ___ Polski.|do|na|Країна → do.
`;

// українською|польською (інші правильні варіанти через =)|зайві слова через ,
const SENT = `
Ви вчите польську мову.|Uczycie się polskiego|uczyć,polski
Вони грають у футбол.|Grają w piłkę|na,piłka
Вона дивиться телевізор.|Ogląda telewizję|telewizja,patrzy
Ви розмовляєте польською.|Mówicie po polsku|polski,mówię
Вони їдуть машиною.|Jadą samochodem|samochód,idą
Він мешкає у Варшаві.|Mieszka w Warszawie|Warszawa,na
Вона слухає музику.|Słucha muzyki|muzykę,słucham
Ви п'єте багато води.|Pijecie dużo wody|woda,wodę
Ми їдемо на роботу.|Jedziemy do pracy|na,praca
Мій друг дуже відповідальний і терплячий.|Mój przyjaciel jest bardzo odpowiedzialny i cierpliwy=Mój przyjaciel jest bardzo cierpliwy i odpowiedzialny|cierpliwa,moja
Ця страва дуже смачна.|Ta potrawa jest bardzo smaczna|ten,smaczny
На жаль, я забула зарядний пристрій.|Niestety zapomniałam ładowarki|ładowarka,szkoda
Мені потрібно приготувати вечерю.|Muszę przyrządzić kolację|kolacja,obiad
Вона не любить нещирих людей.|Ona nie lubi fałszywych ludzi=Nie lubi ona fałszywych ludzi|fałszywy,ludzie
Я хочу записатися на курс польської мови.|Chcę zapisać się na kurs języka polskiego=Chcę się zapisać na kurs języka polskiego|do,język
Ми домовилися про зустріч у суботу.|Umówiliśmy się na spotkanie w sobotę=Umówiliśmy się w sobotę na spotkanie|sobota,do
Мій брат обожнює експерименти.|Mój brat uwielbia eksperymenty|uwielbiam,moja
На перехресті потрібно повернути праворуч.|Na skrzyżowaniu trzeba skręcić w prawo=Trzeba skręcić w prawo na skrzyżowaniu|lewo,skrzyżowanie
Я почуваюся спокійно вдома.|Czuję się spokojnie w domu=W domu czuję się spokojnie|spokojny,dom
Мої батьки мешкають у Берліні.|Moi rodzice mieszkają w Berlinie|moje,Berlin
Мій брат економіст і працює в банку.|Mój brat jest ekonomistą i pracuje w banku|ekonomista,bank
Вони мають двох дочок.|Oni mają dwie córki|dwa,córka
Ми часто розмовляємо телефоном.|Często rozmawiamy przez telefon=Rozmawiamy często przez telefon|telefonem,na
Увечері я дивитимусь фільм.|Wieczorem będę oglądać film=Będę oglądać film wieczorem|będzie,rano
Ми гулятимемо парком.|Będziemy spacerować po parku|park,będą
Після обіду я зустрічатимусь із друзями.|Po południu będę spotykać się z przyjaciółmi=Po południu będę się spotykać z przyjaciółmi|przyjaciele,rano
`;

// недоконане|доконане|переклад недок.|переклад док.
const ASPECT = `
czytać|przeczytać|читати|прочитати
pytać się|zapytać się|питати|спитати
pamiętać|zapamiętać|пам'ятати|запам'ятати
uczyć się|nauczyć się|вчитися|навчитися
słyszeć|usłyszeć|чути|почути
chorować|zachorować|хворіти|захворіти
gotować|ugotować|готувати|приготувати
myć się|umyć się|митися|помитися
prać|uprać|прати|випрати
kończyć|skończyć|закінчувати|закінчити
patrzeć|popatrzeć|дивитися|подивитися
rozmawiać|porozmawiać|розмовляти|поговорити
prosić|poprosić|просити|попросити
pić|wypić|пити|випити
robić|zrobić|робити|зробити
rozumieć|zrozumieć|розуміти|зрозуміти
iść|pójść|йти|піти
pisać|napisać|писати|написати
jeść|zjeść|їсти|з'їсти
sprzątać|posprzątać|прибирати|прибрати
kupować|kupić|купувати|купити
dawać|dać|давати|дати
pomagać|pomóc|допомагати|допомогти
spotykać|spotkać|зустрічати|зустріти
wracać|wrócić|повертатися|повернутися
przepraszać|przeprosić|вибачатися|вибачитися
wstawać|wstać|вставати|встати
wyrzucać|wyrzucić|викидати|викинути
odpowiadać|odpowiedzieć|відповідати|відповісти
zapominać|zapomnieć|забувати|забути
zabierać|zabrać|забирати|забрати
oddawać|oddać|віддавати|віддати
widzieć|zobaczyć|бачити|побачити
oglądać|obejrzeć|оглядати, дивитися|оглянути, подивитися
odchodzić|odejść|відходити|відійти
brać|wziąć|брати|взяти
kłaść|położyć|класти|покласти
mówić|powiedzieć|говорити|сказати
`;

// дієслово|шість форм|основа минулого|основа минулого для oni|m = форми майбутнього
const VERBS = `
załatwić|załatwię,załatwisz,załatwi,załatwimy,załatwicie,załatwią|załatwi|załatwi|m
zapomnieć|zapomnę,zapomnisz,zapomni,zapomnimy,zapomnicie,zapomną|zapomnia|zapomnie|m
marudzić|marudzę,marudzisz,marudzi,marudzimy,marudzicie,marudzą|marudzi|marudzi|
gadać|gadam,gadasz,gada,gadamy,gadacie,gadają|gada|gada|
wkurzać się|wkurzam,wkurzasz,wkurza,wkurzamy,wkurzacie,wkurzają|wkurza|wkurza|
pukać|pukam,pukasz,puka,pukamy,pukacie,pukają|puka|puka|
leniuchować|leniuchuję,leniuchujesz,leniuchuje,leniuchujemy,leniuchujecie,leniuchują|leniuchowa|leniuchowa|
ogarniać|ogarniam,ogarniasz,ogarnia,ogarniamy,ogarniacie,ogarniają|ogarnia|ogarnia|
kombinować|kombinuję,kombinujesz,kombinuje,kombinujemy,kombinujecie,kombinują|kombinowa|kombinowa|
`;
const FUTURE = "czytać,gotować,spać,sprzątać,odpoczywać,słuchać,oglądać,rozmawiać".split(",");

// називний|місцевий|родовий|у + укр|укр родовий
const MONTHS = `
styczeń|w styczniu|stycznia|у січні|січня
luty|w lutym|lutego|у лютому|лютого
marzec|w marcu|marca|у березні|березня
kwiecień|w kwietniu|kwietnia|у квітні|квітня
maj|w maju|maja|у травні|травня
czerwiec|w czerwcu|czerwca|у червні|червня
lipiec|w lipcu|lipca|у липні|липня
sierpień|w sierpniu|sierpnia|у серпні|серпня
wrzesień|we wrześniu|września|у вересні|вересня
październik|w październiku|października|у жовтні|жовтня
listopad|w listopadzie|listopada|у листопаді|листопада
grudzień|w grudniu|grudnia|у грудні|грудня
`;

const GTOPICS = [
  ["gczas", "Дієслова за особами", "Цікаві дієслова"],
  ["gfut", "Майбутній складений час", "Czas przyszły"],
  ["gasp", "Доконаний і недоконаний вид", "Aspekty"],
  ["gdo", "Do чи na", "W, do, na"],
  ["gkal", "Дні й місяці у відмінках", "Відмінювання"],
  ["gnum", "Числа, дати, година", "Liczebniki, урок 25, і форми після чисел"],
  ["gsyn", "Слово в реченні", "Synonimy, тексти"],
  ["gerr", "Помилки з дз", "Зошит"],
  ["gzai", "Займенники", "Зошит"],
  ["zdania", "Скласти речення", "Zdania z zajęć"]
];

const TEXTS = [
  {id: "weekend", t: "Mój plan na następny weekend", p: [
    "W przyszły weekend będę mieć dużo wolnego czasu. W sobotę rano będę wstawać o godzinie ósmej. Potem będę robić śniadanie i będę pić herbatę. Następnie będę sprzątać pokój i będę słuchać muzyki. Około godziny dwunastej będę iść na zakupy z moją koleżanką. Będziemy kupować ubrania i jedzenie.",
    "Po południu będę spotykać się z przyjaciółmi. Razem będziemy spacerować po parku i będziemy rozmawiać. Później będziemy jeść pizzę w restauracji. Wieczorem będę oglądać film i będę odpoczywać w domu.",
    "W niedzielę będę spać dłużej. Rano będę jeść śniadanie z rodziną. Potem będę czytać książkę i będę uczyć się języka polskiego. Po południu będę gotować obiad z mamą. Wieczorem będę przygotowywać się do nowego tygodnia. Będę pakować torbę i będę planować następny dzień. To będzie bardzo miły weekend!"],
   w: "następnie — далі; około — близько; koleżanka — подруга, знайома; ubrania — одяг; dłużej — довше; przygotowywać się — готуватися",
   q: [["O której godzinie osoba będzie wstawać w sobotę?", "O godzinie ósmej.", "O godzinie siódmej.", "O godzinie dziewiątej."],
    ["Z kim będzie iść na zakupy?", "Z koleżanką.", "Z mamą.", "Z bratem."],
    ["Co będzie kupować na zakupach?", "Ubrania i jedzenie.", "Książki i kwiaty.", "Buty i zabawki."],
    ["Gdzie osoba będzie spacerować z przyjaciółmi?", "Po parku.", "Po mieście.", "Po lesie."],
    ["Co będzie jeść w restauracji?", "Pizzę.", "Hamburgery.", "Sałatkę."],
    ["Co będzie robić w niedzielę po południu?", "Będzie gotować obiad z mamą.", "Będzie iść do kina.", "Będzie robić zakupy."]]},
  {id: "rodzina", t: "Moja rodzina", p: [
    "Moi rodzice mieszkają w Berlinie. Moja mama jest Polką, ale zna świetnie język niemiecki. Mój ojciec mówi tylko trochę po polsku. On mówi, że to bardzo trudny język.",
    "Mam siostrę i brata. Moja siostra ma na imię Julia i też mieszka w Niemczech. Ma 24 lata i jest jeszcze studentką. Mój brat Antoni mieszka w Londynie. Jest ekonomistą i pracuje w banku. Jego żona jest Angielką i też pracuje w banku. Oni mają dwie córki: Karolinę i Polę. One mówią po angielsku i trochę po polsku. Chodzą do szkoły w Londynie, a w weekendy uczą się języka polskiego w szkole polskiej w konsulacie.",
    "Ja, moi rodzice i moje rodzeństwo nie spotykamy się bardzo często, bo ja mieszkam w Polsce, rodzice i siostra w Niemczech, a brat z rodziną w Anglii. Ale często rozmawiamy przez telefon i przynajmniej raz w roku jeździmy razem na wakacje."],
   w: "świetnie — чудово; trochę — трохи; trudny — складний; jeszcze — ще; rodzeństwo — брати й сестри; przynajmniej — принаймні",
   q: [["Kim jest mama?", "Polką.", "Niemką.", "Angielką."],
    ["Gdzie mieszka Julia?", "W Niemczech.", "W Londynie.", "W Polsce."],
    ["Kim jest Antoni z zawodu?", "Ekonomistą.", "Nauczycielem.", "Studentem."],
    ["Ile córek ma Antoni?", "Dwie.", "Jedną.", "Trzy."],
    ["Gdzie dziewczynki uczą się polskiego?", "W szkole polskiej w konsulacie.", "W domu z mamą.", "W Berlinie."],
    ["Jak często rodzina jeździ razem na wakacje?", "Przynajmniej raz w roku.", "Co miesiąc.", "Nigdy."]]},
  {id: "granatowy", t: "Kolor granatowy", p: [
    "Granatowy to kolor ciemnoniebieski. Dzisiaj kojarzy się z elegancją i spokojem, ale jego historia jest bardzo ciekawa.",
    "W starożytnej Grecji ludzie nie mieli słowa na kolor niebieski. Homer, grecki pisarz, opisał morze jako coś „w kolorze wina”. Dla niego fale były ciemne, jak czerwone wino, a nie niebieskie jak niebo.",
    "Słowo „granatowy” pochodzi od owocu granatu. Owoc granatu ma kolor ciemnoczerwony jak wino. Dopiero w XIX wieku ludzie zaczęli mówić „granatowy” na bardzo ciemny niebieski. Granatowy to kolor, który dobrze pasuje do wielu rzeczy. Jest też kolorem marynarzy."],
   w: "kojarzyć się z — асоціюватися з; opisać — описати; fale — хвилі; pochodzić od — походити від; dopiero — лише; pasować do — пасувати до; marynarz — моряк",
   q: [["Z czym dzisiaj kojarzy się granatowy?", "Z elegancją i spokojem.", "Z winem i zabawą.", "Z zimą."],
    ["Jak Homer opisał morze?", "Jako coś „w kolorze wina”.", "Jako niebieskie jak niebo.", "Jako zielone."],
    ["Od czego pochodzi słowo „granatowy”?", "Od owocu granatu.", "Od morza.", "Od nazwiska pisarza."],
    ["Kiedy ludzie zaczęli tak mówić na ciemny niebieski?", "W XIX wieku.", "W starożytnej Grecji.", "W XXI wieku."],
    ["Czyim kolorem jest też granatowy?", "Marynarzy.", "Lekarzy.", "Kucharzy."]]}
];
