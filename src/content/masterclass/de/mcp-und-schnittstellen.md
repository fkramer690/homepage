---
title: "MCP und Salesforce-Schnittstellen für KI-Agenten"
description: "Welche MCP-Server und Schnittstellen Salesforce für KI-Agenten bietet, was das Ende des DX MCP Servers bedeutet und wer welche Daten lesen darf."
lang: de
slug: mcp-und-schnittstellen
translationKey: masterclass-03
chapter: 3
pubDate: 2026-10-27
updatedDate: 2026-11-16
short: "MCP und Schnittstellen"
summary: "Welche MCP-Server und APIs KI-Agenten mit Salesforce verbinden, wer dabei welche Daten liest und was die Zugriffe kosten werden."
takeaways:
  - "Der lokale Salesforce DX MCP Server (@salesforce/mcp) hat am 2. November 2026 sein End of Life erreicht. Inventarisieren und entfernen Sie die Einträge."
  - "Hosted MCP Servers sind seit 29. April 2026 ab Enterprise Edition GA, standardmäßig aus und arbeiten mit den Rechten des angemeldeten Benutzers."
  - "Hosted MCP kennt keine Service Accounts und keine Machine-to-Machine-Flows. Nächtliche Agenten brauchen die Agent API oder eine klassische Integration."
  - "Ob der Einstein Trust Layer greift, wenn Claude über Hosted MCP Daten liest, sagt die Salesforce-Dokumentation nicht. Es zählt der Vertrag mit dem KI-Anbieter."
  - "Seit 2. Dezember 2026 kostet eine Agentenaktion 2 Flex Credits (Standard) oder 20 (erweitert). Wer als er selbst arbeitet, hat ein Kontingent pro Lizenz."
articles: [salesforce-dx-mcp-server-end-of-life, mcp-explained-salesforce-it-leads, hosted-mcp-servers-data-access, flex-credits-agentforce-costs]
faq:
  - q: "Was ist am 2. November 2026 mit dem Salesforce DX MCP Server passiert?"
    a: "Laut Hinweis der Maintainer (Issue 46 im Repository forcedotcom/mcp) gibt es für den lokalen Server seitdem keine Pflege, keinen Support und keine neuen Releases mehr. Das npm-Paket ist seit dem 2. November als deprecated markiert, bleibt aber installierbar. Pinnen Sie die Version 0.30.15 und stellen Sie auf Skills, Plugin und Hosted MCP um."
  - q: "Kann ein KI-Agent über Hosted MCP alle Salesforce-Daten lesen?"
    a: "Nein. Jeder Aufruf wird mit den Objektrechten, Feldrechten und Freigaben des Benutzers ausgeführt, der die Verbindung autorisiert hat. Der Agent sieht also genau das, was diese Person sieht, und jede Aktion steht in den Audit-Daten unter ihrem Namen."
  - q: "Kosten MCP-Zugriffe auf Salesforce extra?"
    a: "Laut Rate Card vom 2. Dezember 2026 kostet eine Standard-Agentenaktion 2 Flex Credits, eine erweiterte 20. Agenten, die als angemeldeter Benutzer handeln, verbrauchen zuerst ein Kontingent pro lizenziertem Benutzer, in Core 5.000 Aktionen im Monat. Salesforce misst noch nicht und kündigt den Start mindestens 30 Tage vorher schriftlich an."
draft: false
---

MCP (Model Context Protocol) ist 2026 der Standardweg, über den KI-Werkzeuge wie Claude, ChatGPT oder Cursor mit Salesforce arbeiten. Der lokale Salesforce DX MCP Server hat am 2. November 2026 sein End of Life erreicht. Die gehosteten MCP-Server von Salesforce sind seit April 2026 GA und handeln immer im Namen eines angemeldeten Benutzers. Und agentische Zugriffe kosten Flex Credits, sobald die Messung startet: Seit Dezember 2026 nennt die Rate Card 2 Credits pro Standard- und 20 pro erweiterter Agentenaktion. Meine Empfehlung: lesend starten, Rechte pro Person vergeben, den Budgetposten vor dem Rollout klären.

