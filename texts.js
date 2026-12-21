// Тексти, де змішані слова з різних уроків. {форма|слово з бази} = слово можна натиснути. Перша відповідь правильна.
const TEXTS2 = [
  {id: "park", t: "Spacer w parku", p: [
    "W sobotę po śniadaniu cała rodzina idzie na {spacer|spacer} do parku. Jest {jesień|jesień}, pogoda jest {ładna|ładny}, ale trochę zimno. {Kuzynka|kuzynka} Ola ma żółtą {czapkę|czapka}, a {wujek|wujek / wuj} Marek niesie {parasol|parasol}.",
    "Obok {ścieżki|ścieżka} rośnie stare drzewo. Pod drzewem Ola widzi {ślimaka|ślimak} i {mrówki|mrówka}. – Zobacz, tam jest {zając|zając}! – mówi wujek. Zając biegnie bardzo szybko i {natychmiast|natychmiast} znika w trawie.",
    "{Po południu|po południu} zaczyna padać {deszcz|deszcz}. Wszyscy biegną do małej kawiarni. Ola je {ciasto|ciasto}, a wujek pije herbatę. {Niestety|niestety} wujek zapomniał {ładowarki|ładowarka} i jego telefon nie działa. – {Szkoda|szkoda} – mówi Ola. – Nie mamy zdjęcia zająca!"],
   q: [["Co niesie wujek Marek?", "Parasol.", "Żółtą czapkę.", "Ciasto."], ["Gdzie znika zając?", "W trawie.", "W kawiarni.", "Na drzewie."], ["Co robi rodzina, kiedy pada deszcz?", "Biegnie do kawiarni.", "Wraca do domu.", "Stoi pod drzewem."], ["Dlaczego nie ma zdjęcia zająca?", "Telefon wujka nie działa.", "Zając jest za mały.", "Ola nie lubi zdjęć."]]},
  {id: "kolacja", t: "Kolacja z niespodzianką", p: [
    "Tomek zaprosił na {kolację|kolacja} {teściową|teściowa}. Chce {przyrządzić|przyrządzić} zupę z {dyni|dynia}, bo teściowa {uwielbia|uwielbiać} zupy. Otwiera {lodówkę|lodówka}: jest {marchewka|marchewka} i {ziemniaki|ziemniak}, ale nie ma dyni.",
    "O {wpół do|wpół do} szóstej Tomek idzie do {sklepu|sklep}. Kiedy wraca, w {kuchni|kuchnia} jest dużo wody. {Zmywarka|zmywarka} nie działa! Kot siedzi na {krześle|krzesło} i patrzy na wodę.",
    "Teściowa przychodzi o szóstej. – {Przepraszam|przepraszam}, nie ma zupy, jest tylko pizza – mówi Tomek. Teściowa próbuje. – {Pycha|pycha}! Ta pizza jest {przepyszna|przepyszny}! Tomek jest {szczery|szczery}: – To pizza z restauracji."],
   q: [["Jaką zupę chce zrobić Tomek?", "Z dyni.", "Z pomidorów.", "Z marchewki."], ["Co się stało w kuchni?", "Zmywarka nie działa.", "Kot zjadł kolację.", "Lodówka jest pusta."], ["Co je teściowa?", "Pizzę.", "Zupę.", "Ziemniaki."], ["Skąd jest pizza?", "Z restauracji.", "Tomek ją zrobił.", "Od sąsiada."]]},
  {id: "ferie", t: "Ferie w górach", p: [
    "W {styczniu|styczeń} Kasia ma {ferie|ferie}. Jedzie z {rodzeństwem|rodzeństwo} w {góry|góry}. Kasia zabiera {narty|narty}, brat bierze {łyżwy|łyżwy}, a mała siostra chce tylko lepić {bałwana|bałwan}.",
    "Pierwszego dnia brat {poślizgnął się|poślizgnąć się} na {chodniku|chodnik} i {skręcił|skręcić} nogę. Lekarz był {poważny|poważny}: – Dwa tygodnie bez sportu!",
    "Teraz brat siedzi przy {kaloryferze|kaloryfer} i {marudzi|marudzić}. Siostra przynosi mu herbatę i {jabłko|jabłko}. Kasia {wraca|wracać} wieczorem i mówi: – Jutro zostaję z tobą. Będziemy {gadać|gadać} i grać w karty. Brat jest jeszcze trochę {smutny|smutny}, ale już nie marudzi."],
   q: [["Kiedy Kasia ma ferie?", "W styczniu.", "W grudniu.", "W marcu."], ["Co zabiera brat?", "Łyżwy.", "Narty.", "Karty."], ["Co się stało z bratem?", "Skręcił nogę.", "Zgubił łyżwy.", "Zachorował na grypę."], ["Co Kasia zrobi jutro?", "Zostanie z bratem.", "Pojedzie do domu.", "Pójdzie do lekarza."]]},
  {id: "krakow", t: "Gdzie jest urząd?", p: [
    "Adam jest w Krakowie pierwszy raz. Szuka {urzędu miasta|urząd miasta}, bo musi złożyć {wniosek|wniosek}. Pyta starszą panią: – {Przepraszam|przepraszam}, {gdzie|gdzie?} jest urząd miasta?",
    "Pani jest bardzo {uprzejma|uprzejmy}: – Proszę iść prosto, potem na {skrzyżowaniu|skrzyżowanie} {skręcić|skręcić} w lewo. Urząd jest obok wysokiego {wieżowca|wieżowiec}, naprzeciwko {przedszkola|przedszkole}.",
    "Adam idzie, ale skręca w prawo. Widzi {cmentarz|cmentarz}, {targ|targ} i {centrum handlowe|centrum handlowe}, ale nie widzi urzędu. {Wraca|wracać} i spotyka tę samą panią. – {Znowu|znowu / znów} pan? – śmieje się ona. – Chodźmy razem. Urząd zamykają za {kwadrans|kwadrans}!"],
   q: [["Po co Adam idzie do urzędu?", "Musi złożyć wniosek.", "Szuka pracy.", "Spotyka się z kolegą."], ["Gdzie trzeba skręcić w lewo?", "Na skrzyżowaniu.", "Przy cmentarzu.", "Na targu."], ["Co jest naprzeciwko urzędu?", "Przedszkole.", "Szpital.", "Cmentarz."], ["Za ile minut zamykają urząd?", "Za piętnaście.", "Za trzydzieści.", "Za pięć."]]},
  {id: "zolw", t: "Gdzie jest żółw?", p: [
    "Mój sąsiad ma {żółwia|żółw}, {chomika|chomik} i {świnkę morską|świnka morska}. Jego {mieszkanie|mieszkanie} jest małe, ale zwierzęta {czują się|czuć się} tam dobrze.",
    "{Wczoraj wieczorem|wieczorem} ktoś długo {pukał|pukać} do moich drzwi. To był sąsiad. – Nie ma żółwia! – powiedział. Szukaliśmy pod {łóżkiem|łóżko}, za {pralką|pralka} i nawet w {odkurzaczu|odkurzacz}.",
    "Po godzinie znaleźliśmy go na niskiej {półce|półka}, obok {głośnika|głośnik}. Żółw spokojnie jadł {sałatę|sałata} i słuchał muzyki. – On {przepada za|przepadać za czymś} jazzem – powiedział sąsiad z {poważną|poważny} {twarzą|twarz}."],
   q: [["Ile zwierząt ma sąsiad?", "Trzy.", "Dwa.", "Jedno."], ["Kiedy przyszedł sąsiad?", "Wczoraj wieczorem.", "Dzisiaj rano.", "W południe."], ["Gdzie był żółw?", "Na półce.", "Za pralką.", "Pod łóżkiem."], ["Co robił żółw?", "Jadł sałatę.", "Spał.", "Pił wodę."]]},
  {id: "student", t: "Spóźniony student", p: [
    "{Zwykle|zwykle} wstaję {wcześnie|wcześnie}, myję się i {ubieram się|ubierać się}. Na {śniadanie|śniadanie} jem jajko. Ale dzisiaj mój {zegarek|zegarek} pokazał dziewiątą, a {zajęcia|zajęcia} mam od ósmej!",
    "{Pędzę|pędzić} przez miasto. Na ulicy spotykam kolegę z {psem|pies}. – {Dokąd|dokąd?} tak pędzisz? – pyta. – Na uniwersytet! Mam dzisiaj {wuef|wuef} i polski!",
    "Kolega śmieje się: – Przecież dzisiaj jest {niedziela|niedziela}! Siadamy w parku i {gadamy|gadać} przez dwie godziny. {Czasami|czasami} dobrze jest {leniuchować|leniuchować}."],
   q: [["O której zwykle zaczynają się zajęcia?", "O ósmej.", "O dziewiątej.", "O drugiej."], ["Kogo spotyka student?", "Kolegę z psem.", "Profesora.", "Kuzynkę."], ["Dlaczego nie ma zajęć?", "Bo jest niedziela.", "Bo są ferie.", "Bo pada deszcz."], ["Co robią w parku?", "Rozmawiają.", "Biegają.", "Uczą się."]]},
  {id: "wyspa", t: "Urlop na wyspie", p: [
    "Latem {dziadkowie|dziadkowie} pojechali na {urlop|urlop} na małą {wyspę|wyspa}. Babcia kocha {morze|morze} i {fale|fale}, a dziadek woli leżeć w cieniu i czytać gazetę.",
    "Pewnego dnia popłynęli na {wycieczkę|wycieczka} statkiem. Stary {marynarz|marynarz} {świetnie|świetnie} opowiadał o morzu. Widzieli delfiny, {ośmiornicę|ośmiornica} i nawet małego {rekina|rekin}. Dziadek mówił, że się nie boi, ale mocno trzymał babcię za rękę.",
    "Wieczorem na niebie był {księżyc|księżyc} i tysiące {gwiazd|gwiazda}. – To będzie {piękne|piękny} {wspomnienie|wspomnienie} – powiedziała babcia. – Tak – odpowiedział dziadek – ale za rok jedziemy do {lasu|las}. Tam nie ma rekinów."],
   q: [["Co woli robić dziadek?", "Czytać gazetę.", "Pływać.", "Łowić ryby."], ["Kto opowiadał o morzu?", "Marynarz.", "Babcia.", "Lekarz."], ["Jakiego rekina widzieli?", "Małego.", "Bardzo dużego.", "Czerwonego."], ["Dokąd dziadek chce jechać za rok?", "Do lasu.", "Na inną wyspę.", "Do Warszawy."]]},
  {id: "paczka", t: "Paczka z Chin", p: [
    "Marta zamówiła {urządzenie|urządzenie} z {Chin|Chiny}: mały {nawilżacz powietrza|nawilżacz powietrza}. W jej pokoju jest dużo {kurzu|kurz} i suche {powietrze|powietrze}, więc bardzo go {potrzebuje|potrzebować}.",
    "Po miesiącu przychodzi {paczka|paczka}. Marta otwiera ją i widzi… {słuchawki|słuchawki}! {Natychmiast|natychmiast} pisze do sklepu. Odpowiedź przychodzi {dopiero|dopiero} trzy dni {później|później}: – Przepraszamy. Oddamy pieniądze, a słuchawki są dla pani.",
    "Marta najpierw {wkurzała się|wkurzać się}, ale teraz się śmieje, bo słuchawki są świetne. A nawilżacz? Jej {szwagier|szwagier} trochę {kombinował|kombinować} i zrobił go ze starego {czajnika|czajnik elektryczny}."],
   q: [["Co zamówiła Marta?", "Nawilżacz powietrza.", "Słuchawki.", "Czajnik."], ["Co było w paczce?", "Słuchawki.", "Nic.", "Nawilżacz."], ["Co zrobił sklep?", "Oddał pieniądze.", "Wysłał nową paczkę.", "Nie odpowiedział."], ["Kto zrobił nawilżacz?", "Szwagier.", "Brat.", "Sąsiad."]]},
  {id: "impreza", t: "Urodziny babci", p: [
    "Babcia kończy osiemdziesiąt lat i robi dużą {imprezę|impreza}. Przychodzą wszyscy {krewni|krewni}: {bratanek|bratanek} Piotr, {synowa|synowa} Ewa, mały {wnuk|wnuk} Kuba i stara {ciotka|ciocia / ciotka} Zofia.",
    "Ciotka Zofia jest {podejrzliwa|podejrzliwy} i nigdy się nie uśmiecha. Piotr jest {arogancki|arogancki} i mówi tylko o swoim nowym samochodzie. Ewa jest {cierpliwa|cierpliwy}, więc słucha go cały {wieczór|wieczór}. A Kuba {rzuca piłką|rzucać piłką} i trafia w tort!",
    "Nikt nic nie mówi. Babcia patrzy na tort, bierze łyżkę, próbuje i mówi: – {Niebo w gębie|niebo w gębie}! Wszyscy się śmieją, nawet ciotka Zofia. – Kuba jest bardzo {pomysłowy|pomysłowy} – mówi babcia."],
   q: [["Ile lat ma babcia?", "Osiemdziesiąt.", "Osiemnaście.", "Dziewięćdziesiąt."], ["O czym mówi Piotr?", "O samochodzie.", "O pracy.", "O torcie."], ["Kto trafił piłką w tort?", "Kuba.", "Piotr.", "Ewa."], ["Jaki jest tort?", "Bardzo smaczny.", "Niedobry.", "Za mały."]]},
  {id: "plac", t: "Na placu zabaw", p: [
    "Na {placu zabaw|plac zabaw} jest {huśtawka|huśtawka} i wysoka {zjeżdżalnia|zjeżdżalnia}. Dziewczynka w {niebieskiej|niebieski} {sukience|sukienka} stoi obok i nie chce się bawić. – {Dlaczego|dlaczego?} jesteś {smutna|smutny}? – pyta chłopiec.",
    "– {Obawiam się|obawiać się} tej zjeżdżalni. – To {łatwe|łatwy}! – mówi chłopiec. – Dla ciebie łatwe, dla mnie {trudne|trudny}. Obok przechodzi {kogut|kogut} pana ogrodnika i głośno krzyczy, jakby też się bał.",
    "Nagle nad parkiem pojawia się {tęcza|tęcza}. – Z góry lepiej ją widać – mówi chłopiec. Dziewczynka myśli {chwilę|chwila}, wchodzi na górę i {zapomina|zapominać} o strachu. Zjeżdża {wiele razy|wiele razy}, aż robi się {późno|późno}."],
   q: [["Czego boi się dziewczynka?", "Zjeżdżalni.", "Koguta.", "Huśtawki."], ["Co pojawia się nad parkiem?", "Tęcza.", "Księżyc.", "Samolot."], ["Skąd lepiej widać tęczę?", "Z góry.", "Z domu.", "Z huśtawki."], ["Ile razy zjeżdża dziewczynka?", "Wiele razy.", "Raz.", "Ani razu."]]}
];
// слова для короткої перевірки після текстів з уроків
const OLD_KEYS = {
  weekend: ["następnie", "wolny czas", "odpoczywać", "spacerować", "sprzątać", "wieczorem", "po południu", "śniadanie"],
  rodzina: ["świetnie", "przynajmniej", "rodzeństwo", "rodzice", "wakacje", "język", "trudny", "często"],
  granatowy: ["kojarzyć się", "opisać", "fale", "pochodzić od", "dopiero", "pasować do", "marynarz", "starożytny", "ciekawy"]
};
