---
title: "Salesforce Refresh Token läuft nach 30 Tagen ab"
metaTitle: "Salesforce Refresh Token 30 Tage: seltene Jobs finden"
description: "Salesforce Refresh Tokens verfallen seit November 2026 nach 30 Tagen Leerlauf. Welche Monats-, Jahres- und Inventurjobs scheitern und wie Sie sie finden."
pubDate: 2026-11-30
lang: de
slug: salesforce-refresh-token-30-tage
translationKey: salesforce-refresh-token-idle
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, Refresh Token, Connected Apps, External Client Apps, Schnittstellen, Jahreswechsel]
takeaways:
  - "Ein Job am Monatsersten wartet siebenmal im Jahr 31 Tage auf den nächsten Lauf. Erneuert jeder Lauf das Token nur einmal, ist das länger als die Grenze."
  - "Tokens, die bei der Umstellung 30 Tage ungenutzt waren, sind sofort verfallen. Ein Jahresjob mit letzter Erneuerung im Januar 2026 scheitert beim nächsten Lauf."
  - "Anmeldeverlauf und OAuth-Usage-Seiten zeigen nur jüngere und aktive Tokens. Vollständig sind nur die Schnittstellenliste und die Job-Scheduler."
  - "Salesforce rät von künstlichen Aufrufen ab, die Tokens am Leben halten. Seltene Jobs brauchen eine erneute Autorisierung oder einen Flow ohne Refresh Token."
faq:
  - q: "Wann läuft ein Salesforce Refresh Token ab?"
    a: "Seit Beginn der Umstellung im November 2026 verfällt ein Refresh Token einer Connected App oder External Client App, wenn damit 30 Tage lang kein neues Zugriffstoken abgerufen wurde. Jeder Abruf startet die Frist neu. Verfällt das Refresh Token, widerruft Salesforce auch das zugehörige Zugriffstoken."
  - q: "Kann ich die 30-Tage-Grenze verlängern oder abschalten?"
    a: "Nein. Laut Salesforce kann auch der Kundensupport die Einstellung nach der Umstellung nicht mehr ändern. Sie können eine kürzere Frist wählen, aber keine längere."
  - q: "Welchen Fehler bekommt eine Integration, wenn das Refresh Token abgelaufen ist?"
    a: "Der Token-Endpunkt antwortet mit dem Fehler invalid_grant und der Beschreibung expired access/refresh token. Benutzer einer interaktiven App werden aus dieser App abgemeldet und müssen sich dort neu anmelden."
  - q: "Betrifft die 30-Tage-Regel auch die Salesforce CLI?"
    a: "Ja, bei Anmeldungen mit Refresh Token. Salesforce hat für die Standard-App der CLI am 9.11.2026 eine Leerlaufgrenze von 30 Tagen eingeschaltet, der früheste Ablauf liegt also Anfang Dezember 2026. JWT-Anmeldungen, die in CI-Pipelines verbreitet sind, halten kein Refresh Token und sind nicht betroffen."
draft: false
---

Seit dem 4.11.2026 führt Salesforce in Produktions-Orgs schrittweise eine Leerlaufgrenze von 30 Tagen für Refresh Tokens ein. Leerlauf heißt: Mit dem Refresh Token selbst wurde kein neues Zugriffstoken abgerufen, unabhängig davon, was Job oder Schnittstelle in der Zwischenzeit getan haben. Nach 30 Tagen Leerlauf verfällt das Token, und Salesforce widerruft das zugehörige Zugriffstoken. Schnittstellen, die ihre Tokens täglich erneuern, sind in der Regel sicher. Gefährdet sind monatliche, quartalsweise und jährliche Integrationen sowie Geräte, die nur zur Inventur laufen. In Fertigungsunternehmen gehören die Jobs zum Jahreswechsel dazu. Suchen Sie sie in der Schnittstellenliste und in den Job-Schedulern, bevor sie das nächste Mal starten.

## Was hat sich im November 2026 bei Salesforce Refresh Tokens geändert?

