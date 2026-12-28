---
title: "Agentforce Vibes, Claude Code, Codex oder Copilot?"
metaTitle: "Vibes, Claude Code oder Copilot: der Kunde entscheidet"
description: "Der Coding-Agent für Salesforce ist eine Kundenentscheidung, keine Vorliebe der Entwickler: Verträge, EU-Datenresidenz, Kostenmodell und Governance entscheiden."
pubDate: 2026-10-27
updatedDate: 2026-12-28
lang: de
slug: agentforce-vibes-claude-code-copilot-vergleich
translationKey: vibes-claude-code-copilot-comparison
topic: devops
categories: [devops, ai]
tags: [KI-Coding, Agentforce Vibes, Claude Code, GitHub Copilot, Datenresidenz, Partnersteuerung]
takeaways:
  - "Erst wenn Verträge, EU-Datenresidenz, Kostenmodell und Governance geklärt sind, zählt bei der Wahl des Coding-Agenten das Modell."
  - "Agentforce Vibes ist in der Hyperforce EU Operating Zone nicht verfügbar; liegt Ihre Org dort, bleiben Copilot, Claude Code über einen Cloud-Anbieter und Codex."
  - "Anthropics eigene API bietet nur Inferenz in den USA oder global. Copilot bietet seit April 2026 EU-Residenz über GitHub Enterprise Cloud with data residency."
  - "Codex hat europäische Residenz nur mit ChatGPT Enterprise in App und CLI, Teile der Verarbeitung laufen trotzdem anderswo. ChatGPT Business hat keine."
  - "Ich empfehle höchstens zwei freigegebene Coding-Agenten, Konten im Besitz des Kunden und eine führende Regeldatei im Kunden-Repository."
faq:
  - q: "Welcher Coding-Agent ist für die Salesforce-Entwicklung am besten?"
    a: "Mir ist kein öffentlicher Benchmark bekannt, der das für Apex, LWC oder Flow klärt. Salesforce hat sein erstes offizielles Plugin für Claude Code gebaut, Agentforce Vibes ist Teil Ihres Salesforce-Vertrags, Copilot wird über GitHub abgerechnet. Entscheiden Sie nach Vertrag, Datenresidenz und Governance und testen Sie dann an Aufgaben aus Ihrem Backlog."
  - q: "Können wir Agentforce Vibes in der EU nutzen?"
    a: "Ja, für Orgs außerhalb der Hyperforce EU Operating Zone. Laut Salesforce ist Vibes in der EU Operating Zone nicht verfügbar; Daten bleiben in der Trust Boundary von Salesforce und werden nach der Sitzung nicht gespeichert. Die Abrechnungsseite sagt allerdings, dass Vibes Daten in Data Cloud speichert, lassen Sie sich die Aufbewahrung also schriftlich bestätigen."
  - q: "Gibt es Claude Code mit Verarbeitung in der EU?"
    a: "Über die eigene API von Anthropic nicht, dort gibt es nur Inferenz in den USA oder global. Claude Code kann über Amazon Bedrock in einer EU-Region laufen, oder Ihr Team nutzt Claude-Modelle in Copilot auf GitHub Enterprise Cloud mit EU-Datenresidenz."
  - q: "Sollte der Partner seinen eigenen Coding-Agenten mitbringen?"
    a: "Standardmäßig würde ich das nicht erlauben. Arbeitet der Partner mit eigenen Konten, steuern Sie weder Datenresidenz noch Aufbewahrung noch Offboarding. Geben Sie Partnerentwicklern Seats in Ihrer GitHub-, Claude- oder ChatGPT-Organisation oder eine Vibes-Lizenz in Ihrer Org."
draft: false
contactBrief: ai-coding
---

