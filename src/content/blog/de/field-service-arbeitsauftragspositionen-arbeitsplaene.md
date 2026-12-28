---
title: "Work Order Line Items: Wann braucht man sie?"
metaTitle: "Salesforce Work Order Line Items: wann sinnvoll?"
description: "Wann ein Arbeitsauftrag in Field Service Positionen braucht, welche Daten auf Arbeitsauftrag, Position und Servicetermin gehören und wozu Arbeitspläne dienen."
pubDate: 2026-12-08
lang: de
slug: field-service-arbeitsauftragspositionen-arbeitsplaene
translationKey: field-service-work-order-line-items-work-plans
topic: field-service
categories: [field-service, architecture]
tags: [Field Service, Arbeitsauftrag, Work Order Line Item, Servicetermin, Arbeitsplan, Maschinenbau]
takeaways:
  - "Ein Störungseinsatz an einer Maschine, der im ERP und nicht im Field Service bepreist wird, passt meist auf einen Arbeitsauftrag mit Arbeitstyp."
  - "Positionen lohnen sich, wenn Teile eines Auftrags eine eigene Anlage, einen eigenen Status, Preis, Arbeitstyp oder Termin brauchen."
  - "Der Servicetermin enthält, was zu einem Einsatz gehört. Was den Auftrag beschreibt, gehört auf den Arbeitsauftrag oder die Position."
  - "Arbeitspläne beschreiben Schritt für Schritt, wie ein Auftrag erledigt wird. Sie hängen am Arbeitsauftrag oder an der Position und ersetzen keine Positionen."
  - "Status und Dauer werden nicht aus den Positionen summiert, die Anlage wird nicht vererbt. Legen Sie früh fest, was synchron bleiben muss."
faq:
  - q: "Was ist der Unterschied zwischen Work Order und Work Order Line Item?"
    a: "Die Work Order (Arbeitsauftrag) beschreibt den gesamten Auftrag für einen Kunden. Ein Work Order Line Item ist ein untergeordneter Datensatz für einen Teil davon, etwa eine Anlage oder eine bepreiste Leistung, mit eigenem Status, Arbeitstyp, Preis und bei Bedarf eigenem Servicetermin."
  - q: "Ändert sich der Status des Arbeitsauftrags, wenn alle Positionen erledigt sind?"
    a: "Nein. Salesforce hält die Status von Arbeitsaufträgen, Positionen und Serviceterminen unabhängig voneinander und schließt den Arbeitsauftrag nicht automatisch ab. Wenn Sie das brauchen, bauen Sie es ausdrücklich, meist mit einem datensatzgesteuerten Flow."
  - q: "Was sind Arbeitspläne in Salesforce Field Service?"
    a: "Arbeitspläne (Work Plans) sind Checklisten mit vorgegebenen Schritten, die Techniker durch einen Auftrag führen. Auswahlregeln hängen sie automatisch an Arbeitsauftrag oder Position, und ein Schritt kann in der mobilen App einen Flow oder eine Quick Action starten."
  - q: "Gehört die Fehlerbeschreibung auf den Arbeitsauftrag oder auf den Servicetermin?"
    a: "Auf den Arbeitsauftrag. Ein Auftrag kann mehrere Einsätze brauchen, und jeder Einsatz ist ein eigener Servicetermin. Sonst wäre die Beschreibung auf mehrere Termine verteilt oder müsste von Hand kopiert werden."
draft: false
---

Ein Arbeitsauftrag ohne Work Order Line Items reicht in Salesforce Field Service, solange der Auftrag eine Anlage und eine Art von Arbeit umfasst und im Field Service nichts bepreist werden muss. Positionen lohnen sich, wenn Teile des Auftrags eine eigene Anlage, einen eigenen Status, Preis, Arbeitstyp oder Termin brauchen. Der Servicetermin enthält, was zu einem Einsatz gehört: Zeitfenster, Techniker, Status und Ist-Zeiten. Arbeitspläne beantworten eine andere Frage. Sie listen die Arbeitsschritte auf und hängen am Arbeitsauftrag oder an einer Position. Positionen gliedern also, was erledigt und bepreist wird, und Arbeitspläne führen den Techniker durch die Arbeit.

## Jeder Datensatz beantwortet eine eigene Frage

