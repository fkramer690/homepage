---
title: "Manufacturing Cloud and SAP: which data flows where"
description: "Which data flows between SAP and Manufacturing Cloud, in which direction and how often: actuals, orders, rebate credit memos and ERP login deadlines."
pubDate: 2026-10-28
updatedDate: 2026-12-07
lang: en
slug: manufacturing-cloud-sap-integration-data-flows
translationKey: manufacturing-cloud-erp-integration
topic: data
categories: [manufacturing-cloud, architecture]
contactBrief: integration
tags: [Manufacturing Cloud, SAP, ERP integration, MuleSoft, sales agreements, rebates]
takeaways:
  - "Stock can flow from SAP as a metric alongside the shortfall. Rebate payouts return to SAP as credit memos; warranty needs its own interface."
  - "The Refresh Actuals Calculation action recalculates a sales agreement's actuals per period, since API version 47.0."
  - "Using one frequency for all data either wastes API calls or undermines dealers' trust in the order status."
  - "Since December 1, 2026, interfaces using SOAP login() have needed Use Any API Auth. Summer '27 retires login() in API 31.0 to 64.0."
faq:
  - q: "Which data has to flow from SAP to Manufacturing Cloud?"
    a: "Accounts with their hierarchy, products, and either orders or order totals per customer, product and period as actuals for sales agreements. Stock is useful as an extra metric alongside the shortfall."
  - q: "Which data flows from Manufacturing Cloud back to SAP?"
    a: "Approved rebate payouts flow back to SAP, where they become credit memos, as do approved warranty amounts that finance settles with the dealer. Which SAP document is created depends on your warranty and accounting process. SAP remains the leading system for orders."
  - q: "Do I need MuleSoft to connect SAP to Manufacturing Cloud?"
    a: "No. The MuleSoft Accelerator for Manufacturing provides templates for account, product and order sync and for rebate credit memos, and Salesforce lists MuleSoft as an add-on on request. Another integration platform can implement the same flows if it handles the SAP and Salesforce APIs, mapping, retries and monitoring."
  - q: "How often should actuals be loaded from SAP?"
    a: "Daily is enough for sales agreements that run over months. Order status that a dealer or an agent asks about should be queried live in SAP instead of being copied."
  - q: "Which deadlines affect ERP interfaces to Salesforce?"
    a: "Since December 1, 2026, every user who logs in with SOAP login() has needed the Use Any API Auth permission. SOAP login() in API versions 31.0 to 64.0 is retired in Summer '27, and SOAP, REST and Bulk API versions 31.0 to 40.0 fail from Summer '28."
draft: false
---

Between SAP and Manufacturing Cloud, master data and actuals flow into Salesforce, and money flows back. Accounts, products, and orders or order totals come from SAP, daily for actuals and live for order status. Approved rebate payouts and warranty amounts are passed to SAP, where finance settles them, for rebates as credit memos. The MuleSoft Accelerator for Manufacturing covers account, product and order sync with SAP S/4HANA and rebate credit memos, but it creates no sales agreements and has no warranty flow. Before the build, set one leading system per object and check whether any interface still calls SOAP API login(), because stricter rules have applied since December 1, 2026.

## Which data flows between SAP and Manufacturing Cloud?

Salesforce Help now calls the product Agentforce Manufacturing (formerly Manufacturing Cloud); I keep the old name because edition and feature names still use it. Its sales agreements depend on data the product does not create itself. A sales agreement compares planned volume with actual volume, and for manufacturers the actual volume originates in SAP, where orders are entered, confirmed and shipped. Rebates and warranty work the other way round: Salesforce calculates or approves the amounts, and SAP handles payment.

This is how I would split the flows for a typical manufacturer with SAP as ERP:

| Data | Leading system | Direction | Frequency |
|---|---|---|---|
| Accounts and account hierarchy | SAP | SAP to Salesforce | daily, changes only |
| Products and product hierarchy | SAP | SAP to Salesforce | daily, changes only |
| Orders or order totals as actuals | SAP | SAP to Salesforce | daily |
| Stock as a metric next to the shortfall | SAP | SAP to Salesforce | daily |
| Order status for dealers | SAP | live call, no copy | on request |
| Approved rebate payouts | Salesforce | Salesforce to SAP | on approval |
| Approved warranty amounts | Salesforce | Salesforce to SAP | on approval |
| Payment status of credit memos | SAP | SAP to Salesforce | scheduled |