Ob Agentforce Vibes, Claude Code, Codex oder Copilot: Die Wahl des Coding-Agenten für Salesforce ist eher eine Kundenentscheidung als eine Vorliebe der Entwickler. Den Ausschlag geben Fakten auf Ihrer Seite: welche Verträge und Werkzeuge Sie schon haben, ob Code und Prompts in der EU verarbeitet werden müssen, welches Kostenmodell Sie steuern können und welche Governance Ihre IT-Sicherheit erwartet. Liegt Ihre Org in der Hyperforce EU Operating Zone, fällt Vibes weg. Ist EU-Verarbeitung Pflicht, fällt die eigene API von Anthropic weg; Copilot und Bedrock bleiben. Die Modellqualität entscheidet zwischen den Optionen, die übrig bleiben.

## Warum sollte der Kunde entscheiden und nicht der Entwickler?

Entwickler und Partner bringen Vorlieben mit. Ein Nearshore-Team kennt vielleicht Claude Code, Ihre internen Entwickler haben Copilot in VS Code, und Ihr Salesforce-Account-Executive bietet Agentforce Vibes an. Jede Option schickt Ihren Quellcode, Ihre Metadaten und manchmal Testdaten aus einer Sandbox an einen Modellanbieter, jeweils unter einem bestimmten Vertrag. Bei einem Hersteller stecken in diesem Code die Logik für Rabattfreigaben, Garantieregeln und die Schnittstellendefinitionen zu SAP oder proALPHA, und Testdaten oder Konfiguration können echte Händlerkonditionen enthalten.

