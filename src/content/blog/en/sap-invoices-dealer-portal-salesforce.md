---
title: "SAP invoices in a Salesforce dealer portal: who filters?"
metaTitle: "SAP invoices in the Salesforce portal: filter by customer"
description: "How dealers see only their own SAP invoices and deliveries in a Salesforce portal: sharing sets, restriction rules, per-user login or a filtered service."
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
  - "A restriction rule can filter SAP invoices by customer number, but it allows only one equals comparison and two active rules per object in Enterprise Edition."
  - "A filter in the portal component is no protection. The customer number must come from the logged-in user on the server, never from the browser."
  - "Dealers with several customer numbers break the simple rule. Then a mapping table in the middleware or copied data with sharing sets decides."
  - "Before go-live, test with two real test dealers whether one can open, search or report on an invoice of the other."
faq:
  - q: "Do sharing sets work for external objects in Experience Cloud?"
    a: "The metadata reference for sharing sets lists accounts, contacts, cases, orders, work orders, custom objects and a few more, but no external objects. For external objects, Salesforce documents restriction rules as the record filter."
  - q: "Can a restriction rule filter SAP data in a dealer portal?"
    a: "Yes, for external objects of the OData 2.0, OData 4.0 and Cross-Org adapters, not for custom adapters. The rule compares one field with one value or one user field, for example the customer number of the dealer. Test whether the comparison works for portal users in your org before go-live."
  - q: "Should I copy SAP invoices into Salesforce or read them live?"
    a: "Copy them when dealers need reports, search and the full history in the portal, or when several customer numbers per dealer are common. Read them live when the data must be current to the minute and a filtered SAP service or middleware already exists."
  - q: "What does Salesforce Connect cost?"
    a: "The Salesforce add-on price list shows Salesforce Connect at USD 4,000 per connection and month, billed annually, for Enterprise and Unlimited Edition. Check the current quote, because prices and bundles change."
draft: false
---

When dealers see SAP invoices and deliveries in a Salesforce portal, one place on the server must filter them by customer number, and you must be able to test that place. With data copied into Salesforce, sharing sets on the dealer's account do that job. With live access through Salesforce Connect, a restriction rule, a per-user login to SAP or a service that already filters must take over, because external objects have no sharing. A filter in the page component is no protection. I decide this before the first portal page is built, because changing it later means rebuilding the data access.

## Why external objects ignore the portal's sharing

Salesforce Connect maps a table or OData entity in SAP to an external object in Salesforce, for example invoices or deliveries. The data stays in SAP and is read on every page view. For portal users this has one consequence that is easy to miss: the [restriction rule considerations](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_considerations.htm) state that external objects have no organization-wide defaults and no sharing mechanisms behind them.

