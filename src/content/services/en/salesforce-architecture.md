---
title: "Salesforce architecture and solution design"
headline: "A Salesforce target architecture before the partner builds"
description: "Target architecture, data model and cloud selection for Salesforce programs with several clouds, portals and integrations, designed on the client side."
lang: en
slug: salesforce-architecture
translationKey: service-architecture
contactBrief: architecture
order: 1
lead: "Large Salesforce programs usually get into trouble because nobody decided early which clouds, which data model and which integrations the company needs. I design the target architecture on the client side and document every decision, so it still holds when partners change."
situations:
  - "A new Salesforce program is starting, and the company needs a target picture before it signs with an implementation partner."
  - "Several clouds, portals and integrations have grown over the years, and nobody has the overall picture anymore."
  - "Partners propose additional clouds or industry products, and the company cannot judge whether they pay off."
  - "The data model has grown project by project, and reports, automation and AI use cases suffer from it."
deliverables:
  - "I map processes, users and existing systems before I recommend a cloud."
  - "I assess add-ons such as Field Service, Experience Cloud or Manufacturing Cloud against the ROI case."
  - "I review partner designs before they are built."
  - "During implementation I keep the decision log up to date and step in when the build drifts from the target picture."
results:
  - "A target architecture with clouds, portals, integrations and their responsibilities"
  - "A data model for the core objects and their relationships to ERP and other systems"
  - "A decision log with options, reasons and consequences for every architecture decision"
  - "Solution designs for the critical areas that implementation partners can build from"
phases:
  - title: "Understanding the business"
    icon: "building"
    text: "I start with the processes, the users and the existing systems: how the company sells, delivers and serves its customers today, and where it wants to go."
  - title: "Target picture"
    icon: "target"
    text: "Together with the business and IT teams I design the target architecture and the data model. I record options and trade-offs in the decision log, so the reasons stay visible."
  - title: "Detailed solution design"
    icon: "design"
    text: "For the critical areas I write solution designs that implementation partners can build from, including integrations, security and data migration."
  - title: "Architecture during delivery"
    icon: "architecture"
    text: "During implementation I review partner designs, keep the decision log current and step in when the build drifts away from the target picture."
duration: "Target picture with data model and decision log 6 to 10 weeks, solution designs for the critical areas another 4 to 8 weeks. After that I support the implementation, usually 1 to 2 days a week."
notFit:
  - "The project covers a single cloud without integrations, such as Sales Cloud for 20 users."
  - "The implementation partner has already built the solution, and nobody is willing to revisit decisions."
alternatives: "An internal architect with experience from several programs is better in the long run, and I help build up that role. The implementation partner alone is enough for small, clearly scoped projects. A freelancer for configuration does not replace a target architecture."
progress:
  - measure: "Open architecture decisions"
    how: "How many questions on clouds, data model and integrations still have no entry in the decision log."
  - measure: "Partner designs checked against the target"
    how: "How many partner designs are reviewed against the target picture before they are built."
  - measure: "Rework on the data model"
    how: "How often fields and objects have to be rebuilt after go-live."
reference: manufacturing-cloud
faq:
  - q: "What does a Salesforce architect on the client side do?"
    a: "They design the target architecture in the interest of the company, not of a vendor or partner: which clouds and products are needed, what the data model looks like, how Salesforce connects to the other systems, and which decisions are documented for the long term. During delivery they review what partners build against that picture."
  - q: "Which Salesforce clouds does a manufacturer need?"
    a: "Sales Cloud and Service Cloud are part of almost every enterprise project. Field Service pays off most with many short jobs where route and appointment optimization improves the numbers, less with a few long projects. Experience Cloud fits customer-facing processes and self-service. Manufacturing Cloud only pays off with a clear fit, and I calculate that fit in the ROI case."
  - q: "What is a decision log and why does it matter?"
    a: "A decision log records every architecture decision with its options, the reasons for the choice and its consequences. Two years later, when someone asks why a process was built a certain way, the answer is there, even if the people who made the decision have moved on."
  - q: "Do you replace our implementation partner?"
    a: "No. Your partners keep building, and I steer them on the client side according to shared rules. If you want to replace a partner, I help you do it without losing knowledge and without delaying the program."
  - q: "How do you avoid becoming a bottleneck?"
    a: "I keep my work transparent. Decisions, standards and review criteria are documented where your team and your partners can see them, so nobody has to wait for me and the work does not depend on me."
  - q: "Do you work on site or remotely?"
    a: "Both. I work on site with your teams and remotely, depending on what the current phase of the program requires."
blogTags: [architecture, architektur, data 360, data governance, agentforce, field service]
readMore: [salesforce-well-architected-2026, revenue-cloud-vs-manufacturing-cloud-commerce, manufacturing-cloud-worth-it, salesforce-editions-core-advanced-max, fit-gap-analysis-salesforce, architecture-decision-log, permission-concept-permission-sets, duplicates-master-data-cleanup]
masterclass: manufacturing-cloud
---

Salesforce architecture on the client side means designing the overall picture in the interest of the company: which clouds and products it needs, what the data model looks like, how Salesforce works with ERP and other systems, and how decisions are documented. My role is independent of vendors and partners, which matters most when a partner proposes the next product.

## Which clouds does the company need?

Which add-ons pay off depends on the type of work:

```basis-addons
title: Which clouds the company needs
base: Sales Cloud, Service Cloud | A given in almost every enterprise project
+ Field Service | Fits with many short jobs, where route and appointment optimization clearly improves the numbers. Much smaller benefit with a few long projects.
+ Experience Cloud | Fits customer-facing processes. Self-service portals save internal capacity.
+ Manufacturing Cloud | Only when its features match how the company sells. The fit is calculated in the ROI case.
note: Sales Cloud and Service Cloud are usually set, the real decision is about the add-ons.
```

For Field Service, the locations and the duration of the jobs matter as much as the type of work. I wrote about the current mobile features in [Field Service mobile with guided flows and voice](/en/blog/salesforce-field-service-mobile-guided-voice/). Experience Cloud saves capacity because customers find answers and submit requests themselves. I calculate the fit of Manufacturing Cloud in the ROI case, which I describe on the [make-or-buy and licenses](/en/services/make-or-buy-licences/) page. Which clouds machine builders usually need, from Service Cloud to Field Service, is shown on the page [Salesforce for machine builders](/en/salesforce-for-machinery-manufacturers/).

## The data model carries reports, automation and AI

Every report, every automation and every AI use case depends on the data model. That is why I treat the data model as part of the architecture, including its relationships to ERP. My view on AI is the same: business value and data quality come first, as described in [Agentforce: business value and data quality first](/en/blog/agentforce-business-value-data-quality-first/).

```vergleich
without: Every project models differently
- Accounts, products and contracts are modeled differently in each project.
- Years later, nobody trusts the reports.
- Agents give wrong answers.
with: Data model as part of the architecture
- Accounts, products and contracts are designed once for all projects.
- The relationships to ERP are defined.
- Reports add up, and agents find the right data.
```

## Every decision gets an entry in the log

Alongside the target picture and the data model, I keep a decision log. Every architecture decision gets a short entry there with the options, the reasons and the consequences. With this log a company can change partners or people without losing the reasoning behind its system.

```eintrag Decision log
Decision | What was decided?
Options | Which paths were on the table?
Reasons | Why was this one chosen?
Consequences | What does the decision mean later? *
note: If someone asks two years later why a process was built that way, the answer is here, even when the people involved have long moved on.
```

Integration architecture is part of it, because Salesforce is never the only system. More on that under [integration with ERP, middleware and telephony](/en/services/salesforce-integration/).
