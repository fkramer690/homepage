---
title: "Salesforce Client Credentials Flow für seltene Jobs"
metaTitle: "Salesforce Client Credentials für Monats- und Jahresjobs"
description: "Wie externe ERP- und BI-Jobs, die Salesforce monatlich oder jährlich aufrufen, den Client Credentials Flow nutzen: Run-As-Benutzer, Secret-Wechsel, Notfall."
pubDate: 2026-12-14
lang: de
slug: salesforce-client-credentials-flow-einrichten
translationKey: salesforce-client-credentials-rare-jobs
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, Client Credentials, External Client Apps, Integrationsbenutzer, Schnittstellen, Secret-Wechsel]
takeaways:
  - "Ein externer Job mit Client Credentials erhält kein Refresh Token. Er fordert je Lauf ein neues Token an, die 30-Tage-Leerlaufgrenze unterbricht ihn nicht."
  - "Jedes Token trägt die Rechte eines festen Run-As-Benutzers. Trennen Sie Benutzer nach Datenzugriff, Verantwortlichen, Kritikalität und Abschaltbarkeit."
  - "Wer Client-ID und Secret besitzt, bekommt ein Token. Das Secret gehört in den Tresor des Kunden, der Job liest es bei jedem Lauf von dort."
  - "Bei lokalen External Client Apps wechseln Sie das Secret über vorbereitete Zugangsdaten per REST API. Vorbereitete Zugangsdaten verfallen nach 30 Tagen."
  - "Tokens zu widerrufen stoppt kein abgeflossenes Secret. Unterbinden Sie zuerst neue Tokens und widerrufen Sie danach die bestehenden."
faq:
  - q: "Gibt der Salesforce Client Credentials Flow ein Refresh Token aus?"
    a: "Nein. Laut Salesforce-Hilfe unterstützt der Flow keine Refresh Tokens und filtert den Scope refresh_token heraus. Die Schnittstelle fordert mit Client-ID und Secret ein neues Access Token an, sobald sie eines braucht."
  - q: "Welche URL nutzt der Client Credentials Flow?"
    a: "Den Token-Endpunkt Ihrer My Domain, zum Beispiel https://ihrefirma.my.salesforce.com/services/oauth2/token. Laut Salesforce-Hilfe werden login.salesforce.com und test.salesforce.com für diesen Flow nicht unterstützt."
  - q: "Client Credentials oder JWT Bearer für einen Job, der einmal im Jahr läuft?"
    a: "Beide kommen ohne Refresh Token aus. Beim JWT Bearer Flow bleibt der private Schlüssel im aufrufenden System, Salesforce speichert nur das Zertifikat; das bevorzugen viele Sicherheitsteams. Client Credentials ist einfacher, wenn das Jobwerkzeug einen eigenen OAuth-Client zulässt und das Secret aus einem verwalteten Tresor liest."
  - q: "Kann ich das Secret einer External Client App im Setup wechseln?"
    a: "Für lokale External Client Apps beschreibt Salesforce den Wechsel über die REST API, nicht über das Setup. Der Benutzer braucht External Client App Developer und View Client Secret, und der REST-Zugriff auf Consumer Secrets muss in den External Client App Settings eingeschaltet sein. Paketierte External Client Apps deckt der beschriebene Ablauf nicht ab."
  - q: "Welche Lizenz braucht der Run-As-Benutzer?"
    a: "Eine Lizenz, die die APIs und Objekte des Jobs abdeckt. Für Schnittstellen zwischen Systemen empfiehlt Salesforce die Lizenz Salesforce Integration mit dem Profil Minimum Access - API Only Integrations; Enterprise, Unlimited und Performance Edition enthalten fünf dieser Lizenzen."
draft: false
---

Für ERP-, BI- und Controlling-Jobs, die Salesforce monatlich, quartalsweise oder einmal im Jahr ohne Anmeldung einer Person aufrufen, ist der Salesforce Client Credentials Flow oft der einfachste Weg, ablaufende Refresh Tokens zu vermeiden. Er stellt kein Refresh Token aus. Bei jedem Lauf schickt der Job Client-ID und Secret an den Token-Endpunkt der My Domain und erhält ein neues Access Token für einen festen Run-As-Benutzer. Voraussetzung ist ein Jobwerkzeug, das einen eigenen OAuth-Client zulässt und das Secret schützt. Der wesentliche Aufwand steckt im Betrieb: klar abgegrenzte Integrationsbenutzer, das Secret im Tresor des Kunden, ein geplanter Secret-Wechsel, ein Notfallverfahren und eine Prüfung vor jedem Lauf.

## Warum seltene Jobs zum Client Credentials Flow passen

