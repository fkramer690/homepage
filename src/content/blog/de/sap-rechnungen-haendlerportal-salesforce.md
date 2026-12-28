---
title: "SAP-Rechnungen im Salesforce-Händlerportal: wer filtert?"
metaTitle: "SAP-Rechnungen im Salesforce-Portal nach Kunde filtern"
description: "Wie Händler im Salesforce-Portal nur ihre eigenen SAP-Rechnungen und Lieferungen sehen: Sharing Sets, Restriction Rules, Login pro Benutzer oder Service."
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
  - "Eine Restriction Rule kann SAP-Rechnungen nach Kundennummer filtern, erlaubt aber nur einen Gleich-Vergleich und in der Enterprise Edition zwei aktive Regeln."
  - "Ein Filter in der Portalkomponente schützt nicht. Die Kundennummer muss auf dem Server vom angemeldeten Benutzer kommen, nie aus dem Browser."
  - "Händler mit mehreren Kundennummern sprengen die einfache Regel. Dann entscheiden eine Zuordnungstabelle in der Middleware oder kopierte Daten mit Sharing Sets."
  - "Prüfen Sie vor dem Go-live mit zwei echten Testhändlern, ob einer die Rechnung des anderen öffnen, finden oder in einem Bericht sehen kann."
faq:
  - q: "Funktionieren Sharing Sets für externe Objekte in Experience Cloud?"
    a: "Die Metadaten-Referenz für Sharing Sets nennt Accounts, Kontakte, Fälle, Aufträge, Arbeitsaufträge, benutzerdefinierte Objekte und einige weitere, aber keine externen Objekte. Für externe Objekte dokumentiert Salesforce Restriction Rules als Datensatzfilter."
  - q: "Kann eine Restriction Rule SAP-Daten im Händlerportal filtern?"
    a: "Ja, für externe Objekte der Adapter OData 2.0, OData 4.0 und Cross-Org, nicht für eigene Adapter. Die Regel vergleicht ein Feld mit einem Wert oder einem Benutzerfeld, zum Beispiel mit der Kundennummer des Händlers. Testen Sie vor dem Go-live, ob der Vergleich in Ihrer Org für Portalbenutzer greift."
  - q: "Sollte ich SAP-Rechnungen nach Salesforce kopieren oder live lesen?"
    a: "Kopieren Sie, wenn Händler im Portal Berichte, Suche und die ganze Historie brauchen oder wenn mehrere Kundennummern pro Händler üblich sind. Lesen Sie live, wenn die Daten minutengenau sein müssen und ein gefilterter SAP-Service oder eine Middleware schon existiert."
  - q: "Was kostet Salesforce Connect?"
    a: "Die Preisliste der Salesforce-Add-ons nennt für Salesforce Connect 4.000 US-Dollar pro Verbindung und Monat bei jährlicher Abrechnung, für Enterprise und Unlimited Edition. Prüfen Sie das aktuelle Angebot, weil sich Preise und Pakete ändern."
draft: false
---

Wenn Händler im Salesforce-Portal SAP-Rechnungen und Lieferungen sehen, muss eine Stelle auf dem Server sie nach Kundennummer filtern, und diese Stelle muss testbar sein. Bei Daten, die nach Salesforce kopiert werden, übernehmen Sharing Sets auf dem Account des Händlers diese Aufgabe. Beim Live-Zugriff über Salesforce Connect braucht es eine Restriction Rule, einen Login pro Benutzer in SAP oder einen Service, der selbst filtert, weil externe Objekte keine Freigaben kennen. Ein Filter in der Seitenkomponente schützt nicht. Ich entscheide das, bevor die erste Portalseite gebaut wird, denn eine spätere Änderung bedeutet, den Datenzugriff neu zu bauen.

## Warum externe Objekte die Freigaben des Portals ignorieren

Salesforce Connect bildet eine Tabelle oder OData-Entität aus SAP als externes Objekt in Salesforce ab, zum Beispiel Rechnungen oder Lieferungen. Die Daten bleiben in SAP und werden bei jedem Seitenaufruf gelesen. Für Portalbenutzer hat das eine Folge, die leicht übersehen wird: Die [Hinweise zu Restriction Rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_considerations.htm) halten fest, dass hinter externen Objekten keine organisationsweiten Standardeinstellungen und keine Freigabemechanismen stehen.

