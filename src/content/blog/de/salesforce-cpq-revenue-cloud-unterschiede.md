---
title: "Salesforce CPQ vs. Revenue Cloud: Die echten Unterschiede"
metaTitle: "Wechsel von CPQ zu Revenue Cloud: Migration, kein Upgrade"
description: "Von Salesforce CPQ zu Revenue Cloud gibt es kein Upgrade, nur eine Migration: neues Datenmodell, neuer Konfigurator, neue Preislogik. Was sich unterscheidet."
pubDate: 2026-10-28
updatedDate: 2026-12-07
lang: de
slug: salesforce-cpq-revenue-cloud-unterschiede
translationKey: cpq-vs-revenue-cloud-differences
topic: revenue
categories: [revenue-cloud, architecture]
tags: [Salesforce CPQ, Revenue Cloud, Salesforce Billing, SteelBrick, Datenmodell, Migration]
takeaways:
  - "CPQ und Billing sind Managed Packages mit den Namespaces SBQQ und blng. Revenue Cloud nutzt diese Pakete nicht."
  - "Wo CPQ Produktregeln, Preisregeln und ein JavaScript-Plugin nutzt, arbeitet Revenue Cloud mit Constraint-Engine und Preisprozeduren."
  - "Revenue Cloud führt verkaufte Produkte als Assets mit zugehörigen Zeiträumen. Änderungen werden über einen Auftrag aktiviert, meist auf Basis eines Angebots."
  - "Berichte, die auf CPQ-Paketobjekten basieren, werden auf Standardobjekten neu gebaut. Budgetieren Sie eine angepasste Org wie eine Neueinführung."
faq:
  - q: "Ist Revenue Cloud ein Upgrade von Salesforce CPQ?"
    a: "Nein. Die Salesforce-Hilfe schreibt, dass Revenue Cloud nicht einfach die nächste Version von Salesforce CPQ ist und sich die Datenmodelle erheblich unterscheiden. Ein Versions-Upgrade gibt es nicht; Konfiguration, Preise und Daten werden neu gebaut oder migriert."
  - q: "Nutzt Revenue Cloud die SBQQ-Objekte?"
    a: "Nein. Revenue Cloud nutzt weder das CPQ-Paket noch dessen Namespace SBQQ. Revenue Cloud arbeitet auf Standardobjekten wie Product2, Quote, Order und Asset sowie auf Objekten für Katalog, Preise und Konfiguration."
  - q: "Was ersetzt die CPQ-Preisregeln in Revenue Cloud?"
    a: "Preisprozeduren in Salesforce Pricing. Eine Prozedur führt Preiselemente in festgelegter Reihenfolge aus, liest Preisdaten meist über Decision Tables und zeigt, wenn aktiviert, jeden Schritt in einem Preis-Wasserfall. Eigene Logik aus einem JavaScript Quote Calculator Plugin muss dafür neu entworfen werden."
  - q: "Was ersetzt die CPQ-Produktregeln?"
    a: "Der Product Configurator mit Produktklassifizierungen und Attributen sowie bei komplexen Produkten die Constraint Rules Engine mit der Constraint Modeling Language (CML). Für einfache Abhängigkeiten können Wenn-dann-Konfigurationsregeln genügen, komplexe Abhängigkeiten werden als deklarative Bedingungen formuliert."
  - q: "Können CPQ und Revenue Cloud in derselben Org laufen?"
    a: "Ja. Die Salesforce-Hilfe dokumentiert den Parallelbetrieb, wenn das CPQ-Paket installiert und Revenue Cloud bereitgestellt ist, und nennt das Behalten der CPQ-Lizenz als Planungsthema einer Migration. Bei einem schrittweisen Umstieg werden beide eine Zeit lang parallel betrieben. Planen Sie also, welche Produkte und Kunden zuerst migriert werden."
draft: false
---

Salesforce CPQ und Revenue Cloud lösen dieselbe Aufgabe: konfigurieren, bepreisen, anbieten und abrechnen. Technisch sind es verschiedene Produkte. CPQ und Salesforce Billing sind Managed Packages aus SteelBrick, deren Kernobjekte unter den Namespaces SBQQ und blng liegen, neben Standardobjekten wie Product2 und Opportunity. Revenue Cloud läuft auf Standardobjekten, konfiguriert mit einer Constraint-Engine, rechnet Preise mit Preisprozeduren und führt verkaufte Produkte als Assets. Die Salesforce-Hilfe schreibt, dass sich die Datenmodelle "differ significantly" und dass Revenue Cloud "not just the next version of Salesforce CPQ" sei. Für CPQ-Kunden heißt das: Regeln, Preise und Daten werden neu entworfen, denn ein Paket-Upgrade gibt es nicht, nur eine Migration.