Prices are a separate question as of Winter '27, because Salesforce now offers its own pricing engine for orders, with its own add-ons. I cover that in [Penny Perfect Pricing: ERP prices in Salesforce?](/en/blog/penny-perfect-pricing-erp-prices/). The full picture, from data flows to rollout, is covered in the masterclass chapter [ERP, AI and rollout](/en/masterclass/manufacturing-cloud/erp-ai-and-rollout/).

## What does the MuleSoft Accelerator for Manufacturing cover?

The [MuleSoft Accelerator for Manufacturing](https://docs.mulesoft.com/manufacturing/latest/) provides prebuilt APIs, implementation templates and a reference architecture. The linked Exchange asset is version 1.4.0, published on October 25, 2023 (checked November 9, 2026), so treat it as a reference and check its SAP APIs against your releases. It names three manufacturing use cases: account and product and order sync, sales rebate management and total productive maintenance. Two of them matter for Manufacturing Cloud.

**Account and product and order sync.** According to the [use case page on Exchange](https://anypoint.mulesoft.com/exchange/org.mule.examples/mulesoft-accelerator-for-manufacturing/minor/1.4/pages/qrc-zzh/Use%20case%201%20-%20Account%20and%20product%20and%20order%20sync/), it extracts account, product and order data from SAP S/4HANA into Manufacturing Cloud, including account and product hierarchies. The sync is one way, SAP is the system of record, and it runs in real time or in batch. Three details are worth reading before you base your plan on it:

- An order is linked to a sales agreement only if the agreement is active, the customer matches the agreement's account and the product or its primary category matches.
- Only one product catalog is supported.
- The SAP side needs a communication arrangement for product hierarchies and a custom flag field on the product master.

**Sales rebate management.** According to the [rebate use case](https://anypoint.mulesoft.com/exchange/org.mule.examples/mulesoft-accelerator-for-manufacturing/minor/1.4/pages/Use%20case%202%20-%20Sales%20rebate%20management/), Manufacturing Cloud is the system of record for rebate payouts. When a payout is approved, an event creates a draft credit memo in SAP. The documented bulk path is different: it polls all new payouts "irrespective of status" and pushes them to SAP, so your build needs a status filter and a test that verifies the filter. A scheduled job later marks payouts as paid once SAP has paid the credit memo. Sales orders flow from SAP into Manufacturing Cloud. How rebate programs work on the Salesforce side is covered in [Rebate Management: dealer rebates without Excel](/en/blog/rebate-management-dealer-rebates/).

The accelerator does not create sales agreements and does not define a warranty flow. The approved amount from a warranty claim, which I would book in the ERP as a credit note to the dealer as described in [warranty claims from dealers](/en/blog/warranty-claims-dealers-salesforce/), needs its own interface.

One contradiction to settle early: in the order sync, customers flow one way, with SAP as the system of record. In the rebate use case, customers sync in both directions and either system can be the system of record. Both come from the same accelerator. Pick one rule for customers before you deploy both templates.

Salesforce lists MuleSoft Anypoint Platform on the [Manufacturing Cloud add-ons page](https://www.salesforce.com/manufacturing/cloud/pricing/add-ons/) with "Request a quote" and no price. If your company already uses MuleSoft, the templates save design time. In my view, buying it only for these flows is rarely justified. Another integration platform can implement the same flows if it handles the SAP and Salesforce APIs, mapping, retries and monitoring.

## How do actuals get into sales agreements?

Sales agreements derive their actuals from orders in Salesforce, from an API upload or from a Data Processing Engine definition. The Actuals Calculation Mode setting determines which source is used. According to [Salesforce Help](https://help.salesforce.com/s/articleView?id=ind.mfg_sa_actuals_reference.htm&language=en_US&type=5), actuals are calculated with the mode in effect when the agreement is activated, and a change during the active period is ignored by the automated process. I describe the four modes and when each fits in [Sales agreements: spot customers behind on volume](/en/blog/sales-agreements-volume-shortfall-erp/).

For the interface, one action matters: [Refresh Actuals Calculation](https://developer.salesforce.com/docs/atlas.en-us.mfg_api_devguide.meta/mfg_api_devguide/mfg_actions_refresh_actuals_calculation.htm). It has been available since API version 47.0 for users with the Manufacturing Sales Agreements permission set and recalculates the actuals of one sales agreement. Two flags determine which periods are included: the current period only, the current and past periods, or the current and future periods. How many future periods are included is set by a field on the sales agreement. Setting both flags to true makes the call fail, and the documentation notes that undoing the action requires a database rollback.

That gives the integration a clean pattern. After SAP has provided late orders or corrections for a closed month, the middleware calls the action for the affected agreements with "current and past periods". Without that step, the agreement shows last month's shortfall until the next regular run, and account managers call customers about volume they have already purchased.

## Frequency follows the question the data answers

Frequency follows the question the data answers. Sales agreements run over months or a year, so a daily feed of actuals is enough. A dealer asking where an order is wants today's answer, so order status should be queried live in SAP, as in [Agentforce and SAP: order status through MuleSoft](/en/blog/agentforce-sap-order-status-mulesoft/). One frequency for everything either wastes API calls or shows stale data where current data matters.

Data volume determines whether you replicate full orders or totals. Consider a worked example with assumed numbers: 800 accounts with sales agreements, on average 40 products per agreement and monthly periods. Totals per customer, product and month result in at most 800 × 40 = 32,000 values per month, and a daily delta run only sends the values that changed. Replicating every order line as well requires additional data storage and a linking step per order, which is worthwhile only when sales or service should see the orders themselves in Salesforce.

Stock belongs in the same daily run. A shortfall has a different meaning when the goods are filling the warehouse than when they are scarce anyway.

## Which login deadlines affect ERP interfaces?

Many ERP interfaces to Salesforce were set up years ago with a technical user and a password. According to the [developer guide to Winter '27](https://developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release), three steps apply:

```zeitleiste
2026-12-01 | Users who authenticate with SOAP API login() need the Use Any API Auth permission, otherwise the login fails
Summer '27 | SOAP login() in API versions 31.0 to 64.0 is retired; SOAP, REST and Bulk API 31.0 to 40.0 no longer receive fixes
Summer '28 | Calls to SOAP, REST and Bulk API 31.0 to 40.0 fail
```

Salesforce's advice in the same guide is to "move those integrations to OAuth with external client apps". An actuals feed that fails silently is worse than one that raises an error, because sales sees an old shortfall and believes it. How to find every affected interface is described in [Salesforce password integrations end in 2027](/en/blog/salesforce-password-integrations-end-2027/).

## Every object needs one leading system and one person

Every row in the table above needs one leading system and one named person, documented before implementation begins. The [object ownership matrix](/en/blog/salesforce-object-ownership-matrix/) does this for objects inside the org; for an ERP interface I add two columns: direction and frequency.

These questions arise in almost every design:

- **Account hierarchy.** Does the SAP sold-to party exist at the same hierarchy level as the account holding the sales agreement? If not, a mapping table is needed, with an owner.
- **Product identity.** Does each sellable variant correspond to one product in SAP and in Salesforce? The accelerator links orders to agreements by product or primary category.
- **Corrections.** Who triggers the recalculation of actuals when SAP posts a credit or a return for a past period?
- **Errors.** Who receives the alert when the nightly run fails, and by when must it be fixed?

How I set up interfaces between ERP, middleware and Salesforce is described under [Salesforce integration](/en/services/salesforce-integration/).

## Fill in the table with objects, direction and frequency

1. **Fill in the table** with your objects, leading system, direction and frequency.
2. **Decide actuals as orders or totals** before the first sales agreement goes live.
3. **Check the accelerator** against your SAP release and your product catalog structure, and settle the customer master rule.
4. **Plan the money flows back**: rebate payouts and warranty credits, each with a status that is reported back to Salesforce.
5. **List every interface user** and its login method; users who log in with SOAP login() have needed Use Any API Auth since December 1, 2026.

The filled-in table is the first document in my projects, before the first workshop on sales agreements. Manufacturing Cloud bases its calculations on what SAP delivers, so the integration design comes before the feature design.