## Was ist MCP, und wo sitzt es in einer Salesforce-Architektur?

MCP ist ein offenes Protokoll, über das ein KI-Werkzeug andere Systeme als Tools aufruft: Datensätze lesen, eine Abfrage ausführen, eine Aktion starten. Der Server beschreibt, welche Tools er anbietet, der Client (Claude, ChatGPT, Cursor oder Agentforce) entscheidet, wann er welches nutzt. Salesforce hat MCP seit 2025 an fast jeder Stelle eingebaut. Für die Architektur hilft es, drei Richtungen zu trennen:

1. **Coding-Agent zu Projekt und Org.** Ein Entwickler Ihres Partners arbeitet mit Claude Code, Codex, Cursor oder Agentforce Vibes, und der Agent liest Metadaten, deployt und testet. Hier kommen der lokale DX MCP Server und die MCP-Server aus dem Claude-Code-Plugin von Salesforce zum Einsatz.
2. **Externe KI zu Ihren Daten.** Eine Mitarbeiterin im Serviceinnendienst fragt in Claude nach offenen Fällen einer Maschine. Hier kommen die Hosted MCP Servers und „Salesforce in Claude“ zum Einsatz.
3. **Agentforce zu fremden Systemen.** Ein Agentforce-Agent ruft ein Tool außerhalb von Salesforce auf, etwa eine Auftragsabfrage im ERP. Hier kommen der MCP-Client von Agentforce und der Weg über MuleSoft und den API Catalog infrage.

Daneben bleiben Schnittstellen ohne MCP wichtig: die Agent API, über die andere Systeme einen Agentforce-Agenten aufrufen, die Models API für LLM-Aufrufe aus Apex und die sf CLI, über die die Pipeline deployt. MCP ersetzt keine davon. Die Begriffe ordnet [Kapitel 1](/masterclass/ki-salesforce/begriffe-und-landkarte/) ein, und welche Entscheidungen bei der IT-Leitung liegen, steht in [MCP und Salesforce, erklärt für die IT-Leitung](/blog/mcp-salesforce-erklaert-it-leitung/).

## Die Schnittstellen im Überblick

| Schnittstelle | Wer ruft wen | Identität | Stand November 2026 |
|---|---|---|---|
| Salesforce DX MCP Server, lokal (`@salesforce/mcp`) | Coding-Agent zu Org und Projekt | vorhandene sf-CLI-Anmeldung, Orgs per Allowlist | End of Life seit 2. November 2026 |
| Claude-Code-Plugin `salesforce-development` | Claude Code zu Metadatenwissen, Apex- und SOQL-Sprachserver | lokale sf-CLI-Anmeldung | veröffentlicht am 19. August 2026 |
| Hosted MCP, sObject-Server | externe KI zu Datensätzen | angemeldeter Benutzer, OAuth mit PKCE | GA seit 29. April 2026 |
| Hosted MCP, Custom Server | externe KI zu Flows, Apex, APIs aus dem API Catalog, Agentforce-Agenten | angemeldeter Benutzer | dokumentiert |
| Headless 360 MCP | externe KI zu Setup-Aufgaben | angemeldeter Benutzer, ab API 67.0 | Beta seit Juli 2026 |
| Salesforce in Claude | Claude zu Vertriebsdaten, 37 Skills | in der Ankündigung nicht beschrieben | Beta für alle Kunden |
| Agentforce als MCP-Client | Agentforce zu externen Tools | External und Named Credentials | 2025 als Pilot angekündigt, aktueller Status nicht dokumentiert |
| MuleSoft-API über den API Catalog | Agentforce zu ERP | Named Credentials, automatisch angelegt | dokumentierter Weg |
| Agent API | beliebiges System zu Agentforce-Agent | Client Credentials mit Run-As-Benutzer | dokumentiert |
| Models API | Apex zu LLM | Salesforce-Anmeldung | läuft über den Einstein Trust Layer |

