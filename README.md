# Beispielwebsite mit Hugo und FixIt

Dieses Repository enthält eine direkt baubare deutschsprachige Beispielwebsite mit dem Hugo-Theme [FixIt](https://github.com/hugo-fixit/FixIt). Texte und Kontaktdaten sind Platzhalter; eigene Texte, Bilder und Firmendaten können später ergänzt werden.

## Website lokal anzeigen

### Windows

Voraussetzung ist Windows PowerShell, die unter Windows normalerweise bereits vorhanden ist. Öffne ein Terminal in diesem Verzeichnis und starte:

```powershell
./hugo-wrapper.cmd server
```

Rufe anschließend die von Hugo angezeigte Adresse auf (normalerweise <http://localhost:1313/>). Beende den Vorschau-Server mit `Ctrl+C`.

Beim ersten Start lädt der Wrapper Hugo Extended `0.123.7` und FixIt `0.2.18` von GitHub herunter. Hugo wird lokal unter `.hugo/` und das Theme unter `themes/FixIt/` abgelegt; beide Verzeichnisse sind lokale Downloads und werden nicht versioniert. Bei späteren Aufrufen werden die vorhandenen Dateien wiederverwendet.

### Linux und macOS

Installiere Hugo Extended und `curl` sowie `tar`, mache den Wrapper ausführbar und starte die Vorschau:

```sh
chmod +x ./hugo-wrapper.sh
./hugo-wrapper.sh server
```

Für die Vorschau auf einem Handy im selben WLAN ermittle zuerst die lokale IPv4-Adresse des PCs:

- **Linux:** `ip -4 addr show` ausführen und die `inet`-Adresse der WLAN- oder LAN-Verbindung ablesen, ohne den Zusatz nach `/`.
- **macOS:** `ipconfig getifaddr en0` ausführen. Falls keine Adresse erscheint, die verwendete Verbindung in den Netzwerkeinstellungen nachsehen.

Beende einen bereits laufenden Vorschau-Server mit `Ctrl+C` und starte ihn mit dieser Adresse erneut, zum Beispiel:

```sh
./hugo-wrapper.sh server --bind 0.0.0.0
```

Ersetze `192.168.1.42` durch deine eigene IPv4-Adresse und öffne auf dem Handy `http://DEINE-IP:1313/`, zum Beispiel <http://192.168.1.42:1313/>. `0.0.0.0` ist nur die Bind-Adresse, keine Adresse für den Browser. Falls die Seite nicht erreichbar ist, prüfe, ob beide Geräte im selben Netzwerk sind und die Firewall eingehende Verbindungen auf Port `1313` erlaubt. Der Server ist damit für andere erreichbare Geräte im Netzwerk offen und verwendet unverschlüsseltes HTTP; starte ihn nur in vertrauenswürdigen Netzwerken und beende ihn anschließend mit `Ctrl+C`. Eine konfigurierte Formular-`action` versendet auch in dieser Vorschau echte Anfragen.

Der Shell-Wrapper verwendet Hugo aus dem `PATH` und lädt FixIt `0.2.18` beim ersten Start nach `themes/FixIt/` herunter. Er benötigt weder Go noch Git. Der Hugo-Wrapper für Windows bringt seine festgelegte Hugo-Version selbst mit.

## Website bauen

Ohne `server` wird die fertige, statische Website in `public/` erzeugt:

```powershell
./hugo-wrapper.cmd --minify
```

Unter Linux/macOS lautet der entsprechende Befehl `./hugo-wrapper.sh --minify`. Der Inhalt von `public/` kann auf einem beliebigen statischen Webserver veröffentlicht werden. Für eine Vorschau mit Live-Neuladen verwende `server` statt `--minify`.

Für die Wrapper ist beim erstmaligen Herunterladen eine Internetverbindung zu GitHub erforderlich. Nachdem Hugo und das Theme lokal vorliegen, können sie ohne erneuten Download verwendet werden.

## Automatisch auf GitHub Pages veröffentlichen

Die Workflow-Datei `.github/workflows/hugo.yml` baut die Website mit Hugo Extended `0.128.0` und veröffentlicht sie auf GitHub Pages, wenn ein Commit auf `main` landet. Ein Build kann außerdem im GitHub-Reiter **Actions** über **Deploy Hugo site to Pages** → **Run workflow** manuell gestartet werden.

Der Workflow cached FixIt anhand des Hashes von `hugo-wrapper.sh`, in dem die Theme-Version festgelegt ist. Bei einem Cache-Treffer wird das Theme wiederverwendet; bei einem fehlenden oder abgelaufenen Cache lädt der Wrapper FixIt vor dem Build erneut herunter. Hugo wird in jedem frischen GitHub-Runner installiert.

Für dieses öffentliche Repository sind GitHub Actions und GitHub Pages im kostenlosen GitHub-Tarif nutzbar. Aktiviere im Repository unter **Settings → Pages → Build and deployment** als Quelle **GitHub Actions**. Nach dem ersten erfolgreichen Deployment ist die Projektwebsite unter <https://kuhnke98.github.io/chrissi/> erreichbar; der Workflow übernimmt die Pages-Basis-URL automatisch in den Hugo-Build, sodass Ressourcen und Seitenlinks auch unter diesem Unterpfad funktionieren.

GitHub Pages stellt die Website öffentlich bereit. Ersetze vor der Veröffentlichung alle Platzhalter und vervollständige sowie prüfe insbesondere Impressum und Datenschutzerklärung. Das Kontaktformular versendet standardmäßig nichts. Wird später in `data/kontaktformular.toml` ein echter Formular-Endpunkt eingetragen, sendet der veröffentlichte Build Formulareingaben an diesen Dienst; prüfe dessen Datenschutzbedingungen und die Datenschutzerklärung, bevor du das aktivierst.

## Inhalte anpassen

- `hugo.toml`: Seitentitel, Basis-URL, Sprache, Navigationsmenü und FixIt-Darstellung ändern. Der GitHub-Pages-Workflow überschreibt die Basis-URL automatisch; für andere Veröffentlichungsziele muss sie auf deren echte Website-Adresse gesetzt werden.
- `content/`: Seiten und Beiträge bearbeiten oder weitere Markdown-Dateien hinzufügen. Beispielseiten für Leistungen, Über uns, Kontakt, Blog, Impressum und Datenschutz sind bereits enthalten.
- `static/images/`: Eigene Bilder ablegen und in Markdown mit einem Pfad wie `/images/foto.jpg` einbinden. Für den Start sind keine Bilder erforderlich.
- `hugo-wrapper.cmd server` bzw. `./hugo-wrapper.sh server`: Änderungen lokal prüfen; mit `--minify` den Veröffentlichungs-Build erzeugen.

Die Leistungen sind im Menü Unterpunkte des Eintrags „Leistungen“: Am Desktop öffnet sich das Untermenü beim Darüberfahren mit der Maus; auf Mobilgeräten lässt es sich über den Pfeil neben dem Eintrag aufklappen. Der Menüeintrag „Leistungen“ selbst führt weiterhin zur Übersichtsseite. Weitere Einträge ergänzt du in `hugo.toml` mit `parent = "leistungen"` und einer URL zur jeweiligen Seite in `content/leistungen/`.

## Kontaktformular

Das Formular auf der Kontaktseite wird vollständig aus `data/kontaktformular.toml` aufgebaut; die übrigen Website-Einstellungen bleiben in `hugo.toml`. Die Reihenfolge der `[[fields]]`-Einträge in der separaten TOML-Datei bestimmt die Reihenfolge der Felder. Für jedes Feld legst du `name` (technischer Feldname für den Anbieter), `label`, `type` (`text`, `email`, `tel`, `textarea` oder `select`) und `required` (`true`/`false`) fest. Optional sind `autocomplete`, `placeholder`, `wide` und bei Textfeldern `rows`. Auswahlfelder bekommen ihre Einträge über `options` als Liste aus `{ value = "…", label = "…" }`.

E-Mail-Felder prüfen zusätzlich zum Browserformat eine Domain-Endung mit mindestens zwei Zeichen, damit Eingaben wie `a@b` abgewiesen werden. Das prüft nur das Format; ob das Postfach existiert oder erreichbar ist, lässt sich erst durch eine Bestätigung per E-Mail feststellen.

Nach dem Verlassen eines Formularfelds wird dessen Browser-Validität geprüft; ungültige Felder erhalten einen roten Rahmen und `aria-invalid`. Beim Korrigieren verschwindet die Markierung. Das gilt auch für ausgefüllte optionale Felder: Ist ein optionales Feld ungültig, bleibt der Absende-Button gesperrt.

Jede Auswahloption kann wiederum eine Liste `fields` enthalten. Diese Felder erscheinen erst, wenn die zugehörige Option ausgewählt wurde; sie dürfen selbst wieder Dropdowns mit Optionen und Folgefeldern enthalten. So lassen sich beliebige Kaskaden und mehrere Felder pro Auswahl definieren. „Sonstige“ ist dabei kein Sonderfall mehr: Lege dafür einfach eine Option mit diesem Label und die gewünschten Folgefelder an. Beispiel für eine Kategorie mit Dropdown und mehreren Feldern unter „Reparatur“:

```toml
{ value = "motor", label = "Motor", fields = [
  { name = "subcategory", label = "Thema", type = "select", required = true, options = [
    { value = "reparatur", label = "Reparatur", fields = [
      { name = "problem", label = "Was soll repariert werden?", type = "textarea", required = true, wide = true },
      { name = "vehicle_model", label = "Fahrzeugmodell", type = "text", required = false },
    ] },
    { value = "sonstige", label = "Sonstige", fields = [
      { name = "details", label = "Bitte beschreiben", type = "textarea", required = true, wide = true },
    ] },
  ] },
] },
```

Füge das Beispiel innerhalb der `options = [`-Liste des Feldes `category` in `data/kontaktformular.toml` ein. Für solche Änderungen musst du weder Formularskript noch HTML-Template bearbeiten. Versteckte, nicht ausgewählte Zweige werden deaktiviert und ihre Inhalte beim Wechsel zurückgesetzt. Verwende eindeutige `name`-Werte für Felder, die gleichzeitig sichtbar sein können; in gegenseitig ausschließenden Zweigen darf derselbe Name wiederverwendet werden, wenn der Anbieter ein gemeinsames Feld erwartet. Prüfe, dass Feldnamen und -typen zum Formularanbieter passen. Bei Änderungen an Feldern oder erhobenen Daten musst du außerdem Datenschutzerklärung und Anbieter-Einstellungen anpassen.

Standardmäßig ist kein Versanddienst eingerichtet. Ist `action` in `data/kontaktformular.toml` leer (`action = ""`) oder als Text `"null"` eingetragen, zeigt „Senden“ nur einen lokalen Testdialog; die Angaben werden nicht übertragen oder gespeichert. Sobald dort eine Endpunkt-URL steht, entscheidet diese URL über den Versand: Auch `hugo-wrapper.cmd server` und `./hugo-wrapper.sh server` senden dann per POST an den Anbieter. Lass `action` während des Entwurfs leer, damit keine Testanfragen beim Anbieter landen.

Für **Web3Forms** trägst du dessen Access Key und Einstellungen in `data/kontaktformular.toml` ein und setzt die `action` exakt auf:

```toml
action = "https://api.web3forms.com/submit"

[web3forms]
access_key = "DEIN_WEB3FORMS_ACCESS_KEY"
subject = "Neue Kontaktanfrage über die Website"
from_name = "Kontaktformular"

[hcaptcha]
enabled = true
sitekey = "50b2fe65-b00b-4b9e-ad62-3ba471098be2"
theme = "light"
size = "normal"
language = "de"
```

Der Beispiel-Sitekey ist Web3Forms' Sitekey für den kostenlosen Plan. Bei einem bezahlten Tarif kannst du den eigenen öffentlichen hCaptcha-Sitekey eintragen; ein hCaptcha-Secret gehört niemals in TOML, HTML oder JavaScript. Der Web3Forms-Access Key wird ebenfalls im veröffentlichten HTML sichtbar und ist kein geheimes Passwort. Beschränke ihn, sofern dein Anbieter-Konto das anbietet, auf deine Website und prüfe die Schutz- und Nutzungsbedingungen.

Aktiviere hCaptcha außerdem in den Einstellungen des Web3Forms-Formulars. Der Absende-Button ist verfügbar, sobald alle aktuell sichtbaren Pflichtfelder gültig ausgefüllt sind. Erst wenn die Person dann auf **„Anfrage senden“** klickt, öffnet sich das hCaptcha-Popup und die Verbindung zu hCaptcha wird hergestellt. Das CAPTCHA lässt sich mit einem Klick auf den abgedunkelten Bereich oder **„Abbrechen“** schließen. Nach erfolgreicher Bestätigung wird die Test-Rückmeldung angezeigt oder die konfigurierte Anfrage versendet; ein abgelaufenes CAPTCHA muss erneut gelöst werden. Bei einem Ladefehler erscheint im Popup eine Schaltfläche zum erneuten Laden. Meldet das geladene Widget einen Fehler, zeigt das Popup nun auch den Fehlercode: `network-error` weist auf Verbindung, Firewall oder Browser-Erweiterungen hin; `invalid-data` deutet meist auf einen falschen Sitekey oder eine nicht freigegebene Domain hin. Bei leerer `action` gilt das gleiche Verhalten im Testmodus: Du kannst das Widget lokal ausprobieren, ohne Formularangaben an Web3Forms zu senden; das CAPTCHA-Token wird dort nicht serverseitig geprüft. `enabled`, `sitekey`, `theme`, `size` und `language` lassen sich in der `[hcaptcha]`-Tabelle anpassen. Setze `enabled = false`, wenn kein CAPTCHA verwendet werden soll und Web3Forms entsprechend konfiguriert ist.

Beachte: Der externe hCaptcha-Aufruf erfolgt erst nach gültigem Ausfüllen der Pflichtfelder und einem Klick auf **„Anfrage senden“**. Dabei können Daten wie die IP-Adresse an hCaptcha übertragen werden, auch wenn die Person anschließend abbricht. Prüfe vor Veröffentlichung die Anbieterinformationen, Rechtsgrundlage und Datenschutzerklärung fachkundig; der Formularhinweis weist ebenfalls auf die externe Verbindung hin.

Die Formularantwort wird im Hintergrund verarbeitet, die Seite bleibt geöffnet. Bei Web3Forms gilt die Anfrage nur dann als erfolgreich, wenn sowohl der HTTP-Status erfolgreich ist als auch die JSON-Antwort `success = true` enthält. Bei Ablehnung oder Netzwerkfehler erscheint eine Fehlermeldung, Eingaben bleiben erhalten und das CAPTCHA muss erneut bestätigt werden. Ein Netzwerkfehler schließt nicht sicher aus, dass der Anbieter die Anfrage bereits erhalten hat – prüfe im Zweifel erst beim Anbieter, bevor du erneut sendest. Die Rückmeldung bestätigt eine erfolgreiche Annahme durch den Anbieter, nicht die anschließende Bearbeitung der Anfrage.

Für andere Formularanbieter trägst du deren Endpunkt-URL bei `action` ein, zum Beispiel `action = "https://formspree.io/f/DEINE_FORMULAR_ID"`. Das Formular sendet im Hintergrund und verlässt die Seite nicht. Bei anderen Anbietern wird wie bisher eine erfolgreiche HTTP-Antwort als Erfolg gewertet. Der Anbieter muss browserseitige Anfragen von deiner Website erlauben (CORS) und POST akzeptieren.

Richte das Formular beim Anbieter zuerst ein und beachte dessen Vorgaben. Ergänze vor Aktivierung die Datenschutzerklärung um Anbieter, Verarbeitungszweck, Rechtsgrundlage, Empfänger, Speicherfristen und mögliche Drittlandübermittlungen und prüfe die Anforderungen fachkundig. Keine echten personenbezogenen Daten in einem Testlauf verwenden.

## Impressum, Datenschutz und Cookies

Die Rechtsseiten sind **unvollständige Vorlagen**, keine Rechtsberatung und keine Bestätigung der Rechtskonformität. Ersetze sämtliche eckigen Klammer-Platzhalter und Beispielangaben durch die tatsächlichen Firmen-, Kontakt-, Hosting- und Verarbeitungsdaten; prüfe vor Veröffentlichung, welche Angaben für das konkrete Angebot erforderlich sind. Insbesondere Hostinganbieter, Server-Protokolle, Aufbewahrungsfristen, Auftragsverarbeitung, mögliche Drittlandtransfers und die zuständige Aufsichtsbehörde sind noch unbekannt. Lass die Inhalte fachkundig prüfen.

Ein Cookie-Banner ist nicht pauschal für jede Website vorgeschrieben. Entscheidend ist, ob tatsächlich Cookies oder vergleichbare Endgerätespeicherungen bzw. Dienste eingesetzt werden, die eine vorherige Einwilligung erfordern. FixIts mitgelieferter Banner ist eine einfache allgemeine Hinweis-/Schließen-Funktion und keine differenzierte Einwilligungsverwaltung. Er ist in dieser Konfiguration abgeschaltet, weil keine Analyse- oder Werbedienste aktiviert sind und die Theme-Dateien lokal eingebunden werden. FixIt speichert jedoch die manuell gewählte helle/dunkle Darstellung in `localStorage`; das ist kein Cookie, muss aber im konkreten rechtlichen und technischen Zusammenhang berücksichtigt werden. Prüfe den veröffentlichten Build und das Verhalten des Hostings.

Wenn später Analyse, Marketing, externe Schriften/CDNs, Videos, Karten, eingebettete soziale Medien oder andere nicht notwendige Dienste hinzukommen, prüfe die Rechtsgrundlage, aktualisiere die Datenschutzerklärung und setze – soweit erforderlich – eine geeignete Einwilligungsverwaltung ein, die diese Dienste bis zur Einwilligung blockiert. Ein bloßes Aktivieren des FixIt-Banners genügt dafür nicht automatisch.

Die Beispieltexte und `hallo@example.org` sind nicht als echte Firmenangaben gedacht und müssen vor einer Veröffentlichung ersetzt werden. Die Theme-Dateien unter `themes/FixIt/` werden vom Wrapper heruntergeladen und sollten nicht direkt angepasst werden; eigene Anpassungen gehören in die Website-Konfiguration, den `content/`-Ordner und `layouts/partials/custom/`.