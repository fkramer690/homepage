---
title: "SAP-Rechnungen im Salesforce-Händlerportal: wer filtert?"
metaTitle: "Salesforce-Händlerportal: SAP-Rechnungen je Kunde schützen"
description: "Wie Händler im Salesforce-Portal nur eigene SAP-Rechnungen und Lieferungen sehen: Sharing Sets, Restriction Rules, gefilterter Service oder Login je Benutzer."
pubDate: 2026-12-28
lang: de
slug: sap-rechnungen-haendlerportal-salesforce
translationKey: sap-invoices-dealer-portal
topic: security
categories: [architecture, b2b-commerce]
contactBrief: integration
tags: [Experience Cloud, Salesforce Connect, Restriction Rules, SAP, Händlerportal, Schnittstellen]
takeaways:
  - "Externe Objekte aus Salesforce Connect haben keine Freigaben. Ohne weiteren Filter sieht ein Händler mit Leserecht jede Zeile, die der SAP-Service liefert."
  - "Eine Restriction Rule kann SAP-Rechnungen nach Kundennummer filtern, erlaubt aber nur Gleich-Vergleiche, und zwei Regeln addieren sich für einen Benutzer nicht."
  - "Ein Filter in der Portalkomponente schützt nicht. Die Kundennummer muss auf dem Server vom angemeldeten Benutzer kommen, nie aus dem Browser."
  - "Händler mit mehreren Kundennummern brauchen eine Zuordnung: in der Middleware oder als Gruppenschlüssel auf kopierten Daten, den Sharing Sets verwenden."
  - "Prüfen Sie mit zwei Testhändlern, ob einer Rechnungen des anderen öffnen, finden oder herunterladen kann. Ohne Zuordnung darf nichts erscheinen."
faq:
  - q: "Funktionieren Sharing Sets für externe Objekte in Experience Cloud?"
    a: "Die Metadaten-Referenz für Sharing Sets nennt Accounts, Kontakte, Kundenvorgänge, Aufträge, Arbeitsaufträge, benutzerdefinierte Objekte und einige weitere, aber keine externen Objekte. Für externe Objekte dokumentiert Salesforce Restriction Rules als Datensatzfilter."
  - q: "Kann eine Restriction Rule SAP-Daten im Händlerportal filtern?"
    a: "Ja, für externe Objekte der Adapter OData 2.0, OData 4.0 und Cross-Org, nicht für eigene Adapter. Die Regel vergleicht ein Feld mit festen Werten oder einem Benutzerfeld, zum Beispiel mit der Kundennummer des Händlers. Testen Sie vor dem Go-live, ob der Vergleich in Ihrer Org für Portalbenutzer greift."
  - q: "Sollte ich SAP-Rechnungen nach Salesforce kopieren oder live lesen?"
    a: "Lesen Sie live, wenn die Daten aktuell sein müssen, SAP schnell genug antwortet und entweder ein gefilterter Service existiert oder jeder Händlerbenutzer eine Kundennummer für eine Restriction Rule hat. Kopieren Sie, wenn mehrere Kundennummern pro Händler keinen solchen Service haben oder das Portal auch bei SAP-Ausfall laufen muss."
  - q: "Was kostet Salesforce Connect?"
    a: "Am 28.12.2026 nannte die Preisliste der Salesforce-Add-ons für Salesforce Connect 4.000 US-Dollar pro Verbindung und Monat bei jährlicher Abrechnung, für Enterprise und Unlimited Edition. Portallizenzen, Middleware und Betrieb kommen hinzu, vergleichen Sie also die Gesamtkosten mit einer Kopie."
draft: false
---

Wenn Händler im Salesforce-Portal SAP-Rechnungen und Lieferungen sehen, muss mindestens eine verbindliche Stelle auf dem Server sie nach Kundennummer filtern, und diese Stelle muss testbar sein. Bei Daten, die nach Salesforce kopiert werden, geben Sharing Sets auf dem Account des Händlers diesen Zugriff. Beim Live-Zugriff über Salesforce Connect braucht es eine Restriction Rule oder einen Service vor SAP, der selbst filtert, weil externe Objekte keine Freigaben kennen. Ein Filter in der Seitenkomponente schützt nicht. Ich entscheide das, bevor die erste Portalseite gebaut wird, denn eine spätere Änderung bedeutet, den Datenzugriff neu zu bauen.

