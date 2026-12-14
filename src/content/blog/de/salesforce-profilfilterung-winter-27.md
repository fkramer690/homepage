---
title: "Salesforce-Profilfilterung trifft Logik mit fremden Profilen"
metaTitle: "Salesforce Profilfilterung seit Winter '27: was testen"
description: "Seit Winter '27 verbirgt die Salesforce-Profilfilterung fremde Profilnamen. Welche Zuordnungen und Regeln Sie testen und was Profilprüfungen ersetzt."
pubDate: 2026-12-07
lang: de
slug: salesforce-profilfilterung-winter-27
translationKey: salesforce-profile-filtering
topic: security
categories: [architecture, field-service]
tags: [Profilfilterung, Berechtigungen, Winter '27, Release Updates, Flows, Field Service]
takeaways:
  - "Prüfungen auf das eigene Profil des Benutzers funktionieren weiter. Testen müssen Sie Logik, die das Profil von Besitzer, Ersteller oder Genehmiger liest."
  - "Admins haben eine Berechtigung, die den Filter aufhebt. Ihr Test kann grün sein, während Disponent oder Händler ein anderes Ergebnis erhalten."
  - "Zuordnungen, Genehmigungen und Validierungen auf fremde Profile kommen zuerst, weil ein falsches Ergebnis dort Geschäftsdaten verändert."
  - "Der Ersatz richtet sich nach der Frage: Custom Permission für Rechte, Serviceressource für Rollen im Field Service, gepflegtes Feld für Organisationseinheiten."
faq:
  - q: "Was ist die Profilfilterung in Salesforce?"
    a: "Die Profilfilterung (Profile Filtering) ist eine Sicherheitseinstellung, mit der Benutzer nur noch ihren eigenen Profilnamen sehen. Wer View All Profiles oder eine von sieben weiteren Administrationsberechtigungen hat, sieht weiterhin alle Profilnamen. Salesforce hat das Release Update mit Summer '26 bereitgestellt und mit Winter '27 durchgesetzt."
  - q: "Welche Berechtigungen heben die Profilfilterung auf?"
    a: "View All Profiles, Customize Application, Manage Users, Manage Profiles and Permission Sets, Create and Set Up Experiences, Manage Customer Users, Manage External Users und Delegated External User Administrator. Wer eine davon hat, sieht alle Profilnamen."
  - q: "Betrifft die Profilfilterung $Profile.Name in Validierungsregeln?"
    a: "Nicht, wenn die Regel das Profil des angemeldeten Benutzers prüft, denn das eigene Profil bleibt für jeden sichtbar. Testen müssen Sie Regeln, die das Profil des Besitzers oder eines anderen Benutzers vergleichen."
  - q: "Kann ich die Profilfilterung abschalten?"
    a: "Ja. Die Salesforce-Hilfe beschreibt die Einstellung Profile Filtering in den User Management Settings als standardmäßig aktiv und abschaltbar; danach sehen wieder alle Benutzer alle Profilnamen. Ich würde das nur als kurze, genehmigte Notmaßnahme nutzen, solange der betroffene Prozess repariert wird, mit festem Datum für das Wiedereinschalten."
draft: false
---

Mit Winter '27 hat Salesforce das Release Update durchgesetzt, das die Profilfilterung standardmäßig einschaltet: Benutzer sehen nur noch ihren eigenen Profilnamen, außer sie haben View All Profiles oder eine von sieben weiteren Administrationsberechtigungen. Prüfungen auf das eigene Profil funktionieren weiter. Betroffen ist Logik, die den Profilnamen eines anderen Benutzers liest, etwa ein Flow, der Fälle nach dem Profil des Besitzers zuordnet, oder eine Validierungsregel, die das Profil des Erstellers vergleicht. Salesforce dokumentiert nicht, wie sich jede Art von Automatisierung verhält. Testen Sie die geschäftskritischen Fälle deshalb jetzt mit einem Disponenten oder Händler, nicht mit einem Admin.

## Was hat sich mit Winter '27 bei den Profilnamen geändert?

Die Profilfilterung (Profile Filtering) legt fest, wer in einer Org Profilnamen sieht. Laut [Release Note zur Profilfilterung](https://help.salesforce.com/s/articleView?id=release-notes.rn_permissions_profile_filtering_enforced.htm&language=en_US&type=5) stand das Release Update ab Summer '26 bereit und wurde mit Winter '27 durchgesetzt, in Lightning Experience und in Salesforce Classic. Laut [Release-Countdown im Admin-Blog von Salesforce](https://admin.salesforce.com/blog/2026/admin-winter-27-release-countdown) liefen die Produktions-Upgrades je nach Instanz am 4. September, 2. Oktober und 9. Oktober 2026. Den Termin Ihrer Instanz zeigt Salesforce Trust im Reiter Wartungsvorgänge.

Die [Salesforce-Hilfe zur Profilfilterung](https://help.salesforce.com/s/articleView?id=users_profiles_filtering.htm&language=en_US&type=5) beschreibt die Einstellung in den User Management Settings als standardmäßig aktiv und abschaltbar. Sie nennt auch die Berechtigungen, mit denen Benutzer weiterhin alle Profilnamen sehen:

```tabelle
titel: Berechtigungen, die alle Profilnamen zeigen
spalten: Berechtigung | Bereich | Typischer Grund für die Vergabe
View All Profiles | Profile | Benannte Rollen, die Profilnamen brauchen, etwa wer Login Flows pflegt *
Customize Application | Setup | Anwendung konfigurieren
Manage Users | Benutzer | Benutzer verwalten
Manage Profiles and Permission Sets | Profile | Profile und Permission Sets pflegen
Create and Set Up Experiences | Portale | Portale einrichten
Manage Customer Users | Portale | Benutzer im Kundenportal delegiert verwalten
Manage External Users | Portale | Benutzer im Partnerportal delegiert verwalten
Delegated External User Administrator | Portale | Händler oder Partner verwalten ihre eigenen Portalbenutzer
fazit: Quelle: Salesforce-Hilfe, Limit Profile Details to Required Users. Eine dieser Berechtigungen genügt, um alle Profilnamen zu sehen.
```

Dieselbe Hilfeseite nennt Stellen, an denen Profilnamen sichtbar bleiben, etwa den Setup Audit Trail für Benutzer mit View Setup and Configuration und die Assistenten, die Registerkarten und Datensatztypen den Profilen zuordnen. Eine Einschränkung übersieht man leicht: Bei aktiver Profilfilterung können nur Benutzer mit View All Profiles Login Flows anlegen oder ändern.

## Welche Logik liest den Profilnamen eines anderen Benutzers?

Das eigene Profil zu prüfen ist nicht das Problem. Eine Validierungsregel, die Preisänderungen nur dem Vertriebsinnendienst erlaubt und dafür das Profil des angemeldeten Benutzers prüft, sieht den Namen weiterhin. Das Risiko liegt in Logik, die einen anderen Benutzer betrachtet: den Besitzer eines Falls, den Ersteller eines Arbeitsauftrags, den Genehmiger eines Rabatts oder eine Liste von Benutzern. Welches Ergebnis solche Logik bei aktiver Profilfilterung erhält, beschreibt Salesforce nicht für die einzelnen Kontexte. Die Entwickler des Open-Source-Werkzeugs Jetstream berichteten in einem [Pull Request auf GitHub](https://github.com/jetstreamapp/jetstream/pull/2173), dass Abfragen auf Permission Sets, die zu einem Profil gehören, für jedes Profil außer dem eigenen kein Profil lieferten. Das ist ein beobachteter Fall, keine Regel für jeden Flow, jede Formel und jede Abfrage.

Behandeln Sie deshalb jede Stelle als Testfall und ordnen Sie sie danach, was ein falsches Ergebnis verändern würde:

```tabelle
titel: Wo Sie testen, nach geschäftlicher Wirkung
spalten: Logik | Was schiefgehen kann | Priorität
Zuordnung nach dem Profil des Besitzers | Fall oder Arbeitsauftrag nimmt einen anderen Pfad, oder der Flow bricht ab | Kritisch *
Genehmigung oder Validierung nach fremdem Profil | Regel verhält sich anders, Datensatz wird unerwartet gespeichert oder abgelehnt | Kritisch *
Schnittstelle oder verwaltetes Paket ordnet Benutzer nach Profil zu | Benutzer werden falsch angelegt oder zugeordnet | Hoch
Anzeige des Profilnamens eines anderen Benutzers | Feld, Liste oder Komponente zeigt einen anderen Wert | Mittel
Prüfung auf das eigene Profil | Von der Profilfilterung nicht betroffen | Niedrig
fazit: Das Ergebnis hängt davon ab, wie die Logik mit einem fehlenden Wert umgeht: leeres Feld, Standardpfad, leeres Abfrageergebnis oder Laufzeitfehler sind möglich. Welches eintritt, zeigt nur ein Test mit dem tatsächlich ausführenden Benutzer.
```

Sehen Sie sich Schnittstellen gesondert an. Ein Integrationsuser mit einem Profil für minimale Zugriffsrechte hat womöglich keine der acht Berechtigungen; prüfen Sie, welche Rechte er über Permission Sets und Gruppen erhält. Ordnet Ihre Middleware oder Ihr ERP-Konnektor Salesforce-Benutzer nach Profilnamen zu, etwa um zu entscheiden, wer im ERP als Techniker angelegt wird, fragen Sie den Anbieter oder Ihr Integrationsteam, wie sich die Zuordnung seit Winter '27 verhält.

## Warum der Test des Admins den Fehler übersehen kann

Wer Customize Application, Manage Users oder eine andere der acht Berechtigungen hat, ist vom Filter nicht betroffen. Die meisten Admins haben mindestens eine davon. Testet ein Admin, kommt der Fall in der richtigen Queue an, die Validierungsregel greift, der Test ist grün. Disponent, Service-Agent oder Händler im Partnerportal haben in der Regel keine der acht Berechtigungen, und genau ihre Datensätze werden womöglich anders verarbeitet.

```hinweis achtung
Testen Sie mit den Benutzern, die die Logik im Arbeitsalltag auslösen: einem Disponenten, einem Techniker in der mobilen Field-Service-App, einem Service-Agenten und einem Händler im Portal. Prüfen Sie das Ergebnis am Datensatz, also Queue, Besitzer und Status, nicht nur, ob er gespeichert wird.
```

Weil Winter '27 schon live ist, zählt die Reihenfolge. Prüfen Sie zuerst die kritischen Prozesse. Verhält sich einer davon falsch, dämmen Sie den Fehler sofort ein, etwa mit einer manuellen Kontrolle durch die Disposition. Braucht ein Integrationsuser View All Profiles, vergeben Sie die Berechtigung erst, wenn ein Test die Profilfilterung als Ursache bestätigt hat. Sie geht nur an diesen einen Benutzer, erhält ein Enddatum, und vorher wird geklärt, welche Daten die Schnittstelle damit zusätzlich exportiert. Bleibt nur das Abschalten der Profilfilterung, lassen Sie es von der IT-Sicherheit als befristete Ausnahme mit festem Datum für das Wiedereinschalten genehmigen. Danach planen Sie den Umbau.

## Den Ersatz danach wählen, was die Logik meint

Ein Profilname ist ein anfälliger Schalter für Geschäftslogik, besonders bei Zuordnungen, organisatorischen Rollen und Prüfungen auf andere Benutzer. Profile werden umbenannt, je Land kopiert oder zusammengelegt, sobald Rechte in Permission Sets verlagert werden, wie ich es im Artikel zum [Salesforce-Berechtigungskonzept mit Permission Sets](/blog/salesforce-berechtigungskonzept-permission-sets/) empfehle. Die Profilfilterung macht diese Schwäche nur sichtbar. Der Ersatz hängt davon ab, wofür der Profilname stand:

```tabelle
titel: Was den Profilnamen ersetzt
spalten: Die Logik fragt nach | Ersatz | Hinweis
Einem Recht des angemeldeten Benutzers | Custom Permission in einem Permission Set * | Gibt nur für den Benutzer Auskunft, der die Logik ausführt
Einer Rolle im Field Service | Aktive Serviceressource mit Ressourcentyp Techniker oder Disponent * | Nur für Benutzer, die als Serviceressource angelegt sind
Der Zugehörigkeit zu einer Einheit | Gepflegtes Feld am Benutzer, befüllt aus Personalsystem oder ERP | Braucht jemanden, der es aktuell hält
Dem Ziel eines Datensatzes | Queue, Skills, Gebiet oder eine ausdrückliche Zuordnungsregel | Gruppenmitgliedschaft allein regelt Zugriff, keine Zuständigkeit
fazit: Hinter einer Profilprüfung stecken oft mehrere Fragen. Trennen Sie sie, bevor Sie die Logik neu bauen.
```

Im Field Service ist die Serviceressource meist der passende Ersatz. Das [Objekt Service Resource](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_serviceresource.htm) verbindet einen Benutzer mit einem Ressourcentyp wie Technician oder Dispatcher und enthält das Feld Aktiv; die Terminplanung arbeitet ohnehin mit diesen Datensätzen. Ein Flow, der prüft, ob der Besitzer eine aktive Serviceressource vom Typ Techniker hat, hängt nicht mehr an Profilnamen. Er deckt aber keine Queues als Besitzer ab, keine Benutzer ohne Serviceressource und nicht die Frage, ob jemand einen Prozess ausführen darf; dafür braucht es Custom Permissions, gepflegte Felder oder Zuordnungsregeln.

```vertiefung Für Entwickler
titel: Suchtreffer einordnen
- Zuerst testen: Profilnamen, die über eine Beziehung zu einem anderen Benutzer gelesen werden (Owner.Profile.Name, CreatedBy.Profile.Name, LastModifiedBy.Profile.Name), Profilnamen in WHERE-Bedingungen auf User und Abfragen, die andere Profile als das des ausführenden Benutzers erwarten, auch über Permission Sets, die zu einem Profil gehören.
- Technische Schuld, nicht akut: fest eingetragene Profil-IDs in Code, Custom Metadata, Custom Settings oder Flow-Konstanten sowie Profilnamen als Text in Formeln. Die Profilfilterung betrifft Namen; fest eingetragene IDs machen Deployments zwischen getrennten Orgs anfällig.
- Nicht betroffen: $Profile.Name, $User.ProfileId und UserInfo.getProfileId() für den ausführenden Benutzer.
- An anderer Stelle in der Org: Berichtsfilter und die Konfiguration verwalteter Pakete. Außerhalb der Org: Benutzerzuordnungen in Middleware und ERP-Konnektoren. Im Code verwalteter Pakete: beim Anbieter nachfragen.
- Ersatz: $Permission in Flows, Formeln und Validierungsregeln, FeatureManagement.checkPermission in Apex; für Prüfungen auf den Besitzer ServiceResource über RelatedRecordId mit IsActive und ResourceType.
- Mit System.runAs und einem Benutzer auf einem Fachprofil ohne die acht Berechtigungen testen, getrennt für Beziehungsfelder im SELECT und Profilnamen im WHERE.
```

Rechenbeispiel mit angenommenen Zahlen: Ein Maschinenbauer nutzt Service Cloud und Field Service mit einem Händlerportal. Die Suche in den Metadaten findet zwölf Stellen. Vier prüfen das eigene Profil des Benutzers und erhalten die niedrigste Priorität. Fünf Flows ordnen Fälle und Arbeitsaufträge nach dem Profil des Besitzers zu, zwei Validierungsregeln vergleichen das Profil des Erstellers; diese sieben sind kritisch und werden zuerst mit einem Disponenten und einem Händler getestet. Die zwölfte Stelle ist ein verwaltetes Paket, das Händlerbenutzer zuordnet; dazu geht eine schriftliche Frage an den Anbieter. Danach klärt das Team, was jede Prüfung eigentlich fragt. Die fünf Flows fragen nach der Rolle als Techniker und prüfen künftig die Serviceressource. Die zwei Validierungsregeln fragen nach dem Kanal, über den der Arbeitsauftrag angelegt wurde, und prüfen künftig ein Feld, das beim Anlegen einmal gesetzt wird: Händlerportal oder intern.

## Erster Schritt: Zuordnung nach Besitzerprofil als Disponent testen

Listen Sie die Prozesse auf, bei denen Zuordnung, Genehmigung oder Validierung vom Profil eines anderen Benutzers abhängen, etwa vom Besitzer oder Ersteller. Melden Sie sich für jeden davon in einer Full Sandbox als Disponent, Service-Agent oder Händler an, führen Sie den Prozess einmal aus und vergleichen Sie Queue, Besitzer und Status mit dem Ergebnis beim Admin. Prüfen Sie bei den kritischen Prozessen auch die Datensätze in Produktion, die seit Ihrem Upgrade auf Winter '27 entstanden sind, etwa Fälle in der Standard-Queue oder Genehmigungen ohne den erwarteten Genehmiger. Jede Abweichung wird zuerst eingedämmt und dann behoben, zusammen mit den übrigen Punkten aus Winter '27 im Artikel [Salesforce Release Updates vor der Durchsetzung testen](/blog/salesforce-release-updates-testen/). Wenn Sie zu dieser Liste eine zweite Meinung möchten, beschreibt die Seite zur [Salesforce-Architektur](/leistungen/salesforce-architektur/), wie ich arbeite.