So who sees which row depends on two things only. The [Salesforce Connect setup guide](https://help.salesforce.com/s/articleView?language=en_US&id=platform.platform_connect_setup.htm&type=5) grants object and field permissions on external objects through permission sets or profiles. Beyond that, the external system decides what it returns. If the external data source logs in to SAP with one technical user for everybody, SAP returns every invoice that user may read. A dealer who has read access to the invoice object can then open any invoice whose ID they know, find others in search, and see them in list views and reports.

```hinweis achtung
A filter in the Lightning web component or in the page URL does not protect anything. If the browser sends the customer number, a dealer can change it. The customer number must come from the logged-in user on the server: from the user record, the dealer's account or the token the middleware receives.
```

## Where can the filter by customer number sit?

The filter can sit in Salesforce, in the middleware or in SAP. Each place has a different effort and a different test. I compare them by four criteria: what Salesforce documents, how many customer numbers a dealer has, whether dealers need reports and search, and who maintains the filter.

```tabelle
title: Where the filter by customer number can sit
columns: Option | Where it filters | What to watch
Copy plus sharing set | Salesforce, on the dealer's account * | Sync, storage, history in two systems
Salesforce Connect plus restriction rule | Salesforce, on every query | One equals comparison, two rules in Enterprise Edition
Salesforce Connect per user | SAP, with the dealer's own login | Every dealer user needs an SAP identity
Own component with Apex | Apex code before the SAP call | System mode ignores restriction rules
Filtered service | Middleware or SAP, from the token * | Customer mapping maintained outside Salesforce
mark: first choice
note: Sources: Salesforce metadata reference for sharing sets, restriction rule guide, Salesforce Connect authentication. The marked rows are my first choice in most dealer portals.
```

**Copy plus sharing set.** Middleware writes invoices and deliveries into a custom object with a lookup to the dealer's account. The [metadata reference for sharing sets](https://developer.salesforce.com/docs/platform/api-metadata/references/meta-types/metadata-sharingset.html) lists custom objects as targets and Customer Community Plus, Partner Community and high-volume customer licenses among the licenses. Access follows the account of the portal user, reports and search work, and the test is the same as for every other portal object. You pay with sync logic, data storage and the question of how many years of history the portal holds.

**Salesforce Connect plus restriction rule.** The data stays live in SAP, and a restriction rule limits every query to the dealer's rows. More on that in the next section.

**Salesforce Connect per user.** With per-user authentication, queries use the login of the current user to the external system, as the [Salesforce Connect authentication page](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/api/apex_connector_authentication.htm) describes. SAP would then filter with its own authorization. That requires an SAP identity for every dealer user and a login each user sets up. I have not found this documented for portal users, so I would only plan it after a test in a sandbox.

**Own component with Apex.** A Lightning web component calls Apex, Apex calls SAP or the middleware through a named credential and passes the customer number it reads from the user's account. This works without Salesforce Connect. The risk lies in the code: Salesforce documents that code in system mode is not restricted by restriction rules, so every query and every SAP call must derive the customer number on the server.

**Filtered service.** The middleware or an SAP OData service accepts only requests with a token that names the dealer and returns only that dealer's rows. Salesforce then shows what it receives. This is the most robust option when the client already runs an API layer in front of SAP, because the filter applies to every channel, not only to the portal.

## How does a restriction rule filter SAP invoices?

A restriction rule is a filter that Salesforce adds to every access to an object for the users it applies to. According to the [Salesforce guide to restriction rules](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_about.htm), it works for custom objects, external objects, contracts, events, quotes, tasks and time sheets, in Lightning Experience in Enterprise, Performance, Unlimited and Developer Edition. Salesforce shows an [example for an external object](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_external_object.htm) that limits users to open purchase orders.

For a dealer portal the rule has two parts. The user criteria say who the rule applies to, for example all users with the portal user type. The record criteria say which rows those users see, for example "customer number on the invoice equals the customer number on the user". Salesforce documents [such a comparison with a user field](https://developer.salesforce.com/docs/atlas.en-us.restriction_rules.meta/restriction_rules/restriction_rules_example_custom_field.htm) for high-volume portal users and a department field. The considerations list the limits that matter for SAP data:

- Only the OData 2.0, OData 4.0 and Cross-Org adapters support restriction rules, custom adapters do not.
- The record criteria allow only the equals operator: no OR, no formula, no empty values, at most one lookup level.
- Enterprise Edition allows two active restriction rules per object, Performance and Unlimited Edition five, and only one rule should apply to a given user.
- Salesforce advises against external IDs in the record criteria.
- Code in system mode and users with View All Data are not restricted.

```vertiefung For developers
title: What the rule for an invoice external object looks like
- Target object: the external object for invoices, for example Invoice__x, created with the OData 4.0 adapter.
- User criteria: $User.UserType equal to the license type of your dealers (for example PowerPartner for Partner Community).
- Record criteria: a text field with the SAP customer number on the external object equal to a user field that holds the same number. Test whether your org accepts a custom user field here; the documented examples use standard fields such as $User.Department.
- Alternative: an indirect lookup from the external object to the account, compared with $User.AccountId. The considerations advise against external IDs in record criteria, and the indirect lookup is based on one. Test this variant explicitly.
- Apex: queries in system mode bypass the rule. Use user mode (WITH USER_MODE or AccessLevel.USER_MODE) and test with a portal user that the rule takes effect.
- Search: Cross-Org external objects lose SOSL search when a rule applies; for OData, test global search in the portal.
```

## Dealers with several customer numbers break the simple rule

The equals comparison works as long as one dealer user has exactly one customer number. In manufacturing this is often not the case: a dealer group orders through several sold-to numbers, invoices go to a separate payer, and a branch may see only its own deliveries.

Worked example: a dealer group has three sold-to numbers and one payer number in SAP. The managing director should see all invoices, the branch manager only those of one sold-to number. A restriction rule with one user field covers the branch manager. For the managing director it would need four values in one field. Salesforce documents comma-separated lists only for fixed values in the rule, not for a user field with several values. That leaves a second rule for a second user group (Enterprise Edition allows two in total), copied data or a filter outside Salesforce.

For this case I prefer one of two designs:

- **Mapping in the middleware.** The client maintains a table "portal user or dealer account to the list of customer numbers" in one place. The middleware reads the dealer from the token and sends SAP only the numbers from that table.
- **Copied data with one account per customer number.** Every sold-to number becomes its own account in Salesforce, invoices hang on that account, and the portal user gets access to the accounts of the group. Sharing sets and the account structure then decide, and Salesforce shows the familiar behavior in reports and search.

Which system owns the mapping belongs in the [object ownership matrix](/en/blog/salesforce-object-ownership-matrix/). Otherwise two teams maintain it in two places, and after the first dealer reorganization the lists no longer match.

## Copy or live access: the criteria before the decision

Whether SAP invoices are copied into Salesforce or read live depends less on the technology than on what dealers do with them. Before the decision I clarify these questions with the client:

- How current must the data be: minutes, hours or one day?
- Do dealers need reports, search and filters across several years?
- How many customer numbers does a dealer typically have, and who maintains that mapping?
- Which edition does the org have, and is Salesforce Connect already licensed? The [Salesforce add-on price list](https://www.salesforce.com/platform/pricing-add-ons/) shows USD 4,000 per connection and month, billed annually.
- Does an API layer in front of SAP already exist that other channels use?

```pro-contra
pro: Copy into Salesforce
- Sharing sets on the account, the same test as for other portal objects
- Reports, search and list views work as usual
- Several customer numbers per dealer through the account structure
contra: Live access with Salesforce Connect
- Data current on every page view, no sync to operate
- No second copy of the invoice history
- Record filter only through restriction rule, per-user login or service
```

Where invoices should be created at all is a separate question; I describe it in [Revenue Cloud Billing or SAP](/en/blog/revenue-cloud-billing-or-sap-invoicing/). For the choice between a shop and a dealer portal, see [B2B Commerce or dealer portal](/en/blog/b2b-commerce-or-dealer-portal/). How I plan integrations between Salesforce and SAP as a whole is on the [Salesforce integration service page](/en/services/salesforce-integration/).

## Before go-live: two test dealers and one foreign invoice number

Every option above is only as safe as the test that tries to break it. I set up two test dealers with real customer numbers in the sandbox and try every way to reach the other dealer's data:

```schritte
Two test dealers | Admin
  Two portal users of different dealers, each with known invoice and delivery numbers in the SAP test system.
Direct link | Tester
  Open the other dealer's invoice by record ID or URL in the portal.
Search and lists | Tester
  Search for the other invoice number, open list views and the related list on the account.
Reports and API | Tester
  Run a report as the portal user and, if the license allows API access, query the object directly.
Change the request | Developer
  Send a different customer number in the component's request and check that the server ignores it.
```

If one of these tests shows a foreign row, the filter sits in the wrong place. The first step is therefore an invoice number of dealer B that dealer A must not see, written into the test plan before the first portal page goes into review.
