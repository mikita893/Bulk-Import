'use strict';
// Each conversation has an opening, an optional question and two lasting decisions.
// The short keys are stored in format-10 saves. Keep them stable across translations.
const NULL_CREW = {
  lyra: {
    name: 'Lyra Voss',
    role: 'Architektka systemów Żniwiarzy',
    station: 'Laboratorium danych',
  },
  kael: { name: 'Kael Drake', role: 'Audytor i łowca anomalii', station: 'Warsztat zbrojowni' },
};
function nullScene(id, who, act, title, mood, opening, question, answer, choices) {
  return { id, who, act, title, mood, opening, question, answer, choices };
}
// A choice consists of the commander's line, the answer, trust and affection.
const NULL_SCENES = [
  nullScene(
    'record',
    'lyra',
    1,
    'Kto wystawił przepustkę?',
    'irony',
    'Na liście koi mam numer siedem. Na planie jest sześć. Jeśli zaraz przyjdziecie rozebrać ścianę, uprzedźcie. Trzymam tam kubek.',
    'Terminal twierdzi, że nikt cię nie przyjął. Skąd masz kubek?',
    'Z mesy. Kucharz pamięta, że nalał dwie kawy. Nie pamięta, komu podał drugą. To trochę gorsze od pomyłki w papierach.',
    [
      [
        'Zostaw kubek. Wpiszę cię pod twoim imieniem.',
        'Lyra Voss. Proszę zapisać obie części. Ostatnio zostały po mnie tylko inicjały.',
        6,
        6,
      ],
      [
        'Dopóki nie sprawdzę wpisu, ograniczę dostęp.',
        'Rozsądne. Tylko zamknij terminal, nie drzwi do mesy.',
        -3,
        1,
      ],
    ],
  ),
  nullScene(
    'eraser',
    'lyra',
    1,
    'Błąd, który oddychał',
    'unease',
    'Na moim pierwszym dyżurze skasowałam dwa identyczne adresy. Wieczorem przyszła kobieta po list do brata. Adres mieli ten sam. Brata miała jednego.',
    'Dało się go przywrócić?',
    'List tak. Brat zmienił nazwisko, żeby już nigdy go nie znaleźli. Od tamtej pory kopert nie otwieram bez pozwolenia.',
    [
      [
        'Pokaż mi, jak rozpoznajesz człowieka za rekordem.',
        'Patrzę w rubrykę, której nie potrzebuje urząd. Tu wpisał: dzwonić dwa razy, matka słabo słyszy.',
        5,
        3,
      ],
      [
        'Potrzebuję przede wszystkim szybkiego narzędzia.',
        'W takim razie zwróć się do komputera. On jeszcze nie nauczył się odmawiać.',
        -14,
        -9,
      ],
    ],
  ),
  nullScene(
    'kettle',
    'lyra',
    1,
    'Czajnik w kwarantannie',
    'irony',
    'Czajnik zażądał dostępu do dokumentacji medycznej. Chce wiedzieć, czy mogę pić kawę. Dajesz takim urządzeniom broń?',
    'Co mu odpowiedziałaś?',
    'Że herbatę parzy na własną odpowiedzialność. Obraził się i zagotował dokładnie pół filiżanki.',
    [
      [
        'Podzielmy tę połowę.',
        'Podział będzie nierówny. Jestem tu jedyną osobą z suwmiarką.',
        2,
        7,
      ],
      [
        'Odłączymy mu czytnik kart.',
        'Zostaw grzałkę. Niech chociaż jedno urządzenie wie, po co powstało.',
        3,
        1,
      ],
    ],
  ),
  nullScene(
    'signature',
    'lyra',
    2,
    'Podpis pod wymazem',
    'anger',
    'Kael ma mój podpis pod listą kolonii. Jest prawdziwy. Podpisałam zgodę na usuwanie pustych adresów. Kolumnę z liczbą mieszkańców dołączono później.',
    'W którym momencie wiedziałaś, co robi NULL?',
    'Trzeciej nocy. Transmisja z kolonii urwała się w połowie kołysanki. Następnego dnia podpisałam jeszcze jeden raport. Tego podpisu nie tłumaczę.',
    [
      [
        'W protokole zapiszę także tę trzecią noc.',
        'Tak. Nie znoś mi tego ciężaru tylko po to, żeby łatwiej było ze mną pracować.',
        -5,
        6,
      ],
      [
        'Ukryję ten raport przed Kaelem.',
        'Ulżyło mi. To kiepski powód, żeby na zawsze zamykać szufladę.',
        6,
        -2,
      ],
    ],
  ),
  nullScene(
    'seat',
    'lyra',
    2,
    'Puste miejsce w mesie',
    'sad',
    'Kael odsuwa krzesło, zanim wejdę. W szkoleniu nazywali to izolacją skażonego węzła. Przy stole brzmi po prostu jak szuranie.',
    'Chcesz, żebym posadził was przy jednym stole?',
    'Chcę móc usiąść, a potem sama zdecydować, czy do niego podejdę. Przestawianie ludzi naprawdę było moją specjalnością.',
    [
      ['Zostawię wam wybór.', 'W takim razie jutro spróbuję sama przynieść mu kawę.', 5, 6],
      [
        'Na odprawie macie siedzieć razem.',
        'Będą dwa krzesła i dwoje bardzo uprzejmych obcych.',
        -7,
        -3,
      ],
    ],
  ),
  nullScene(
    'names',
    'lyra',
    2,
    'Próba głosu',
    'trust',
    'Zapamiętałam siedem imion z kolonii Eren. W archiwum będą ich tysiące. Siedem potrafię powiedzieć bez zaglądania do ekranu.',
    'Jak miała na imię kobieta od kołysanki?',
    'Mira. Dziecko wołało ją po imieniu, kiedy myślało, że nikt nie słucha. To wystarczyło, żeby algorytm uznał ją za duplikat.',
    [
      [
        'Zaczniemy rejestr od Miry.',
        'Dobrze. Nad nazwami następnych rubryk zastanowimy się później.',
        5,
        4,
      ],
      [
        'Potrzebuję sum kontrolnych. Imiona później.',
        'Później to bardzo pojemny grób, komandorze.',
        -10,
        -9,
      ],
    ],
  ),
  nullScene(
    'door',
    'lyra',
    3,
    'Drzwi bez klamki',
    'unease',
    'Archiwum ma wejście dla pracowników i drugie dla kopii zapasowych. Obie bramki rozpoznają moją twarz. Nie zamawiałam takiej funkcji.',
    'Którego wejścia użyłabyś sama?',
    'Służbowego. Lubię przynajmniej udawać, że mogę złożyć wypowiedzenie.',
    [
      [
        'To ty zdecydujesz, które drzwi otworzymy.',
        'Od dawna nikt nie zostawił mi klucza po mojej stronie.',
        5,
        6,
      ],
      [
        'Zostaw klucz. Będę nim dysponować.',
        'Czyli wracamy do czasów, gdy byłam urządzeniem peryferyjnym.',
        -12,
        -6,
      ],
    ],
  ),
  nullScene(
    'copy',
    'lyra',
    4,
    'Siedem sekund różnicy',
    'sad',
    'Zegar na nagraniu mojej śmierci spieszy się o siedem sekund. Najbardziej boli mnie to, że pierwszym odruchem była chęć naprawienia zegara.',
    'Co pamiętasz po ostatniej klatce?',
    'Smak pomarańczy w mesie. Na stacji nie było pomarańczy. Czy wspomnienie musi być stare, żeby mogło być moje?',
    [
      [
        'Tego poranka nikt za ciebie nie przeżył.',
        'Właśnie. Zostawię siedem sekund w spokoju. Mam własny zegar do nastawienia.',
        6,
        8,
      ],
      [
        'Musimy ustalić, która z was jest prawdziwa.',
        'Spróbuj zacząć od pytania, która z nas siedzi teraz naprzeciwko.',
        -8,
        -4,
      ],
    ],
  ),
  nullScene(
    'fork',
    'lyra',
    4,
    'Drugi kanał',
    'trust',
    'Na taśmie są dwa oddechy. Mój i bardzo cichy, zaraz za nim. Nigdy nie słyszałam, żeby kopia zapasowa nabierała powietrza.',
    'Możemy je rozdzielić?',
    'Zapis i instrukcja wymazu mają różne klucze. Gdyby rdzeń dostał oba podpisy osobno, nie musiałby usuwać osoby razem z protokołem.',
    [
      [
        'Zachowaj własny podpis. Przyjdę po zgodę.',
        'Dam ci częstotliwość. Podpis zostaje przy mnie aż do końca.',
        7,
        4,
      ],
      [
        'Zdeponuj podpis w sejfie kapitana.',
        'Sejf dostanie kopertę. W środku będzie moja pisemna odmowa.',
        -14,
        -6,
      ],
    ],
  ),
  nullScene(
    'balcony',
    'lyra',
    4,
    'Grawitacja dla dwojga',
    'trust',
    'Wyłączyłam przyciąganie nad jednym centymetrem stołu. Zobacz, jak okruch zwleka, zanim spadnie. Lubię rzeczy, które mają sekundę na namysł.',
    'Zaprosiłaś mnie tu dla okrucha?',
    'Nie. Ale od czegoś trzeba zacząć. Przy tobie coraz rzadziej nasłuchuję mechanizmu drzwi.',
    [
      [
        'Zostanę, dopóki sama nie zechcesz wrócić.',
        'Odsuń filiżankę. Zrobiło się miejsce na twoją rękę.',
        4,
        12,
      ],
      [
        'Lubię te nasze rozmowy. Chcę być twoim przyjacielem.',
        'To też jest miejsce przy stole. I też je dla ciebie trzymałam.',
        7,
        5,
      ],
    ],
  ),
  nullScene(
    'will',
    'lyra',
    5,
    'Kartka bez kopii',
    'unease',
    'Napisałam instrukcję na papierze. Rdzeń zna wszystkie moje hasła, ale nie odróżnia mojego pisma od wykresu trzęsienia ziemi.',
    'Co jest w ostatnim zdaniu?',
    'Jeśli zacznę powtarzać słowa Administratora, zapytaj o pomarańczę. Chcę mieć chwilę, żeby spróbować odpowiedzieć.',
    [
      [
        'Obiecuję, że najpierw zapytam.',
        'W takim razie nie muszę już robić kopii tej kartki.',
        5,
        7,
      ],
      [
        'W rdzeniu nie będę ryzykować wahania.',
        'Wiem. Papier jest lekki. I tak zabiorę go ze sobą.',
        -7,
        -4,
      ],
    ],
  ),
  nullScene(
    'morning',
    'lyra',
    6,
    'Rzeczy do zrobienia jutro',
    'trust',
    'Po raz pierwszy od dawna wpisałam coś do kalendarza na przyszły tydzień. Kupić pomarańcze. Potem uznałam, że to zbyt ambitny plan i dopisałam: dwie.',
    'Dlaczego akurat dwie?',
    'Jedną zapamiętam. Z drugiej zrobię sok. Chcę wreszcie wiedzieć, czy pamięć dobrze oddaje smak.',
    [
      [
        'Na pierwszej stacji poszukamy targu.',
        'Zejdę na ląd. Wezmę własne pieniądze i będę się nieskutecznie targować.',
        4,
        6,
      ],
      [
        'Dopisz mi dyżur. Chcę usłyszeć werdykt.',
        'Zanotowane. Będziesz pierwszym recenzentem pomarańczy w tej flocie.',
        3,
        4,
      ],
    ],
  ),
  nullScene(
    'warrant',
    'kael',
    2,
    'Nakaz zatrzymania',
    'anger',
    'Znam kobietę w laboratorium. Nosiłem jej zdjęcie przy sercu. Z drugiej strony kartki była stawka za wykonanie zlecenia.',
    'Dlaczego zdjęcie wciąż nosisz?',
    'Żeby sprawdzać, czy rozpoznaję twarz. Wczoraj pamiętałem też kurtkę. Dziś wiem o kurtce tylko dlatego, że to zapisałem.',
    [
      [
        'Oddaj broń do depozytu. Zdjęcie zachowaj.',
        'Uczciwy podział. Karabin mniej mi powie o tym, co zrobiłem.',
        4,
        5,
      ],
      [
        'Masz ją obserwować. O każdym kroku melduj mnie.',
        'Nazywałem to kiedyś pracą. Źle się skończyło.',
        -7,
        -4,
      ],
    ],
  ),
  nullScene(
    'permission',
    'kael',
    2,
    'Uprawnienia służbowe',
    'irony',
    'Miałem uprawnienia do własnej egzekucji. Formularz wymagał podpisu po wykonaniu usługi. Nikt nie widział w tym problemu.',
    'Złożyłeś reklamację?',
    'Tak. Przypisano ją wykonawcy. Miałem sporo pracy, zanim udało mi się nie wykonać samego siebie.',
    [
      [
        'Tu możesz odmówić rozkazu na głos.',
        'Sprawdzę przy najbliższym poleceniu mycia filtrów.',
        4,
        5,
      ],
      [
        'Pokaż formularz. Chcę go wywiesić w mesie.',
        'Zasłoń numer pracownika. Nie chcę, żeby wrócił mój zaległy urlop.',
        2,
        4,
      ],
    ],
  ),
  nullScene(
    'rifle',
    'kael',
    2,
    'Rysa na kolbie',
    'unease',
    'Ta rysa nie jest od walki. Wbiłem kolbę między drzwi windy. Ktoś wyciągał ze środka nosze. Nie pamiętam, kto na nich leżał.',
    'Co pamiętają twoje dłonie?',
    'Prawa szuka zwalniacza drzwi. Lewa trzyma człowieka za nadgarstek. Szkolenie tego nie obejmowało.',
    [
      [
        'Zapiszmy osobno odruch i domysł.',
        'Wreszcie protokół, pod którym odważę się podpisać.',
        6,
        2,
      ],
      [
        'To dowód, że od początku ją śledziłeś.',
        'Jeśli wyrok już zapadł, po co ci moje zeznania?',
        -13,
        -8,
      ],
    ],
  ),
  nullScene(
    'order',
    'kael',
    2,
    'Nieoddany strzał',
    'sad',
    'Miałem czysty strzał. Odłożyłem broń, zanim dostałem odwołanie rozkazu. W aktach kolejność jest odwrotna.',
    'Komu służy taka zamiana?',
    'Jeżeli rozkaz był pierwszy, zostaję posłusznym urzędnikiem. Jeżeli drugi, muszę sam sobie wytłumaczyć, czemu nie strzeliłem.',
    [
      [
        'Wpiszę obie wersje do jawnego protokołu.',
        'Tymczasowo stajesz się najmniej wygodnym świadkiem. To komplement.',
        -4,
        6,
      ],
      [
        'Ukryjmy twoją wersję, dopóki sprawa nie ucichnie.',
        'Łatwiej tak zasnąć. Trudniej rano spojrzeć na kartkę.',
        5,
        -2,
      ],
    ],
  ),
  nullScene(
    'boots',
    'kael',
    2,
    'Para butów pod grodzią',
    'irony',
    'Na audytorskim okręcie wystawialiśmy buty przed kajutę na znak, że śpimy. Pewien admirał przespał w ten sposób pół wojny.',
    'A twoje buty?',
    'Zawsze w środku. W każdej chwili chciałem móc odejść. Dzisiaj pierwszy raz suszę je na korytarzu.',
    [
      [
        'Zostawię ci miejsce przy suszarce.',
        'To najbardziej wiarygodna oferta stałego stanowiska, jaką dostałem.',
        3,
        6,
      ],
      ['Tu każdy stawia buty, gdzie chce.', 'Brzmi jak anarchia. Chyba się przyzwyczaję.', 2, 3],
    ],
  ),
  nullScene(
    'blind',
    'kael',
    3,
    'Martwy kąt',
    'unease',
    'Mechaniczne oko archiwizuje wszystko poza jedną sekundą na godzinę. Ktoś zostawił mi bardzo małe okno prywatności.',
    'Co robisz w tej sekundzie?',
    'Mrugam drugim okiem. Przez chwilę mam pewność, że nikt za mnie nie patrzy.',
    [
      [
        'Wyłączymy także rejestr w warsztacie.',
        'Zostaw światło nad wyjściem. Chcę móc sam sprawdzić, kto wchodzi.',
        5,
        6,
      ],
      [
        'Potrzebuję pełnego obrazu z obu kamer.',
        'W takim razie nagraj też to: nie zgadzam się.',
        -16,
        -9,
      ],
    ],
  ),
  nullScene(
    'plate',
    'kael',
    3,
    'Blacha z nazwiskami',
    'sad',
    'W archiwum szukaj wygiętej blachy. Załoga wybijała na niej nazwiska, gdy komputer przestał przyjmować meldunki z kolonii.',
    'Jest tam ktoś, kogo znałeś?',
    'Sela Drake. Siostra. To imię pamiętam. Tego, czy ją stamtąd zabrałem, już nie.',
    [
      [
        'Przywieziemy odbitkę całej listy.',
        'Dobrze. Sela by mnie zabiła, gdybym wyciął tylko jej kawałek.',
        6,
        5,
      ],
      [
        'Najpierw szukamy danych operacyjnych.',
        'Blacha jest w śluzie. Sam po nią wrócę, jeśli będzie trzeba.',
        -6,
        -3,
      ],
    ],
  ),
  nullScene(
    'consent',
    'kael',
    4,
    'Podpis własną ręką',
    'sad',
    'Na formularzu wymazu został tłusty ślad. Zawsze jadłem prawą ręką, a pisałem lewą. Nawet tego nie potrafię podważyć.',
    'Przed kim chciałeś ukryć współrzędne Lyry?',
    'Przede mną. Wiedziałem, że jeśli mnie złapią, nie wytrzymam przesłuchania. Oddałem też kilka dobrych lat. Nikt ich nie odliczył.',
    [
      [
        'Na wraku ostatnie słowo będzie twoje.',
        'Zapamiętam tę obietnicę. Tym razem także na papierze.',
        7,
        5,
      ],
      [
        'Ja ocenię, ile wspomnień udźwigniesz.',
        'Jak lekarz, który już przed badaniem wypełnił kartę wypisu.',
        -14,
        -8,
      ],
    ],
  ),
  nullScene(
    'dance',
    'kael',
    4,
    'Trzy kroki w prawo',
    'trust',
    'Mam w nodze serwomotor z orkiestry wojskowej. Podobno umie walca. Do tej pory pokazywałem ci tylko marsz pogrzebowy.',
    'To zaproszenie?',
    'Na trzy kroki. Przy czwartym będziesz już wiedzieć, że to ja fałszuję, nie silnik.',
    [
      [
        'Podaj mi rękę. Spróbujmy bez liczenia.',
        'Tylko pomińmy obrót. Chciałbym wciąż widzieć twoją twarz.',
        4,
        12,
      ],
      [
        'Zagram wam rytm na skrzyni z narzędziami.',
        'Brak talentu muzycznego to tutaj warunek przyjęcia do zespołu.',
        6,
        5,
      ],
    ],
  ),
  nullScene(
    'blank',
    'kael',
    4,
    'Koperta dla mnie',
    'unease',
    'Zaadresowałem list do siebie sprzed wymazu. Same pytania. Na końcu napisałem, że nie musi odpowiadać na wszystkie.',
    'Które pytanie zostawiłeś na koniec?',
    'Czy Lyra chciała być ratowana właśnie tak. Bałem się usłyszeć odpowiedź, więc zapytałem niewłaściwego adresata.',
    [
      [
        'Zanieś jej pustą kartkę. Niech odpowie po swojemu.',
        'Wezmę też ołówek. Zawsze zapominam, że ludzie nie są terminalami.',
        6,
        4,
      ],
      [
        'Przeczytamy jej list razem na odprawie.',
        'Nie. Niektóre odpowiedzi giną przy świadkach.',
        -8,
        -5,
      ],
    ],
  ),
  nullScene(
    'home',
    'kael',
    5,
    'Adres powrotny',
    'trust',
    'Rdzeń ma mój dawny głos. Jeśli przez radio usłyszysz mnie bez tej paskudnej chrypki, poproś o hasło.',
    'Jakie będzie hasło?',
    'Nie będzie. Prawdziwy ja odmówi podawania hasła w otwartym kanale. A potem poprosi o herbatę.',
    [
      [
        'Postawię kubek przy radiu.',
        'Dwa. Maszynom też trzeba czasem dać powąchać, co tracą.',
        5,
        6,
      ],
      [
        'Zatrzymam transmisję przy pierwszej wątpliwości.',
        'Słusznie. Tylko zanim wyłączysz, daj mi dokończyć zdanie.',
        2,
        1,
      ],
    ],
  ),
  nullScene(
    'tool',
    'kael',
    6,
    'Pierwszy cywilny audyt',
    'irony',
    'Sprawdziłem narzędzia. Brakuje klucza trzynastki, ale po raz pierwszy w życiu nie zamierzam nikogo przesłuchiwać.',
    'Skąd ta pewność?',
    'Sam pożyczyłem. Sam zapomniałem oddać. Piękne uczucie, ponosić odpowiedzialność za tak niedużą katastrofę.',
    [
      [
        'Oddaj po śniadaniu. Masz wolny wieczór.',
        'Wpiszę do dziennika: polecenie wykonane z przyjemnością.',
        4,
        6,
      ],
      [
        'Wystaw kluczowi list gończy.',
        'Dopiero po obiedzie. Nie chcę mu psuć pierwszego dnia wolności.',
        2,
        4,
      ],
    ],
  ),
];
// Station, act window, ambient exchange, then the optional intervention and its consequence.
const NULL_EVENTS = [
  {
    id: 'argument',
    title: 'Kłótnia w laboratorium',
    room: 'lab',
    min: 2,
    max: 3,
    lines: [
      ['kael', 'Tę samą kreskę stawiałaś pod rozkazami wymazu. Poznałbym ją nawet bez oka.'],
      ['lyra', 'A ja poznałabym twój karabin. Dziwne, że karabin pamiętam, a ciebie nie.'],
    ],
    options: [
      [
        'lyra',
        'Kael, pozwól jej skończyć.',
        'Widzisz? Da się odłożyć broń bez podpisywania protokołu.',
        4,
        -4,
      ],
      [
        'kael',
        'Lyro, pokaż mu oryginał.',
        'Nareszcie papier, na którym jest też odwrotna strona.',
        -4,
        4,
      ],
    ],
  },
  {
    id: 'solder',
    title: 'Nocna naprawa',
    room: 'lab',
    min: 2,
    max: 4,
    lines: [
      ['lyra', 'Kto przelutował gniazdo? To nie moje spoiwo.'],
      [
        'kael',
        'Twoje spoiwo wyparowało razem z terminalem. Nie wpisuj mojego nazwiska na obudowie.',
      ],
    ],
    options: [
      [
        'kael',
        'Zachowam to dla siebie.',
        'Dobrze. Chciałem, żeby rano miała gdzie pracować.',
        1,
        4,
      ],
      [
        'lyra',
        'Powiedz mu, że zauważyłaś.',
        'Dzięki, Kael. Następnym razem przyniosę ci lepsze spoiwo.',
        4,
        1,
      ],
    ],
  },
  {
    id: 'kettleAlarm',
    title: 'Alarm o filiżankę',
    room: 'mess',
    min: 3,
    max: 5,
    lines: [
      ['kael', 'System zgłosił próbę wyniesienia tajemnicy państwowej. Niosłem herbatę.'],
      ['lyra', 'Oznaczyłeś kubek jako ściśle parzony. Spójrz na etykietę.'],
      ['kael', 'W takim razie mleko musi mieć certyfikat dostępu.'],
    ],
    options: [
      [
        'lyra',
        'Postawcie trzeci kubek.',
        'Masz dopuszczenie do cukru. Jedna łyżeczka na audyt.',
        3,
        3,
      ],
    ],
  },
  {
    id: 'hologram',
    title: 'Ostatnia klatka',
    room: 'lab',
    min: 4,
    max: 5,
    lines: [
      ['lyra', 'To nagranie kończy się, kiedy zamykam oczy. Dlaczego operator nie odkłada kamery?'],
      ['kael', 'Bo operator trzyma cię za rękę. Kamera jest w jego oku.'],
    ],
    options: [
      [
        'lyra',
        'Wyłącz projekcję, kiedy zechcesz.',
        'Już. Chcę przez chwilę popatrzeć na własne dłonie.',
        4,
        1,
      ],
      ['kael', 'Oznacz klatkę w dzienniku.', 'Zrobię odbitkę. Taśmę zostawiam jej.', -2, 3],
    ],
  },
  {
    id: 'emptyLab',
    title: 'Kartka przy pustym stanowisku',
    room: 'mess',
    min: 4,
    max: 5,
    lines: [
      ['kael', 'Zostawiła kartkę: Nie szukaj mnie. Tym razem to ja muszę znaleźć oryginał.'],
      ['lyra', 'Słyszę cię z ambulatorium. Przyszłam porównać blizny. Daj mi jeszcze chwilę.'],
    ],
    options: [
      [
        'lyra',
        'Poczekamy na korytarzu.',
        'Dobrze jest wyjść i wiedzieć, że ktoś siedzi po drugiej stronie.',
        5,
        2,
      ],
      [
        'kael',
        'Zamelduj tylko, czy jest bezpieczna.',
        'Odpowiada przez ścianę. Tyle wystarczy.',
        1,
        3,
      ],
    ],
  },
  {
    id: 'lapse',
    title: 'Awaria pamięci',
    room: 'shop',
    min: 4,
    max: 5,
    lines: [
      ['kael', 'Stój. Nie znam tego munduru. Na którym jesteśmy okręcie?'],
      ['lyra', 'Na naszym. Odłóż klucz. Ściskasz go tak mocno, jakby miał spust.'],
    ],
    options: [
      [
        'kael',
        'Jestem obok. Policzmy narzędzia.',
        'Osiem. Dziewięć, jeśli liczyć moją głowę. Już wiem, gdzie jestem.',
        2,
        5,
      ],
      [
        'lyra',
        'Pokaż mu numer okrętu na grodzi.',
        'Niech go sam odczyta. Własny głos pomaga bardziej niż mój.',
        3,
        1,
      ],
    ],
  },
  {
    id: 'truce',
    title: 'Ciche pojednanie',
    room: 'mess',
    min: 5,
    max: 5,
    lines: [
      ['lyra', 'Przesunąłeś krzesło. Tym razem w moją stronę.'],
      ['kael', 'Przeciąg. Bardzo precyzyjny, miejscowy przeciąg.'],
    ],
    options: [
      ['lyra', 'Zostawię wam stół.', 'Dziękuję. Chyba właśnie uczymy się siedzieć w ciszy.', 4, 4],
    ],
  },
  {
    id: 'lastWatch',
    title: 'Ostatnia wachta',
    room: 'shop',
    min: 5,
    max: 5,
    lines: [
      ['kael', 'Jeśli jedno z nas nie wróci, drugie odda kubki do mesy.'],
      ['lyra', 'Nie podpiszę takiej umowy. Zostawimy je na stole i najwyżej herbata wystygnie.'],
    ],
    options: [
      [
        'kael',
        'Po powrocie sam zaparzę świeżą.',
        'Słyszałaś? Mamy świadka i człowieka od zmywania.',
        3,
        4,
      ],
      [
        'lyra',
        'Czego potrzebujecie ode mnie w rdzeniu?',
        'Wysłuchaj nas osobno, nawet jeśli usłyszysz jeden głos.',
        4,
        2,
      ],
    ],
  },
];
const NULL_LINES = {
  arrival: [
    ['ship', 'Wykryto dodatkowego członka załogi. Rekord istnieje, ale nigdy go nie utworzono.'],
    ['lyra', 'To akurat bardzo typowe dla waszej infrastruktury. Pokażesz mi laboratorium?'],
  ],
  accusation: [
    ['kael', 'Widzę architektkę Żniwiarzy. Zlecenie kazało ją zabić. Kto je odwołał?'],
    [
      'lyra',
      'W twoim oku widzę odbicie mojej twarzy. W swojej pamięci nie widzę twojej. Sprawdźmy choć raz obie wersje.',
    ],
  ],
  archive: [
    [
      'lyra',
      'Słyszysz dwa oddechy? Obraz na taśmie umiera. Ja wciąż mówię do ciebie. Zostaw tę różnicę w raporcie.',
    ],
  ],
  rollback: [
    [
      'kael',
      'To ja podpisałem zgodę. Wyrwałem sobie adres Lyry z pamięci, zanim oni zdążyli go ze mnie wydobyć.',
    ],
  ],
  zero: [
    [
      'ship',
      'Administrator Zero skreślił ostatni błąd składni. Teraz skreśla mieszkańców. Rdzeń żąda jednego podpisu pod dwoma wyrokami.',
    ],
  ],
  A: [
    ['lyra', 'Mira wróciła do spisu. Przy jej nazwisku jest teraz miejsce na odpowiedź.'],
    ['kael', 'Dwa krzesła przy jednym stole. Zostaję do śniadania.'],
  ],
  B: [
    [
      'ship',
      'Ostatni sygnał zatrzymał wymaz. W mesie zostało jedno puste krzesło. Na pulpicie czeka niedokończony list.',
    ],
  ],
  C: [
    [
      'ship',
      'Ktoś odpiął nadajnik załogi i podał Zeru dawny klucz. Kolonie ocalały, ale za śluzą ucichł znajomy głos.',
    ],
  ],
  D: [
    [
      'lyra',
      'Rdzeń oddał mi moje imię. Polecenie wymazu zostało na taśmie. Tym razem mogę ją po prostu wyłączyć.',
    ],
    [
      'kael',
      'Nie proszę o czystą kartę. Wystarczy, że na tej, którą mam, mogę sam napisać następne zdanie.',
    ],
  ],
};
const NULL_CONTEXT = {
  lyra: {
    grief:
      'Klucz Kaela wciąż leży w laboratorium. Nauczył mnie go używać lewą ręką. Dziś spróbowałam po raz pierwszy bez niego.',
    betrayal:
      'Nie usuwaj jego krzesła. Chcę pamiętać również to, że pozwoliliśmy mu stąd odejść tak samotnie.',
    public:
      'Kael przeczytał całą taśmę. Bałam się tej chwili. Teraz przynajmniej wiem, na co naprawdę odpowiadam.',
    sealed: 'Obiecałeś schować raport. Kael zauważył lukę. Milczenie też zostawia ślad.',
    conflict:
      'Słyszałam, za kim się opowiedziano. Podpiszę własne zeznanie, nawet jeśli będę tu jedynym świadkiem.',
    respected:
      'Pamiętam, kto zostawił klucz po mojej stronie. Dlatego nadal przychodzę do laboratorium.',
    low: 'Zostaw wiadomość na pulpicie. Zanim odpowiem, zrobię sobie kopię.',
    warm: 'Przesunęłam drugi stołek bliżej lampy. Wygodniej będzie czytać we dwoje.',
  },
  kael: {
    grief:
      'Lyra zostawiła mi przepis na kawę. Dwie strony obliczeń i jedno słowo na dole: spróbuj. Zrobiłem tak, jak chciała.',
    betrayal:
      'Umiałem śledzić ją po całej galaktyce. Nie zauważyłem chwili, w której przestała uważać ten statek za dom.',
    broken:
      'Na wraku obiecałeś oddać mi wybór. Wiem, że chciałeś mnie chronić. Pamiętam też, że sam nie mogłem odpowiedzieć.',
    conflict: 'Wiesz, czyją wersję poparłeś. Daj mi najpierw powiedzieć swoją do końca.',
    all: 'Odzyskałem wszystkie nazwiska. Czytam po jednym przed snem. Na więcej na razie mnie nie stać.',
    sealed: 'Została zamknięta szuflada. Słyszę ją za każdym razem, gdy szukam jakiegoś imienia.',
    own: 'Sam wybrałem taśmę do odtworzenia. Pierwszy raz luka w pamięci ma moje własne granice.',
    low: 'Porozmawiam stąd. Przy drzwiach lepiej słyszę własne myśli.',
    warm: 'Zostawiłem drugi kubek. W razie gdyby twoja wachta skończyła się wcześniej.',
  },
};
const NULL_ENDINGS = { A: 'Ocalenie', B: 'Poświęcenie', C: 'Zdrada', D: 'Prawda' };
const NULL_ROMANCE = {
  lyra: [
    'Tym razem oboje możemy zdecydować. Chcę spróbować.',
    'Lubię rozmawiać na własnych warunkach. Na to dzisiaj nie jestem gotowa.',
  ],
  kael: [
    'Tak. Zostań po wachcie. Dzisiaj za drzwiami zostawię oba buty.',
    'Nie chcę składać obietnicy, zanim będę wiedział, które wspomnienia należą do mnie.',
  ],
};
function nullVoiceLines() {
  const lines = [];
  for (const scene of NULL_SCENES) {
    lines.push([scene.who, scene.opening], ['hero', scene.question], [scene.who, scene.answer]);
    for (const [text, reply] of scene.choices) lines.push(['hero', text], [scene.who, reply]);
  }
  for (const event of NULL_EVENTS) {
    lines.push(...event.lines);
    for (const [who, text, reply] of event.options) lines.push(['hero', text], [who, reply]);
  }
  for (const part of Object.values(NULL_LINES)) lines.push(...part);
  for (const [who, context] of Object.entries(NULL_CONTEXT))
    for (const text of Object.values(context)) lines.push([who, text]);
  for (const [who, replies] of Object.entries(NULL_ROMANCE))
    for (const text of replies) lines.push([who, text]);
  return lines;
}
if (typeof module !== 'undefined')
  module.exports = {
    NULL_CREW,
    NULL_SCENES,
    NULL_EVENTS,
    NULL_LINES,
    NULL_CONTEXT,
    NULL_ENDINGS,
    nullVoiceLines,
  };
