---
title: "Salesforce JWT Bearer Flow für kritische ERP-Schnittstellen"
metaTitle: "Salesforce JWT Bearer: Zertifikat und Schlüssel erneuern"
description: "Wie eine ERP-Schnittstelle den Salesforce JWT Bearer Flow nutzt: Schlüssel im Schlüsselspeicher, Zertifikat erneuern, Schlüssel wechseln, Ablauf überwachen."
pubDate: 2026-12-21
lang: de
slug: salesforce-jwt-bearer-flow-erp-schnittstelle
translationKey: salesforce-jwt-bearer-erp
topic: security
categories: [architecture, devops]
contactBrief: integration
tags: [OAuth, JWT Bearer, External Client Apps, Zertifikate, Schnittstellen, ERP]
takeaways:
  - "Beim JWT Bearer Flow speichert Salesforce nur ein Zertifikat. Der private Schlüssel bleibt beim ERP, am besten in einem Signaturdienst, der ihn nie herausgibt."
  - "Der Flow stellt nie ein Refresh Token aus, eine Neuautorisierung nach 30 Tagen Leerlauf entfällt. Abgelaufene Tokens ersetzt die Schnittstelle selbst."
  - "Eine External Client App hält ein Zertifikat. Mit einer zweiten App laufen alter und neuer Schlüssel überlappend, in derselben App nur nacheinander."
  - "Ob Salesforce ein abgelaufenes Zertifikat ablehnt, ist nicht dokumentiert. Erneuern Sie es rechtzeitig und testen Sie die Erneuerung in einer Sandbox."
  - "Ablaufdatum, Schlüssel-ID und Verantwortliche jedes Zertifikats gehören in die Schnittstellenliste; das Monitoring warnt 90, 60 und 30 Tage vor Ablauf."
faq:
  - q: "Stellt der Salesforce JWT Bearer Flow ein Refresh Token aus?"
    a: "Nein. Laut Salesforce-Hilfe stellt der Flow nie ein Refresh Token aus. Die Schnittstelle signiert ein neues JWT und fordert ein neues Access Token an, sobald das alte abgelaufen ist oder widerrufen wurde."
  - q: "Welche Audience braucht das JWT für eine Salesforce-Sandbox?"
    a: "Für die Produktion ist der Claim aud https://login.salesforce.com, für eine Sandbox https://test.salesforce.com. Für Experience-Cloud-Benutzer nennt Salesforce die Login-URL der Site in der Form https://site.force.com/customers. Der Claim iss ist die Client-ID der App, sub der Salesforce-Benutzername."
  - q: "JWT Bearer oder Client Credentials für eine ERP-Schnittstelle?"
    a: "Beide kommen ohne Refresh Token aus. JWT Bearer lohnt sich, wenn das Integrationswerkzeug ihn unterstützt und der private Schlüssel in einem Schlüsseldienst liegen kann, der signiert, ohne ihn herauszugeben. Client Credentials ist einfacher, wenn das Werkzeug nur ein Client Secret kennt und es aus einem verwalteten Tresor mit vorbereitetem Secret-Wechsel liest."
  - q: "Kann eine External Client App zwei Zertifikate für den JWT Bearer Flow halten?"
    a: "Die Metadaten einer External Client App haben ein Zertifikatsfeld. Für einen neuen Schlüssel mit Überlappung und Rückfall richten Sie eine zweite App mit dem neuen Zertifikat für denselben Integrationsbenutzer ein, stellen die Schnittstelle um und nehmen danach die alte App außer Betrieb."
  - q: "Wie erfahre ich, wann das Zertifikat abläuft?"
    a: "Lesen Sie das Ablaufdatum aus der Zertifikatsdatei, zum Beispiel mit openssl x509 -enddate, und tragen Sie es in die Schnittstellenliste ein. Die JWT-Dokumentation von Salesforce beschreibt keine Warnung vor dem Ablauf; eine automatische Prüfung in Ihrem eigenen Monitoring muss sie auslösen."
draft: false
---