Mit einem Refresh Token ruft eine Integration ein neues Zugriffstoken ab, ohne dass sich eine Person erneut anmeldet. Viele Connected Apps nutzten bisher die Richtlinie „Refresh token is valid until revoked“. Ein Token, das vor Jahren ausgestellt wurde, funktionierte also weiter. Laut dem [Salesforce-Artikel zur Leerlaufgrenze für Refresh Tokens](https://help.salesforce.com/s/articleView?id=005461275&type=1) ist das vorbei: Salesforce schaltet für Connected Apps und External Client Apps die Einstellung „Limit Idle Refresh Token Time-to-Live (TTL) to 30 Days“ ein, auch für Apps aus installierten Paketen; für Partner-Apps gilt sie bereits. Die [Winter-'27-Highlights für Architekten im Salesforce-Blog](https://www.salesforce.com/blog/winter-27-release-architect-highlights/) nennen dasselbe Datum für Produktion.

```zeitleiste
2026-07 | Connected Apps und External Client Apps, die ab Juli 2026 angelegt wurden, unterliegen der Grenze
2026-10-21 | Umstellung in Sandboxes beginnt, Org für Org
2026-11-04 | Umstellung in Produktions-, Scratch- und Developer-Edition-Orgs beginnt
2026-11-09 | Standard-App der Salesforce CLI erhält die Leerlaufgrenze von 30 Tagen
```

Für die Planung zählen drei Details. Die Grenze gilt für jedes einzelne Refresh Token; das aktive Token eines Benutzers hält das Token eines anderen Benutzers derselben App nicht am Leben. Tokens, die zum Zeitpunkt der Umstellung schon 30 Tage oder länger ungenutzt waren, sind in diesem Moment verfallen. Und laut Salesforce kann der Kundensupport die Einstellung nach der Umstellung nicht mehr ändern. Bei Flows ohne Refresh Token begrenzt Salesforce das Zugriffstoken auf 30 Tage nach der letzten Anmeldung; die Integration durchläuft danach ihren ursprünglichen Anmelde-Flow erneut.

Die Richtlinie „valid until revoked“ gilt damit nicht mehr. Laut der [Salesforce-Hilfe für Connected Apps](https://help.salesforce.com/s/articleView?language=en_US&id=xcloud.connected_app_limit_idle_ttl.htm&type=5) ersetzt die Oberfläche sie durch „Expire refresh token if not used for“ mit 30 Tagen. Eine kürzere Frist ist möglich, eine längere nicht. Eine feste Laufzeit („Expire refresh token after“) gilt weiter, aber ein Token, das 30 Tage ungenutzt ist, verfällt früher.

## Welche Integrationen erneuern ihre Tokens seltener als alle 30 Tage?

Täglich laufende Schnittstellen werden meist zuerst geprüft. Tägliche Läufe senken das Risiko, solange der Client dabei mindestens alle 30 Tage ein neues Zugriffstoken abruft. Das größere Risiko liegt bei Jobs, die nur wenige Male im Jahr laufen. In Fertigungsunternehmen gehören dazu Jobs, von denen nur jemand im Controlling, im Vertriebsinnendienst oder in der Werks-IT weiß:

```tabelle
titel: Integrationen, die die 30-Tage-Grenze treffen kann
spalten: Rhythmus | Typische Integration | Warum sie scheitern kann
Monatlich, festes Datum | Planzahlen aus dem BI-Werkzeug am Monatsersten | Sieben von zwölf Abständen dauern 31 Tage *
Quartalsweise | Provisions- oder Rückvergütungsexport ins Controlling | 90 Tage zwischen zwei Läufen
Zweimal im Jahr | Scanner oder Terminals für die Inventur | Die Geräte bleiben monatelang aus
Jährlich | Preislisten-Upload im Januar, Export zum Jahresabschluss | Das Token wurde zuletzt vor einem Jahr genutzt *
Nach langer Abwesenheit | Mobile App eines Benutzers nach der Elternzeit | Benutzer werden aus der App abgemeldet
fazit: Quelle für das Verhalten: Salesforce-Wissensartikel 005461275. Die Rhythmen sind Beispiele, die Sie in Ihrer Org prüfen.
```

Der monatliche Fall fällt am wenigsten auf. Ein Job, der an jedem Monatsersten läuft, wartet nach Januar, März, Mai, Juli, August, Oktober und Dezember jeweils 31 Tage. Nutzt der Job sein Refresh Token einmal pro Lauf und verwendet es dazwischen niemand sonst, verfällt es vor dem nächsten Lauf, obwohl der Job in jeder Schnittstellenliste als „monatlich“ geführt wird. Ein Job, der sein Refresh Token alle vier Wochen nutzt, bleibt normalerweise unter der Grenze, solange kein Lauf ausfällt oder verschoben wird.

Werksferien von zwei oder drei Wochen allein gefährden eine tägliche Schnittstelle nicht. Kritisch wird es, wenn ein Job schon vorher geruht hat, etwa ein Monatsjob, der zuletzt am 1. Dezember lief und dessen Januarlauf wegen der Betriebsruhe auf den 7. Januar verschoben wird. Dazwischen liegen 37 Tage.

## Betroffene Integrationen finden, bevor sie aus dem Setup verschwinden

Der Salesforce-Artikel nennt den Anmeldeverlauf (Login History) und OAuth Usage im Setup. Beide haben Grenzen: Der Anmeldeverlauf reicht bis zu sechs Monate zurück, und die OAuth-Usage-Seiten zeigen Apps mit aktiven Tokens. Ein bereits abgelaufenes Token erscheint dort womöglich nicht mehr. Die Bestandsaufnahme beginnt deshalb außerhalb von Salesforce.

```schritte
Bestandsaufnahme | Architekt · 1 Stunde
  Jede Integration aus der Schnittstellenliste und aus den Job-Schedulern von Middleware, BI und ERP erfassen, mit dem nächsten geplanten Lauf.
Anmeldeverlauf | Admin · 15 Minuten
  Ansicht mit Application, Username, Login Time und Login Subtype anlegen, nach OAuth Refresh Token filtern (auch for Hybrid Apps), letzte Erneuerung je App und Benutzer notieren.
OAuth Usage | Admin · 15 Minuten
  Connected Apps OAuth Usage und die OAuth-Usage-Seite für External Client Apps prüfen, je Benutzer und, wo die Seite es zeigt, je Token.
Runde mit Verantwortlichen | Verantwortliche · 1 Woche
  Für jede Integration, deren nächster Lauf 30 Tage oder mehr nach der letzten Erneuerung liegt, Anmeldeverfahren und Zuständigkeit für die erneute Autorisierung klären.
```

Fehlt eine Erneuerung im Anmeldeverlauf, ist das ein Grund nachzufragen, aber kein Beweis, dass das Token abgelaufen ist. Die Integration nutzt vielleicht einen anderen Flow, erneuert unter einem anderen Benutzer oder ist seit sechs Monaten nicht gelaufen. Entscheidend ist der Vergleich zweier Termine je Integration: die letzte Erneuerung ihres Tokens und ihr nächster geplanter Lauf.

```eintrag Integration in der Schnittstellenliste
Prozess und Verantwortliche | Welcher Geschäftsprozess stillsteht, Verantwortliche in Fachbereich und IT
Nächster Lauf | Datum des nächsten geplanten Laufs, Rhythmus *
Anmeldeverfahren | OAuth-Flow, Benutzer hinter dem Token, wer Secret oder Zertifikat verwaltet
Erneute Autorisierung | Wer die Integration neu verbindet, über welche Oberfläche, in welchem Zeitfenster
Monitoring | Wer invalid_grant bei der nächsten Token-Anfrage erhält und bearbeitet
fazit: Liegt der nächste Lauf 30 Tage oder mehr nach der letzten Erneuerung, steht die Integration oben auf der Liste, auch bei verschobenen oder fehlgeschlagenen Läufen.
```

## Woran Sie den Fehler erkennen, wenn niemand damit rechnet

Eine Hintergrundintegration mit abgelaufenem Refresh Token erhält vom Token-Endpunkt den Fehler invalid_grant mit der Beschreibung „expired access/refresh token“. Was die Anwender sehen, hängt vom Werkzeug ab: ein leerer Bericht im BI-Werkzeug, ein Import, der nach der Anmeldung abbricht, eine Preisliste, die nie aktualisiert wurde, oder ein Scanner, der mitten in der Inventur eine Anmeldung verlangt. Benutzer einer interaktiven App mit Refresh Token werden aus dieser App abgemeldet und müssen sich dort neu anmelden.

```hinweis achtung
Salesforce rät ausdrücklich davon ab, Tokens mit künstlicher Aktivität am Leben zu halten, etwa mit einem geplanten Aufruf alle 25 Tage. Ein solcher Aufruf verdeckt das Problem und hält ein langlebiges Token aktiv, dessen Lebensdauer die Regel begrenzen soll.
```

Geben Sie dem Service Desk und der Werks-IT diesen Fehlertext und die Liste der seltenen Integrationen. Ein Ticket „Preislisten-Import fehlgeschlagen“ geht dann an die Person, die die Integration neu verbinden kann, und löst keine Fehlersuche in der Middleware aus.

## Welche Lösung zu welcher Integration passt

Der Salesforce-Artikel empfiehlt vier Maßnahmen: invalid_grant in der Integration abfangen, Token-Anfragen und Hintergrundjobs überwachen, für Integrationen, die seltener als alle 30 Tage laufen, eine erneute Autorisierung einplanen oder einen Flow ohne Refresh Token nutzen, etwa den JWT Bearer Flow. Was davon passt, hängt davon ab, wer die Anmeldung bestätigen muss:

```tabelle
titel: Lösung nach Anmeldesituation
spalten: Situation | Lösung | Zuständig
Serverjob ohne Person | JWT Bearer oder Client Credentials, neues Token bei jedem Lauf * | Integrationsteam
Anmeldung durch eine Person bestätigt | Vor jedem Lauf neu verbinden, als Schritt im Betriebshandbuch * | Verantwortliche im Fachbereich
SaaS eines Drittanbieters | Funktion zum erneuten Verbinden und Dokumentation vom Anbieter | Anbieter liefert, App-Verantwortliche verbinden und testen
Inventurgeräte | Eine benannte Person meldet die Geräte zu Beginn der Zählung an | Werks-IT
fazit: Ein Wechsel des Anmeldeverfahrens setzt einen Client voraus, der den Flow unterstützt, und jemanden, der Secret oder Zertifikat verwaltet und regelmäßig wechselt.
```

Für Server-zu-Server-Integrationen ohne beteiligte Person empfiehlt der [Salesforce-Artikel zum Ende des Username-Password-Flows](https://help.salesforce.com/s/articleView?id=005461279&type=1) den Client Credentials Flow. Beide Server-Flows sollten unter einem eigenen Integrationsuser mit wenigen Rechten laufen; wie ich diese Benutzer anlege, beschreibe ich unter [Salesforce-Integrationsbenutzer aufräumen](/blog/salesforce-integrationsbenutzer-aufraeumen/). Prüfen Sie vor dem Wechsel, ob das Quellsystem den Flow überhaupt unterstützt, ob der Prozess die Rechte eines persönlichen Benutzers braucht und wer die Zugangsdaten erneuern und widerrufen kann. Der Rhythmus eines Jobs allein rechtfertigt kein neues Anmeldeverfahren.

Muss eine Person die Anmeldung bestätigen, etwa bei einem BI-Werkzeug, das Daten mit den Rechten des Controllers liest, reicht eine normale Anmeldung bei Salesforce nicht. Die verantwortliche Person verbindet die Integration am Tag vor dem Lauf im jeweiligen Werkzeug neu und prüft nach dem Lauf das Ergebnis. Scheitert die Anmeldung eines Geräts, prüfen Sie auch, ob die [Einschränkung des Device Flows](https://help.salesforce.com/s/articleView?id=005461280&type=1) die Ursache ist, denn beide Änderungen traten innerhalb von vier Wochen in Kraft.

```vertiefung Für Entwickler
titel: Fehlercodes, Richtlinienwerte und die Salesforce CLI
- Token-Endpunkt nach Ablauf: {"error":"invalid_grant","error_description":"expired access/refresh token"}. Nur in nicht interaktiven Flows automatisch wiederholen; sonst die verantwortliche Person benachrichtigen.
- Flows ohne Refresh Token nach 30 Tagen: INVALID_SESSION_ID bei API-Aufrufen, invalid_token bei services/oauth2/singleaccess, {"active": false} bei services/oauth2/introspect. Den ursprünglichen Flow erneut ausführen.
- Metadaten der Connected App: Die Richtlinie „valid until revoked“ muss von Hand auf specific_inactivity:30:DAYS geändert werden. Richtlinien der External Client App: refreshTokenPolicyType SpecificInactivity, refreshTokenValidityPeriod 30, refreshTokenValidityUnit Days.
- Salesforce CLI: Die Standard-App PlatformCLI hat seit dem 9.11.2026 die Leerlaufgrenze von 30 Tagen für Anmeldungen mit sf org login web und sfdx-url; die Frist startet nur neu, wenn mit dem Refresh Token ein neues Zugriffstoken abgerufen wird. JWT-Anmeldungen halten kein Refresh Token und sind nicht betroffen (GitHub forcedotcom/cli, Issue 3668).
```

Rechenbeispiel mit angenommenen Zahlen: Ein Maschinenbauer erfasst aus Schnittstellenliste und Schedulern 14 Integrationen. Neun erneuern ihre Tokens laut Anmeldeverlauf täglich und brauchen nur eine Warnung bei invalid_grant. Drei zeigen in sechs Monaten keine Erneuerung: ein Werkzeug für den Preislisten-Upload im Januar, ein Quartalsexport der Provisionen ins Controlling und eine App für die Inventurscanner. Die Verantwortlichen bestätigen, dass alle drei Refresh Tokens nutzen und nichts anderes sie erneuert hat; ihre Tokens sind also abgelaufen. Die übrigen zwei sind ein Planungsimport am Monatsersten und ein Händlerbericht alle vier Wochen; der Bericht bleibt unter der Grenze. Der Planungsimport wechselt auf den Client Credentials Flow mit eigenem Integrationsuser, für Preislisten-Werkzeug und Provisionsexport kommt das erneute Verbinden als Schritt ins Betriebshandbuch, und für die Scanner steht eine benannte Person in der Inventur-Checkliste.

Dieselben Integrationen stehen auf der Liste für die nächste Frist: Die [Passwort-Integrationen enden im Februar 2027](/blog/salesforce-passwort-integrationen-2027/). Beide Prüfungen gehören in die regelmäßige Kontrolle der [Release Updates vor der Durchsetzung](/blog/salesforce-release-updates-testen/). Wenn Sie eine zweite Meinung zu Ihrer Schnittstellenliste möchten, finden Sie mein Vorgehen auf der Seite zur [Salesforce-Integration](/leistungen/salesforce-schnittstellen/).

## Erster Schritt: letzte Token-Erneuerung mit dem nächsten Lauf vergleichen

Nehmen Sie Schnittstellenliste und Job-Scheduler und tragen Sie zu jeder Integration den nächsten geplanten Lauf ein. Ergänzen Sie dann aus dem Anmeldeverlauf den letzten Eintrag mit dem Untertyp OAuth Refresh Token. Jede Integration, deren nächster Lauf 30 Tage oder mehr nach der letzten Erneuerung liegt, bekommt eine verantwortliche Person, ein bestätigtes Anmeldeverfahren und eine datierte Maßnahme: neu verbinden, den Flow wechseln oder eine Korrektur vom Anbieter einfordern. Stand 30.11.2026 beginnen Sie mit den Jobs, die im Dezember und Januar anstehen.