Mir ist kein öffentlicher, Salesforce-spezifischer Beleg bekannt, der die Werkzeuge verlässlich einordnet; außerdem nutzen viele von ihnen die gleichen Bausteine. Salesforce beschreibt seine offene Skills-Bibliothek als [kompatibel mit jedem Coding-Agenten](https://developer.salesforce.com/blogs/2026/06/the-salesforce-developers-guide-to-the-summer-26-release) und nennt Claude Code und Codex; die Hosted MCP Server verbinden sich mit jedem MCP-fähigen Client. Sein erstes offizielles Plugin hat Salesforce für Claude Code gebaut: Laut [Ankündigung vom 19. August 2026](https://developer.salesforce.com/blogs/2026/08/headless-development-with-skills-and-a-claude-code-plugin) bündelt es rund 40 Skills, drei MCP-Server, Hooks zur Deployment-Validierung und einen lesenden Agenten für Architektur-Reviews. Den Funktionsvergleich finden Sie in [Kapitel 4 der Masterclass KI](/masterclass/ki-salesforce/externe-coding-agenten/). Hier geht es um die Entscheidung.

## Vier Fragen, die den Coding-Agenten für Salesforce bestimmen

### 1. Welche Verträge und Werkzeuge haben Sie schon?

Jede Option hängt an einem Vertrag, den Sie vielleicht bereits haben:

- **Agentforce Vibes** wird über Ihren Salesforce-Vertrag abgerechnet: Laut [Preisseite](https://www.salesforce.com/agentforce/developers/vibe-coding/pricing/) als Flat Fee für 125 $ pro Nutzer und Monat oder nach Verbrauch mit Flex Credits, also mit „the same credits used by Agentforce“.
- **GitHub Copilot** wird über GitHub abgerechnet. Seit Februar 2026 sind Claude und Codex [als Coding-Agenten in Copilot Business verfügbar](https://github.blog/changelog/2026-02-26-claude-and-codex-now-available-for-copilot-business-pro-users/), nach Enterprise und Pro+, sobald ein Admin „Partner Agents“ freischaltet. Ein Vertrag gibt dann Zugang zu drei Agenten, aber die Partner Agents sind Integrationen in GitHub, nicht dasselbe wie Claude Code mit dem Salesforce-Plugin oder die Codex-CLI.
- **Claude Code** ist in jedem bezahlten Claude-Plan enthalten. [Claude Enterprise](https://claude.com/pricing) kostet 20 $ pro Seat und Monat bei jährlicher Abrechnung, mindestens 20 Seats (US-Listenpreis); der Seat deckt nur den Zugang, [die gesamte Nutzung wird zu API-Preisen abgerechnet](https://support.claude.com/en/articles/9797531-what-is-the-enterprise-plan). Über Amazon Bedrock wird es [pro Token über Ihr AWS-Konto abgerechnet](https://code.claude.com/docs/en/costs).
- **Codex** gehört zu [ChatGPT Business und Enterprise](https://openai.com/business/pricing/).

Besteht einer dieser Verträge schon, sind Einkauf, Auftragsverarbeitungsvertrag und SSO oft erledigt. Das spart Wochen.

### 2. Müssen Code und Prompts in der EU verarbeitet werden?

Diese Frage streicht Optionen. Was die Anbieter auf ihren eigenen Seiten sagen:

| Weg | Verarbeitung in der EU |
|---|---|
| Agentforce Vibes | [nicht verfügbar in der EU Operating Zone](https://developer.salesforce.com/docs/platform/agentforcevibes/guide/afv-faqs.html); Daten bleiben in der Trust Boundary von Salesforce und werden nach der Sitzung nicht gespeichert; Verarbeitungsregion nicht genannt |
| Claude Code über die Anthropic-API oder Claude-Pläne | [Inferenz nur „us“ oder „global“](https://platform.claude.com/docs/en/manage-claude/data-residency), Workspace-Speicher nur in den USA |
| Claude Code über Amazon Bedrock | EU nur mit EU-geografischem oder regionalem Inference-Profil, nie mit einem globalen; Claude Code nutzt in `eu-*`-Regionen die [`eu.`-Inference-Profile](https://code.claude.com/docs/en/amazon-bedrock.md); regionale Endpunkte kosten laut Anthropic [10 Prozent Aufschlag](https://platform.claude.com/docs/en/about-claude/pricing) |
| GitHub Copilot | [EU-Datenresidenz seit 13. April 2026](https://github.blog/changelog/2026-04-13-copilot-data-residency-in-us-eu-and-fedramp-compliance-now-available) auf GitHub Enterprise Cloud with data residency, für allgemein verfügbare Funktionen inklusive Cloud Agent und CLI (Vorschaufunktionen erst ab GA), standardmäßig aus, 10 Prozent mehr AI Credits |
| Codex | Daten- und Inferenzresidenz nur mit ChatGPT Enterprise, Region „Europe (EEA + Switzerland)“; [Codex-App und CLI werden unterstützt, Codex Web ist ausgenommen](https://help.openai.com/en/articles/9903489); Verarbeitung ohne GPU kann außerhalb der Region laufen |

Zwei Details zählen für Salesforce-Teams. Die [EU-Modellliste für Copilot](https://docs.github.com/en/enterprise-cloud@latest/admin/data-residency/github-copilot-with-data-residency) enthält Claude Opus 5.5 und Sonnet 5.5; ein Team kann also ohne AWS-Konto mit Claude-Modellen unter EU-Verarbeitung arbeiten. Das zweite: „EU“ kann bei GitHub und OpenAI auch EFTA-Staaten oder die Schweiz einschließen, gleichen Sie das mit Ihrer Datenschutzvorgabe ab. Ob der Betriebsrat mitbestimmt, ist eine eigene Frage, beschrieben in [KI-Coding, Betriebsrat und DSGVO](/blog/ki-coding-betriebsrat-dsgvo/).

```hinweis offen
Bei Vibes nennt Salesforce keine Verarbeitungsregion, und die FAQ (nach der Sitzung nicht gespeichert) und die Abrechnungsseite (Data Cloud speichert Daten) lesen sich unterschiedlich. Region und Aufbewahrung würde ich mir von Salesforce schriftlich geben lassen, bevor Ihr Datenschutzbeauftragter zustimmt.
```

### 3. Welches Kostenmodell können Sie steuern?

Die Werkzeuge unterscheiden sich weniger im Preis als darin, wer die Ausgaben sieht. Die Preise sind öffentliche US-Listenpreise mit Stand 9. November 2026, ohne Steuern und Rabatte:

- **Copilot** enthält Credits im Wert des Seatpreises, [19 $ oder 39 $ pro Nutzer](https://docs.github.com/en/copilot/tutorials/roll-out-at-scale/assign-licenses/choose-enterprise-plan) (US-Listenpreis), gepoolt über das Unternehmen, danach 0,01 $ pro Credit. Admins setzen [Budgets pro Unternehmen, Kostenstelle und Nutzer](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/).
- **Claude Team** zehrt von einem Kontingent pro Seat; wer mehr braucht, aktiviert Usage Credits mit Ausgabelimits. **Claude Enterprise** hat kein enthaltenes Kontingent: Jedes Token wird zusätzlich zum Seatpreis zu API-Preisen abgerechnet.
- **Claude Code über Bedrock** erscheint auf der AWS-Rechnung. Die Analytics von Anthropic erfassen das nicht; Zahlen pro Nutzer erfordern OpenTelemetry oder ein Gateway.
- **Vibes nach Verbrauch** zieht aus demselben Flex-Credit-Pool wie Ihre produktiven Agenten. Ein Partnerteam kann das Budget aufbrauchen, das Sie für einen Serviceagenten für Händleranfragen eingeplant haben.

Die Rechnung für ein ganzes Team und die Frage, ob Kunde oder Partner zahlt, stehen in [was KI-Coding im Salesforce-Projekt kostet](/blog/ki-coding-kosten-salesforce-projekt/).

### 4. Welche Governance erwartet Ihre IT-Sicherheit?

- **Identität und Audit.** Claude Enterprise ergänzt das SSO, das schon Claude Team hat, um SCIM, Audit-Logs, eine Compliance-API und eigene Aufbewahrungsregeln. ChatGPT Business hat SSO, aber kein SCIM, keine rollenbasierten Rechte und keine Compliance-API; Enterprise hat alle drei.
- **Umfang der Nutzung.** Bei OpenAI können Admins [Codex Local und Codex Cloud getrennt steuern](https://help.openai.com/en/articles/11369540), also die CLI erlauben und delegierte Cloud-Aufgaben sperren. Vibes lässt sich in Setup [für eine Produktiv-Org abschalten](https://developer.salesforce.com/blogs/2025/12/five-pro-tips-for-using-agentforce-vibes).
- **Training und Aufbewahrung.** Anthropic [trainiert nicht mit Code, der unter kommerziellen Bedingungen übermittelt wird](https://code.claude.com/docs/en/data-usage). Standard sind 30 Tage Aufbewahrung, Enterprise kann eigene Fristen setzen, und Zero Data Retention gibt es für berechtigte Organisationen und geeignete Produkte; über Bedrock gelten die Einstellungen von AWS. OpenAI nutzt Eingaben von Geschäftskunden standardmäßig nicht fürs Training.
- **Eine führende Regeldatei.** Der Copilot Coding Agent [liest AGENTS.md und CLAUDE.md](https://github.blog/changelog/2025-08-28-copilot-coding-agent-now-supports-agents-md-custom-instructions), Codex liest AGENTS.md, Claude Code liest CLAUDE.md, die AGENTS.md importieren kann. Eine führende Datei steuert also mehrere Werkzeuge, wenn Sie das entsprechend einrichten und testen, siehe [die KI-Regeldatei im Salesforce-Repository](/blog/ki-regeldatei-salesforce-repository/).

## Rechenbeispiel: zwei freigegebene Werkzeuge statt vier

Nehmen wir einen Maschinenbauer mit Sales Cloud, Service Cloud und Field Service für den Außendienst auf einer EU-Org außerhalb der EU Operating Zone, dazu SAP S/4HANA und GitHub Enterprise Cloud. Der Datenschutzbeauftragte verlangt EU-Verarbeitung für Code, der Händlerkonditionen enthält. Zwei interne Admins pflegen Flows, drei interne Entwickler bauen Apex und LWC, ein Partner stellt sechs Nearshore-Entwickler für das Händlerportal. All das ist als Beispiel angenommen, um das Vorgehen zu zeigen.

Auf dem Tisch liegen vier Wünsche: Die Admins wollen Vibes, die internen Entwickler Copilot, der Partner Claude Code mit eigenen Konten, und ein Entwickler fragt nach Codex.

So würde ich entscheiden:

1. **Copilot Enterprise als Standard für alle neun Entwickler**, mit aktivierter EU-Datenresidenz. Es wird über den bestehenden GitHub-Vertrag abgerechnet, Partnerentwickler erhalten Seats in der Organisation des Kunden, und Claude Sonnet 5.5 steht mit EU-Verarbeitung bereit. Enterprise statt Business, weil Agentensitzungen Credits verbrauchen und Enterprise Credits im Wert von 39 $ statt 19 $ pro Seat enthält. Zum US-Listenpreis: 9 × 39 $ = 351 $ im Monat inklusive gepoolter Credits, mit 10 Prozent mehr Credits pro Anfrage.
2. **Vibes als Flat Fee für die zwei Admins**, 2 × 125 $ = 250 $ im Monat, unter einer Bedingung: Salesforce bestätigt die Verarbeitungsregion schriftlich. Bis dahin nutzen die Admins Copilot.
3. **Keine Partnerkonten.** Besteht der Partner wegen des offiziellen Plugins auf Claude Code, läuft es über das AWS-Konto des Kunden in einer EU-Region, mit Budget und OpenTelemetry.
4. **Vorerst kein Codex.** ChatGPT Business hat keine Datenresidenz, und Enterprise wäre ein dritter Vertrag für einen Entwickler.

Am Ende stehen zwei Werkzeuge und eine führende `AGENTS.md`, die der interne Architekt verantwortet. Wie sich das im Partnervertrag niederschlägt, steht in [Partner codet mit KI: was in den Vertrag gehört](/blog/partner-ki-coding-regeln-vertrag/).

## Wann ist welches Werkzeug die falsche Wahl?

- **Agentforce Vibes:** Die Org liegt in der EU Operating Zone, oder Sie brauchen in Government Cloud Plus Anthropic-Modelle, Hosted MCP Server oder die Browser-IDE, die [Salesforce dort nicht unterstützt](https://developer.salesforce.com/docs/platform/agentforcevibes/guide/afv-government-cloud.html), Nutzung nach Verbrauch würde mit den für Agenten eingeplanten Flex Credits konkurrieren, oder ein großer Teil der Arbeit ist Middleware und SAP-Mapping außerhalb von Salesforce.
- **Claude Code mit Anthropic-Konten:** EU-Inferenz ist Pflicht. Bedrock löst das, dafür verzichten Sie auf die Nutzungs-Dashboards von Anthropic.
- **Cloud Agent und Partner Agents von GitHub Copilot:** Ihre Repositories liegen nicht in GitHub, diese Agenten hätten also nichts zu bearbeiten. Copilot in der IDE und in der CLI funktioniert weiter.
- **Codex:** Sie haben nur ChatGPT Business und brauchen EU-Verarbeitung, oder das Team will Codex Web, das selbst mit Enterprise von der Residenz ausgenommen ist.

## Erster Schritt: in Woche 1 EU Operating Zone und Verträge prüfen

Diese Regeln über mehrere Partner hinweg festzulegen, gehört zu meiner Arbeit in der [Partnersteuerung](/leistungen/partnersteuerung/) und im [DevOps- und Release-Management](/leistungen/devops-und-release-management/). Eine vierwöchige technische Bewertung liefert eine Empfehlung; Datenschutz, Einkauf und Betriebsrat können länger brauchen:

```schritte
Bestand aufnehmen | Woche 1
  Prüfen Sie, ob die Org in der EU Operating Zone liegt, und listen Sie Ihre Verträge mit Salesforce, GitHub, Anthropic, OpenAI und AWS.
Regeln klären | Woche 2
  Klären Sie die Residenzregel mit dem Datenschutz und starten Sie das Verfahren mit dem Betriebsrat.
Freigeben | Woche 3
  Geben Sie höchstens zwei Werkzeuge frei, alle Konten auf den Kunden, und schreiben Sie die Regeldatei.
Testen | Woche 4
  Lassen Sie 10 bis 15 Backlog-Aufgaben durch die freigegebenen Werkzeuge und dieselben Pipeline-Prüfungen laufen, wie in [Quality Gates für KI-Code](/blog/quality-gates-ki-code-salesforce-pipeline/) beschrieben.
```
