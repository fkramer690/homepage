---
title: "SAP invoices in a Salesforce dealer portal: who filters?"
metaTitle: "Salesforce dealer portal: secure SAP invoices per customer"
description: "How dealers see only their own SAP invoices and deliveries in a Salesforce portal: sharing sets, restriction rules, a filtered service or per-user login."
pubDate: 2026-12-28
lang: en
slug: sap-invoices-dealer-portal-salesforce
translationKey: sap-invoices-dealer-portal
topic: security
categories: [architecture, b2b-commerce]
contactBrief: integration
tags: [Experience Cloud, Salesforce Connect, Restriction Rules, SAP, Dealer Portal, Integrations]
takeaways:
  - "External objects from Salesforce Connect have no sharing. Without a further filter, a dealer with read access sees every row the SAP service returns."
  - "A restriction rule can filter SAP invoices by customer number, but it allows only equals comparisons, and two rules do not add up for one user."
  - "A filter in the portal component is no protection. The customer number must come from the logged-in user on the server, never from the browser."
  - "Dealers with several customer numbers need a mapping: in the middleware, or as a group key on copied data that sharing sets can use."
  - "Before go-live, test with two test dealers whether one can open, search or download an invoice of the other, and that a missing mapping shows nothing."
faq:
  - q: "Do sharing sets work for external objects in Experience Cloud?"
    a: "The metadata reference for sharing sets lists accounts, contacts, cases, orders, work orders, custom objects and a few more, but no external objects. For external objects, Salesforce documents restriction rules as the record filter."
  - q: "Can a restriction rule filter SAP data in a dealer portal?"
    a: "Yes, for external objects of the OData 2.0, OData 4.0 and Cross-Org adapters, not for custom adapters. The rule compares a field with fixed values or a user field, for example the customer number of the dealer. Test before go-live whether the comparison works for portal users in your org."
  - q: "Should I copy SAP invoices into Salesforce or read them live?"
    a: "Read them live when the data must be current, SAP answers fast enough and either a filtered service exists or each dealer user has one customer number for a restriction rule. Copy them when several customer numbers per dealer have no such service, or the portal must work while SAP is down."
  - q: "What does Salesforce Connect cost?"
    a: "On December 28, 2026, the Salesforce add-on price list showed Salesforce Connect at USD 4,000 per connection and month, billed annually, for Enterprise and Unlimited Edition. Portal licenses, middleware and operations come on top, so compare the full cost with a copy."
draft: false
---

When dealers see SAP invoices and deliveries in a Salesforce portal, at least one authoritative place on the server must filter them by customer number, and you must be able to test that place. With data copied into Salesforce, sharing sets on the dealer's account grant that access. With live access through Salesforce Connect, a restriction rule or a service in front of SAP that filters itself must take over, because external objects have no sharing. A filter in the page component is no protection. I decide this before the first portal page is built, because changing it later means rebuilding the data access.

## Why external objects ignore the portal's sharing

Salesforce Connect maps a table or OData entity in SAP to an external object in Salesforce, for example invoices or deliveries. The data stays in SAP and is queried on demand. For portal users this has one consequence that is easy to miss: the [restriction rule considerations](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_considerations.htm) state that external objects have no organization-wide defaults and no sharing mechanisms behind them.

