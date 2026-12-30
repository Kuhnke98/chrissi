---
title: "Datenschutzerklärung"
description: "Informationen zur Verarbeitung personenbezogener Daten auf dieser Website."
---

> **Vorlage – vor Veröffentlichung vervollständigen und prüfen.** Alle Angaben in eckigen Klammern sind Platzhalter. Die tatsächliche Verarbeitung hängt unter anderem vom Hosting, der eingesetzten Software und den später ergänzten Diensten ab. Diese Musterseite ist keine Rechtsberatung.

## 1. Verantwortliche Stelle

Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website ist:

**[Vollständiger Name des Unternehmens / der verantwortlichen Person]**  
[Ladungsfähige Anschrift]  
E-Mail: [Kontakt-E-Mail-Adresse]  
Telefon: [Telefonnummer, sofern veröffentlicht]

Datenschutzbeauftragte/r (falls bestellt oder gesetzlich erforderlich): [Name und Kontaktdaten; andernfalls diesen Hinweis nach Prüfung entfernen.]

## 2. Hosting und Server-Protokolle

Diese Website wird bei **[Name und Anschrift des Hostinganbieters]** gehostet. Beim Abruf kann der Hostinganbieter technisch erforderliche Verbindungsdaten in Server-Protokollen verarbeiten. Welche Daten dabei tatsächlich anfallen (z. B. IP-Adresse, Zeitpunkt, angeforderte Seite, übertragene Datenmenge, Referrer, Browser- und Betriebssystemangaben), zu welchen Zwecken, auf welcher Rechtsgrundlage und wie lange, ist mit dem Hostinganbieter abzustimmen und hier konkret einzutragen.

Empfänger bzw. Auftragsverarbeiter: [Hostinganbieter und gegebenenfalls weitere Dienstleister].  
Speicherdauer bzw. Löschfrist: [konkrete Frist oder nachvollziehbare Kriterien].  
Drittlandübermittlungen: [angeben, falls einschlägig, einschließlich geeigneter Garantien; andernfalls nach Prüfung bestätigen, dass keine stattfinden].

## 3. Kontaktaufnahme per E-Mail und Kontaktformular

Wenn Sie uns per E-Mail schreiben, verarbeiten wir die von Ihnen übermittelten Angaben und den Nachrichteninhalt, um Ihre Anfrage zu bearbeiten und gegebenenfalls Anschlussfragen zu beantworten. Ist beim Kontaktformular kein Versandziel konfiguriert, erscheint beim Absenden nur eine Testbestätigung im Browser; Formulardaten werden dabei weder versendet noch gespeichert.

Ein Formularanbieter kann über `action` in `data/kontaktformular.toml` konfiguriert werden. Ist dort eine Endpunkt-URL eingetragen, werden die beim Formular eingegebenen Angaben an diesen Anbieter übermittelt – auch in der lokalen Hugo-Vorschau. Für Web3Forms wird hCaptcha verwendet, wenn die `action` exakt `https://api.web3forms.com/submit` lautet und `[hcaptcha].enabled = true` gesetzt ist. Bei leerer `action` gilt hCaptcha im Testmodus ebenfalls, ohne Formulardaten an Web3Forms zu senden; das CAPTCHA-Token wird dort nicht serverseitig geprüft. In beiden Modi wird hCaptcha erst nach gültigem Ausfüllen aller aktiven Pflichtfelder und Klick auf „Anfrage senden“ geladen. Dadurch wird eine Verbindung zu hCaptcha hergestellt; dabei können insbesondere IP-Adresse sowie Browser- und Geräteinformationen verarbeitet werden, bevor die Anfrage übermittelt wird. Auch wenn die Person das Popup abbricht, kann diese Verbindung bereits erfolgt sein. Im Web3Forms-Livebetrieb wird das hCaptcha-Ergebnis mit den Formularangaben an Web3Forms übermittelt. Vor der Aktivierung sind der konkrete Anbieter, die tatsächlich verarbeiteten Daten (Anrede, Name, E-Mail-Adresse, Adresse, optional Telefonnummer, Kategorie, Auswahl und Nachricht), Zwecke, Rechtsgrundlagen, Empfänger, Speicher- bzw. Löschfristen und mögliche Drittlandübermittlungen anhand der Anbieterunterlagen einzutragen und fachkundig zu prüfen. Das Formular zeigt bei Web3Forms eine Bestätigung nur bei erfolgreicher HTTP-Antwort und bestätigtem `success`-Wert im JSON; dies bestätigt nicht, dass die Anfrage bereits bearbeitet wurde. Bei einem Netzwerkfehler kann nicht sicher ausgeschlossen werden, dass der Anbieter die Anfrage schon erhalten hat.

