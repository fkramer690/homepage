---
title: "Salesforce-Profilfilterung bricht Logik nach Profilnamen"
metaTitle: "Salesforce Profilfilterung: was seit Winter '27 bricht"
description: "Seit Winter '27 blendet die Salesforce-Profilfilterung fremde Profilnamen aus. Welche Flows, Regeln und Zuordnungen still scheitern und was sie ersetzt."
pubDate: 2026-12-07
lang: de
slug: salesforce-profilfilterung-winter-27
translationKey: salesforce-profile-filtering
topic: security
categories: [architecture, field-service]
tags: [Profilfilterung, Berechtigungen, Winter '27, Release Updates, Flows, Field Service]
takeaways:
  - "Logik, die das eigene Profil des Benutzers prüft, funktioniert weiter. Gefährdet ist Logik, die das Profil von Besitzer, Ersteller oder Genehmiger liest."
  - "Admins haben eine Berechtigung, die den Filter aufhebt. Ihr Test ist grün, während Disponent oder Händler einen leeren Wert erhalten."
  - "Acht Berechtigungen zeigen alle Profilnamen. Wer View All Profiles breit vergibt, verdeckt nur den Konstruktionsfehler, den die Profilfilterung sichtbar macht."
  - "Ob jemand Techniker ist, gehört in die Serviceressource oder in eine Berechtigung, nicht in den Namen eines Profils."
faq:
  - q: "Was ist die Profilfilterung in Salesforce?"
    a: "Die Profilfilterung (Profile Filtering) ist eine Sicherheitseinstellung, mit der Benutzer nur noch ihren eigenen Profilnamen sehen. Wer View All Profiles oder eine von sieben weiteren Administrationsberechtigungen hat, sieht weiterhin alle Profilnamen. Salesforce hat sie mit Summer '26 bereitgestellt und mit Winter '27 durchgesetzt."
  - q: "Welche Berechtigungen heben die Profilfilterung auf?"
    a: "View All Profiles, Customize Application, Manage Users, Manage Profiles and Permission Sets, Create and Set Up Experiences, Manage Customer Users, Manage External Users und Delegated External User Administrator. Wer eine davon hat, sieht alle Profilnamen."
  - q: "Betrifft die Profilfilterung $Profile.Name in Validierungsregeln?"
    a: "Nicht, wenn die Regel das Profil des angemeldeten Benutzers prüft, denn das eigene Profil bleibt für jeden sichtbar. Testen müssen Sie Regeln, die das Profil des Besitzers oder eines anderen Benutzers vergleichen."
  - q: "Kann ich die Profilfilterung abschalten?"
    a: "Die Salesforce-Hilfe beschreibt die Einstellung Profile Filtering in den User Management Settings als standardmäßig aktiv und abschaltbar; danach sehen wieder alle Benutzer alle Profilnamen. Ich rate davon ab, weil das die alte Offenlegung zurückbringt und die Logik nach Profilnamen bestehen lässt."
draft: false
---

Seit Winter '27 im September und Oktober 2026 in die Produktions-Orgs kam, setzt Salesforce die Profilfilterung durch: Benutzer sehen nur noch ihren eigenen Profilnamen, außer sie haben View All Profiles oder eine von sieben weiteren Administrationsberechtigungen. Flows, die Fälle nach dem Profil des Besitzers zuordnen, Validierungsregeln, die das Profil des Erstellers vergleichen, und Apex, das Benutzer nach Profilnamen auswählt, erhalten für normale Benutzer jetzt leere Werte, meist ohne Fehlermeldung. Der Test des Admins bleibt grün, weil Admins eine dieser Berechtigungen haben. Suchen Sie in den Metadaten nach Profilnamen anderer Benutzer und ersetzen Sie sie durch Berechtigungen oder Benutzerdaten.

## Was hat sich mit Winter '27 bei den Profilnamen geändert?

Die Profilfilterung (Profile Filtering) legt fest, wer in einer Org Profilnamen sieht. Laut [Release Note zur Profilfilterung](https://help.salesforce.com/s/articleView?id=release-notes.rn_permissions_profile_filtering_enforced.htm&language=en_US&type=5) stand sie ab Summer '26 bereit und wird mit Winter '27 durchgesetzt, in Lightning Experience und in Salesforce Classic. Die Produktions-Upgrades auf Winter '27 liefen je Instanz an mehreren Wochenenden ab Anfang September, wie der [Release-Countdown im Admin-Blog von Salesforce](https://admin.salesforce.com/blog/2026/admin-winter-27-release-countdown) zeigt. Seit Mitte Oktober 2026 gilt die Änderung in jeder Produktions-Org.

Die [Salesforce-Hilfe zur Profilfilterung](https://help.salesforce.com/s/articleView?id=users_profiles_filtering.htm&language=en_US&type=5) nennt die Berechtigungen, mit denen Benutzer weiterhin alle Profilnamen sehen:

```tabelle
titel: Berechtigungen, die alle Profilnamen zeigen
spalten: Berechtigung | Bereich | Wer sie meist hat
View All Profiles | Profile | Standardmäßig niemand; gedacht für benannte Rollen, die sie brauchen *
Customize Application | Setup | Admins, oft auch die Entwickler des Partners
Manage Users | Benutzer | Admins und Benutzerverwaltung
Manage Profiles and Permission Sets | Profile | Admins
Create and Set Up Experiences | Portale | Verantwortliche für Portale
Manage Customer Users | Portale | Delegierte Admins für Kundenportale
Manage External Users | Portale | Delegierte Admins für Partnerportale
Delegated External User Administrator | Portale | Händler, die ihr eigenes Team im Portal verwalten
fazit: Quelle: Salesforce-Hilfe, Limit Profile Details to Required Users. Eine dieser Berechtigungen genügt, um alle Profilnamen zu sehen.
```

Dieselbe Hilfeseite nennt einige Stellen, an denen Profilnamen sichtbar bleiben, etwa den Setup Audit Trail für Benutzer mit View Setup and Configuration und die Assistenten, die Registerkarten und Datensatztypen den Profilen zuordnen. Eine Einschränkung übersieht man leicht: Bei aktiver Profilfilterung kann nur noch Login Flows anlegen oder ändern, wer View All Profiles hat.

## Welche Logik liest den Profilnamen eines anderen Benutzers?

Das eigene Profil zu prüfen ist unkritisch. Eine Validierungsregel, nach der nur der Vertriebsinnendienst Preise ändern darf und die dafür das Profil des angemeldeten Benutzers prüft, sieht den Namen weiterhin. Das Risiko liegt in Logik, die einen anderen Benutzer betrachtet: den Besitzer eines Falls, den Ersteller eines Arbeitsauftrags, den Genehmiger eines Rabatts oder eine Liste von Benutzern. In den Service- und Vertriebs-Orgs von Herstellern lohnt sich der Blick auf fünf Stellen:

```tabelle
titel: Wo die Profilfilterung das Ergebnis ändert
spalten: Logik | Typisches Beispiel | Ergebnis für normale Benutzer
Flow-Entscheidung nach Profil des Besitzers | Fall geht in die Techniker-Queue, wenn das Profil des Besitzers „Servicetechniker“ heißt | Leerer Wert, die Entscheidung nimmt den Standardpfad *
Validierungsregel auf anderen Benutzer | Händler dürfen nur Arbeitsaufträge schließen, die der interne Service angelegt hat | Der Vergleich ist falsch, der Datensatz wird gespeichert *
Formelfeld | Zeigt den Profilnamen des Besitzers am Fall | Leer für alle außer Besitzer und Admins
Apex-Abfrage nach Profilnamen | Wählt alle Disponenten aus, um sie zu benachrichtigen | Weniger oder keine Zeilen, je nach Ausführungsmodus
Verwaltetes Paket | Ordnet in eigener Logik nach Profilnamen zu | Beim Anbieter nachfragen, der Code ist nicht einsehbar
fazit: Das Verhalten je Kontext stammt aus Tests von Tool-Herstellern; Salesforce beschreibt nur, was Benutzer sehen. Testen Sie jeden Fall mit dem Benutzer, unter dem er läuft.
```

Die Entwickler des Open-Source-Werkzeugs Jetstream haben den Effekt in einem [Pull Request auf GitHub](https://github.com/jetstreamapp/jetstream/pull/2173) beschrieben: Ohne View All Profiles lieferten ihre Abfragen Datensätze, bei denen das Profil für jedes Profil außer dem eigenen leer war. Kein Fehler, nur fehlende Daten. In einem Flow heißt das: Die Entscheidung fällt auf den Standardausgang, und ein Fall, der in die Field-Service-Queue gehört, geht an den allgemeinen Service.

## Warum der Test des Admins den Fehler nicht findet

Der Admin, der das Release Update testet, hat Customize Application oder Manage Users. Für ihn gilt der Filter also nicht. Der Fall kommt in der richtigen Queue an, die Validierungsregel greift, der Test ist grün. Disponent, Service-Agent oder Händler im Partnerportal haben keine der acht Berechtigungen, und genau bei ihnen werden die Datensätze falsch verarbeitet.

```hinweis achtung
Testen Sie mit den Benutzern, unter denen die Logik im Alltag läuft: Disponent, Techniker in der mobilen Field-Service-App, Service-Agent und Händler im Portal. Prüfen Sie das Ergebnis am Datensatz, nicht nur, ob er gespeichert wird. Ein stiller falscher Pfad ist der typische Fehler.
```

Integrationsuser brauchen denselben Blick. Ein Integrationsuser mit einem Profil mit minimalen Rechten hat keine der acht Berechtigungen. Ordnet Ihre Middleware oder Ihr ERP-Konnektor Salesforce-Benutzer nach Profilnamen zu, etwa um zu entscheiden, wer im ERP als Techniker angelegt wird, fragen Sie den Anbieter oder Ihr Integrationsteam, wie sich die Zuordnung seit Winter '27 verhält.

Bei Apex kommt eine weitere Größe hinzu. Ab API-Version 67.0 läuft Apex standardmäßig im User Mode, wie ich in [API 67.0: Warum Apex im User Mode weniger sieht](/blog/api-67-apex-user-mode-weniger-datensaetze/) beschreibe. Salesforce dokumentiert nicht, wie die Profilfilterung mit System Mode und User Mode zusammenspielt. Ob eine Klasse betroffen ist, zeigt also nur ein Test mit dem tatsächlich ausführenden Benutzer.

## Profilnamen durch Berechtigungen und Daten ersetzen

Ein Profilname war nie ein guter Schalter für Geschäftslogik. Profile werden umbenannt, je Land kopiert oder zusammengelegt, sobald Rechte in Permission Sets wandern, wie ich es im Artikel zum [Salesforce-Berechtigungskonzept mit Permission Sets](/blog/salesforce-berechtigungskonzept-permission-sets/) empfehle. Die Profilfilterung macht diese Schwäche nur sichtbar. Was den Profilnamen ersetzt, hängt von der Frage ab, die die Logik stellt:

```tabelle
titel: Was die Logik statt des Profilnamens fragt
spalten: Frage in der Logik | Ersatz | Gilt für
Darf der angemeldete Benutzer das? | Custom Permission in einem Permission Set, geprüft in Flows und Regeln * | Nur den angemeldeten Benutzer
Ist der Besitzer Techniker oder Disponent? | Aktive Serviceressource mit Ressourcentyp Techniker oder Disponent * | Jeden Benutzer
Welches Team bearbeitet den Datensatz? | Mitgliedschaft in Queue oder öffentlicher Gruppe, oder ein Feld am Datensatz | Jeden Benutzer
Gehört der Benutzer zu einer Region oder Sparte? | Gepflegtes Feld am Benutzer, befüllt aus Personalsystem oder ERP | Jeden Benutzer
fazit: Eine Custom Permission gibt nur für den Benutzer Auskunft, der die Logik ausführt. Für Besitzer oder Ersteller brauchen Sie Daten, die jeder Benutzer lesen darf.
```

Die zweite Zeile ist für Field Service die wichtigste. Ob jemand Techniker ist, steht schon in Salesforce: Das [Objekt Service Resource](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_serviceresource.htm) verbindet einen Benutzer mit einem Ressourcentyp wie Technician oder Dispatcher und hat ein Kennzeichen für aktiv. Terminplanung und Disposition arbeiten ohnehin mit diesen Datensätzen. Ein Flow, der fragt „Hat der Besitzer eine aktive Serviceressource vom Typ Techniker?“, funktioniert auch nach der nächsten Bereinigung der Profile.

View All Profiles hat seinen Platz: bei den Personen, die Login Flows pflegen, und bei Benutzerverwaltern ohne volle Admin-Rechte. Wer die Berechtigung jedem Disponenten gibt, damit die alten Flows wieder laufen, öffnet, was Salesforce gerade geschlossen hat, und bindet die Logik weiter an Profilnamen.

```vertiefung Für Entwickler
titel: Verweise auf fremde Profile finden und testen
- Flows, Validierungsregeln, Formelfelder, Apex-Klassen und Trigger, Genehmigungsprozesse und Lightning-Komponenten abrufen und nach Profile.Name, ProfileId und Profile.Id in Beziehungspfaden suchen, etwa Owner.Profile.Name, CreatedBy.Profile.Name oder LastModifiedBy.Profile.Name.
- Verweise auf $Profile.Name oder UserInfo.getProfileId() betreffen das eigene Profil des ausführenden Benutzers und bleiben lesbar. Für die nächste Bereinigung der Profile gehören sie trotzdem auf die Liste.
- Prüfungen auf den angemeldeten Benutzer durch eine Custom Permission ersetzen: $Permission.Ihre_Berechtigung in Flows, Formeln und Validierungsregeln, FeatureManagement.checkPermission in Apex.
- Für Logik nach dem Besitzer ServiceResource über RelatedRecordId mit IsActive = true und ResourceType = 'T' oder 'D' abfragen oder die Gruppenmitgliedschaft prüfen, nicht das Profil des Besitzers.
- In einer Sandbox mit System.runAs und einem Benutzer auf einem Fachprofil ohne die acht Berechtigungen testen. Apex vor leeren Abfrageergebnissen schützen, bevor die erste Zeile gelesen wird.
```

## Rechenbeispiel: eine Service-Org mit zwölf Fundstellen

Rechenbeispiel mit angenommenen Zahlen: Ein Maschinenbauer nutzt Service Cloud und Field Service für 300 interne Benutzer und ein Händlerportal. Die Suche nach Verweisen auf fremde Profile in den Metadaten ergibt zwölf Treffer. Vier betreffen das eigene Profil des Benutzers und bleiben unverändert. Fünf Flows ordnen Fälle und Arbeitsaufträge nach dem Profil des Besitzers zu; sie prüfen künftig die Serviceressource und ihren Typ, die die Disposition ohnehin pflegt. Zwei Validierungsregeln vergleichen das Profil des Erstellers; sie verwenden künftig ein eigenes Feld am Arbeitsauftrag, das den Kanal festhält, Händlerportal oder intern. Der letzte Treffer ist ein verwaltetes Paket, das Händlerbenutzer nach Profilnamen zuordnet. Der Anbieter bestätigt das Problem und liefert eine Korrektur; bis dahin legt die Portalverantwortliche neue Händlerbenutzer von Hand an.

Der Test nach den Änderungen läuft mit vier Benutzern: Disponent, Techniker, Service-Agent und Händler. Jeder legt den Datensatz an, den er im Alltag anlegt, und das Team prüft Queue und Besitzer am Ergebnis.

## Erster Schritt: Flows und Validierungsregeln nach Profile.Name durchsuchen

Rufen Sie die Metadaten Ihrer Produktions-Org ab oder lassen Sie sie sich vom Partner geben, und durchsuchen Sie Flows, Validierungsregeln, Formelfelder und Apex nach Profilnamen, die über eine Beziehung wie Owner, CreatedBy oder einen Genehmiger gelesen werden. Notieren Sie zu jedem Treffer, welcher Geschäftsprozess ihn nutzt und unter welchem Benutzer er läuft. Melden Sie sich dann in einer Full Sandbox als Disponent oder Händler an und gehen Sie den Prozess einmal durch. Jeder Treffer, der ein anderes Ergebnis liefert als beim Admin, kommt auf die Liste für das nächste Release, zusammen mit den Punkten aus Winter '27 im Artikel [Salesforce Release Updates vor der Durchsetzung testen](/blog/salesforce-release-updates-testen/). Wenn Sie zu dieser Liste eine zweite Meinung möchten, beschreibt die Seite zur [Salesforce-Architektur](/leistungen/salesforce-architektur/), wie ich arbeite.