Das [Field Service Core Data Model](https://developer.salesforce.com/docs/service/field-service-dev/guide/fsl-dev-soap-core.html) beschreibt Work Order Line Items, im deutschen Salesforce Arbeitsauftragspositionen, als untergeordnete Datensätze, mit denen sich die Arbeit für die Abrechnung aufteilen oder Teilaufgaben verfolgen lassen. Die Kette vom Kundenanruf bis zum Einsatz erklärt [Field Service Arbeitsaufträge: vom Case zum Techniker](/blog/field-service-case-zu-arbeitsauftrag/). Dieser Artikel geht eine Ebene tiefer und klärt, was auf welchen Datensatz gehört.

| Datensatz | Beantwortete Frage | Beispiel bei einem Maschinenbauer |
|---|---|---|
| Arbeitsauftrag (Work Order) | Was ist für welchen Kunden unter welchem Vertrag zu tun? | Jahreswartung im Werk X |
| Position (Work Order Line Item) | Welcher Teil des Auftrags, welche Anlage, welche bepreiste Einheit? | Wartung der Abfüllmaschine 2 |
| Servicetermin (Service Appointment) | Wann, wo und von wem wird ein Einsatz durchgeführt, und wie ist er verlaufen? | Dienstag 7 bis 12 Uhr, Techniker Y |
| Arbeitsplan (Work Plan) | In welchen Schritten wird die Arbeit erledigt? | Freischalten, Dichtungen prüfen, Probelauf |
| Arbeitsschritt (Work Step) | Was tut der Techniker als Nächstes? | Drehmoment im Formular erfassen |

Bei einem strittigen Feld nutze ich eine einfache Faustregel: Stimmt die Information auch dann noch, wenn der Einsatz auf einen anderen Tag oder einen anderen Techniker verschoben wird, beschreibt sie den Auftrag und gehört nicht auf den Servicetermin. Das ist eine Entwurfsregel, keine Vorgabe der Plattform.

## Ein einfacher Störungseinsatz passt auf einen Arbeitsauftrag

Ein Störungseinsatz an einer Maschine passt auf einen Arbeitsauftrag. Dauer, Qualifikationen und Arbeitstyp stehen auf dem Arbeitsauftrag, und ein Arbeitstyp mit aktivierter Option „Auto-Create Service Appointment“ legt den Termin an. Muss der Techniker für denselben Umfang noch einmal kommen, erhält der Arbeitsauftrag einfach einen zweiten Termin. Positionen werden erst wichtig, wenn mehrere Maschinen betroffen sind, ein zweiter Spezialist getrennt eingeplant wird oder Field Service selbst einen Preis führen soll. Ein Arbeitsauftrag hat keinen eigenen Preis: Seine Preisfelder summieren die Positionen, eine bepreiste Leistung braucht also mindestens eine Position.

Jede Position bringt Entscheidungen mit, die man leicht unterschätzt. Laut [WorkOrder-Objektreferenz](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-workorder.html) wirkt sich eine Statusänderung am Arbeitsauftrag weder auf die Positionen noch auf die Servicetermine aus, und die Dauer von Arbeitsauftrag und Positionen ist voneinander unabhängig. Eine Position übernimmt die Adresse ihres Arbeitsauftrags, aber nicht dessen Anlage, so die [Hilfe zu den Positionsfeldern](https://help.salesforce.com/s/articleView?id=service.fs_work_order_line_item_fields.htm&language=en_US&type=5). Qualifikationen und benötigte Produkte bezieht sie aus ihrem eigenen Arbeitstyp und nicht vom Arbeitsauftrag. Nur die Preise werden summiert. Soll der Arbeitsauftrag mit der letzten Position abgeschlossen werden, müssen Sie diese Regel selbst bauen.

## Wann lohnen sich Work Order Line Items?

Die folgenden fünf Kriterien sprechen für Positionen. Trifft eines zu, sollten Sie Positionen prüfen. Eine automatische Entscheidung ist das nicht, denn ein eigener oder ein untergeordneter Arbeitsauftrag kann die bessere Struktur sein.

```tabelle
titel: Wann sich Work Order Line Items lohnen
spalten: Kriterium | Was die Position beiträgt | Typischer Fall
Mehrere Anlagen in einem Einsatz | Ein Datensatz je Anlage mit eigenem Status und Ergebnis * | Wartung von drei Maschinen in einem Werk
Getrennte Preise | Preisbucheintrag, Menge, Rabatt und Zwischensumme je Position | Inspektion pauschal, Reparatur getrennt bepreist
Unterschiedliche Qualifikationen | Eigener Arbeitstyp und bei Bedarf eigener Servicetermin * | Mechanik plus Elektriker für den Schaltschrank
Ergebnis je Teil | Status „Cannot Complete“ für eine Position, während die anderen erledigt sind | Ersatzteil für Maschine 2 fehlt
Rückruf oder Kampagne | Verknüpfung mit dem Element der Produktservicekampagne je Anlage | Nachrüstung eines Sicherheitsschalters an 40 Maschinen
fazit: Positionen gliedern den Auftrag. Ob die Rechnung eine oder vier Positionen hat, entscheidet der ERP- oder Abrechnungsprozess.
```

Der häufigste Grund ist die geplante Wartung. Deckt ein Wartungsplan mehrere Anlagen ab, bietet er laut [Hilfe zu Wartungsplänen](https://help.salesforce.com/s/articleView?id=sf.fs_create_maintenance.htm&language=en_US&type=5) zwei Erstellungsmethoden: einen Arbeitsauftrag je Anlage oder eine Position je Anlage unter einem übergeordneten Arbeitsauftrag. Bei Positionen legt eine zweite Einstellung fest, ob es einen Servicetermin für den übergeordneten Arbeitsauftrag oder einen je Position gibt. Für einen Kunden mit vielen Maschinen an einem Standort bevorzuge ich Positionen: ein Besuch, ein Arbeitsauftrag, eine Position je Maschine. Rückrufaktionen folgen derselben Logik, wie in [Rückrufaktionen in Salesforce: Servicekampagnen](/blog/rueckrufaktionen-service-kampagnen/) beschrieben.

Positionen sind nicht der einzige Weg, einen Auftrag aufzuteilen. Die [Richtlinien für Arbeitsaufträge](https://help.salesforce.com/s/articleView?id=sf.fs_work_order_guidelines.htm&language=en_US&type=5) beschreiben untergeordnete Arbeitsaufträge als eigenständige Datensätze, die sich einplanen, mit Status versehen und zuweisen lassen, etwa nach einer Stornierung. Ich ziehe die Grenze so: Eine Position gehört zum selben Auftrag und zum selben kaufmännischen Zusammenhang. Ein untergeordneter Arbeitsauftrag ist ein Folge- oder Teilauftrag mit eigenem Lebenszyklus, etwa ein zweiter Einsatz mit einem anderen Team Wochen später.

Bei den Qualifikationen lohnt sich ein genauerer Blick. Die Arbeitsregel „Match Skills“ prüft die Qualifikationen des übergeordneten Datensatzes eines Servicetermins, also des Arbeitsauftrags oder der Position. Ein Arbeitsauftrag fasst die Qualifikationen seiner Positionen nicht zusammen. Soll die Aufgabe des Elektrikers getrennt eingeplant werden, braucht sie einen eigenen Termin an ihrer Position. Erledigt ein Techniker alles in einem Einsatz mit einem Termin am Arbeitsauftrag, muss der Arbeitsauftrag selbst alle nötigen Qualifikationen tragen.

## Welche Informationen gehören auf Arbeitsauftrag, Position und Servicetermin?

Der Servicetermin übernimmt mehrere Werte von seinem übergeordneten Datensatz. Die [ServiceAppointment-Objektreferenz](https://developer.salesforce.com/docs/platform/object-reference/references/standard-objects/object-serviceappointment.html) nennt Adresse, Account, Servicegebiet, Dauer und Arbeitstyp, sofern der übergeordnete Datensatz ein Arbeitsauftrag oder eine Position ist. Auf derselben Seite steht, dass sich der übergeordnete Datensatz nach dem Anlegen des Termins nicht mehr ändern lässt. Positionen und neue Termine lassen sich später zwar ergänzen, aber wer bestehenden Umfang auf eine andere Ebene verschieben will, muss den Termin stornieren und neu anlegen. Wer die Ebene je Auftragsart vor dem Go-live festlegt, spart Nacharbeit.

```tabelle
titel: Wohin die wichtigsten Daten gehören
spalten: Daten | Arbeitsauftrag | Position | Servicetermin
Kunde, Vertrag, Anspruch, Case | Führt * | Über den Arbeitsauftrag | Übernimmt den Account
Fehlerbild, Priorität | Führt * | Details je Teil | Kurze Notiz zum Einsatz
Anlage | Hauptanlage des Auftrags | Anlage je Position * | Nein
Arbeitstyp, Dauer, Qualifikationen | Bei Auftrag ohne Positionen | Bei Auftrag mit Positionen | Übernimmt sie und plant damit
Zeitfenster, Techniker, Ist-Zeiten | Nein | Nein | Führt *
Bepreiste Leistung | Summen der Positionen | Preisbucheintrag, Menge, Preis * | Nein
Verbrauchte Teile | Möglich | Je Anlage * | Nein
Befunde und Messwerte | Zusammenfassung | Bezug je Anlage * | Nein
marke: führt
fazit: Der Termin enthält, was zu einem Einsatz gehört. Die Beschreibung des Auftrags bleibt auf Arbeitsauftrag und Positionen.
```

Die Reaktionszeit braucht eine eigene Erklärung. Ansprüche und Meilensteine am Arbeitsauftrag messen die Zusage, während frühester Start und Fälligkeitsdatum am Termin Vorgaben für die Planung sind. Salesforce überträgt das eine nicht in das andere; die Hotline oder ein Flow setzt das Fälligkeitsdatum anhand des Anspruchs. Verbrauchte Teile sind eigene Datensätze am Arbeitsauftrag oder an der Position, und ob sie auf der Rechnung erscheinen, entscheidet der ERP- oder Abrechnungsprozess.

Zwei Fehler sehe ich immer wieder. Der erste ist eine Fehlerbeschreibung im Servicetermin, weil der Techniker in der mobilen App den Termin öffnet. Braucht der Auftrag einen zweiten Einsatz, weiß der zweite Termin nichts davon. Der zweite Fehler sind Befunde, die am Termin gespeichert werden. Fragt der Kunde ein Jahr später, was an Maschine 2 gemessen wurde, sollte die Antwort mit der Position dieser Anlage verknüpft sein. Ein [Data-Capture-Formular](/blog/field-service-data-capture-pruefprotokolle/) speichert seine Antworten in eigenen Datensätzen und lässt sich an Arbeitsauftrag, Position oder Termin hängen; gehört das Ergebnis zu einer Maschine, ist die Position der bessere Bezugspunkt.

## Arbeitspläne beschreiben, wie die Arbeit erledigt wird

Salesforce beschreibt [Arbeitspläne](https://help.salesforce.com/s/articleView?id=sf.fs_work_plans_intro.htm&language=en_US&type=5) als vorgegebene Schritte, die Mitarbeitende im Außendienst und im Innendienst durch einen Arbeitsauftrag führen. Ein Schritt kann eine einfache Anweisung, eine Quick Action oder ein mobiler Flow sein. Auswahlregeln wählen die passende Planvorlage anhand von Standardfeldern wie Arbeitstyp, Anlage, Standort oder Servicevertrag. Beim Anlegen des Arbeitsauftrags oder der Position fügen sie eine Kopie des Plans und seiner Schritte hinzu, die den Stand der Vorlage zu diesem Zeitpunkt enthält.

```schritte
Schrittvorlagen anlegen | Serviceprozess
  Eine Vorlage je wiederkehrender Aufgabe, auf Wunsch mit Flow.
Planvorlagen bündeln | Serviceprozess
  Die Schritte je Auftragsart oder Anlagentyp ordnen.
Auswahlregeln festlegen | Admin
  Arbeitstyp, Anlage, Standort oder Servicevertrag wählen die Vorlage.
Pläne erzeugen | Automatisch
  Beim Anlegen werden Pläne und Schritte kopiert.
In der App abarbeiten | Techniker
  Ein abgeschlossener Schritt startet seinen Flow oder seine Quick Action.
```

In der [mobilen Field-Service-App](https://help.salesforce.com/s/articleView?id=service.mfs_work_plans_complete_with_mobile.htm&language=en_US&type=5) stehen die Pläne des Arbeitsauftrags oben, darunter die Pläne der Positionen, gruppiert nach Position. Beide Funktionen ergänzen sich: Die Position sagt, um welche Maschine es geht, und der Arbeitsplan an ihr sagt, wie diese Maschine gewartet wird. Ein Techniker kann einen Schritt als „Not Applicable“ (nicht zutreffend) markieren.

Ein Arbeitsplan ersetzt keine Position, und nicht jede getrennte Einheit ist eine Position. Teile werden als verbrauchte Produkte am Arbeitsauftrag oder an der Position erfasst, Arbeitszeiten gehören in die Zeiterfassung. Eine Position ist sinnvoll, wenn ein abgrenzbarer Teil des Auftrags einen eigenen Umfang, eine eigene Anlage, einen eigenen Status, Arbeitstyp, Preis oder Termin braucht. Beschreibt ein Schritt nur die Reihenfolge der Arbeit für den Techniker, ist er ein Arbeitsschritt.

```hinweis achtung
Arbeitspläne können ohne Fehlermeldung ausbleiben. Die [Hilfeseite zu den Einstellungen für Arbeitspläne](https://help.salesforce.com/s/articleView?id=fs_work_plans_customize_settings.htm&type=5&language=en_US) nennt zwei Fälle: eine Validierungsregel oder einen Lookup-Filter, der einen Arbeitsschritt blockiert, und eine Automatisierung, die beim Anlegen des Arbeitsauftrags eine Queue als Inhaber setzt. Testen Sie beides vor dem Go-live mit Ihrer eigenen Automatisierung.
```

Weil ein Plan eine Kopie ist, ändert eine spätere Anpassung der Vorlage nichts an Plänen, die bereits an offenen Arbeitsaufträgen hängen. Änderungen an Planvorlagen brauchen deshalb einen Stichtag.

## Rechenbeispiel: Störungseinsatz und Jahreswartung

Alle Angaben sind Annahmen. Ein Hersteller von Abfüllanlagen hat zwei Arten von Aufträgen.

**Störungseinsatz.** Ein Kunde meldet, dass die Abfüllmaschine 2 wegen eines Fehlers stillsteht. Die Hotline legt einen Arbeitsauftrag mit dem Arbeitstyp „Störungsbehebung Abfüllmaschine“ an, ohne Positionen. Der Arbeitstyp setzt drei Stunden und die Qualifikation „Abfülltechnik“, und weil die automatische Terminerstellung aktiv ist, legt er den Servicetermin an. Eine Auswahlregel auf den Arbeitstyp hängt einen Arbeitsplan mit vier Schritten an: Freischalten, Fehleranalyse, Reparatur und Probelauf mit Formular. Den Preis berechnet das ERP aus Zeiterfassung und verbrauchten Teilen. Findet der Techniker einen zweiten Defekt, für den ein anderer Spezialist nötig ist, folgt eine Position mit eigenem Arbeitstyp und eigenem Termin.

**Jahreswartung.** Derselbe Kunde hat drei Abfüllmaschinen und einen Palettierer in einem Werk. Der Wartungsplan erzeugt eine Position je Anlage, und jede Position erhält den Arbeitstyp ihres Maschinentyps mit Dauer und Qualifikationen. Eine Auswahlregel auf die Anlage hängt die passende Wartungsanleitung als Arbeitsplan an. Weil für den Palettierer ein Elektriker nötig ist, würde ich einen Servicetermin je Position wählen: Die Terminplanung plant die drei Termine der Abfüllmaschinen direkt nacheinander für denselben Techniker ein und den Termin des Palettierers für den Elektriker. Ein einziger Termin am übergeordneten Arbeitsauftrag würde dort die Gesamtdauer und alle Qualifikationen erfordern, dazu einen Flow für den Palettierer. Befunde und verbrauchte Teile werden je Position erfasst.

```vertiefung Für Entwickler
titel: Objekt- und Feldnamen hinter dem Beispiel
- WorkOrder.Subtotal, TotalPrice und LineItemCount summieren die Positionen. Duration und Status tun das nicht; die Objektreferenz empfiehlt für die Dauer ein eigenes Rollup-Summary-Feld.
- ServiceAppointment.ParentRecordId nimmt einen Arbeitsauftrag oder eine Position an (und andere Objekte wie Account oder Asset) und lässt sich nach dem Anlegen nicht mehr ändern.
- Die [Work-Plan-Aktionen](https://developer.salesforce.com/docs/atlas.en-us.api_action.meta/api_action/actions_obj_workplan.htm) generateWorkPlans, addWorkPlans und deleteWorkPlans nehmen die ID eines Arbeitsauftrags oder einer Position. deleteWorkPlans entfernt alle Pläne und ihre Schritte an diesem Datensatz und sollte deshalb nur vor Arbeitsbeginn laufen.
```

Die Designentscheidungen fallen einmal je Auftragsart und nicht bei jeder Meldung. Wie tief die Anlagenstruktur unter jeder Maschine reichen sollte, beschreibt [Asset-Hierarchie im Field Service: Wie tief pro Maschine?](/blog/field-service-asset-hierarchie-maschinen/).

## Erster Schritt: Struktur und Arbeitsanleitung für Ihre zehn häufigsten Aufträge festlegen

Nehmen Sie Ihre zehn häufigsten Auftragsarten und treffen Sie für jede zwei getrennte Entscheidungen. Zuerst die Struktur: ein Arbeitsauftrag, Positionen oder untergeordnete Arbeitsaufträge, mit dem passenden Kriterium aus der Positionstabelle als Begründung. Dann die Anleitung: ob der Auftrag einen Arbeitsplan erhält und auf welcher Ebene. Notieren Sie anschließend für jedes Feld, das der Techniker ausfüllt, auf welchem Datensatz es stehen soll. Diese eine Seite legt das Datenmodell fest, bevor der erste Servicetermin entsteht, und sie ist die Grundlage für die [Salesforce-Architektur](/leistungen/salesforce-architektur/) des gesamten Serviceprozesses.