Zweck und Rechtsgrundlage: [je nach Anfrage vorvertragliche/vertragliche Kommunikation oder berechtigtes Interesse samt Interessenabwägung konkretisieren].  
Empfänger: [E-Mail-, Formular- und Hostinganbieter sowie sonstige tatsächliche Empfänger].  
Speicherdauer: [Kriterium oder Frist für E-Mail und Formulardaten eintragen; gesetzliche Aufbewahrungspflichten berücksichtigen].

## 4. Cookies und Speicherungen auf dem Endgerät

Der derzeitige Beispielauftritt bindet keine Analyse- oder Werbedienste ein. FixIt speichert die vom Besucher gewählte helle oder dunkle Darstellung im `localStorage` des Browsers unter dem Schlüssel `theme`, wenn die Darstellung manuell umgeschaltet wird. `localStorage` ist nicht dasselbe wie ein Cookie; die rechtliche Einordnung von Zugriffen auf Informationen im Endgerät ist dennoch anhand des konkreten Zwecks und der geltenden Vorschriften zu prüfen.

Vor Veröffentlichung ist zu prüfen und zu dokumentieren, ob weitere Cookies oder vergleichbare Speicherzugriffe durch Hosting, zusätzliche Funktionen oder eingebundene Dienste stattfinden, welche Rechtsgrundlage jeweils gilt und ob dafür vorab eine Einwilligung einzuholen ist. Wenn nicht notwendige Speicherungen oder Dienste hinzukommen, müssen sie gegebenenfalls bis zur wirksamen Einwilligung technisch blockiert und über eine geeignete Einwilligungsverwaltung steuerbar sein.

## 5. Empfänger und externe Dienste

Die Website ist als statische Hugo-Seite erstellt. Solange `action` in `data/kontaktformular.toml` leer ist, werden keine Formulardaten an einen Formularanbieter gesendet. Ist `[hcaptcha].enabled = true`, wird die hCaptcha-Bibliothek erst nach gültigem Ausfüllen der Pflichtfelder und Klick auf „Anfrage senden“ geladen; dabei findet schon vor der Übermittlung eine Verbindung zu hCaptcha statt. Auch bei anschließendem Abbruch des Popups kann diese Verbindung bereits erfolgt sein. Ergänzen Sie vor einem Live-Versand hier Web3Forms und hCaptcha mit deren tatsächlichen Zwecken, Datenkategorien, Empfängern, Rechtsgrundlagen, Speicherfristen und Drittlandtransfers. Externe Links führen erst beim Anklicken zu den jeweiligen Anbietern.

Vor Veröffentlichung ist diese Beschreibung mit dem tatsächlich erzeugten Build und der Hostingkonfiguration abzugleichen. Ergänzen Sie hier jeden später aktivierten Dienst (z. B. Schriftarten-CDN, Karten, Videos, Analyse, eingebettete soziale Medien oder externe Formulare) mit Anbieter, Zweck, Datenkategorien, Empfängern, Rechtsgrundlage, Drittlandtransfer und gegebenenfalls Einwilligungsmechanismus.

## 6. Ihre Rechte

Im Rahmen der gesetzlichen Voraussetzungen können betroffene Personen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch geltend machen. Soweit eine Verarbeitung auf einer Einwilligung beruht, kann diese mit Wirkung für die Zukunft widerrufen werden. Außerdem besteht das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.

Anfragen richten Sie an die oben genannte verantwortliche Stelle. **[Zuständige Datenschutzaufsichtsbehörde mit Kontaktangaben ergänzen.]** Welche Rechte im Einzelfall bestehen, hängt von den gesetzlichen Voraussetzungen ab.

## 7. Aktualität und Änderungen

Diese Erklärung muss vor Veröffentlichung anhand der tatsächlich eingesetzten Technik, Dienstleister und Verarbeitungszwecke vervollständigt werden. Stand: [Datum eintragen].