Seit November 2026 führt Salesforce für Refresh Tokens schrittweise in allen Produktivorgs eine Leerlaufgrenze von 30 Tagen ein. Laut [Salesforce-Wissensartikel zur Leerlaufgrenze](https://help.salesforce.com/s/articleView?id=005461275&type=1) verfällt ein Refresh Token, das länger als 30 Tage nicht genutzt wurde. Bei Schnittstellen ohne Refresh Token gilt ein Access Token jetzt höchstens 30 Tage nach der letzten Anmeldung. Für selten genutzte Schnittstellen empfiehlt der Artikel Flows ohne Refresh Token und rät davon ab, Tokens mit künstlichen Aufrufen am Leben zu halten.

Das betrifft zum Beispiel einen quartalsweisen Provisionsexport oder den Preislisten-Upload im Januar. Bleibt ihr Refresh Token länger als 30 Tage ungenutzt, scheitert der nächste Lauf, und jemand muss die App neu autorisieren. Mit dem Client Credentials Flow meldet sich der Job jedes Mal neu an, die 30-Tage-Grenze für das Access Token unterbricht ihn daher nicht:

```tabelle
titel: Anmeldewege für einen Job, der alle 90 Tage läuft
spalten: | Refresh Token | Client Credentials | JWT Bearer
Was der Job speichert | Refresh Token aus einer früheren Anmeldung | Client-ID und Secret * | Client-ID und privaten Schlüssel
Anmeldung je Lauf | Refresh, scheitert nach mehr als 30 Tagen Leerlauf | Neues Token aus ID und Secret * | Neues Token aus signiertem JWT
Handelt als | Benutzer, der die App freigegeben hat | Fester Run-As-Benutzer | Vorab freigegebener Benutzer aus dem JWT
Was Salesforce kennt | App-Registrierung und ausgestelltes Refresh Token | Dasselbe Secret, für berechtigte Admins lesbar | Zertifikat mit dem öffentlichen Schlüssel
fazit: Quelle: Salesforce-Hilfe zum Client Credentials Flow und Wissensartikel 005461275. Die Tabelle gilt für externe Systeme, die Salesforce aufrufen, nicht für Aufrufe aus Salesforce heraus.
```

Der Client Credentials Flow deckt genau einen Fall ab: Ein externes System ruft Salesforce ohne Benutzerinteraktion und immer unter demselben Benutzer auf. Aufrufe von Salesforce an das ERP, Exporte, die eine Person im BI-Werkzeug mit eigenen Rechten startet, und SaaS-Konnektoren, die nur mit der App des Herstellers arbeiten, brauchen eine andere Lösung. Die [Salesforce-Hilfe zum Client Credentials Flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_client_credentials_flow.htm&type=5) hält außerdem fest, dass Scopes nicht im Token-Aufruf angefordert werden können. Sie werden an der App festgelegt.

## Wann ist JWT Bearer die bessere Wahl?

Beide Flows kommen ohne Refresh Token aus. Der Unterschied liegt darin, wer welches Geheimnis besitzt. Beim Client Credentials Flow liegt dasselbe Secret in Salesforce und im Jobwerkzeug, und wer es kopiert, bekommt ein Token. Beim JWT Bearer Flow signiert der Job ein kurzes JWT mit seinem privaten Schlüssel, Salesforce speichert nur das Zertifikat. Viele Sicherheitsteams bevorzugen das für kritische ERP-Schnittstellen.

```pro-contra
pro: Client Credentials passt, wenn
- das Jobwerkzeug eigene Client-ID und eigenes Secret zulässt, nicht nur die App des Herstellers
- das Secret in einem verwalteten Tresor liegt, aus dem der Job bei jedem Lauf liest
- der Secret-Wechsel geplant ist und auf Kundenseite einen benannten Verantwortlichen hat
contra: JWT Bearer passt besser, wenn
- die Sicherheitsrichtlinie gemeinsame Secrets für produktive Schnittstellen verbietet
- die Schnittstelle schon mit Zertifikaten arbeitet, zum Beispiel in einer CI-Pipeline
- der private Schlüssel in einem Schlüsselspeicher liegen kann, der ihn nie herausgibt
```

Meine Regel in Kundenprogrammen: Nehmen Sie den Flow, den das Jobwerkzeug gut unterstützt, und entscheiden Sie danach, wer die Zugangsdaten schützen und wechseln kann. Ein JWT-Aufbau mit privatem Schlüssel in einem gemeinsamen Ordner ist schlechter als Client Credentials mit einem Secret in einem ordentlichen Tresor. Manche vom Hersteller betriebenen Konnektoren erlauben keine der beiden Varianten mit eigener App; dann bleibt die Wahl zwischen der Hersteller-App, einem anderen Konnektor oder einer Middleware.

## External Client App und Run-As-Benutzer einrichten

Für neue Schnittstellen empfiehlt Salesforce External Client Apps. Laut Salesforce-Hilfe braucht der Client Credentials Flow eine External Client App mit OAuth-Einstellungen und Richtlinien, den eingeschalteten Flow und einen zugewiesenen Integrationsbenutzer als Run-As-Benutzer. Der [Salesforce-Architects-Blog zur Steuerung eingehender Schnittstellen](https://www.salesforce.com/blog/architecting-inbound-governance-external-client-apps/) ergänzt die Regeln: ein eigener Integrationsbenutzer je eingehender Schnittstelle, die Lizenz Salesforce Integration, Permission Sets für den Datenzugriff und vom Admin vorab freigegebene Benutzer.

```schritte
Integrationsbenutzer | Admin · 30 Minuten
  Lizenz Salesforce Integration, Profil Minimum Access - API Only Integrations, Permission Set mit den Objekten und Feldern, die der Job braucht.
External Client App | Admin · 20 Minuten
  Lokale App, OAuth eingeschaltet, Client Credentials Flow aktiv, Scope auf API-Zugriff beschränkt.
Richtlinien | Admin · 10 Minuten
  Run-As-Benutzer gesetzt, zugelassene Benutzer vom Admin vorab freigegeben, IP-Einschränkung erzwungen, wo der Job von festen Adressen kommt.
Tresor und Job | Integrationsteam · 1 Stunde
  Client-ID und Secret in den Tresor des Kunden; der Job fordert bei jedem Lauf ein Token am Endpunkt der My Domain an.
```

Diese Zeiten gelten nur für die Konfiguration in Salesforce. Sicherheitsprüfung, Netzwerkfreigaben, Aufnahme in den Tresor und ein Test in der Sandbox kommen hinzu.

Wichtiger als die App ist der Integrationsbenutzer. Laut [Salesforce-Entwicklerblog zum Integrationsbenutzer](https://developer.salesforce.com/blogs/2024/02/invoke-rest-apis-with-the-salesforce-integration-user-and-oauth-client-credentials) enthalten Enterprise, Unlimited und Performance Edition fünf Lizenzen Salesforce Integration, und das Token trägt genau die Rechte des Run-As-Benutzers. Objekt- und Feldrechte sind nur ein Teil davon: Ob ein Schreibzugriff gelingt, entscheiden auch die Freigaben auf Datensatzebene, der Zugriff auf Preisbücher und die Permission Set Licenses der Produkte. Wie ich bestehende technische Benutzer auf diese Lizenz umstelle, beschreibe ich unter [Salesforce-Integrationsbenutzer aufräumen](/blog/salesforce-integrationsbenutzer-aufraeumen/).

Wie viele Integrationsbenutzer Sie brauchen, hängt von den Grenzen ab, nicht von der Zahl der geplanten Jobs. Ich trenne sie, wenn Datenzugriff, Verantwortliche oder Kritikalität abweichen oder wenn ein Job abschaltbar sein muss, ohne den anderen zu stoppen. Zwölf Jobs, die eine Middleware für dieselben Verantwortlichen mit demselben Datenzugriff ausführt, können sich einen Benutzer teilen; Provisionsexport und Preislisten-Upload meist nicht.

## Secret im Tresor des Kunden halten und ohne Ausfall wechseln

Die Salesforce-Hilfe sagt es deutlich: Wer Client-ID und Secret besitzt, bekommt ein Access Token. Salesforce rät deshalb, das Secret regelmäßig zu wechseln, und sofort, wenn es abgeflossen ist. Bei seltenen Jobs entscheidet ein Detail, ob der Wechsel sie lahmlegt: Der Job liest das Secret bei jedem Lauf aus dem Tresor. Steht das Secret als Kopie in der Konfiguration eines Jobs, der einmal im Jahr läuft, erzeugt jeder Wechsel einen Fehler, der erst Monate später sichtbar wird.

Für lokale External Client Apps beschreibt Salesforce, wie man [OAuth-Zugangsdaten vorbereitet, wechselt und löscht](https://help.salesforce.com/s/articleView?language=en_US&id=xcloud.eca_stage_oauth_credentials.htm&type=5), und zwar über die REST API. Der geplante Wechsel hat vier Schritte: neuen Schlüssel mit Secret neben den aktiven Zugangsdaten vorbereiten, die neuen Werte in den Tresor schreiben und eine Token-Anfrage testen, wechseln (damit werden die vorbereiteten Zugangsdaten aktiv) und prüfen, dass eine Token-Anfrage mit dem alten Secret scheitert. Laut Salesforce-Architects-Blog ist so ein Wechsel ohne Ausfall möglich. Vorbereitete Zugangsdaten verfallen nach 30 Tagen, sofern sie nicht vorher gelöscht werden; Vorbereiten und Wechseln gehören daher in dasselbe Änderungsfenster. Connected Apps nutzen einen anderen Ablauf: Dort widerruft das Übernehmen neuer Consumer-Daten alle Access und Refresh Tokens der App, und bis zu zehn Minuten lang funktionieren alte und neue Daten nur unzuverlässig.

```eintrag Schnittstelle mit Client Credentials
Job und Verantwortliche | Welcher Geschäftsprozess läuft, Verantwortliche in IT und Fachbereich
Run-As-Benutzer | Integrationsbenutzer, Permission Sets, letzte Rechteprüfung *
App und Secret | External Client App, Pfad im Tresor, wer das Secret lesen darf
Secret-Wechsel | Rhythmus, letzter Wechsel, wer vorbereitet und wechselt
Nächster Lauf | Datum und Vorabprüfung zwei Arbeitstage vorher
fazit: Stehen Secret-Wechsel, Rechteprüfung und nächster Lauf in einem Eintrag, hat auch ein Jahresjob zwischen zwei Läufen keinen toten Winkel.
```

Dasselbe Prinzip gilt für DevOps-Werkzeuge: Zugangsdaten und Werkzeugkonten gehören dem Kunden, nicht dem Partner. Mehr dazu unter [warum Kunden ihre DevOps-Tools selbst besitzen sollten](/blog/warum-kunden-devops-tools-selbst-besitzen-sollten/).

## Wie sperren Sie eine Client-Credentials-Schnittstelle im Notfall?

Ein abgeflossenes Secret ist ein anderer Fall als der geplante Wechsel. Der geplante Wechsel vermeidet einen Ausfall; die Notfallsperre nimmt in Kauf, dass der Job stoppt. Auf der Seite OAuth Usage für External Client Apps kann ein Admin ein einzelnes Token, alle Tokens eines Benutzers oder alle Tokens einer App widerrufen. Das beendet laufende Sitzungen, aber wer das Secret besitzt, fordert eine Minute später ein neues Token an.

```hinweis achtung
Unterbinden Sie im Notfall zuerst neue Tokens: Run-As-Benutzer deaktivieren, den Flow in den OAuth-Einstellungen der App abschalten oder das Secret ersetzen. Widerrufen Sie danach die bestehenden Tokens unter OAuth Usage, prüfen Sie Anmeldungen, Quell-IP-Adressen, API-Volumen, Exporte und Änderungen des Run-As-Benutzers, und rollen Sie erst dann neue Zugangsdaten aus. Legen Sie vorher fest, welcher Schritt Ihr Notschalter ist, wer ihn auslösen darf und wie die zuständige Person nachts alarmiert wird.
```

Hier zahlen sich getrennte Integrationsbenutzer aus. Teilen sich Provisionsexport und Preislisten-Upload einen Run-As-Benutzer, stoppt dessen Deaktivierung beide, und der Fachbereich muss unter Druck entscheiden, welcher Prozess ausfallen darf.

## Seltene Jobs auf drei Ebenen überwachen

Anmeldeverlauf und die Seite OAuth Usage zeigen, ob ein Job ein Token bekommen hat. Ob er seine Arbeit erledigt hat, zeigen sie nicht. Für einen seltenen Job beobachte ich drei Ebenen:

- **Token erhalten.** Mit einem Integrationsbenutzer je Schnittstelle ist der Anmeldeverlauf dieses Benutzers zugleich der Anmeldeverlauf der Schnittstelle. Ein Lauf ohne Eintrag hat kein Token bekommen; teilen sich mehrere Jobs einen Benutzer, zeigt erst das Protokoll der Middleware, welcher Job gelaufen ist.
- **API-Verarbeitung erfolgreich.** Das Protokoll des Jobs oder der Middleware zeigt fehlgeschlagene Aufrufe, Validierungsfehler, gesperrte Datensätze und API-Limits.
- **Fachliches Ergebnis erreicht.** Jemand im Fachbereich prüft das erwartete Ergebnis, zum Beispiel die neuen Preise in den Preisbucheinträgen.

Für einen Job, der alle 90 Tage oder einmal im Jahr läuft, ergänze ich zwei Arbeitstage vorher eine Vorabprüfung: Token anfordern, die Datensätze lesen, die der Job braucht, und prüfen, ob Permission Sets und IP-Bereich noch passen. Für einen schreibenden Job reicht das nicht: Schreibrechte, Validierungsregeln und Datensatzfreigaben brauchen einen Testlauf mit demselben Benutzer in einer Sandbox mit aktuellen Daten. Die Prüfung in Produktion deckt dann Secret, Richtlinien und IP-Bereich ab. Nichts davon ist ein künstlicher Aufruf, um ein Token am Leben zu halten, denn der Flow hat kein Refresh Token. Die Prüfung beantwortet die Frage, ob der nächste Lauf funktioniert, solange noch Zeit für eine Korrektur bleibt.

Rechenbeispiel mit angenommenen Zahlen: Ein Maschinenbauer hat drei seltene Jobs aus drei verschiedenen Systemen. Das BI-Werkzeug importiert am 1. jedes Monats Planzahlen, die Middleware exportiert quartalsweise Provisionen an das Controlling, und ein ETL-Job lädt jeden Januar die neue Preisliste. Alle drei wurden von Refresh Tokens auf den Client Credentials Flow umgestellt, jeder mit eigenem Integrationsbenutzer und eigener External Client App, weil Verantwortliche und Datenzugriff verschieden sind. Die Secrets liegen im Tresor des Unternehmens, das Integrationsteam wechselt sie alle sechs Monate. Beim Sandbox-Test vor dem Januarlauf scheitert der Preislisten-Job: Eine Aufräumaktion bei den Permission Sets im Oktober hat das Schreibrecht auf Preisbucheinträge entfernt. Die Korrektur dauert zehn Minuten und geschieht zwei Tage vor dem Lauf, nicht an dem Morgen, an dem der Vertrieb die neuen Preise braucht.

```vertiefung Für Entwickler
titel: Token-Anfrage, vorbereitete Zugangsdaten und Fehler
- Token-Anfrage: POST an https://ihredomain.my.salesforce.com/services/oauth2/token mit grant_type=client_credentials, client_id und client_secret, oder mit den Zugangsdaten im Basic-Authorization-Header und nur grant_type im Body. login.salesforce.com und test.salesforce.com werden nicht unterstützt.
- Kein Refresh Token: Die Scopes refresh_token und offline_access werden herausgefiltert. Bei INVALID_SESSION_ID einmal ein neues Token anfordern und den Aufruf einmal wiederholen. Bei anderen 401-Antworten und bei invalid_client den OAuth-Fehler auswerten, abbrechen und die Verantwortlichen alarmieren.
- Vorbereitete Zugangsdaten für lokale External Client Apps: App über /apps/oauth/usage finden, URL der vorbereiteten Zugangsdaten über /apps/oauth/credentials/{appId} lesen, POST an .../{consumerId}/staged, dann PATCH auf die vorbereiteten Zugangsdaten mit {"command": "rotate"}; DELETE entfernt sie. Voraussetzung: External Client App Developer und View Client Secret sowie die Einstellung Allow access to External Client App consumer secrets via REST API.
- Je Consumer gibt es nur einen vorbereiteten Satz: Ein vorhandener muss gewechselt oder gelöscht werden, bevor der nächste vorbereitet werden kann.
```

Viele dieser Jobs melden sich noch über den OAuth Username-Password Flow an, den Salesforce für Connected Apps am 20. Februar 2027 abschaltet; für SOAP API login() gilt ein eigener Zeitplan. Die Bestandsaufnahme für beides steht unter [Salesforce-Passwort-Integrationen enden 2027](/blog/salesforce-passwort-integrationen-2027/). Wenn Sie eine zweite Meinung zu Ihrer Schnittstellenliste möchten: Mein Vorgehen steht auf der Seite zu [Salesforce-Schnittstellen](/leistungen/salesforce-schnittstellen/).

## Erster Schritt: einen seltenen Job umstellen und seinen Eintrag anlegen

Nehmen Sie den seltenen Job, dessen Ausfall am meisten schmerzt, meist den Jahresabschluss- oder Preislisten-Job. Legen Sie seinen Integrationsbenutzer mit einem schmalen Permission Set an, dazu eine External Client App mit Client Credentials Flow, und hinterlegen Sie das Secret im Tresor. Tragen Sie die Schnittstelle in die Schnittstellenliste ein: Verantwortliche, Run-As-Benutzer, Pfad im Tresor, Secret-Wechsel, nächster Lauf und Vorabprüfung. Lassen Sie den Job einmal in einer Sandbox laufen, wechseln Sie dort einmal das Secret über vorbereitete Zugangsdaten, und planen Sie erst danach den produktiven Lauf ein.