## Warum externe Objekte die Freigaben des Portals ignorieren

Salesforce Connect bildet eine Tabelle oder OData-Entität aus SAP als externes Objekt in Salesforce ab, zum Beispiel Rechnungen oder Lieferungen. Die Daten bleiben in SAP und werden bei Bedarf abgefragt. Für Portalbenutzer hat das eine Folge, die leicht übersehen wird: Die [Hinweise zu Restriction Rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_considerations.htm) halten fest, dass hinter externen Objekten keine organisationsweiten Standardeinstellungen und keine Freigabemechanismen stehen.

Ohne Restriction Rule und ohne Filter vor SAP entscheiden zwei Dinge, wer welche Zeile sieht. Die [Einrichtungsanleitung für Salesforce Connect](https://help.salesforce.com/s/articleView?language=en_US&id=platform.platform_connect_setup.htm&type=5) vergibt Objekt- und Feldrechte auf externe Objekte über Permission Sets oder Profile. Was es zurückgibt, entscheidet das externe System. Meldet sich die externe Datenquelle für alle mit einem technischen Benutzer bei SAP an, liefert SAP jede Rechnung, die dieser Benutzer lesen darf. Jeder Zugriffsweg, den das Portal einem Händler mit Leserecht bietet, also Detail-URL, Listenansicht, Suche, Bericht oder API, kann dann jede Rechnung zeigen, die der technische Benutzer erreicht.

```hinweis achtung
Ein Filter in der Lightning-Webkomponente oder in der Seiten-URL schützt nichts. Schickt der Browser die Kundennummer mit, kann ein Händler sie ändern. Die Kundennummer muss auf dem Server vom angemeldeten Benutzer kommen: aus dem Benutzerdatensatz, dem Account des Händlers oder einem Token, das die Middleware prüft.
```

## Wo kann der Filter nach Kundennummer sitzen?

Der Filter kann in Salesforce, in der Middleware oder in SAP sitzen. Jede Stelle hat einen anderen Aufwand und einen anderen Test. Ich vergleiche sie nach vier Kriterien: was Salesforce dokumentiert, wie viele Kundennummern ein Händler hat, ob das Portal bei einem SAP-Ausfall weiterlaufen muss und wer die Zuordnung von Händlern zu Kundennummern pflegt.

```tabelle
titel: Wo der Filter nach Kundennummer sitzen kann
spalten: Option | Wo gefiltert wird | Worauf achten
Gefilterter Service | Middleware oder SAP, anhand eines geprüften Tokens | Alle Kanäle müssen ihn nutzen, ohne Zuordnung keine Daten
Salesforce Connect plus Restriction Rule | Salesforce, bei jeder Abfrage im Benutzerkontext | Nur Gleich-Vergleich, pro Benutzer sollte nur eine Regel greifen, Kindobjekte eigens schützen
Kopie plus Sharing Set | Salesforce, am Account des Händlers | Abgleich, Speicher, externe Standardfreigabe auf privat
Eigene Komponente mit Apex | Apex-Code vor dem SAP-Aufruf | Die Restriction Rule schützt den Aufruf nicht, er braucht eine eigene Prüfung
Salesforce Connect pro Benutzer | SAP, mit dem eigenen Login des Händlers | SAP-Identität je Händlerbenutzer, vorher Test in der Sandbox
fazit: Quellen: Salesforce-Metadaten-Referenz zu Sharing Sets, Leitfaden zu Restriction Rules, Einrichtungsanleitung Salesforce Connect. Die Reihenfolge der Zeilen ist die Reihenfolge, in der ich die Optionen prüfe.
```

**Gefilterter Service.** Die Middleware oder ein SAP-OData-Service nimmt nur Anfragen mit einem Token an, das er prüft (Signatur, Aussteller, Empfänger, Ablauf), und ermittelt die Kundennummern aus einer Zuordnung, die er selbst pflegt, nicht aus einem Parameter der Anfrage. Fehlt die Zuordnung, liefert er nichts. Betreibt der Kunde schon eine solche API-Schicht vor SAP und laufen alle Kanäle darüber, gilt der Filter für Portal, Shop und jeden Agenten zugleich. Salesforce zeigt dann, was es erhält.

**Salesforce Connect plus Restriction Rule.** Die Daten bleiben live in SAP, und eine Restriction Rule begrenzt Abfragen im Kontext des Benutzers auf die Zeilen des Händlers. Das passt, wenn jeder Händlerbenutzer genau eine Kundennummer hat.

**Kopie plus Sharing Set.** Die Middleware schreibt Rechnungen und Lieferungen in ein benutzerdefiniertes Objekt mit Lookup auf den Account des Händlers. Die [Metadaten-Referenz für Sharing Sets](https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-sharingset.html) nennt benutzerdefinierte Objekte als Ziel und Customer Community Plus, Partner Community und High-Volume-Kundenlizenzen unter den Lizenzen. Das Sharing Set gibt nur Zugriff frei; die externe Standardfreigabe des Objekts muss privat sein, und die Portalprofile dürfen nur lesen. Berichte und Suche verhalten sich dann wie bei jedem anderen Portalobjekt, und das Portal funktioniert auch bei einem SAP-Ausfall. Dafür zahlen Sie mit Abgleichslogik, Datenspeicher und der Entscheidung, wie viele Jahre Historie das Portal vorhält.

**Eigene Komponente mit Apex.** Eine Lightning-Webkomponente ruft Apex auf. Dabei sind zwei Fälle zu trennen. Fragt Apex das externe Objekt ab, muss die Abfrage im Benutzermodus laufen, weil Salesforce dokumentiert, dass Code im Systemmodus nicht von Restriction Rules eingeschränkt wird. Ruft Apex SAP oder die Middleware direkt über eine Named Credential auf, spielt die Restriction Rule keine Rolle: Der Code muss die Kundennummer selbst aus dem Account des Benutzers lesen. Der Zielservice kann sie nur dann erneut prüfen, wenn Salesforce eine signierte Identität des Benutzers mitschickt, etwa über einen Token-Austausch, und keinen bloßen Parameter.

**Salesforce Connect pro Benutzer.** Bei der Authentifizierung pro Benutzer richtet jeder Benutzer seinen eigenen Login beim externen System ein, und SAP filtert mit seinen eigenen Berechtigungen. Das setzt eine SAP-Identität für jeden Händlerbenutzer voraus. Die Kombination aus Portalbenutzern, OData-Adapter und SAP-Login habe ich nicht dokumentiert gefunden. Ich behandle diese Option deshalb als technische Machbarkeitsprüfung in der Sandbox, bevor sie eingeplant wird.

## Wie filtert eine Restriction Rule SAP-Rechnungen?

Eine Restriction Rule ist ein Filter, den Salesforce bei jedem Zugriff auf ein Objekt für die betroffenen Benutzer ergänzt. Laut [Salesforce-Leitfaden zu Restriction Rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_about.htm) gibt es sie für benutzerdefinierte Objekte, externe Objekte, Verträge, Ereignisse, Angebote, Aufgaben und Zeitnachweise, in Lightning Experience in Enterprise, Performance, Unlimited und Developer Edition. Salesforce zeigt ein [Beispiel für ein externes Objekt](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_external_object.htm), das Benutzer auf offene Bestellungen beschränkt.

Für ein Händlerportal hat die Regel zwei Teile. Die Benutzerkriterien legen fest, für wen sie gilt, zum Beispiel für alle Benutzer mit dem Benutzertyp des Portals. Die Datensatzkriterien legen fest, welche Zeilen diese Benutzer sehen, zum Beispiel „Kundennummer auf der Rechnung gleich Kundennummer am Benutzer“. Salesforce dokumentiert [einen solchen Vergleich mit einem Benutzerfeld](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_custom_field.htm) für High-Volume-Portalbenutzer und ein Abteilungsfeld. Die Hinweise nennen die Grenzen, die für SAP-Daten zählen:

- Nur die Adapter OData 2.0, OData 4.0 und Cross-Org unterstützen Restriction Rules, eigene Adapter nicht.
- Die Datensatzkriterien erlauben nur den Gleich-Operator: kein UND oder ODER, keine Formel, keine leeren Werte, höchstens eine Lookup-Ebene.
- Die Enterprise Edition erlaubt zwei aktive Restriction Rules pro Objekt, Performance und Unlimited Edition fünf. Für einen Benutzer sollte nur eine Regel greifen, zwei Regeln ergeben also nicht mehr Zeilen.
- Eine Regel auf Rechnungen schränkt keine Kindobjekte ein. Rechnungspositionen, Lieferpositionen und Dokumente brauchen einen eigenen Schutz.
- Code im Systemmodus und Benutzer mit „Alle Daten anzeigen“ oder „Alle Datensätze anzeigen“ werden nicht eingeschränkt.

```vertiefung Für Entwickler
titel: So sieht die Regel für ein externes Rechnungsobjekt aus
- Zielobjekt: das externe Objekt für Rechnungen, zum Beispiel Invoice__x, angelegt mit dem Adapter OData 4.0.
- Benutzerkriterien: $User.UserType gleich dem Lizenztyp Ihrer Händler (zum Beispiel PowerPartner für Partner Community).
- Datensatzkriterien: ein Textfeld mit der SAP-Kundennummer am externen Objekt gleich einem Benutzerfeld mit derselben Nummer. Testen Sie, ob Ihre Org hier ein benutzerdefiniertes Benutzerfeld annimmt; die dokumentierten Beispiele verwenden Standardfelder wie $User.Department.
- Alternative: ein indirekter Lookup vom externen Objekt auf den Account, verglichen mit $User.AccountId. Die Hinweise raten von externen IDs in Datensatzkriterien ab, und der indirekte Lookup beruht auf einer. Testen Sie diese Variante ausdrücklich.
- Apex: SOQL auf das externe Objekt WITH USER_MODE oder mit AccessLevel.USER_MODE. Einen direkten HTTP-Aufruf an SAP deckt die Regel gar nicht ab.
- Performance: Die Hinweise empfehlen indizierte Felder in den Datensatzkriterien. Prüfen Sie bei OData, dass der SAP-Service selbst nach der Kundennummer filtern kann.
```

## Händler mit mehreren Kundennummern sprengen die einfache Regel

Der Gleich-Vergleich funktioniert, solange ein Händlerbenutzer genau eine Kundennummer hat. In der Fertigung ist das oft nicht so: Eine Händlergruppe bestellt über mehrere Auftraggebernummern, Rechnungen gehen an einen eigenen Regulierer, und eine Filiale darf nur ihre eigenen Lieferungen sehen.

Rechenbeispiel: Eine Händlergruppe hat in SAP drei Auftraggebernummern und eine Regulierernummer. Der Geschäftsführer soll alle Rechnungen sehen, der Filialleiter nur die einer Auftraggebernummer. Eine Restriction Rule mit einem Benutzerfeld deckt den Filialleiter ab. Für den Geschäftsführer bräuchte das Benutzerfeld vier Werte, und die kommagetrennten Listen, die Salesforce dokumentiert, sind feste Werte in der Regel selbst. Eine zweite Regel hilft nicht, weil pro Benutzer nur eine Regel greifen sollte. Die Gruppe braucht deshalb eine Zuordnung außerhalb der einfachen Regel:

- **Zuordnung in der Middleware.** Der Kunde pflegt an einer Stelle eine Tabelle „Händler-Account zu Liste der Kundennummern“. Die Middleware liest den Händler aus dem geprüften Token und schickt SAP nur die Nummern aus dieser Tabelle.
- **Gruppenschlüssel auf kopierten Daten.** Jede Rechnung in Salesforce trägt den Account des Auftraggebers und einen Gruppenschlüssel. Ein Sharing Set gibt Filialbenutzern Zugriff über ihren eigenen Account, ein zweites Sharing Set für das Profil der Gruppenbenutzer vergleicht den Gruppenschlüssel an deren Account mit dem Schlüssel auf der Rechnung. Die Metadaten-Referenz nennt solche Account-Felder als möglichen Vergleich; testen Sie den Aufbau mit beiden Profilen. Legen Sie fest, ob der Schlüssel die heutige Gruppe abbildet oder die Gruppe zum Rechnungsdatum, sonst ändert eine Umstrukturierung unbemerkt den Zugriff auf alte Rechnungen.

Welches System die Zuordnung führt und wer Änderungen bei einer Umstrukturierung freigibt, gehört in die [Object Ownership Matrix](/blog/object-ownership-matrix-salesforce/). Sonst pflegen zwei Teams sie an zwei Stellen, und nach der ersten Umstrukturierung stimmen die Listen nicht mehr überein.

## Kopie oder Live-Zugriff: die Kriterien vor der Entscheidung

Ob SAP-Rechnungen nach Salesforce kopiert oder live gelesen werden, hängt weniger an der Technik als daran, was Händler damit tun und wie zuverlässig SAP antwortet. Vor der Entscheidung kläre ich mit dem Kunden diese Fragen:

- Wie aktuell müssen die Daten sein: Minuten, Stunden oder ein Tag?
- Muss das Portal Rechnungen zeigen, während SAP ausfällt oder langsam ist, etwa im Monatsabschluss?
- Brauchen Händler Berichte und Filter über mehrere Jahre, und kann der SAP-Service diese Historie effizient filtern und seitenweise liefern?
- Wie viele Kundennummern hat ein Händler typischerweise, und wer pflegt diese Zuordnung?
- Was kostet der ganze Aufbau? Am 28.12.2026 nannte die [Preisliste der Salesforce-Add-ons](https://www.salesforce.com/platform/pricing-add-ons/) für Salesforce Connect 4.000 US-Dollar pro Verbindung und Monat bei jährlicher Abrechnung. Datenspeicher für eine Kopie, Middleware und Betrieb gehören in denselben Vergleich.

```pro-contra
pro: Kopie nach Salesforce
- Sharing Sets am Account, derselbe Test wie für andere Portalobjekte
- Portal funktioniert auch bei einem SAP-Ausfall
- Mehrere Kundennummern pro Händler über einen Gruppenschlüssel
contra: Live-Zugriff mit Salesforce Connect
- Daten werden bei Bedarf aus SAP gelesen, kein Abgleich im Betrieb
- Keine zweite Kopie der Rechnungshistorie
- Datensatzfilter nur über Restriction Rule oder gefilterten Service
```

Meine Reihenfolge ist deshalb: Eine vorhandene API-Schicht, die schon pro Händler berechtigt, kommt zuerst. Ohne sie und mit genau einer Kundennummer pro Händlerbenutzer ist Salesforce Connect mit einer Restriction Rule die schlankste Variante. Bei mehreren Kundennummern ohne Service, der sie zuordnet, bei hohem Berichtsbedarf oder bei einem oft langsamen SAP kopiere ich die Daten.

Wo Rechnungen überhaupt entstehen sollten, ist eine eigene Frage; ich beschreibe sie in [Revenue Cloud Billing oder SAP](/blog/revenue-cloud-billing-oder-sap-rechnung/). Für die Wahl zwischen Shop und Händlerportal siehe [B2B Commerce oder Händlerportal](/blog/b2b-commerce-oder-haendlerportal/). Wie ich Schnittstellen zwischen Salesforce und SAP insgesamt plane, steht auf der [Leistungsseite Salesforce-Schnittstellen](/leistungen/salesforce-schnittstellen/).

## Vor dem Go-live: zwei Testhändler und eine fremde Rechnungsnummer

Jede der Varianten ist nur so sicher wie der Test, der sie zu brechen versucht. In der Sandbox und im SAP-Testsystem lege ich zwei Testhändler mit kontrollierten Testdaten in der Struktur der Produktion an und probiere jeden Weg zu den Daten des anderen Händlers aus:

```schritte
Zwei Testhändler | Admin
  Zwei Portalbenutzer verschiedener Händler, dazu ein Benutzer ganz ohne Zuordnung zu einer Kundennummer.
Direkter Link | Tester
  Rechnung, Positionen und PDF des anderen Händlers über Datensatz-ID oder URL im Portal öffnen.
Suche und Listen | Tester
  Nach der fremden Rechnungsnummer suchen, Listenansichten und die verknüpfte Liste am Account öffnen.
Berichte und API | Tester
  Einen Bericht als Portalbenutzer ausführen und, falls die Lizenz API-Zugriff erlaubt, das Objekt direkt abfragen.
Anfrage ändern | Entwickler
  Eine Anfrage mit fremder Kundennummer und eine mit abgelaufenem Token senden: Die erste liefert keine fremde Zeile, die zweite wird mit einer Fehlermeldung abgewiesen.
```

Der Benutzer ohne Zuordnung darf keine einzige Rechnung sehen, und kein Portalprofil und kein Permission Set darf „Alle Datensätze anzeigen“ auf den Rechnungsobjekten tragen. Zeigt einer dieser Tests eine fremde Zeile, sitzt der Filter an der falschen Stelle. Der erste Schritt ist deshalb eine Rechnungsnummer von Händler B, die Händler A nicht sehen darf, eingetragen in den Testplan, bevor die erste Portalseite ins Review geht.