Wer welche Zeile sieht, hängt also nur an zwei Dingen. Die [Einrichtungsanleitung für Salesforce Connect](https://help.salesforce.com/s/articleView?language=en_US&id=platform.platform_connect_setup.htm&type=5) vergibt Objekt- und Feldrechte auf externe Objekte über Permission Sets oder Profile. Was es zurückgibt, entscheidet das externe System. Meldet sich die externe Datenquelle für alle mit einem technischen Benutzer bei SAP an, liefert SAP jede Rechnung, die dieser Benutzer lesen darf. Ein Händler mit Leserecht auf das Rechnungsobjekt kann dann jede Rechnung öffnen, deren ID er kennt, andere über die Suche finden und sie in Listenansichten und Berichten sehen.

```hinweis achtung
Ein Filter in der Lightning-Webkomponente oder in der Seiten-URL schützt nichts. Schickt der Browser die Kundennummer mit, kann ein Händler sie ändern. Die Kundennummer muss auf dem Server vom angemeldeten Benutzer kommen: aus dem Benutzerdatensatz, dem Account des Händlers oder dem Token, das die Middleware erhält.
```

## Wo kann der Filter nach Kundennummer sitzen?

Der Filter kann in Salesforce, in der Middleware oder in SAP sitzen. Jede Stelle hat einen anderen Aufwand und einen anderen Test. Ich vergleiche sie nach vier Kriterien: was Salesforce dokumentiert, wie viele Kundennummern ein Händler hat, ob Händler Berichte und Suche brauchen und wer den Filter pflegt.

```tabelle
titel: Wo der Filter nach Kundennummer sitzen kann
spalten: Option | Wo gefiltert wird | Worauf achten
Kopie plus Sharing Set | Salesforce, am Account des Händlers * | Abgleich, Speicher, Historie in zwei Systemen
Salesforce Connect plus Restriction Rule | Salesforce, bei jeder Abfrage | Ein Gleich-Vergleich, zwei Regeln in der Enterprise Edition
Salesforce Connect pro Benutzer | SAP, mit dem eigenen Login des Händlers | Jeder Händlerbenutzer braucht eine SAP-Identität
Eigene Komponente mit Apex | Apex-Code vor dem SAP-Aufruf | Systemmodus ignoriert Restriction Rules
Gefilterter Service | Middleware oder SAP, anhand des Tokens * | Kundenzuordnung wird außerhalb von Salesforce gepflegt
marke: erste Wahl
fazit: Quellen: Salesforce-Metadaten-Referenz zu Sharing Sets, Leitfaden zu Restriction Rules, Authentifizierung bei Salesforce Connect. Die markierten Zeilen sind in den meisten Händlerportalen meine erste Wahl.
```

**Kopie plus Sharing Set.** Die Middleware schreibt Rechnungen und Lieferungen in ein benutzerdefiniertes Objekt mit Lookup auf den Account des Händlers. Die [Metadaten-Referenz für Sharing Sets](https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-sharingset.html) nennt benutzerdefinierte Objekte als Ziel und Customer Community Plus, Partner Community und High-Volume-Kundenlizenzen unter den Lizenzen. Der Zugriff folgt dem Account des Portalbenutzers, Berichte und Suche funktionieren, und der Test ist derselbe wie für jedes andere Portalobjekt. Dafür zahlen Sie mit Abgleichslogik, Datenspeicher und der Frage, wie viele Jahre Historie das Portal vorhält.

**Salesforce Connect plus Restriction Rule.** Die Daten bleiben live in SAP, und eine Restriction Rule begrenzt jede Abfrage auf die Zeilen des Händlers. Mehr dazu im nächsten Abschnitt.

**Salesforce Connect pro Benutzer.** Bei der Authentifizierung pro Benutzer verwenden Abfragen den Login des aktuellen Benutzers beim externen System, wie die [Seite zur Authentifizierung bei Salesforce Connect](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/api/apex_connector_authentication.htm) beschreibt. SAP würde dann mit seinen eigenen Berechtigungen filtern. Das setzt eine SAP-Identität für jeden Händlerbenutzer voraus und einen Login, den jeder Benutzer selbst einrichtet. Für Portalbenutzer habe ich das nicht dokumentiert gefunden, deshalb würde ich es erst nach einem Test in der Sandbox einplanen.

**Eigene Komponente mit Apex.** Eine Lightning-Webkomponente ruft Apex auf, Apex ruft SAP oder die Middleware über eine Named Credential auf und übergibt die Kundennummer, die es aus dem Account des Benutzers liest. Das funktioniert ohne Salesforce Connect. Das Risiko liegt im Code: Salesforce dokumentiert, dass Code im Systemmodus nicht von Restriction Rules eingeschränkt wird. Jede Abfrage und jeder SAP-Aufruf muss die Kundennummer deshalb auf dem Server ermitteln.

**Gefilterter Service.** Die Middleware oder ein SAP-OData-Service nimmt nur Anfragen mit einem Token an, das den Händler nennt, und liefert nur dessen Zeilen. Salesforce zeigt dann, was es erhält. Das ist die robusteste Variante, wenn der Kunde schon eine API-Schicht vor SAP betreibt, weil der Filter für jeden Kanal gilt, nicht nur für das Portal.

## Wie filtert eine Restriction Rule SAP-Rechnungen?

Eine Restriction Rule ist ein Filter, den Salesforce bei jedem Zugriff auf ein Objekt für die betroffenen Benutzer ergänzt. Laut [Salesforce-Leitfaden zu Restriction Rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_about.htm) gibt es sie für benutzerdefinierte Objekte, externe Objekte, Verträge, Ereignisse, Angebote, Aufgaben und Zeitnachweise, in Lightning Experience in Enterprise, Performance, Unlimited und Developer Edition. Salesforce zeigt ein [Beispiel für ein externes Objekt](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_external_object.htm), das Benutzer auf offene Bestellungen beschränkt.

Für ein Händlerportal hat die Regel zwei Teile. Die Benutzerkriterien legen fest, für wen sie gilt, zum Beispiel für alle Benutzer mit dem Benutzertyp des Portals. Die Datensatzkriterien legen fest, welche Zeilen diese Benutzer sehen, zum Beispiel „Kundennummer auf der Rechnung gleich Kundennummer am Benutzer“. Salesforce dokumentiert [einen solchen Vergleich mit einem Benutzerfeld](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_custom_field.htm) für High-Volume-Portalbenutzer und ein Abteilungsfeld. Die Hinweise nennen die Grenzen, die für SAP-Daten zählen:

- Nur die Adapter OData 2.0, OData 4.0 und Cross-Org unterstützen Restriction Rules, eigene Adapter nicht.
- Die Datensatzkriterien erlauben nur den Gleich-Operator: kein ODER, keine Formel, keine leeren Werte, höchstens eine Lookup-Ebene.
- Die Enterprise Edition erlaubt zwei aktive Restriction Rules pro Objekt, Performance und Unlimited Edition fünf, und für einen Benutzer sollte nur eine Regel greifen.
- Salesforce rät von externen IDs in den Datensatzkriterien ab.
- Code im Systemmodus und Benutzer mit „Alle Daten anzeigen“ werden nicht eingeschränkt.

```vertiefung Für Entwickler
titel: So sieht die Regel für ein externes Rechnungsobjekt aus
- Zielobjekt: das externe Objekt für Rechnungen, zum Beispiel Invoice__x, angelegt mit dem Adapter OData 4.0.
- Benutzerkriterien: $User.UserType gleich dem Lizenztyp Ihrer Händler (zum Beispiel PowerPartner für Partner Community).
- Datensatzkriterien: ein Textfeld mit der SAP-Kundennummer am externen Objekt gleich einem Benutzerfeld mit derselben Nummer. Testen Sie, ob Ihre Org hier ein benutzerdefiniertes Benutzerfeld annimmt; die dokumentierten Beispiele verwenden Standardfelder wie $User.Department.
- Alternative: ein indirekter Lookup vom externen Objekt auf den Account, verglichen mit $User.AccountId. Die Hinweise raten von externen IDs in Datensatzkriterien ab, und der indirekte Lookup beruht auf einer. Testen Sie diese Variante ausdrücklich.
- Apex: Abfragen im Systemmodus umgehen die Regel. Verwenden Sie den Benutzermodus (WITH USER_MODE oder AccessLevel.USER_MODE) und prüfen Sie mit einem Portalbenutzer, dass die Regel greift.
- Suche: Externe Cross-Org-Objekte verlieren die SOSL-Suche, wenn eine Regel greift; bei OData testen Sie die globale Suche im Portal.
```

## Händler mit mehreren Kundennummern sprengen die einfache Regel

Der Gleich-Vergleich funktioniert, solange ein Händlerbenutzer genau eine Kundennummer hat. In der Fertigung ist das oft nicht so: Eine Händlergruppe bestellt über mehrere Auftraggebernummern, Rechnungen gehen an einen eigenen Regulierer, und eine Filiale darf nur ihre eigenen Lieferungen sehen.

Rechenbeispiel: Eine Händlergruppe hat in SAP drei Auftraggebernummern und eine Regulierernummer. Der Geschäftsführer soll alle Rechnungen sehen, der Filialleiter nur die einer Auftraggebernummer. Eine Restriction Rule mit einem Benutzerfeld deckt den Filialleiter ab. Für den Geschäftsführer bräuchte sie vier Werte in einem Feld. Salesforce dokumentiert kommagetrennte Listen nur für feste Werte in der Regel, nicht für ein Benutzerfeld mit mehreren Werten. Bleiben eine zweite Regel für eine zweite Benutzergruppe (die Enterprise Edition erlaubt insgesamt zwei), kopierte Daten oder ein Filter außerhalb von Salesforce.

Für diesen Fall bevorzuge ich einen von zwei Entwürfen:

- **Zuordnung in der Middleware.** Der Kunde pflegt an einer Stelle eine Tabelle „Portalbenutzer oder Händler-Account zu Liste der Kundennummern“. Die Middleware liest den Händler aus dem Token und schickt SAP nur die Nummern aus dieser Tabelle.
- **Kopierte Daten mit einem Account pro Kundennummer.** Jede Auftraggebernummer wird ein eigener Account in Salesforce, Rechnungen hängen an diesem Account, und der Portalbenutzer erhält Zugriff auf die Accounts der Gruppe. Dann entscheiden Sharing Sets und die Account-Struktur, und Berichte und Suche verhalten sich wie gewohnt.

Welches System die Zuordnung führt, gehört in die [Object Ownership Matrix](/blog/object-ownership-matrix-salesforce/). Sonst pflegen zwei Teams sie an zwei Stellen, und nach der ersten Umstrukturierung eines Händlers stimmen die Listen nicht mehr überein.

## Kopie oder Live-Zugriff: die Kriterien vor der Entscheidung

Ob SAP-Rechnungen nach Salesforce kopiert oder live gelesen werden, hängt weniger an der Technik als daran, was Händler damit tun. Vor der Entscheidung kläre ich mit dem Kunden diese Fragen:

- Wie aktuell müssen die Daten sein: Minuten, Stunden oder ein Tag?
- Brauchen Händler Berichte, Suche und Filter über mehrere Jahre?
- Wie viele Kundennummern hat ein Händler typischerweise, und wer pflegt diese Zuordnung?
- Welche Edition hat die Org, und ist Salesforce Connect schon lizenziert? Die [Preisliste der Salesforce-Add-ons](https://www.salesforce.com/platform/pricing-add-ons/) nennt 4.000 US-Dollar pro Verbindung und Monat bei jährlicher Abrechnung.
- Gibt es vor SAP schon eine API-Schicht, die andere Kanäle nutzen?

```pro-contra
pro: Kopie nach Salesforce
- Sharing Sets am Account, derselbe Test wie für andere Portalobjekte
- Berichte, Suche und Listenansichten funktionieren wie gewohnt
- Mehrere Kundennummern pro Händler über die Account-Struktur
contra: Live-Zugriff mit Salesforce Connect
- Daten bei jedem Seitenaufruf aktuell, kein Abgleich im Betrieb
- Keine zweite Kopie der Rechnungshistorie
- Datensatzfilter nur über Restriction Rule, Login pro Benutzer oder Service
```

Wo Rechnungen überhaupt entstehen sollten, ist eine eigene Frage; ich beschreibe sie in [Revenue Cloud Billing oder SAP](/blog/revenue-cloud-billing-oder-sap-rechnung/). Für die Wahl zwischen Shop und Händlerportal siehe [B2B Commerce oder Händlerportal](/blog/b2b-commerce-oder-haendlerportal/). Wie ich Schnittstellen zwischen Salesforce und SAP insgesamt plane, steht auf der [Leistungsseite Salesforce-Schnittstellen](/leistungen/salesforce-schnittstellen/).

## Vor dem Go-live: zwei Testhändler und eine fremde Rechnungsnummer

Jede der Varianten ist nur so sicher wie der Test, der sie zu brechen versucht. Ich lege in der Sandbox zwei Testhändler mit echten Kundennummern an und probiere jeden Weg zu den Daten des anderen Händlers aus:

```schritte
Zwei Testhändler | Admin
  Zwei Portalbenutzer verschiedener Händler, jeweils mit bekannten Rechnungs- und Liefernummern im SAP-Testsystem.
Direkter Link | Tester
  Die Rechnung des anderen Händlers über Datensatz-ID oder URL im Portal öffnen.
Suche und Listen | Tester
  Nach der fremden Rechnungsnummer suchen, Listenansichten und die verknüpfte Liste am Account öffnen.
Berichte und API | Tester
  Einen Bericht als Portalbenutzer ausführen und, falls die Lizenz API-Zugriff erlaubt, das Objekt direkt abfragen.
Anfrage ändern | Entwickler
  Eine andere Kundennummer in der Anfrage der Komponente mitschicken und prüfen, dass der Server sie ignoriert.
```

Zeigt einer dieser Tests eine fremde Zeile, sitzt der Filter an der falschen Stelle. Der erste Schritt ist deshalb eine Rechnungsnummer von Händler B, die Händler A nicht sehen darf, eingetragen in den Testplan, bevor die erste Portalseite ins Review geht.
