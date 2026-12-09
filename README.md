# Bulk Import: Wspólna Galaktyka — v32

Historia zmian: [CHANGELOG.md](CHANGELOG.md) — aktualizowana przy każdym nowym wydaniu, począwszy od v16.

**Jedna gra, jeden plik, dwa sposoby uruchomienia:** [Bulk-Import-v32.html](Bulk-Import-v32.html). Nowa wspólna gałąź: [`feature/bulk-import-unified-v13`](https://github.com/mikita893/Bulk-Import/tree/feature/bulk-import-unified-v13). Zawiera pełną kampanię 3D, kooperację, Salesforce kontra Excel i minigry **Bird Game 3**, **Gwintforce: Wojna rekordów**, **CSV Double**, **Sudoku**, **Metro Import 3D**, **Apex Souls 3D**, **Grand Theft CSV: Vice Import**, **Importic: Kolonia Legacy**, **Cellule Obscure** i **Bus Fever Party**. Wcześniejsze wydania HTML i gałęzie pozostają zachowane.

## Konsola gier

W menu głównym wybierz **Konsola** lub naciśnij klawisz pod **Esc**. Wpisz tajne hasło i zatwierdź Enterem. Możesz od razu wybrać kampanię albo dowolną z dziesięciu minigier. **Wróć do konsoli** otwiera ponownie listę. Po odświeżeniu strony konsola znowu poprosi o hasło.

Minigry korzystają ze swoich zapisów. Gwintforce w konsoli ma osobną talię i kolekcję nagród. Sam wybór gry pozostawia postęp jej poprzedniczek bez zmian. Na serwerze z aktywnym multiplayerem konsola umożliwia również utworzenie pokoju kooperacji lub VS.

## Bus Fever Party

W terminalu statku (E) wybierz **Rekreacja → Bus Fever Party** lub uruchom grę z konsoli. Kliknij albo dotknij pojazdu. Musi mieć wolną drogę do krawędzi w kierunku strzałki. Litera i kolor wskazują linię. Samochód zabiera 3 osoby, autobus 5. Pasażerowie wsiadają od lewej. Pełny pojazd zwalnia zatokę.

Masz trzy zatoki. Raz na planszę **Zapełnij pierwszy** przepuszcza pasażerów pierwszego zaparkowanego pojazdu. Od poziomu 4 przycisk **VIP** przenosi wybrany pojazd do dodatkowej zatoki nawet z zablokowanego miejsca. Możesz cofać ruchy i powtarzać odblokowane poziomy. Gra zapisuje postęp osobno w tej przeglądarce.

## Protokół NULL

Po ukończeniu Sandbox-7 spotkasz Lyrę Voss w laboratorium. Po Archiwum Protean do warsztatu trafi Kael Drake. Podejdź do postaci i naciśnij **F**. Znak nad głową oznacza nowy temat. Na mapie **M** i w terminalu znajdziesz dziennik NULL z celem kolejnej wyprawy. Podczas rozmów w tle możesz podejść i nacisnąć **E**, żeby zareagować.

Archiwum Usuniętych, Rollback Sumienia i FINAL_FINAL_REAL_v7 mają własne mapy, walki i decyzje. Na ich odblokowanie wpływają śledztwo oraz postęp pierwszych czterech operacji kampanii. Wyprawy są dostępne również po zwycięstwie nad Excelem. Terminale na miejscu obsługujesz klawiszem **E**. W dzienniku zostają decyzje dotyczące raportu i pamięci załogi.

## Pobierz HTML i graj lokalnie

Pobierz **Bulk-Import-v32.html** i otwórz go w przeglądarce z WebGL. Wystarcza ten jeden plik: kampania, Three.js, grafika, dźwięki, Bird Game 3, Gwintforce, CSV Double, Sudoku, Metro Import, Apex Souls, Vice Import, Importic, Cellule Obscure i Bus Fever Party są osadzone. Nie potrzebujesz serwera, połączenia z Internetem ani pozostałych plików repozytorium.

Menu automatycznie rozpoznaje uruchomienie z pliku. **Kampania solo działa offline; Bird Game 3, Bus Fever Party i Gwintforce uruchomisz w terminalu na statku; CSV Double otworzysz wewnątrz Bird Game 3, a Sudoku wewnątrz CSV Double. Kooperacja, VS oraz dołączanie do pokoju są wyszarzone.** Tryb lokalny nie otwiera WebSocketów i nie pobiera konfiguracji. Rekord minigry i kampania zapisują się w localStorage, jeżeli przeglądarka na to pozwala. Różne pliki mogą mieć odrębną pamięć: przed zmianą wydania wyeksportuj kampanię do JSON, a następnie ją zaimportuj.

## Publiczny link do solo — GitHub Pages

Graj w przeglądarce: **https://mikita893.github.io/Bulk-Import/**. Po publikacji gracze wchodzą bez logowania, konta i karty. Pełna instrukcja: [docs/GITHUB-PAGES.md](docs/GITHUB-PAGES.md).

`npm run build:client` aktualizuje też `docs/index.html`, więc kolejne pushe na gałąź gry publikują nowe wydanie pod tym samym linkiem. Dostępne są solo i wszystkie minigry, multi pozostaje wyszarzone. Postęp zapisuje się w przeglądarce pod stałym adresem. Przy przejściu z lokalnego pliku przenieś zapis eksportem/importem JSON. Przycisk nad grą pobiera aktualny oryginalny HTML. Alwaysdata nadal jest wstrzymane.

## Ten sam HTML na serwerze

Wymagany Node.js 20+, zalecany 22.

```sh
npm ci
npm start
```

Otwórz `http://localhost:3000`. Serwer udostępnia ten sam HTML; po udanym połączeniu dostępne są również kooperacja i VS. HTTP i WebSocket `/ws` korzystają z jednego portu, ustawianego przez `PORT`. Gospodarz tworzy pokój i przekazuje znajomym link lub kod.

- **Nowości v28:** Apex Souls: **V — parowanie**, **C — riposta / backstab**. Błękitny stożek oznacza końcówkę parowalnego cięcia; po sukcesie podejdź przed ogłuszonego wroga i użyj C. Podejście za plecy zwykłego strażnika daje backstab. Lord Legacy jest odporny na backstab, ale można parować jego cięcia; nova i pociski są nieparowalne. Krytyki kosztują wytrzymałość, mają własne animacje, dźwięki i podpowiedzi, również na telefonie. Zapisy bez zmian. Szczegóły: [DESIGN-v28.md](DESIGN-v28.md).

- **Nowości v27:** **Importic: Kolonia Legacy** — minigra RPG 3D w stylu klasycznych kolonii fantasy. Wejście z Vice Import: portal przy starcie albo przycisk w pauzie/ekranie wejścia; nie wymaga ukończenia misji miasta. Trzy frakcje, dialogi z portretami i przychylnością, ruda, handel, nauka za PN, zadania, walka, magia i boss kopalni. Postęp zapisuje się osobno, a powrót zachowuje zatrzymane miasto. Szczegóły: [DESIGN-v27.md](DESIGN-v27.md).

- **Nowości v26:** po pokonaniu Lorda Legacy w Apex Souls automatycznie otwiera się **Grand Theft CSV: Vice Import** — miasto 3D, chodzenie, samochód, Bulk Boost, ruch uliczny i pościg audytorów. Misja **Demolka duplikatów** wymaga samodzielnego pilotowania helikoptera, czterech zrzutów DELETE na dachy i lądowania w bazie. Są checkpointy, radio i jazda swobodna po historii. Starsze zwycięstwo w Apex Souls też odblokowuje przycisk wejścia. Sterowanie i zapis: [DESIGN-v26.md](DESIGN-v26.md).

- **Nowości v25:** Metro Import kończy się po zdobyciu **25 000 punktów**: każdy metr daje 1 pkt, każdy CSV +25 pkt. Zbieranie CSV skraca bieg do kilku minut; po osiągnięciu celu automatycznie otwiera się Apex Souls. Wcześniejszy rekord co najmniej 25 000 pkt także daje odblokowanie. Szczegóły: [DESIGN-v25.md](DESIGN-v25.md).

- **Nowości v24:** Metro Import ma metę na **30 000 m**, checkpointy co 5000 m i apteczki. Dopiero ukończenie całej trasy automatycznie odblokowuje **Apex Souls: Klątwa Legacy** — nową grę 3D z trzema lokacjami, walką na miecze, unikami, tarczą, ogniskami, rozwojem postaci i bossem w trzech fazach. Zapis odblokowania pozwala wracać bez ponownego biegu. Szczegóły i sterowanie: [DESIGN-v24.md](DESIGN-v24.md).

- **Nowości v23:** malowane portrety postaci na kartach Gwintforce, głos komandora i bogatsze efekty walki oraz zakupów. Po ukończeniu Sudoku automatycznie otwiera się **Metro Import 3D — Ucieczka przed Audytem**: bieg po trzech torach, skok, ślizg, pociągi, CSV i bonusy. Start biegu na ekranie minigry; powrót zachowuje ukończone Sudoku. Szczegóły: [DESIGN-v23.md](DESIGN-v23.md).

- **Polski dubbing (rozbudowany w v30):** 537 nagrań dialogów, odpowiedzi komandora, Lyry, Kaela i pozostałej załogi, Zwiastuna, Excela, hologramu Marca i wybranych komunikatów. Przycisk **DUBBING** na górnym pasku kampanii otwiera głośność, wyłącznik i odsłuch obsady. Kwestie można pomijać i powtarzać; tekst pozostaje widoczny. Nagrania są osadzone w HTML i działają offline, bez syntezy w przeglądarce ani serwera TTS. Szczegóły: [DESIGN-v22.md](DESIGN-v22.md).

- **Zmiany v21:** klikalne kafelki zbrojowni z pięcioma segmentami ulepszenia, ceną i stanem MAX; animowany chód, ataki i odrzut broni przeciwników oraz obrót postaci ze świetlnym śladem podczas uniku R. Szczegóły: [DESIGN-v21.md](DESIGN-v21.md).

- **Kampania solo 3D:** statek, proteańska załoga, rozmowy, relacje i romanse, zdrady, ulepszenia, apteczki, kolejne mapy, Zwiastun oraz obie formy finałowego Excela. Dotychczasowe mechaniki i zapisy pozostają zachowane.
- **Kooperacja, do 3 osób:** osobna kampania sześciu misji, wspólne kredyty i wyposażenie, ratowanie powalonych graczy oraz finał z pomocą hologramu Marca.
- **VS, 1v1 / 2v2 / 3v3:** równe podstawowe statystyki, różne umiejętności frakcji, symetryczna arena, odrodzenia i brak friendly fire. Salesforce: Apex i Permission Set. Excel: tabela przestawna i Ctrl+Z.
- **Bird Game 3:** leśna arena 3D inspirowana ekranami i żartami z mema. Wybierz gołębia, wronę, sowę, kolibra, kaczkę albo Opium Birda: różnią się modelem, statystykami i mocą Q. Opium Bird ma biały, postrzępiony model z maskowym dziobem, zamrażające dziobnięcie i Winter Release (lodowy oddech i aura). Po odmarznięciu boty mają 2 s odporności. Zbieraj CSV, dziob boty i dostarcz 8 rekordów do niebieskiego gniazda w 120 sekund. Masz trzy próby i limit trzech CSV w dziobie, sygnalizowany stałym komunikatem o pełnym dziobie. Jest tylko 12 CSV: sześć luźnych (także w powietrzu), trzy u botów i trzy w twoim gnieździe. Sroka wynosi po jednym CSV do Camp Cache. Pierwsze gniazdo z ośmioma plikami wygrywa. Pliki nie odrastają; odbierz je przeciwnikom lub z ich gniazda Camp Cache. Czerwony stożek uprzedza atak o 0,9–1,05 s i pozostaje skierowany w to samo miejsce, aby dało się uniknąć trafienia. Las, staw, gniazda, ptaki i portrety są proceduralne, bez pobierania assetów.

- **Gwintforce: Wojna rekordów:** lokalna karcianka przeciw Vaelowi, Syrze albo ExcelBotowi. Trzy rzędy, maksymalnie trzy rundy, pas, więzi, morale, szpiedzy, medycy, bohaterowie, pogoda, Keynote, podmiana i DELETE. Darmowa talia startowa liczy 20 kart. Nowe karty kupisz za kredyty w **Zbrojownia → Karty do Gwintforce**. Pierwsza wygrana z każdym rywalem daje unikalną kartę. W terminalu ułożysz talię (16–24 kart, minimum 12 jednostek). Nieobecny załogant nie zagra; ExcelBot jest zawsze dostępny. Kolekcja, talia i wygrane zapisują się z kampanią, także w JSON. Starsze zapisy otrzymują darmowy zestaw.

- **CSV Double — Ptasie duplikaty:** gra refleksu w Bird Game 3. Każda z 31 kart ma siedem symboli, a każda para dokładnie jeden wspólny. Klikaj symbol na swojej karcie, zanim zrobi to 1–3 botów. Pięć trudności, konfigurowalny czas botów, kara 1 / 1,5 / 2 s, dźwięki, pauza, trening bez botów i pełne wyniki. Błędne kliknięcie blokuje wszystkie odpowiedzi także po przejęciu karty przez bota. Wejście: **terminal E → Bird Game 3 → CSV Double · gra w symbole**. Powrót zachowuje tę samą ptasią arenę, a trwający mecz czeka na ręczne wznowienie. Ustawienia zapisują się osobno, bez zmiany zapisów kampanii. v19 zawiera też przygotowany multiplayer dla 2–4 osób: kod pokoju, gotowość, wspólny mecz, indywidualne kary i odzyskiwanie połączenia. Tryb pozostaje **wyłączony domyślnie**. Na GitHub Pages i w lokalnym HTML przyciski są wyszarzone. Jego uruchomienie będzie wymagało osobno włączonego serwera; same pushe niczego nie aktywują. Szczegóły: [DESIGN-v19.md](DESIGN-v19.md).

- **Sudoku — walidacja cyfr:** otwierane przyciskiem **Sudoku** wewnątrz CSV Double. Trzy poziomy plansz z jednym rozwiązaniem, cyfry 1–9, notatki, cofanie, sprawdzanie i podpowiedzi. Mysz, dotyk i klawiatura; czas zatrzymuje się przy pauzie i po ukończeniu planszy. Postęp Sudoku zapisuje się osobno w localStorage. Powrót przywraca ten sam ekran CSV Double, a rozpoczęta partia czeka na ręczne wznowienie. W aktywnym pokoju online przycisk Sudoku jest wyłączony. Szczegóły: [DESIGN-v20.md](DESIGN-v20.md).

Na zwykłej ścieżce kampanii Bird Game 3 jest dostępna w **głównym terminalu na statku**. Rozpocznij lub kontynuuj kampanię, podejdź do niebieskiego hologramu pośrodku statku, naciśnij **E** i wybierz **Rekreacja: Bird Game 3** albo **Rekreacja: Gwintforce / wojna rekordów**. Kampania zamraża się na czas rekreacji, a **Wróć do terminala** przywraca tę samą konsolę i pozycję postaci. Terminal zawiera także mapę misji, zbrojownię i zapis. Podczas walki jest niedostępny. Wyjście z kampanii do menu zapisuje postęp. Aktywny pokój multiplayer trzeba najpierw opuścić, aby zmienić tryb.

## Sterowanie i zapis

Kampania: WASD / strzałki — ruch, Shift — sprint, mysz — cel, LPM — ogień, Q — efekt masy, C — ZIPsert, spacja — przewrót w kierunku ruchu (również R), F — załoga, E — główny terminal, retranslator lub pomoc Marca, M — misje, U — ulepszenia, P — pauza.

Multiplayer: WASD, mysz i strzał; Q — atak, F — obrona, C / R — dash, E — reanimacja lub wsparcie. Menu nie zatrzymuje meczu pozostałych graczy.

Bird Game 3: WASD / strzałki — ruch; spacja — wzlot; Shift — sprint; J / LPM — atak stożkowy przed dziobem, B — zrzut jaja; Q — moc ptaka; C — unik; P / Escape — pauza; PPM z ruchem myszy — kamera. Na małym ekranie są przyciski dotykowe. Lot i sprint zużywają wytrzymałość; na wyczerpaniu ptak musi odpocząć. Utrata widoczności lub fokusu zatrzymuje mecz. Rekord i wybór ptaka zapisują się osobno; wynik starej minigry z v13 pozostaje w archiwum.

Metro Import 3D: **A/D lub ←/→** — zmiana toru; **W/↑/spacja** — skok; **S/↓** — ślizg lub szybkie opadanie; **P/Escape** — pauza. Telefon: gesty i przyciski ekranowe. Rekord zapisuje się osobno pod `bulk-import-metro-runner-v1`.

Format zapisu solo nadal ma numer **10** i klucz `bulk-import-omega-3d-v10`: numer wydania HTML jest od niego niezależny. Pozostają migracje i import JSON starszych kampanii, w tym v8/v9. Kooperacja zachowuje format **1** i klucz `bulk-import-coop-v11`, zgodny z multiplayer v11/v12. Restart hostingu usuwa pokoje w RAM; checkpoint JSON zachowuje misje i wyposażenie.

## Wydawanie następnych wersji

Źródła kampanii są w `campaign/`, menu i multiplayera w `multiplayer/`, minigier w `minigames/`, a Three.js z licencją MIT w `vendor/`. Każda następna zmiana gry otrzymuje nowy numer i nowy HTML. Równoległy branch [`dev/readable-source`](https://github.com/mikita893/Bulk-Import/tree/dev/readable-source) zawiera sformatowane źródła, komentarze i `DEVELOPMENT.md` z mapą modułów. Po kolejnych zmianach synchronizuj także tę gałąź, buduj ten sam numer wydania i sprawdzaj testy. Nie rozwijamy oddzielnego klienta solo oraz multiplayer.

Po zwiększeniu wersji w `package.json` uruchom:

```sh
npm run build:client
```

Przy każdym nowym wydaniu dodaj wpis na początku [CHANGELOG.md](CHANGELOG.md): numer, datę, link do nowego HTML, funkcje, poprawki i zgodność zapisów. Zachowuj wcześniejsze wpisy i synchronizuj changelog do gałęzi z czytelnymi źródłami. Przy udostępnianiu wersji dołączaj skrót zmian oraz linki do HTML i changeloga.

`release.cjs` ustala nazwę `Bulk-Import-vN.html`; ten sam numer trafia do UI, serwera Node, adaptera Cloudflare i przekierowania `index.html`. Budowanie nie czyta starszych wygenerowanych HTML. Poprzednie wydania pozostają w repozytorium.

## Hosting

**alwaysdata — publikacja obecnie wstrzymana na prośbę użytkownika.** Steruje tym `deploy/alwaysdata/settings.json` (`paused: true`); push aktualizuje repozytorium i testy, bez wysyłania gry na hosting. Powrót do publikowania nastąpi po wyraźnym wznowieniu prac nad wdrożeniem.

**alwaysdata Free — przygotowana automatyzacja:** gotowy workflow oraz instrukcja pierwszego podłączenia są w [ALWAYSDATA-SETUP.md](docs/ALWAYSDATA-SETUP.md). Po skonfigurowaniu danych w GitHub Secrets/Variables push na `feature/bulk-import-unified-v13` publikuje pełną grę pod stałym adresem. Bez danych dostępowych automat pomija publikację.

Przygotowano `Dockerfile`, `render.yaml` i adapter Cloudflare Workers z jednym Durable Object obsługującym wspólną pamięć pokojów. `npm run build:cloudflare` buduje aktualny wspólny HTML. `npm run dev:cloudflare` uruchamia lokalny adapter na porcie 8787; `npm run deploy:cloudflare` publikuje dopiero po zalogowaniu na własne konto.

Konfiguracja Codespaces automatycznie uruchamia grę przy wznowieniu środowiska. Do pierwszego utworzenia użyj obecnej gałęzi **feature/bulk-import-unified-v13**. Codzienny Start / Stop: [CODESPACES-START.md](docs/CODESPACES-START.md). Porównanie bezpłatnych hostingów: [HOSTING-MULTIPLAYER.md](docs/HOSTING-MULTIPLAYER.md). Żadnego nowego hostingu nie uruchomiono ani nie opublikowano automatycznie. Ochrona publicznego serwera wspólnym hasłem pozostaje osobnym, niewdrożonym jeszcze rozszerzeniem.

## Weryfikacja

```sh
npm test
npm run test:solo
npm run test:hosting
npm run test:browser
# Przy działającym lokalnym npm run dev:cloudflare:
npm run test:cloudflare
```

Testy przeglądarkowe wymagają Playwright i Chromium; nie są potrzebne do grania. Sprawdzają samodzielny HTML, wygaszone opcje sieciowe, pełną kampanię i JSON, arcade na statku, rekord, pauzę, widok mobilny i rzeczywiste połączenia multiplayer. W zarządzanym Chromium na tym środowisku polityka administratora blokuje adresy `file://`; wtedy test ładuje zawartość samodzielnego pliku w pustym dokumencie bez sieci. Nie zmienia zasad bezpieczeństwa przeglądarki. Format i timingi kampanii są dodatkowo sprawdzane z payloadu rzeczywiście osadzonego w nowym HTML.

Sudoku: [DESIGN-v20.md](DESIGN-v20.md). CSV Double multiplayer: [DESIGN-v19.md](DESIGN-v19.md). Opium Bird i reguły mrozu: [DESIGN-v18.md](DESIGN-v18.md). CSV Double i zagnieżdżona rekreacja: [DESIGN-v17.md](DESIGN-v17.md). Karcianka i poprawki ptasiej areny: [DESIGN-v16.md](DESIGN-v16.md). Integracja minigry z terminalem: [DESIGN-v15.md](DESIGN-v15.md). Opis ptasiej areny i źródła inspiracji: [DESIGN-v14.md](DESIGN-v14.md). Scalenie gry: [DESIGN-v13.md](DESIGN-v13.md). Mechaniki frakcji: [DESIGN-v12.md](DESIGN-v12.md); historia kampanii: [DESIGN-v10.md](DESIGN-v10.md).

## v29: Cellule Obscure
Po ukończeniu Importic wybierz Cellule Obscure na ekranie zwycięstwa lub pauzy. Trzy turowe starcia: atak odnawia AP, umiejętność wydaje 3 AP, osłona ogranicza obrażenia. Spacja lub przycisk paruje w złotym oknie. Checkpoint zapisuje każde wygrane starcie.