Quellen: [End-of-Life-Hinweis zum DX MCP Server](https://github.com/forcedotcom/mcp/issues/46), [Plugin-Ankündigung](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin), [Hosted MCP GA](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available), [Custom Server](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/custom-servers.html), [Agenten als MCP-Tools](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/agentforce.html), [Headless 360 MCP](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/headless-360-mcp.html), [AIforce-Ankündigung](https://www.salesforce.com/news/stories/aiforce-announcement/), [MCP-Pilot 2025](https://developer.salesforce.com/blogs/2025/06/introducing-mcp-support-across-salesforce), [MCP-Registrierung im Paket](https://developer.salesforce.com/docs/platform/pkg2-dev/guide/dev2gp-package-mcp-agentforce.html), [MuleSoft und API Catalog](https://developer.salesforce.com/blogs/2025/06/explore-mulesoft-for-agentforce-with-topic-center-and-api-catalog), [Agent API](https://developer.salesforce.com/docs/ai/agentforce/guide/agent-api-get-started.html), [Models API](https://developer.salesforce.com/docs/ai/agentforce/guide/models-api.html).

Für einen Hersteller sind heute drei Zeilen dringend: der DX MCP Server, weil Ihr Partner ihn wahrscheinlich nutzt, die Hosted MCP Servers, weil Fachbereiche nach Claude oder ChatGPT mit CRM-Daten fragen werden, und der Weg zum ERP, weil Auftragsstatus, Bestand und Preise in SAP oder proALPHA liegen. Agentforce-Agenten lassen sich nur als MCP-Tools freigeben, wenn sie im neuen Agent Script Builder gebaut sind; ältere Agenten müssen vorher umgestellt werden.

## 2. November 2026: Was das Ende des DX MCP Servers für Sie bedeutet

Der [End-of-Life-Hinweis](https://github.com/forcedotcom/mcp/issues/46) der Maintainer nennt den 2. November 2026 als End of Life für den lokalen Server `@salesforce/mcp`. Seitdem gibt es keine Pflege, keinen Support und keine neuen Releases mehr. An diesem Tag hat die npm-Registry das Paket als deprecated markiert. Es bleibt installierbar, gepinnte Setups wie Version 0.30.15 funktionieren also weiter, aber ohne Sicherheitskorrekturen.

Der Hinweis nennt die offene Skills-Bibliothek `forcedotcom/sf-skills` als Ersatz. Daneben hat Salesforce das [Claude-Code-Plugin](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin) mit rund 40 dieser Skills und drei MCP-Servern (salesforce-api-context, salesforce-metadata-experts, salesforce-lsp) sowie Hosted MCP für den Datenzugriff veröffentlicht. Die Plugin-Ankündigung erwähnt das Ende des DX MCP Servers nicht. Alle drei als Nachfolger zu sehen, ist meine Lesart, keine Salesforce-Aussage.

Für Sie als Auftraggeber ist vor allem die Frage wichtig, mit welchen Rechten der alte Server bei Ihrem Partner läuft. Ich würde für Agenten nur feste Sandbox-Aliase zulassen, weil zwei Einstellungen den Zugriff sonst unbemerkt ausweiten.

```vertiefung Für Entwickler
titel: Wie der lokale DX MCP Server Orgs erreicht
Laut [Salesforce-Dokumentation](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_mcp.htm) liest er vorhandene verschlüsselte Anmeldedaten und erreicht nur Orgs, die beim Start freigegeben wurden.

- Laut [README](https://github.com/salesforcecli/mcp) gibt `ALLOW_ALL_ORGS` Zugriff auf alle autorisierten Orgs, auch eine Produktion, und Salesforce rät zur Vorsicht.
- `DEFAULT_TARGET_ORG` wird bei jedem Tool-Aufruf neu aufgelöst: Wechselt der Entwickler seine Standard-Org, arbeitet der Agent ohne Warnung in der anderen.
```

Mein Vorgehen nach dem Stichtag:

```schritte
Inventur
  Lassen Sie sich vom Partner auflisten, in welchen MCP-Konfigurationen, auf welchen Rechnern und in welchen Repositories der Server eingetragen ist.
Pinnen
  Version 0.30.15 fest eintragen statt `latest`, damit der Übergang planbar bleibt.
Abbilden
  Deploy und Tests über sf CLI und Skills, Metadatenwissen über das Plugin, Datenzugriff über Hosted MCP.
Parallel testen
  In einer Sandbox beide Wege prüfen, dann den alten Eintrag entfernen und die KI-Regeldatei im Repository anpassen.
```

Die Details stehen in [Salesforce DX MCP Server: Ende am 2. November](/blog/salesforce-dx-mcp-server-ende/). Welche Werkzeuge Salesforce sonst für KI-gestützte Entwicklung anbietet, beschreibt [Kapitel 2](/masterclass/ki-salesforce/salesforce-werkzeuge-ki-entwicklung/).

## Hosted MCP: Wer darf welche Daten lesen?

Salesforce hat die Hosted MCP Servers am [29. April 2026 für jede Org ab Enterprise Edition](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available) freigegeben. Sie laufen auf Salesforce-Infrastruktur, ein Admin schaltet sie im Setup unter API Catalog frei und legt eine External Client App mit den Scopes `mcp_api` und `refresh_token` an. Die [Server-Referenz](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/servers-reference.html) nennt vier sObject-Server (All, Reads, Mutations, Deletes) sowie Server für Data 360, Tableau Next und Headless 360.

Das Sicherheitsmodell ist streng, und davon profitieren Hersteller. Laut [Security Best Practices](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/security-best-practices.html):

| Thema | Regel |
|---|---|
| Aktivierung | Server sind standardmäßig aus und müssen bewusst aktiviert werden. |
| Rechte | Jeder Tool-Aufruf wird mit Objektrechten, Feldrechten und Freigaberegeln des Benutzers ausgeführt, der die Verbindung autorisiert hat, und erscheint in den Audit-Daten unter seinem Namen. |
| Benutzerkontext | Es gibt keine Service Accounts, keine Machine-to-Machine-Flows und keinen Betrieb außerhalb eines Benutzerkontexts. |
| Zugriff | External Client Apps lassen sich auf Profile und Permission Sets beschränken. |
| Protokoll | MCP-Verkehr lässt sich in den API-Logs über `API_CLIENT_CATEGORY = SALESFORCE_HOSTED_MCP` herausfiltern. |
| Abfragen | Named Queries geben nur vordefinierte SOQL-Abfragen frei statt freier Abfragen. |

Salesforce selbst schlägt vor, mit `sobject-reads` in einer Sandbox zu beginnen, und nennt ihn [„read-only, risk-free, and immediately useful“](https://developer.salesforce.com/blogs/2026/04/salesforce-hosted-mcp-servers-are-now-generally-available). Dem schließe ich mich an: lesend starten, Mutations erst nach einem Test mit Freigabe, Deletes nur mit gutem Grund. Für den [Headless-360-MCP-Server](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/headless-360-mcp.html) empfiehlt Salesforce, dass der Client vor jedem Tool nachfragt, das Org-Konfiguration ändert oder Daten bearbeitet oder löscht.

Daraus folgt eine Architekturgrenze. Ein nächtlicher Agent, der ohne Menschen Garantiefälle vorsortiert, passt nicht zu Hosted MCP. Für solche Fälle gibt es die Agent API, die mit Client Credentials und einem Run-As-Benutzer arbeitet, oder eine klassische Integration. Diesen Benutzer würde ich behandeln wie jeden Integrationsbenutzer: eigene Rechte, keine Admin-Profile, regelmäßige Prüfung.

### Die Lücke beim Einstein Trust Layer

```hinweis achtung
Für die Models API schreibt Salesforce, dass alle Aufrufe durch den [Einstein Trust Layer](https://developer.salesforce.com/docs/ai/agentforce/guide/models-api.html) laufen. In der Hosted-MCP-Dokumentation, die ich gelesen habe, finde ich keine entsprechende Zusage für den Fall, dass ein externes Modell die Antworten verarbeitet. Meine Lesart: Liest Claude oder ChatGPT Fälle und Anlagendaten über Hosted MCP, gelten für diese Daten der Vertrag und die Datenverarbeitung des KI-Anbieters. Salesforce prüft die Berechtigung, nicht, was danach mit den Daten passiert. Das gehört in die Datenschutzprüfung, bevor der erste Fachbereich startet.
```

Hinzu kommt das Risiko der Prompt Injection. Bei [ForcedLeak](https://thehackernews.com/2025/09/salesforce-patches-critical-forcedleak.html) (CVSS 9.4, veröffentlicht im September 2025) versteckten Angreifer Anweisungen im Beschreibungsfeld eines Web-to-Lead-Formulars, und Agentforce schickte CRM-Daten an eine fremde Domain. Simon Willison nennt die Kombination aus privaten Daten, fremden Inhalten und einem Weg nach außen die [„lethal trifecta“](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) und weist darauf hin, dass MCP genau dieses Kombinieren von Tools fördert. Bei Herstellern gelangen fremde Texte über Händlerportale, Garantieanträge und Email-to-Case ins CRM. Mehr dazu in [Hosted MCP Server: wer darf welche Daten lesen](/blog/salesforce-hosted-mcp-server-datenzugriff/) und [Prompt Injection im Händlerportal](/blog/prompt-injection-haendlerportal-agentforce/).

## Was kosten MCP-Zugriffe auf Salesforce?

Die [Übersicht der Hosted MCP Servers](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/hosted-mcp-servers-overview.md) sagt: „intended only for customers with Flex Credits and you may be billed for server usage“. Bis November stand auf der Rate Card der Zähler „Headless Platform Interaction“ mit dem Satz TBA. Die [Flex Credits Rate Card vom 2. Dezember 2026](https://www.salesforce.com/en-us/wp-content/uploads/sites/4/assets/pdf/Flex-Credits-Rate-Card-12.2.26.pdf) ersetzt ihn durch Agentenaktionen: Eine Standardaktion kostet 2 Flex Credits (0,01 €), eine erweiterte 20 (0,10 €), für persönliche und für Unternehmensagenten gleichermaßen. Die Regeln erläutert Salesforce in seiner [Ankündigung vom 2. Dezember 2026](https://www.salesforce.com/news/stories/agents-pricing-packaging-update/):

- **Standard** ist „a single create, read, update or delete on one object, including metadata“. Arbeit über mehrere Objekte oder ein Aufruf, der einen Flow oder Apex auslöst, zählt als **erweitert** (Advanced), auch wenn eine einfache Änderung einen datensatzgesteuerten Flow startet.
- **Persönliche Agenten** handeln als angemeldeter Benutzer, etwa Salesforce in Claude. Sie verbrauchen zuerst ein gemeinsames Monatskontingent pro lizenziertem Benutzer: 12.500 Aktionen in Max, 5.000 in Core und Advanced, 500 in Enterprise und Unlimited.
- **Unternehmensagenten** handeln für die ganze Organisation und werden ab der ersten Aktion gemessen.
- Discover- und Describe-Aufrufe sind kostenlos, Sandboxes bleiben kostenlos, und die Messung beginnt erst nach mindestens 30 Tagen schriftlicher Ankündigung. Bestehende persönliche Agenten müssen bis 8. März 2027 registriert sein.

Für die Planung heißt das: Den Preis können Sie jetzt berechnen, wenn Sie die Menge schätzen. Zählen Sie Benutzer, Fragen pro Tag und Tool-Aufrufe pro Frage, denn ein Agent ruft für eine Antwort oft mehrere Tools auf. Die Rechnung mit Annahmen steht in [MCP-Zugriffe auf Salesforce als Budgetrisiko](/blog/flex-credits-agentforce-kosten-pro-aktion/), die Kostenmodelle insgesamt in [Kapitel 7](/masterclass/ki-salesforce/kosten-und-token/).

## Durchgespielt: Servicedaten in Claude bei einem Maschinenbauer

Nehmen wir einen Maschinenbauer mit Service Cloud, SAP S/4 und einem Implementierungspartner, dessen sechs Entwickler mit Claude Code arbeiten. Alle Zahlen sind Annahmen. Die Serviceleitung möchte, dass 25 Mitarbeitende im Innendienst in Claude nach offenen Fällen, installierter Basis und Garantiestatus fragen.

So würde ich vorgehen:

| Schritt | Was ich tun würde |
|---|---|
| Partner zuerst | Jetzt die verbliebenen DX-MCP-Einträge inventarisieren, auf 0.30.15 pinnen, in den Sandboxes auf Plugin und Skills umstellen. Kein Agent erhält Zugriff auf eine Produktions-Org. |
| Lesend starten | Nur `sobject-reads` aktivieren, die External Client App auf ein eigenes Permission Set beschränken, erst in einer Sandbox testen. Für die Suche nach Seriennummern eine Named Query statt freier SOQL. |
| ERP bleibt deterministisch | Auftragsstatus und Liefertermine aus SAP werden über eine MuleSoft-API im API Catalog abgerufen, nicht über ein Modell, das Tabellen interpretiert. Der Weg steht in [Agentforce und SAP-Auftragsstatus](/blog/agentforce-sap-auftragsstatus/). |
| Menge schätzen | Angenommen 25 Personen, 20 Fragen am Tag, vier Tool-Aufrufe pro Frage und 21 Arbeitstage: das sind 42.000 Aufrufe im Monat. Die 25 Personen handeln als sie selbst, es sind also persönliche Agenten. Bei 80 Core-Benutzern umfasst das gemeinsame Kontingent 400.000 Aktionen im Monat und deckt diese Menge. Ohne Kontingent kosteten 42.000 Standardaktionen 84.000 Credits, also 420 € im Monat. |
| Datenschutz klären | Der Vertrag mit Anthropic und die Freigabe durch Datenschutz und Betriebsrat stehen vor dem Start, weil der Trust Layer hier nach meiner Lesart nicht greift. |

## Welche Entscheidungen liegen bei der IT-Leitung?

Für die Einrichtung veranschlagt Salesforce weniger als 30 Minuten. Die eigentliche Arbeit liegt in fünf Entscheidungen:

| Entscheidung | Frage |
|---|---|
| Server | Welche Server werden aktiviert, und wer darf neue freischalten? |
| Benutzer | Welche Benutzer erhalten Zugriff, über welches Permission Set? |
| Daten | Welche Daten sind lesbar, welche änderbar, und wo reicht eine Named Query? |
| Modelle und Verträge | Welche sind zugelassen: Claude, ChatGPT, ein Modell über einen Cloud-Anbieter in der EU? |
| Budget | Wer zahlt Agentenaktionen über das Kontingent hinaus, Fachbereich oder IT? |

Diese Fragen gehören zu meiner Arbeit an [Salesforce-Schnittstellen](/leistungen/salesforce-schnittstellen/). Welche externen Coding-Agenten Ihr Partner dafür einsetzen kann, beschreibt [Kapitel 4](/masterclass/ki-salesforce/externe-coding-agenten/), und die Übersicht aller Kapitel finden Sie auf der [Startseite der Masterclass](/masterclass/ki-salesforce/).