Without a restriction rule or a filter in front of SAP, two things decide who sees which row. The [Salesforce Connect setup guide](https://help.salesforce.com/s/articleView?language=en_US&id=platform.platform_connect_setup.htm&type=5) grants object and field permissions on external objects through permission sets or profiles. Beyond that, the external system decides what it returns. If the external data source logs in to SAP with one technical user for everybody, SAP returns every invoice that user may read. Every access path the portal offers to a dealer with read access, detail URL, list view, search, report or API, can then expose every invoice that technical user can reach.

```hinweis achtung
A filter in the Lightning web component or in the page URL does not protect anything. If the browser sends the customer number, a dealer can change it. The customer number must come from the logged-in user on the server: from the user record, the dealer's account or a token the middleware validates.
```

## Where can the filter by customer number sit?

The filter can sit in Salesforce, in the middleware or in SAP. Each place has a different effort and a different test. I compare them by four criteria: what Salesforce documents, how many customer numbers a dealer has, whether the portal must work while SAP is down, and who maintains the mapping of dealers to customer numbers.

```tabelle
title: Where the filter by customer number can sit
columns: Option | Where it filters | What to watch
Filtered service | Middleware or SAP, from a validated token | Every channel must use it, missing mapping returns nothing
Salesforce Connect plus restriction rule | Salesforce, on every query | Equals only, only one rule should apply per user, protect child objects separately
Copy plus sharing set | Salesforce, on the dealer's account | Sync, storage, external sharing defaults set to private
Own component with Apex | Apex code before the SAP call | The rule does not protect the callout, it needs its own check
Salesforce Connect per user | SAP, with the dealer's own login | SAP identity per dealer user, sandbox spike first
note: Sources: Salesforce metadata reference for sharing sets, restriction rule guide, Salesforce Connect setup guide. Order of the rows is the order in which I check the options.
```

**Filtered service.** The middleware or an SAP OData service accepts only requests with a token it validates (signature, issuer, audience, expiry) and derives the customer numbers from a mapping it maintains, not from a parameter in the request. If the mapping is missing, it returns nothing. When the client already runs such an API layer in front of SAP and every channel goes through it, the filter applies to the portal, the shop and any agent at once. Salesforce then shows what it receives.

**Salesforce Connect plus restriction rule.** The data stays live in SAP, and a restriction rule limits queries in the user's context to the dealer's rows. This fits when each dealer user has exactly one customer number.

**Copy plus sharing set.** Middleware writes invoices and deliveries into a custom object with a lookup to the dealer's account. The [metadata reference for sharing sets](https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-sharingset.html) lists custom objects as targets and Customer Community Plus, Partner Community and high-volume customer licenses among the licenses. The sharing set only grants access; the external sharing default of the object must be private and the portal profiles may only read. Reports and search then behave as for every other portal object, and the portal keeps working when SAP is down. You pay with sync logic, data storage and the decision how many years of history the portal holds.

**Own component with Apex.** A Lightning web component calls Apex. Two cases need to be kept apart. If Apex queries the external object, the query must run in user mode, because Salesforce documents that code in system mode is not restricted by restriction rules. If Apex calls SAP or the middleware directly through a named credential, the restriction rule plays no role: the code must read the customer number from the user's account itself. The target service can only check it again if Salesforce sends a signed identity of the user, for example through a token exchange, not a bare parameter.

**Salesforce Connect per user.** With per-user authentication, each user sets up their own login to the external system, and SAP filters with its own authorization. That requires an SAP identity for every dealer user. I have not found the combination of portal users, OData adapter and SAP login documented, so I treat this option as a sandbox spike before anyone plans it.

## How does a restriction rule filter SAP invoices?

A restriction rule is a filter that Salesforce adds to every access to an object for the users it applies to. According to the [Salesforce guide to restriction rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_about.htm), it works for custom objects, external objects, contracts, events, quotes, tasks and time sheets, in Lightning Experience in Enterprise, Performance, Unlimited and Developer Edition. Salesforce shows an [example for an external object](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_external_object.htm) that limits users to open purchase orders.

For a dealer portal the rule has two parts. The user criteria say who the rule applies to, for example all users with the portal user type. The record criteria say which rows those users see, for example "customer number on the invoice equals the customer number on the user". Salesforce documents [such a comparison with a user field](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_custom_field.htm) for high-volume portal users and a department field. The considerations list the limits that matter for SAP data:

- Only the OData 2.0, OData 4.0 and Cross-Org adapters support restriction rules, custom adapters do not.
- The record criteria allow only the equals operator: no AND or OR, no formula, no empty values, at most one lookup level.
- Enterprise Edition allows two active restriction rules per object, Performance and Unlimited Edition five. Only one rule should apply to a given user, so two rules do not add up to more rows.
- A rule on invoices does not restrict child objects. Invoice items, delivery items and documents need their own protection.
- Code in system mode and users with View All Data or View All Records are not restricted.

```vertiefung For developers
title: What the rule for an invoice external object looks like
- Target object: the external object for invoices, for example Invoice__x, created with the OData 4.0 adapter.
- User criteria: $User.UserType equal to the license type of your dealers (for example PowerPartner for Partner Community).
- Record criteria: a text field with the SAP customer number on the external object equal to a user field that holds the same number. Test whether your org accepts a custom user field here; the documented examples use standard fields such as $User.Department.
- Alternative: an indirect lookup from the external object to the account, compared with $User.AccountId. The considerations advise against external IDs in record criteria, and the indirect lookup is based on one. Test this variant explicitly.
- Apex: SOQL on the external object WITH USER_MODE or with AccessLevel.USER_MODE. A direct HTTP callout to SAP is not covered by the rule at all.
- Performance: the considerations recommend indexed fields in record criteria. For OData, check that the SAP service can filter on the customer number itself.
```

## Dealers with several customer numbers break the simple rule

The equals comparison works as long as one dealer user has exactly one customer number. In manufacturing this is often not the case: a dealer group orders through several sold-to numbers, invoices go to a separate payer, and a branch may see only its own deliveries.

Worked example: a dealer group has three sold-to numbers and one payer number in SAP. The managing director should see all invoices, the branch manager only those of one sold-to number. A restriction rule with one user field covers the branch manager. For the managing director the user field would need four values, and the comma-separated lists Salesforce documents are fixed values written into the rule itself. A second rule does not help, because only one rule should apply per user. The group therefore needs a mapping outside the simple rule:

- **Mapping in the middleware.** The client maintains a table "dealer account to list of customer numbers" in one place. The middleware reads the dealer from the validated token and sends SAP only the numbers from that table.
- **Group key on copied data.** Every invoice in Salesforce carries the sold-to account and a group key. A sharing set gives branch users access through their own account, a second sharing set for the profile of group users matches the group key on their account with the key on the invoice. The metadata reference lists such account fields as a possible match; test the setup with both profiles. Decide whether the key reflects today's group or the group at invoice date, because otherwise a reorganization silently changes access to old invoices.

Which system owns the mapping, and who approves changes when a dealer reorganizes, belongs in the [object ownership matrix](/en/blog/salesforce-object-ownership-matrix/). Otherwise two teams maintain it in two places, and after the first reorganization the lists no longer match.

## Copy or live access: the criteria before the decision

Whether SAP invoices are copied into Salesforce or read live depends less on the technology than on what dealers do with them and how reliable SAP is. Before the decision I clarify these questions with the client:

- How current must the data be: minutes, hours or one day?
- Must the portal show invoices while SAP is down or slow, for example during the monthly close?
- Do dealers need reports and filters across several years, and can the SAP service filter and page that history efficiently?
- How many customer numbers does a dealer typically have, and who maintains that mapping?
- What does the whole setup cost? On December 28, 2026, the [Salesforce add-on price list](https://www.salesforce.com/platform/pricing-add-ons/) showed Salesforce Connect at USD 4,000 per connection and month, billed annually. Data storage for a copy, middleware and operations belong in the same comparison.

```pro-contra
pro: Copy into Salesforce
- Sharing sets on the account, the same test as for other portal objects
- Portal keeps working while SAP is down
- Several customer numbers per dealer through a group key
contra: Live access with Salesforce Connect
- Data queried from SAP on demand, no sync to operate
- No second copy of the invoice history
- Record filter only through restriction rule or a filtered service
```

My order is therefore: an existing API layer that already authorizes per dealer comes first. Without one, and with exactly one customer number per dealer user, Salesforce Connect with a restriction rule is the leanest option. With several customer numbers and no service that maps them, with high reporting needs or with an SAP that is often slow, I copy the data.

Where invoices should be created at all is a separate question; I describe it in [Revenue Cloud Billing or SAP](/en/blog/revenue-cloud-billing-or-sap-invoicing/). For the choice between a shop and a dealer portal, see [B2B Commerce or dealer portal](/en/blog/b2b-commerce-or-dealer-portal/). How I plan integrations between Salesforce and SAP as a whole is on the [Salesforce integration service page](/en/services/salesforce-integration/).

## Before go-live: two test dealers and one foreign invoice number

Every option above is only as safe as the test that tries to break it. In the sandbox and the SAP test system I set up two test dealers with controlled test data in the same structure as production, and try every way to reach the other dealer's data:

```schritte
Two test dealers | Admin
  Two portal users of different dealers, plus one user without any customer number mapping.
Direct link | Tester
  Open the other dealer's invoice, its items and its PDF by record ID or URL in the portal.
Search and lists | Tester
  Search for the other invoice number, open list views and the related list on the account.
Reports and API | Tester
  Run a report as the portal user and, if the license allows API access, query the object directly.
Change the request | Developer
  Send a foreign customer number and an expired token: the first returns no foreign row, the second is rejected with an error.
```

The user without a mapping must see no invoice at all, and no portal profile or permission set may carry View All Records on the invoice objects. If one of these tests shows a foreign row, the filter sits in the wrong place. The first step is therefore an invoice number of dealer B that dealer A must not see, written into the test plan before the first portal page goes into review.