## Woher kommen die beiden Produkte?

Salesforce hat die Übernahme von SteelBrick laut [SiliconANGLE](https://siliconangle.com/2015/12/24/salesforce-confirms-360m-acquisition-of-quote-to-cash-startup-steelbrick/) im Dezember 2015 für rund 360 Millionen Dollar angekündigt und Anfang 2016 abgeschlossen. Die Quote-to-Cash-Software von SteelBrick lief schon damals nativ auf der Salesforce-Plattform. Daraus wurden Salesforce CPQ und Salesforce Billing, beide als Managed Packages installiert. CPQ-Objekte tragen das Präfix `SBQQ__`, zum Beispiel `SBQQ__Quote__c`, und der [Billing Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.blng_dev.meta/blng_dev/blng_custom_objects_parent.htm) führt seine Objekte unter `blng__`.

Die Entwicklerdokumentation von Revenue Cloud reicht bis Spring '24 (API 60.0) zurück; damals hieß das Produkt Revenue Lifecycle Management. Danach wurde es als Revenue Cloud Advanced verkauft. Die Salesforce-Hilfe nennt das Produkt heute Revenue Management oder Agentforce Revenue Management, die Lizenzen heißen weiter Revenue Cloud Growth, Advanced und Billing. Ich verwende hier Revenue Cloud, den Namen auf dem Bestellformular. Der [Developer Guide zu Winter '27](https://developer.salesforce.com/docs/atlas.en-us.revenue_lifecycle_management_dev_guide.meta/pcm_parent.htm) trägt den Titel "Revenue Management Developer Guide" und beschreibt Standardobjekte und Business APIs je Bereich. Salesforce selbst schrieb im Juli 2025, man habe "rebuilt its CPQ solution as the all-new Revenue Cloud". CPQ hat inzwischen das Verkaufsende erreicht, ein End-of-Life-Datum gibt es nicht; die Einzelheiten stehen in [Salesforce CPQ Verkaufsende: Was gilt im Oktober 2026?](/blog/salesforce-cpq-verkaufsende-status/). Wie Revenue Cloud Growth, Revenue Cloud Advanced und die alten Namen zusammenhängen, steht in [Revenue Cloud Advanced, Revenue Cloud und CPQ](/blog/revenue-cloud-produktnamen-rlm-rca/).

```zeitleiste
2015-12 | Salesforce kündigt die Übernahme von SteelBrick an (abgeschlossen Anfang 2016), die Basis von Salesforce CPQ und Salesforce Billing
Spring '24 | Revenue Lifecycle Management in der Entwicklerdokumentation (API 60.0)
2025-07 | Salesforce: CPQ neu gebaut als "all-new Revenue Cloud"
Winter '27 | Developer Guide heißt "Revenue Management Developer Guide"
```

## Die Unterschiede auf einen Blick

| Bereich | Salesforce CPQ und Billing (SteelBrick) | Revenue Cloud |
|---|---|---|
| Technische Form | Managed Packages, Namespaces `SBQQ` und `blng` | Standarddatenmodell der Plattform, API-first beim Angebot |
| Angebot, Auftrag, Verkauftes | Paketobjekte wie `SBQQ__Quote__c`, Subscription-Datensätze am Vertrag | Standardobjekte Quote, Order, Asset |
| Produktmodell | Produkte und Bundles mit Features und Optionen | Kataloge, Kategorien, Produktklassifizierungen mit Attributen, Bundles |
| Konfigurationsregeln | Produktregeln: Validation, Selection, Filter, Alert | Konfigurationsregeln und Constraint Rules Engine mit CML |
| Preisberechnung | Preisregeln, optional JavaScript Quote Calculator Plugin | Preisprozeduren, Decision Tables, Context Definitions, Preis-Wasserfall |
| Nach dem Verkauf | Vertrag mit Subscription-Datensätzen | Assets mit Asset State Periods und Asset Actions |
| Nachtrag und Verlängerung | Neues Angebot mit Opportunity zum Vertrag | Nachtrag oder Verlängerung, aktiviert über einen Auftrag, meist nach einem Angebot |
| Freigaben | Paket Advanced Approvals | Advanced Approvals als Invocable Actions und Business APIs |
| Auftrag bis Erfüllung | Auftrag aus dem Angebot erzeugt | Auftrag, optional über Dynamic Revenue Orchestrator (Advanced, Freemium-Zugang, Volumenbedingungen klären) |
| Abrechnung | Paket Salesforce Billing (setzt CPQ voraus) | Grundlegende Rechnungsstellung in Advanced; Add-on Revenue Cloud Billing für Usage Rating und Digital Wallet, Zahlungen, Mahnwesen, Nebenbuch |
| Berichte und Dashboards | Teils auf Paketobjekten gebaut | Berichte auf CPQ-Objekten auf Standardobjekten neu gebaut |
| Ablage der Konfiguration | Überwiegend Datensätze, dazu Metadaten | Katalog, Preise und Regeln überwiegend Datensätze, Einstellungen und Flows Metadaten |
| Status Oktober 2026 | Verkaufsende, Wartungsphase, keine neuen Funktionen | Aktiv weiterentwickelt, verkauft als Growth und Advanced |

Die Quellen zur Tabelle folgen in den Abschnitten unten. Die Zeile zur Ablage der Konfiguration nennt eine Gemeinsamkeit, die im Betrieb zählt: Laut [Gearset](https://docs.gearset.com/en/articles/11169961-how-to-compare-and-deploy-revenue-cloud-advanced) liegt ein großer Teil der Konfiguration in beiden Produkten als Daten vor, Einstellungen, Flows und Preisprozeduren sind dagegen Metadaten. Deployments brauchen also in beiden Fällen Daten-Templates und Metadaten-Deployments, allerdings für andere Objekte.

## Wie unterscheiden sich Produktmodell und Konfigurator?

In CPQ ist ein konfigurierbares Produkt ein Bundle mit Features und Optionen. [Produktregeln](https://trailhead.salesforce.com/content/learn/modules/salesforce-cpq-features/product-and-price-rules) gibt es in vier Typen: Validation-Regeln prüfen Kombinationen, Selection-Regeln fügen Optionen hinzu, entfernen, verstecken oder sperren sie, Filter-Regeln filtern vorab, was hinzugefügt werden kann, und Alert-Regeln zeigen Hinweise. Jede Regel ist eine ausdrückliche Wenn-dann-Aussage mit eigenen Bedingungs- und Aktionsdatensätzen.

Revenue Cloud beginnt beim Katalog. Laut [Trailhead](https://trailhead.salesforce.com/content/learn/modules/product-catalog-management-with-revenue-cloud/get-started-with-product-catalog-management) ist eine Produktklassifizierung eine Vorlage mit einer Reihe von Attributen. Produkte, die daraus entstehen, erben die Attribute und können einzelne überschreiben. Für variantenreiche Maschinen ändert das die Modellierungsfrage: Eigenschaften wie Spannung oder Farbe können Attribute werden, statt eigene Optionen oder Produkte zu sein. Ob Attribute, Produktvarianten oder ein Constraint-Modell am besten passen, ist eine Designentscheidung für jede Produktlinie.

Für die Regeln bietet Revenue Cloud die [Constraint Rules Engine](https://trailhead.salesforce.com/content/learn/modules/product-configuration-with-revenue-cloud/explore-product-configurator-with-constraint-rules-engine). Sie setzt deklarative Beziehungen zwischen Optionen durch und lässt während der Konfiguration nur gültige Werte und Kombinationen zu. Regeln entstehen in der Constraint Modeling Language (CML), entweder direkt im CML-Editor oder ohne Code im Visual Builder. Trailhead beschreibt den Unterschied selbst: Regelbasierte Ansätze arbeiten mit ausdrücklicher Wenn-dann-Logik, constraint-basierte mit deklarativen Bedingungen zwischen Optionen und brauchen für komplexe Produkte weniger Regeln.

Meine Einschätzung: Für einen Hersteller ist das die größte Änderung. Dreihundert Produktregeln werden nicht zu dreihundert Constraints. Jemand muss verstehen, was die Regeln technisch bedeuten, und sie neu modellieren. Diese Person arbeitet meist im Produktmanagement oder in der Konstruktion, selten im CRM-Team.

## Preisprozeduren ersetzen Preisregeln und Plugin

In CPQ automatisieren [Preisregeln](https://trailhead.salesforce.com/content/learn/modules/salesforce-cpq-features/product-and-price-rules) Berechnungen und schreiben Felder der Angebotspositionen. Wo das nicht reichte, haben viele Orgs das [JavaScript Quote Calculator Plugin](https://developer.salesforce.com/docs/revenue/cpq-plugins/guide/cpq-dev-jsqcp-parent.html) ergänzt: eigener JavaScript-Code, als Custom Script gespeichert, der die Berechnung im Quote Line Editor verändert.

Revenue Cloud rechnet mit [Salesforce Pricing](https://trailhead.salesforce.com/content/learn/modules/revenue-cloud-design/configure-pricing-for-products). Eine Context Definition übergibt die Produktdaten aus dem Angebot an eine Preisprozedur. Die Prozedur führt ihre Preiselemente in festgelegter Reihenfolge aus, meist holen Decision Tables die Preisdaten, und das Ergebnis geht zurück ins Angebot. Ist ein Preis-Wasserfall aktiviert und in der Prozedur abgebildet, zeigt er jeden Schritt vom Listenpreis bis zum Nettopreis. Für Controlling und Prüfungen ist das ein echter Fortschritt, weil die Frage "warum dieser Preis?" auf dem Bildschirm beantwortet wird.

Für ein Quote Calculator Plugin gibt es kein direktes Gegenstück. Seine Logik muss auf Prozedurelemente, Decision Tables oder einen externen Aufruf verteilt werden. Ein Rechenbeispiel mit angenommenen Zahlen: Ein Komponentenhersteller hat 40 Preisregeln und ein Plugin mit einigen hundert Zeilen JavaScript für Händlerrabatte. Jede Regel und jeder Zweig im Plugin wird zur Designentscheidung: Wird dieser Punkt noch gebraucht, gehört er in eine Prozedur, oder sollte der Preis aus SAP stammen?

## Wie unterscheiden sich Verträge, Nachträge und Verlängerungen?

In CPQ mündet der Verkauf in einen Vertrag. Laut [Trailhead](https://trailhead.salesforce.com/content/learn/modules/sf_cpq/sf_cpq_manage_contracts_renewals) enthält der Vertrag Subscription-Datensätze für Abo-Produkte. Ein Nachtrag erzeugt ein neues Angebot und eine Opportunity, die für die Restlaufzeit bepreist werden, und CPQ kann Verlängerungs-Opportunities und Angebote automatisch anlegen.

Revenue Cloud führt die installierte Basis als Assets. [Trailhead](https://trailhead.salesforce.com/content/learn/modules/asset-lifecycle-management-with-revenue-cloud/manage-customer-asset-amendments) beschreibt Änderungen an Assets, die als Angebot verarbeitet und über einen Auftrag abgeschlossen werden; Aufträge aus anderen Kanälen wie einem Shop können ohne Angebot eingehen. Asset State Periods halten die Menge über die Zeit fest, Asset Actions protokollieren jede Änderung, etwa einen Upsell, und das Angebot zeigt Startmenge, Änderung und Endmenge.

Für Hersteller mit Wartungsverträgen und Abos ist das die zweite große Änderung. Werden offene CPQ-Subscriptions für spätere Nachträge und Verlängerungen migriert, müssen sie zu Assets mit korrekter Historie werden. Die Salesforce-Hilfe behandelt das im Migrationsleitfaden unter den Asset-Daten. Bei einem Neustart auf grüner Wiese bleibt CPQ stattdessen die Referenz für alte Verträge.

## Auch Abrechnung und Freigaben sind getrennte Produkte

Auch das Paket Salesforce Billing und Revenue Cloud Billing sind getrennte Produkte. Revenue Cloud Advanced deckt bereits grundlegende Rechnungsstellung ab, etwa Abrechnungspläne und Rechnungen für Einmal- und Abo-Produkte. Laut [Salesforce](https://www.salesforce.com/sales/revenue-cloud-billing/) umfasst das Add-on Revenue Cloud Billing nutzungsbasierte Abrechnung mit Digital Wallet, eine Invoicing Engine mit Dokumenterstellung, Zahlungen, Mahnwesen, Steuern über externe Steuer-Engines und ein Accounting Subledger, das Buchungen an das ERP übergibt. Was ein Umstieg für offene Rechnungen und Zahlungshistorie bedeutet, beschreibe ich in [von Salesforce Billing zu Revenue Cloud Billing](/blog/von-salesforce-billing-zu-revenue-cloud-billing/).

Freigaben heißen in beiden Welten gleich, was für Verwirrung sorgt. In CPQ ist Advanced Approvals ein [eigenes Paket](https://trailhead.salesforce.com/content/learn/modules/advanced-approvals-for-admins/discover-advanced-approvals). In Revenue Cloud besteht [Advanced Approvals](https://developer.salesforce.com/docs/atlas.en-us.revenue_lifecycle_management_dev_guide.meta/revenue_lifecycle_management_dev_guide/advanced_approvals_overview.htm) aus Invocable Actions, Business APIs und Feldern auf Standardobjekten. Freigabeketten müssen neu gebaut werden.

## Warum ist der Wechsel kein Upgrade?

Salesforce sagt es selbst. Die Hilfeseite [Migrate to Revenue Management](https://help.salesforce.com/s/articleView?language=en_US&id=ind.rev_data_migration.htm&type=5) schreibt, dass sich die Datenmodelle "differ significantly", dass der Umstieg "requires updates to the system architecture", dass Berichte und Dashboards auf CPQ-Objekten auf den Standardobjekten neu gebaut werden und dass "tools don't replace human design decisions, particularly for custom logic and integration remapping". Sie beschreibt drei Phasen, die nacheinander abgeschlossen werden, nennt aber keinen festen Zeitrahmen. Ein direktes Upgrade gibt es nicht; Salesforce dokumentiert stattdessen mehrere Migrationsstrategien, vom teilweisen Umzug über die volle Migration bis zum Neustart.

Daraus ziehe ich für Hersteller drei Schlüsse:

1. **Budgetieren Sie die Umstellung einer angepassten Org wie eine Neueinführung.** Migrationswerkzeuge bewegen Daten; Regeln, Preise und Freigaben werden aber neu entworfen. Die [CPQ-Seite von Salesforce](https://www.salesforce.com/sales/cpq/end-of-life/) nennt drei bis sechs Monate als typisch und ergänzt, dass komplexe Implementierungen länger dauern. Mit dieser Spanne würde ich nur bei einer aufgeräumten Org planen.
2. **Räumen Sie vorher auf.** Jede ungenutzte Produktregel, jede ungenutzte Preisregel und jeder Plugin-Zweig, die Sie vor der Migration löschen, sind eine Designentscheidung weniger. Eine [Org-Analyse](/blog/ki-org-analyse-technische-schulden/) zeigt, was tatsächlich genutzt wird.
3. **Planen Sie Deployments für Daten.** Katalog, Preise und Konfiguration sind auch in Revenue Cloud Datensätze. Wie solche Daten durch die Pipeline gelangen, beschreibt das DevOps-Kapitel [Daten und Konfiguration](/masterclass/devops-release-management/daten-und-konfiguration/).

Ob sich der Wechsel überhaupt lohnt, ist eine eigene Frage. Die beantworte ich in [CPQ behalten oder zu Revenue Cloud wechseln?](/blog/cpq-behalten-oder-revenue-cloud/).

## Regeln, Plugin-Zeilen und Schnittstellen zählen

Zählen Sie, was Sie haben: Produktregeln, Preisregeln, Zeilen im Quote Calculator Plugin, Angebotsvorlagen, Freigabeketten, offene Subscriptions und Schnittstellen, die in SBQQ-Objekte schreiben. Notieren Sie zu jedem Punkt, ob er noch genutzt wird, wer dafür verantwortlich ist und was davon abhängt. Diese Liste bestimmt den Umfang des Neuentwurfs. Wie die Migration dann in Phasen abläuft, steht in [CPQ zu Revenue Cloud migrieren](/blog/cpq-migration-revenue-cloud-phasen/) und im Masterclass-Kapitel [von CPQ zu Revenue Cloud](/masterclass/revenue-cloud/von-cpq-zu-revenue-cloud/).