Für kritische ERP-Schnittstellen empfehle ich den Salesforce JWT Bearer Flow, wenn das Sicherheitsteam gemeinsame Secrets ausschließt. Das ERP-System oder die Middleware signiert ein kurzes JSON Web Token mit dem privaten Schlüssel der Schnittstelle, und Salesforce prüft die Signatur gegen ein Zertifikat, das in der External Client App hinterlegt ist. Den privaten Schlüssel sieht Salesforce nie, und ein Refresh Token entsteht nicht. Der Aufwand liegt im Betrieb: der private Schlüssel im Schlüsselspeicher des Kunden, ein eigener Integrationsbenutzer, eine geplante Erneuerung des Zertifikats vor dem Ablaufdatum und ein Monitoring, das früh genug warnt.

## Warum JWT Bearer zu kritischen ERP-Schnittstellen passt

Zwei Änderungen bei Salesforce zwingen viele ERP-Schnittstellen zu einem neuen Anmeldeverfahren. Salesforce schaltet den OAuth Username-Password Flow für Connected Apps am 20. Februar 2027 ab; die Bestandsaufnahme dafür beschreibe ich unter [Salesforce-Passwort-Integrationen enden 2027](/blog/salesforce-passwort-integrationen-2027/). Außerdem verfallen Refresh Tokens inzwischen nach 30 Tagen ohne Nutzung. Der [Salesforce-Wissensartikel zur Leerlaufgrenze](https://help.salesforce.com/s/articleView?id=005461275&type=1) empfiehlt für selten genutzte Schnittstellen Flows ohne Refresh Token und nennt den JWT Bearer Flow als Beispiel. Von der Änderung ausgenommen sind solche Flows nicht: Ihre Access Tokens gelten höchstens 30 Tage nach der letzten Anmeldung, wegen Sitzungsrichtlinien oft kürzer. Antwortet Salesforce mit INVALID_SESSION_ID, muss die Schnittstelle den Flow erneut durchlaufen.

Für Schnittstellen zwischen Systemen fällt die Wahl meist zwischen Client Credentials und JWT Bearer. Der Unterschied liegt darin, wer welches Geheimnis besitzt:

```tabelle
titel: Client Credentials oder JWT Bearer für eine ERP-Schnittstelle
spalten: | Client Credentials | JWT Bearer *
Was Salesforce speichert | Dasselbe Secret, das die Schnittstelle nutzt | Nur das Zertifikat mit dem öffentlichen Schlüssel *
Was die Schnittstelle besitzt | Client-ID und Secret | Client-ID und privaten Schlüssel
Diebstahl aus dem Tresor | Secret erlaubt Tokens, bis es ersetzt ist | Exportierbarer Schlüssel: gleiches Risiko. Signaturdienst: nichts zu kopieren, das Recht zum Signieren schützen *
Geplanter Wechsel | Vorbereitetes Secret per REST API, dokumentiert | Zertifikat erneuern; neuer Schlüssel über zweite App oder Umstellung in derselben App
Refresh Token | Keines | Keines
fazit: Quellen: Salesforce-Hilfe zum JWT Bearer Flow und zum Client Credentials Flow. Die Tabelle gilt für externe Systeme, die Salesforce aufrufen, nicht für Aufrufe von Salesforce an das ERP.
```

Der [Salesforce-Architects-Blog zu eingehenden Schnittstellen](https://www.salesforce.com/blog/architecting-inbound-governance-external-client-apps/) bezeichnet den JWT Bearer Flow als besonders vertrauenswürdiges Verfahren für serverseitige Schnittstellen und Client Credentials als Standard für Schnittstellen zwischen Servern. Wie kritisch der Geschäftsprozess ist, entscheidet allein noch nicht über den Flow. Ich prüfe vier Kriterien:

- **Werkzeug.** Kann das Integrationswerkzeug oder die Middleware ein JWT selbst erstellen und signieren, oder akzeptiert es nur ein Client Secret?
- **Schlüsselschutz.** Kann der private Schlüssel in einem Schlüsseldienst liegen, der signiert, ohne ihn herauszugeben? Eine exportierbare Schlüsseldatei im Tresor schützt etwa so gut wie ein Client Secret.
- **Wechselprozess.** Gibt es auf Kundenseite eine benannte verantwortliche Person, die Zertifikate und Secrets erneuert und automatisch erinnert wird?
- **Wiederherstellung.** Wie schnell muss die Schnittstelle nach einem Schlüsseldiebstahl oder einem misslungenen Wechsel wieder laufen?

Für Schnittstellen, deren Ausfall oder Missbrauch Aufträge, Preise oder Lieferungen stoppt, wähle ich JWT Bearer, wenn alle vier Antworten passen: Das Werkzeug signiert, der Schlüssel ist nicht exportierbar, die Erneuerung hat eine verantwortliche Person, und der Wechsel wurde einmal getestet. Unterstützt das Werkzeug nur ein Client Secret, ist Client Credentials mit einem ordentlich verwalteten Tresor und vorbereitetem Secret-Wechsel besser als ein JWT-Aufbau, dessen privater Schlüssel in einem gemeinsamen Ordner liegt.

## Wie funktioniert der Salesforce JWT Bearer Flow?

Die [Salesforce-Hilfe zum JWT Bearer Flow](https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_jwt_flow.htm&type=5) beschreibt eine einzige Anfrage je Anmeldung. Die Schnittstelle erstellt ein JWT mit vier Claims, signiert es mit RS256 und schickt es an den Token-Endpunkt. Salesforce prüft Signatur, Ablaufzeit und die Freigabe des Benutzers und gibt ein Access Token zurück. Ein Refresh Token gibt es nicht: Die Schnittstelle wiederholt die Anfrage, sobald sie ein neues Token braucht.

```kette
titel: Eine Anmeldung vom Schlüssel bis zum Access Token
Privater Schlüssel | Im Schlüsselspeicher des Kunden, signiert mit RS256
Signiertes JWT | iss = Client-ID, sub = Benutzername, aud = Login-URL, exp = wenige Minuten
Zertifikat | In der External Client App, nur der öffentliche Schlüssel
Freigegebener Benutzer | Integrationsbenutzer, über ein Permission Set vorab freigegeben
Access Token | Begrenzt durch die Scopes der App und die Rechte des Benutzers
fazit: Quelle: Salesforce-Hilfe zum JWT Bearer Flow. Scopes lassen sich im JWT nicht anfordern, sie werden an der App festgelegt.
```

Drei Details entscheiden, ob die erste Anmeldung gelingt. Der Claim aud nennt die Login-URL, also login.salesforce.com für die Produktion und test.salesforce.com für eine Sandbox, nicht die My Domain. Der Claim sub ist der genaue Benutzername des Integrationsbenutzers; in einer Sandbox trägt er die Endung der Sandbox. Und der Benutzer braucht eine Freigabe: Mit der Richtlinie „Admin approved users are pre-authorized“ erhält er den Zugang über ein Profil oder Permission Set, das der App zugeordnet ist. Für diese Freigabe nutze ich ein eigenes, sonst leeres Permission Set. Würde das fachliche Permission Set die App mit freigeben, erlaubte jede spätere Zuweisung dieser Rechte auch die Anmeldung.

## External Client App und Integrationsbenutzer einrichten

Für neue Schnittstellen empfiehlt Salesforce External Client Apps. Die [Anleitung der Salesforce CLI zu External Client Apps](https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html) nennt die Schritte für den JWT Bearer Flow: unter Flow Enablement den JWT Bearer Flow einschalten, das Zertifikat hochladen, die Richtlinie „Admin approved users are pre-authorized“ wählen und in den App-Richtlinien die Permission Sets zuordnen.

```schritte
Schlüssel und Zertifikat | Integrationsteam
  Schlüsselpaar im Schlüsselspeicher des Kunden erzeugen, Zertifikat mit einer Laufzeit ausstellen, die das Sicherheitsteam akzeptiert.
Integrationsbenutzer | Admin
  Eigener Benutzer für diese Schnittstelle, fachliches Permission Set mit den Objekten und Feldern, die das ERP schreibt.
External Client App | Admin
  Lokale App, OAuth eingeschaltet, JWT Bearer Flow aktiv, Zertifikat hochgeladen, Scope auf API-Zugriff beschränkt.
Freigabe | Admin
  Vorab-Freigabe durch den Admin wählen, ein eigenes Permission Set der App zuordnen und dem Benutzer zuweisen.
Test in der Sandbox | Integrationsteam
  Anmeldung, Lesen, Schreiben und ein provozierter Fehler mit dem Sandbox-Benutzer, erst danach Produktion.
```

Der Aufwand hängt weniger an diesen Schritten als an ihrem Umfeld: ob es den Integrationsbenutzer schon gibt, wie der Schlüsseldienst angebunden wird, ob eine Sandbox mit aktuellen Daten bereitsteht und wann das Change Advisory Board freigibt.

Wichtiger als die App ist der Integrationsbenutzer. Der Scope api der App erlaubt den API-Zugriff allgemein; welche Objekte und Felder das Token lesen und schreiben darf, entscheiden die Rechte des Benutzers. Ein Permission Set mit zu vielen Rechten macht aus einem gut geschützten Schlüssel ein großes Risiko. Wie ich bestehende technische Benutzer auf die Lizenz Salesforce Integration umstelle und Permission Sets eingrenze, beschreibe ich unter [Salesforce-Integrationsbenutzer aufräumen](/blog/salesforce-integrationsbenutzer-aufraeumen/).

## Den privaten Schlüssel im Schlüsselspeicher des Kunden halten

Neben Client-ID und Benutzername braucht ein Angreifer nur den privaten Schlüssel oder das Recht, mit ihm zu signieren. Beides entscheidet über die Sicherheit der ganzen Schnittstelle. Am besten ist ein Schlüsseldienst, der auf Anfrage signiert: Die Schnittstelle schickt die zu signierenden Daten des JWT, also Header und Payload, an den Schlüsseldienst und hängt die Signatur an, die sie zurückerhält. [AWS KMS](https://docs.aws.amazon.com/kms/latest/APIReference/API_Sign.html) unterstützt zum Beispiel das Verfahren RSASSA_PKCS1_V1_5_SHA_256, das RS256 voraussetzt. Dann lautet die Frage nicht mehr, wer den Schlüssel lesen kann, sondern wer die Signierfunktion aufrufen darf, von welchen Systemen aus und ob diese Aufrufe protokolliert werden. Nicht jedes Integrationswerkzeug kann mit einem entfernten Signaturdienst arbeiten; das gehört zur Frage nach dem Werkzeug. Kann es einen solchen Dienst nicht nutzen, liegt der Schlüssel verschlüsselt im Secret-Speicher des Kunden, und der Job liest ihn bei jedem Lauf von dort.

```hinweis achtung
Der private Schlüssel gehört dem Kunden, nicht dem Partner, der die Schnittstelle baut. Er liegt nie im Repository, nie in einem gemeinsamen Ordner und nie in der Konfiguration eines einzelnen Jobs. Halten Sie fest, wer mit dem Schlüssel signieren darf, wer ihn ersetzen darf und wer im Notfall entscheidet, das Zertifikat aus der App zu entfernen.
```

Dasselbe Prinzip gilt für DevOps-Werkzeuge: Zugangsdaten und Werkzeugkonten gehören dem Kunden. Mehr dazu unter [warum Kunden ihre DevOps-Tools selbst besitzen sollten](/blog/warum-kunden-devops-tools-selbst-besitzen-sollten/). CI-Pipelines, die nach Salesforce deployen, nutzen denselben Flow; diese Variante zeigt der [Artikel zu den Pipeline-Änderungen in Winter '27](/blog/salesforce-winter-27-aenderungen-pipeline/).

## Vor dem Ablauf: Zertifikat erneuern oder Schlüssel wechseln

Jedes Zertifikat hat ein Ablaufdatum. Ob Salesforce ein JWT ablehnt, das mit einem Schlüssel signiert wurde, dessen Zertifikat abgelaufen ist, beschreibt die Salesforce-Hilfe zum JWT Bearer Flow nicht. Ich plane so, als würde Salesforce es ablehnen; ein Tag Planung ist billiger als eine Nacht ohne Auftragsimport. Dabei werden drei Vorgänge oft vermischt: das Zertifikat für denselben Schlüssel erneuern, den Schlüssel wechseln und auf eine zweite App umstellen.

Die [Metadaten einer External Client App](https://developer.salesforce.com/docs/atlas.en-us.api_meta.meta/api_meta/meta_extlclntappglobaloauthsettings.htm) haben ein einziges Zertifikatsfeld; eine App kann also nicht zwei Schlüssel gleichzeitig annehmen. Wer das Zertifikat ersetzt, stellt alle neuen Anmeldungen auf einmal um. Vorher ausgestellte Access Tokens bleiben gültig, bis sie ablaufen oder widerrufen werden. Damit gibt es diese Wege:

- **Zertifikat erneuern, Schlüssel behalten.** Ein neues Zertifikat für dasselbe Schlüsselpaar hat ein neues Ablaufdatum, aber denselben öffentlichen Schlüssel. Die Signaturen der laufenden Schnittstelle sollten deshalb nach dem Hochladen gültig bleiben. Salesforce dokumentiert das nicht, deshalb teste ich es in einer Sandbox: unmittelbar vor und nach dem Hochladen ein Token anfordern und die alte Zertifikatsdatei bereithalten, um sie notfalls wieder hochzuladen. Der Schlüssel selbst bleibt derselbe; für eine Routineverlängerung ist das vertretbar, nach einem Verdacht auf Diebstahl nicht.
- **Neuer Schlüssel mit zweiter App.** Richten Sie eine zweite External Client App mit dem neuen Zertifikat ein, geben Sie dasselbe Permission Set für den Zugang frei, stellen Sie die Schnittstelle auf die neue Client-ID und den neuen Schlüssel um, prüfen Sie die Anmeldungen auf der Seite OAuth Usage der neuen App und nehmen Sie die alte App danach außer Betrieb. Während der Umstellung erhält die Schnittstelle mit beiden Schlüsseln Tokens, und die alte App bleibt bis zur Stilllegung der Rückfall.
- **Neuer Schlüssel in derselben App.** Laden Sie das neue Zertifikat hoch und stellen Sie die Schnittstelle in derselben Änderung auf den neuen Schlüssel um. Fordern Sie unmittelbar vor dem Hochladen ein frisches Token mit dem alten Schlüssel an, mit dem die Schnittstelle die Umstellung überbrückt, und direkt danach eines mit dem neuen. Ab dem Hochladen gibt es nur noch mit dem neuen Schlüssel Tokens; einen Rückfall gibt es nur, indem Sie das alte Zertifikat wieder hochladen.

Für eine Schnittstelle, die nur nachts läuft, ist die Umstellung in derselben App tagsüber vertretbar. Für einen Auftragsimport, der alle paar Minuten läuft, nehme ich lieber die zweite App. Entscheidend ist, dass die Wahl bewusst und vorher fällt.

```eintrag ERP-Schnittstelle mit JWT Bearer
Schnittstelle und Verantwortliche | Geschäftsprozess, Verantwortliche in IT und Fachbereich
Integrationsbenutzer | Benutzer, Permission Sets, letzte Rechteprüfung
App und Zertifikat | External Client App, Ablaufdatum und Fingerabdruck des hochgeladenen Zertifikats *
Privater Schlüssel | Schlüssel-ID oder Alias, Plattform, wer signieren und wer ersetzen darf
Nächster Wechsel | Warnungen 90, 60 und 30 Tage vor Ablauf, gewählter Weg, letzter Test
fazit: Stehen Ablaufdatum und automatische Warnungen in einem Eintrag, wird die Erneuerung zu einer geplanten Änderung statt zu einem nächtlichen Anruf.
```

Rechenbeispiel mit angenommenen Zahlen: Ein Maschinenbauer betreibt drei Schnittstellen mit dem JWT Bearer Flow, den Auftragsimport aus dem ERP, den Preislisten-Upload und eine CI-Pipeline. Alle drei Zertifikate wurden am selben Tag mit einem Jahr Laufzeit ausgestellt. Ohne Monitoring liefen alle drei am selben Tag ab. Mit dem Eintrag oben liest ein wöchentlicher Job die Ablaufdaten aus der Schnittstellenliste und warnt 90 Tage vorher; nach jeder Änderung vergleicht das Team den Fingerabdruck in der Liste mit dem Zertifikat in der App und hält die letzte erfolgreiche Token-Anfrage fest. Das Integrationsteam erneuert die beiden ERP-Zertifikate für denselben Schlüssel in einer Routineänderung und nutzt den Wechsel des Pipeline-Zertifikats, um mit einer zweiten App auf einen neuen Schlüssel umzustellen.

```vertiefung Für Entwickler
titel: JWT-Claims, Anfrage und Zertifikatsprüfung
- Anfrage: POST an /services/oauth2/token mit grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer und assertion mit dem signierten JWT.
- Header {"alg":"RS256"}; Claims iss (Client-ID), sub (Benutzername), aud (https://login.salesforce.com, https://test.salesforce.com oder die Login-URL der Experience-Cloud-Site), exp in Sekunden seit 1970. Salesforce toleriert drei Minuten Uhrabweichung; ein optionaler jti schützt vor Wiederholung.
- Das Zertifikat darf höchstens 4 KB groß sein; ist es größer, schlägt Salesforce eine DER-kodierte Datei vor. Das Ablaufdatum liefert openssl x509 -enddate -noout -in cert.crt.
- Erneuertes selbstsigniertes Zertifikat für denselben Schlüssel: openssl req -new -x509 -key vorhandener.key -days 365 -out erneuert.crt. Stellt die Firmen-PKI das Zertifikat aus, gelten deren Regeln für Subject, Schlüsselverwendung und Laufzeit. Vor dem Hochladen prüfen, dass der öffentliche Schlüssel zu dem in der App passt.
- Ohne Refresh Token bei INVALID_SESSION_ID einmal ein neues Token anfordern und den Aufruf einmal wiederholen. Bei anderen 401-Antworten und bei invalid_grant abbrechen und die Verantwortlichen alarmieren.
```

## Wer schaltet die Schnittstelle im Notfall ab?

Ein gestohlener privater Schlüssel ist ein anderer Fall als der geplante Wechsel. Die Reihenfolge zählt, denn das Entfernen des Zertifikats verhindert nur neue Tokens:

1. Neue Tokens unterbinden: das Zertifikat aus der App entfernen, den JWT Bearer Flow abschalten oder den Integrationsbenutzer einfrieren.
2. Die ausgestellten Tokens widerrufen. Auf der [Seite OAuth Usage für External Client Apps](https://help.salesforce.com/s/articleView?id=sf.manage_external_client_app_usage.htm&language=en_US&type=5) widerruft ein Admin ein einzelnes Token, alle Tokens eines Benutzers oder alle Tokens der App.
3. Den ERP-Job anhalten, damit er die Protokolle nicht mit gescheiterten Anmeldungen füllt.
4. Im Schlüsseldienst ein neues Schlüsselpaar erzeugen, das Zertifikat hochladen und prüfen, dass eine Anfrage mit dem alten Schlüssel scheitert.
5. Anmeldeverlauf, API-Volumen und die Änderungen des Integrationsbenutzers prüfen, dann den Job wieder starten.

Legen Sie vorher fest, wer den ersten Schritt auslösen darf und wie diese Person nachts erreicht wird. Wer Tokens widerruft, braucht die Rechte, External Client Apps anzuzeigen und ihre Richtlinien zu bearbeiten; eine Rufbereitschaft ohne diese Rechte kann nicht handeln. Mit einem Integrationsbenutzer je Schnittstelle stoppt der Notschalter nur diese Schnittstelle und nicht auch den Preislisten-Upload. Der JWT Bearer Flow sichert die Anmeldung. Wiederholungen, idempotente Verarbeitung und der Abgleich nach einem gescheiterten Lauf müssen für die Schnittstelle selbst entworfen werden. Wenn Sie eine zweite Meinung zu Ihrer Schnittstellenliste möchten: Mein Vorgehen steht auf der Seite zu [Salesforce-Schnittstellen](/leistungen/salesforce-schnittstellen/).

## Erster Schritt: die kritischste ERP-Schnittstelle auf JWT Bearer umstellen

Nehmen Sie die ERP-Schnittstelle, deren Ausfall am meisten schmerzt, meist den Auftragsimport. Legen Sie ihren Integrationsbenutzer mit einem schmalen Permission Set an, erzeugen Sie das Schlüsselpaar im Schlüsselspeicher des Kunden und richten Sie eine External Client App mit JWT Bearer Flow ein. Tragen Sie die Schnittstelle in die Schnittstellenliste ein: Verantwortliche, Schlüssel-ID, Ablaufdatum des Zertifikats und die automatischen Warnungen vor dem Ablauf. Lassen Sie sie einmal in einer Sandbox laufen, erneuern Sie dort einmal das Zertifikat für denselben Schlüssel, und planen Sie erst danach die Umstellung in der Produktion.
